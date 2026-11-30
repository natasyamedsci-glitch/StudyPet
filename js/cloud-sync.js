/**
 * STUDYPET v2 — Cloud Sync Engine
 *
 * Syncs dataStore.state to Supabase `user_state` and mirrors sessions to `focus_sessions`.
 * Features:
 * - Persistent offline queue in localStorage (`studypet-sync-queue:<uid>`)
 * - Exponential backoff retry (5s -> 300s cap) + `online` listener
 * - `keepalive` fetch flush on visibilitychange/beforeunload
 * - 4-way divergence detection with conflict modal & session ID union
 * - Safe migration prompt for existing local `studypet-save-v1` data
 * - Status pill in top bar
 */

(function () {
  'use strict';

  class CloudSync {
    constructor(uid) {
      this.uid = uid;
      this.queueKey = 'studypet-sync-queue:' + uid;
      this.legacyKey = 'studypet-save-v1';
      this.userKey = 'studypet-save-v1:' + uid;
      this.pushDebounceMs = 4000;
      this.pushTimer = null;
      this.retryTimer = null;
      this.pushing = false;
      this._suppressHook = false;
      this.status = 'synced'; // 'synced' | 'syncing' | 'offline' | 'error'

      this.queue = this._loadQueue();
      this._mirroredIds = new Set();
    }

    /* ── Persistent Sync Queue ────────────────────────────────────────────── */
    _loadQueue() {
      try {
        const raw = localStorage.getItem(this.queueKey);
        if (raw) {
          const q = JSON.parse(raw);
          return {
            dirty: Boolean(q.dirty),
            pendingSessionIds: Array.isArray(q.pendingSessionIds) ? q.pendingSessionIds : [],
            lastSyncedAt: Number(q.lastSyncedAt) || 0,
            lastAttemptAt: Number(q.lastAttemptAt) || 0,
            retryCount: Number(q.retryCount) || 0,
            nextRetryAt: Number(q.nextRetryAt) || 0,
            backfilled: Boolean(q.backfilled)
          };
        }
      } catch (e) {
        console.warn('[StudyPet Sync] Failed to load queue:', e.message);
      }
      return {
        dirty: false,
        pendingSessionIds: [],
        lastSyncedAt: 0,
        lastAttemptAt: 0,
        retryCount: 0,
        nextRetryAt: 0,
        backfilled: false
      };
    }

    _saveQueue() {
      try {
        localStorage.setItem(this.queueKey, JSON.stringify(this.queue));
      } catch (e) {
        console.warn('[StudyPet Sync] Failed to save queue:', e.message);
      }
    }

    /* ── Initialization ───────────────────────────────────────────────────── */
    async init() {
      this._renderStatusPill();
      this._hookDataStore();
      this._setupLifecycleListeners();

      // Snapshot whether userKey existed BEFORE DataStore constructor ran?
      // Note: DataStore constructor runs when storage.js loads, and if userKey was
      // missing it writes DEFAULT_STATE. So we check hasRealData() and queue.lastSyncedAt.
      await this._pullAndReconcile();

      // Backfill historical sessions once if online
      if (!this.queue.backfilled && navigator.onLine) {
        await this._backfillSessions();
      }

      // If anything is still pending in the queue, schedule a retry
      if (this.queue.dirty || this.queue.pendingSessionIds.length > 0) {
        this._scheduleRetry();
      }
    }

    /* ── Hook DataStore without modifying storage.js logic ────────────────── */
    _hookDataStore() {
      if (!window.dataStore || window.dataStore.__cloudSyncHooked) return;
      const orig = window.dataStore.saveStateImmediate.bind(window.dataStore);
      window.dataStore.saveStateImmediate = (s) => {
        orig(s);
        if (!this._suppressHook) {
          this.onLocalSave();
        }
      };
      window.dataStore.__cloudSyncHooked = true;
    }

    onLocalSave() {
      const state = window.dataStore?.state;
      if (state && Array.isArray(state.sessions)) {
        for (const sess of state.sessions) {
          if (sess && sess.id && !this._mirroredIds.has(sess.id)) {
            if (!this.queue.pendingSessionIds.includes(sess.id)) {
              this.queue.pendingSessionIds.push(sess.id);
            }
          }
        }
      }
      this.queue.dirty = true;
      this._saveQueue();
      this.schedulePush();
    }

    schedulePush() {
      if (this.pushTimer) clearTimeout(this.pushTimer);
      this.pushTimer = setTimeout(() => {
        this.pushNow();
      }, this.pushDebounceMs);
    }

    /* ── Pull & Reconcile (Cases A-G) ─────────────────────────────────────── */
    async _pullAndReconcile() {
      if (!navigator.onLine) {
        this._setStatus('offline');
        return;
      }

      this._setStatus('syncing');
      try {
        const { data: cloudRow, error } = await window.sb
          .from('user_state')
          .select('state, client_updated_at')
          .eq('user_id', this.uid)
          .maybeSingle();

        if (error) throw error;

        const localState = window.dataStore.state;
        const S = this.queue.lastSyncedAt || 0;
        const L = Number(localState.lastSaved) || 0;
        const localHasReal = this._hasRealData(localState);

        // Case E / G: Cloud is empty
        if (!cloudRow) {
          if (localHasReal) {
            // Local account key already has real data -> push to cloud
            await this._pushStateToCloud(localState);
            this._setStatus('synced');
            return;
          }

          // Check if legacy `studypet-save-v1` has real data to offer migration
          const legacyState = this._readLegacyState();
          if (legacyState && this._hasRealData(legacyState)) {
            const upload = await this._askMigrationDialog(legacyState);
            if (upload) {
              this._applyStateLocally(legacyState);
              await this._pushStateToCloud(window.dataStore.state);
              await this._backfillSessions();
              this._setStatus('synced');
              return;
            }
          }

          // Fresh start
          await this._pushStateToCloud(localState);
          this._setStatus('synced');
          return;
        }

        // Cloud has data
        const cloudState = cloudRow.state;
        const C = new Date(cloudRow.client_updated_at).getTime() || 0;

        // Case F: First login on this device (S === 0 and local has no real progress)
        if (S === 0 && !localHasReal) {
          this._applyStateLocally(cloudState);
          this._markSyncedNow();
          this._setStatus('synced');
          return;
        }

        // Case A: Local-only change (L > S && C <= S)
        if (L > S && C <= S) {
          await this._pushStateToCloud(localState);
          this._setStatus('synced');
          return;
        }

        // Case B: Cloud-only change (C > S && L <= S)
        if (C > S && L <= S) {
          this._applyStateLocally(cloudState);
          this._markSyncedNow();
          this._setStatus('synced');
          return;
        }

        // Case C: In sync (L <= S && C <= S)
        if (L <= S && C <= S) {
          this._setStatus('synced');
          return;
        }

        // Case D: True divergence (L > S && C > S)
        const choice = await this._askConflictDialog(localState, L, cloudState, C);
        const base = choice === 'cloud' ? cloudState : localState;
        const merged = JSON.parse(JSON.stringify(base));
        merged.sessions = this._unionSessionsById(localState.sessions, cloudState.sessions);

        this._applyStateLocally(merged);
        await this._pushStateToCloud(window.dataStore.state);
        this._setStatus('synced');
      } catch (err) {
        console.warn('[StudyPet Sync] Pull/reconcile failed:', err.message);
        this._setStatus(navigator.onLine ? 'error' : 'offline');
        this._scheduleRetry();
      }
    }

    /* ── Push to Cloud ────────────────────────────────────────────────────── */
    async pushNow() {
      if (this.pushing) return false;
      if (!navigator.onLine) {
        this._setStatus('offline');
        this._scheduleRetry();
        return false;
      }

      this.pushing = true;
      this._setStatus('syncing');
      this.queue.lastAttemptAt = Date.now();
      this._saveQueue();

      try {
        await this._pushStateToCloud(window.dataStore.state);
        await this._flushPendingSessions();
        this._markSyncedNow();
        this._setStatus('synced');
        this.pushing = false;
        return true;
      } catch (err) {
        console.warn('[StudyPet Sync] Push failed:', err.message);
        this.queue.retryCount = (this.queue.retryCount || 0) + 1;
        const delay = Math.min(5000 * Math.pow(2, this.queue.retryCount - 1), 300000);
        this.queue.nextRetryAt = Date.now() + delay;
        this._saveQueue();
        this._setStatus(navigator.onLine ? 'error' : 'offline');
        this._scheduleRetry();
        this.pushing = false;
        return false;
      }
    }

    async _pushStateToCloud(state) {
      const clientUpdatedAt = new Date(state.lastSaved || Date.now()).toISOString();
      const { error } = await window.sb
        .from('user_state')
        .upsert({
          user_id: this.uid,
          state: state,
          schema_version: state.version || 1,
          client_updated_at: clientUpdatedAt,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) throw error;
      this._markSyncedNow();
    }

    async _flushPendingSessions() {
      if (!this.queue.pendingSessionIds.length) return;
      const sessions = window.dataStore?.state?.sessions || [];
      const toInsert = [];

      for (const id of this.queue.pendingSessionIds) {
        const s = sessions.find((item) => item.id === id);
        if (s) toInsert.push(this._toSessionRow(s));
      }

      if (toInsert.length > 0) {
        const { error } = await window.sb
          .from('focus_sessions')
          .upsert(toInsert, { onConflict: 'user_id,client_id', ignoreDuplicates: true });
        if (error) throw error;
        toInsert.forEach((r) => this._mirroredIds.add(r.client_id));
      }

      this.queue.pendingSessionIds = [];
      this._saveQueue();
    }

    async _backfillSessions() {
      const sessions = window.dataStore?.state?.sessions || [];
      if (!sessions.length) {
        this.queue.backfilled = true;
        this._saveQueue();
        return;
      }
      try {
        const rows = sessions.map((s) => this._toSessionRow(s));
        const { error } = await window.sb
          .from('focus_sessions')
          .upsert(rows, { onConflict: 'user_id,client_id', ignoreDuplicates: true });
        if (error) throw error;
        rows.forEach((r) => this._mirroredIds.add(r.client_id));
        this.queue.backfilled = true;
        this._saveQueue();
      } catch (err) {
        console.warn('[StudyPet Sync] Backfill skipped (will retry):', err.message);
      }
    }

    _toSessionRow(s) {
      const fallbackDate = new Date().toISOString().split('T')[0];
      return {
        user_id: this.uid,
        client_id: String(s.id),
        subject: s.subject || 'General Study',
        mode: s.mode || 'pomodoro',
        duration_min: Math.max(1, Math.min(360, Math.round(Number(s.durationMin) || 1))),
        started_at: s.startedAt || null,
        ended_at: s.endedAt || s.completedAt || new Date().toISOString(),
        local_date: s.localDate || s.date || fallbackDate,
        interruptions: Number(s.interruptions) || 0,
        exp: Number(s.exp) || 0,
        coins: Number(s.coins) || 0
      };
    }

    _markSyncedNow() {
      this.queue.dirty = false;
      this.queue.lastSyncedAt = Date.now();
      this.queue.retryCount = 0;
      this.queue.nextRetryAt = 0;
      this._saveQueue();
    }

    _scheduleRetry() {
      if (this.retryTimer) clearTimeout(this.retryTimer);
      const waitMs = Math.max(1000, (this.queue.nextRetryAt || Date.now() + 5000) - Date.now());
      this.retryTimer = setTimeout(() => {
        if (this.queue.dirty || this.queue.pendingSessionIds.length > 0) {
          this.pushNow();
        }
      }, waitMs);
    }

    /* ── Lifecycle Listeners (keepalive flush + online) ───────────────────── */
    _setupLifecycleListeners() {
      window.addEventListener('online', () => {
        if (this.queue.dirty || this.queue.pendingSessionIds.length > 0) {
          this.pushNow();
        } else {
          this._setStatus('synced');
        }
      });

      window.addEventListener('offline', () => {
        this._setStatus('offline');
      });

      const keepaliveFlush = () => {
        if (!this.queue.dirty || !navigator.onLine) return;
        this._keepalivePush();
      };

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') keepaliveFlush();
      });
      window.addEventListener('beforeunload', keepaliveFlush);
    }

    async _keepalivePush() {
      try {
        const cfg = window.STUDYPET_CONFIG;
        if (!cfg || !window.sb) return;
        const { data: { session } } = await window.sb.auth.getSession();
        if (!session?.access_token) return;

        const state = window.dataStore?.state;
        if (!state) return;

        const payload = {
          user_id: this.uid,
          state: state,
          schema_version: state.version || 1,
          client_updated_at: new Date(state.lastSaved || Date.now()).toISOString(),
          updated_at: new Date().toISOString()
        };

        fetch(`${cfg.SUPABASE_URL}/rest/v1/user_state?on_conflict=user_id`, {
          method: 'POST',
          keepalive: true,
          headers: {
            'Content-Type': 'application/json',
            'apikey': cfg.SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${session.access_token}`,
            'Prefer': 'resolution=merge-duplicates'
          },
          body: JSON.stringify(payload)
        }).catch(() => {});
      } catch (_) {
        // Best-effort flush on unload
      }
    }

    /* ── Local State Helpers ──────────────────────────────────────────────── */
    _applyStateLocally(newState) {
      if (!window.dataStore || !newState) return;
      this._suppressHook = true;
      try {
        window.dataStore.ensureSchemaIntegrity(newState);
        window.dataStore.state = newState;
        window.dataStore.saveStateImmediate(newState);
        if (window.app && typeof window.app.renderAll === 'function') {
          window.app.renderAll();
        }
      } finally {
        this._suppressHook = false;
      }
    }

    _readLegacyState() {
      try {
        const raw = localStorage.getItem(this.legacyKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.pet ? parsed : null;
      } catch (_) {
        return null;
      }
    }

    _hasRealData(state) {
      if (!state) return false;
      const sessions = Array.isArray(state.sessions) ? state.sessions.length : 0;
      const level = state.pet?.level || 1;
      const hatched = Boolean(state.pet?.isHatched);
      const onboarded = Boolean(state.user?.isOnboarded);
      const tasks = Array.isArray(state.tasks) ? state.tasks.length : 0;
      return sessions > 0 || hatched || level > 1 || onboarded || tasks > 1;
    }

    _unionSessionsById(localSessions = [], cloudSessions = []) {
      const map = new Map();
      for (const s of (Array.isArray(cloudSessions) ? cloudSessions : [])) {
        if (s && s.id) map.set(s.id, s);
      }
      for (const s of (Array.isArray(localSessions) ? localSessions : [])) {
        if (s && s.id) map.set(s.id, s);
      }
      return Array.from(map.values()).sort((a, b) => {
        const ta = new Date(a.completedAt || a.endedAt || a.date || 0).getTime();
        const tb = new Date(b.completedAt || b.endedAt || b.date || 0).getTime();
        return tb - ta;
      });
    }

    /* ── Modals: Migration & Conflict Resolution ──────────────────────────── */
    _askMigrationDialog(legacyState) {
      return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay active';
        overlay.style.zIndex = '9500';

        const card = document.createElement('div');
        card.className = 'modal-card';
        card.style.maxWidth = '440px';

        const lvl = legacyState.pet?.level || 1;
        const sessCount = Array.isArray(legacyState.sessions) ? legacyState.sessions.length : 0;

        card.innerHTML = `
          <h3 style="margin-top:0">☁️ Upload Existing Local Progress?</h3>
          <p style="line-height:1.5; margin-bottom:16px">
            Your cloud account is empty, and we found existing StudyPet progress on this device
            (<strong>Lv ${Number(lvl)}</strong> · <strong>${Number(sessCount)}</strong> focus sessions).
            Would you like to upload it to your account?
          </p>
          <p style="font-size:0.85rem; opacity:0.8; margin-bottom:18px">
            Your local Guest save will remain intact either way.
          </p>
          <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap">
            <button type="button" class="btn btn-outline" id="sp-mig-no">No, start fresh</button>
            <button type="button" class="btn btn-primary" id="sp-mig-yes">Yes, upload ▸</button>
          </div>
        `;

        overlay.appendChild(card);
        document.body.appendChild(overlay);

        const done = (val) => {
          overlay.remove();
          resolve(val);
        };
        card.querySelector('#sp-mig-yes').onclick = () => done(true);
        card.querySelector('#sp-mig-no').onclick  = () => done(false);
      });
    }

    _askConflictDialog(localState, localTs, cloudState, cloudTs) {
      return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay active';
        overlay.style.zIndex = '9500';

        const card = document.createElement('div');
        card.className = 'modal-card';
        card.style.maxWidth = '480px';

        const fmt = (ts) => (ts ? new Date(ts).toLocaleString() : 'Unknown');
        const lLvl = Number(localState.pet?.level || 1);
        const cLvl = Number(cloudState.pet?.level || 1);
        const lSess = Array.isArray(localState.sessions) ? localState.sessions.length : 0;
        const cSess = Array.isArray(cloudState.sessions) ? cloudState.sessions.length : 0;
        const lCoins = Number(localState.user?.coins || 0);
        const cCoins = Number(cloudState.user?.coins || 0);

        card.innerHTML = `
          <h3 style="margin-top:0">⚠️ Two Different Saves Found</h3>
          <p style="line-height:1.5; margin-bottom:12px">
            Your account has changes both on this device and in the cloud.
            Focus sessions from both sides will be merged safely. For pet, coins, and tasks, choose which version to keep:
          </p>
          <div style="display:grid; gap:10px; margin-bottom:16px">
            <div style="padding:10px; border-radius:8px; border:1px solid var(--color-border, #ccc)">
              <strong>💻 This device</strong><br>
              Lv ${lLvl} · ${lCoins} coins · ${lSess} sessions<br>
              <small>Saved: ${this._escapeHTML(fmt(localTs))}</small>
            </div>
            <div style="padding:10px; border-radius:8px; border:1px solid var(--color-border, #ccc)">
              <strong>☁️ Cloud</strong><br>
              Lv ${cLvl} · ${cCoins} coins · ${cSess} sessions<br>
              <small>Saved: ${this._escapeHTML(fmt(cloudTs))}</small>
            </div>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap">
            <button type="button" class="btn btn-outline" id="sp-conf-cloud">Keep cloud</button>
            <button type="button" class="btn btn-primary" id="sp-conf-local">Keep this device ▸</button>
          </div>
        `;

        overlay.appendChild(card);
        document.body.appendChild(overlay);

        const done = (val) => {
          overlay.remove();
          resolve(val);
        };
        card.querySelector('#sp-conf-local').onclick = () => done('local');
        card.querySelector('#sp-conf-cloud').onclick = () => done('cloud');
      });
    }

    /* ── Top Bar Status Pill ──────────────────────────────────────────────── */
    _renderStatusPill() {
      if (document.getElementById('sp-cloud-status-pill')) return;
      const actions = document.querySelector('.top-bar-actions');
      if (!actions) return;

      const pill = document.createElement('button');
      pill.id = 'sp-cloud-status-pill';
      pill.type = 'button';
      pill.className = 'currency-pill';
      pill.style.cursor = 'pointer';
      pill.style.fontSize = '0.8rem';
      pill.title = 'Cloud sync status';
      pill.addEventListener('click', () => {
        if (this.status === 'error' || this.status === 'offline' || this.queue.dirty) {
          this.pushNow();
        }
      });

      const soundBtn = document.getElementById('header-sound-btn');
      if (soundBtn && soundBtn.parentNode === actions) {
        actions.insertBefore(pill, soundBtn);
      } else {
        actions.appendChild(pill);
      }
      this._updateStatusPill();
    }

    _setStatus(status) {
      this.status = status;
      this._updateStatusPill();
    }

    _updateStatusPill() {
      const pill = document.getElementById('sp-cloud-status-pill');
      if (!pill) return;
      const labels = {
        synced:  '☁️ Synced',
        syncing: '⏳ Syncing…',
        offline: '📴 Offline — will sync later',
        error:   '⚠️ Sync error (click to retry)'
      };
      pill.textContent = labels[this.status] || labels.synced;
    }

    /* ── Logout helper ────────────────────────────────────────────────────── */
    async logout() {
      if (this.queue.dirty || this.queue.pendingSessionIds.length > 0) {
        await this.pushNow();
      }
      if (window.sb) {
        await window.sb.auth.signOut();
      }
      location.reload();
    }

    _escapeHTML(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
  }

  window.CloudSync = CloudSync;
})();
