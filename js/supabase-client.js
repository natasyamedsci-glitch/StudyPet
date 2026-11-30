/**
 * STUDYPET v2 — Supabase Client Factory
 *
 * Creates window.sb using the correct localStorage/sessionStorage adapter.
 * The adapter determines whether the session persists across browser restarts
 * (Remember Me). It must be chosen BEFORE sign-in so the token lands in the
 * right place. Auth.js calls window.createSbClient(storage) right before
 * calling signInWithPassword.
 *
 * Exports:
 *   window.sb                  — active Supabase client (or null if unavailable)
 *   window.SUPABASE_AVAILABLE  — boolean
 *   window.createSbClient(s)   — factory: create/recreate client with storage s
 */

(function () {
  'use strict';

  // ── 1. Guard: Supabase CDN must have loaded ──────────────────────────────
  if (window.__SUPABASE_LOAD_FAILED || typeof supabase === 'undefined') {
    console.warn('[StudyPet] Supabase CDN failed to load. Cloud features disabled.');
    window.sb = null;
    window.SUPABASE_AVAILABLE = false;
    return;
  }

  // ── 2. Guard: config must be present and filled in ───────────────────────
  var cfg = window.STUDYPET_CONFIG;
  if (!cfg || !cfg.SUPABASE_URL || cfg.SUPABASE_URL.indexOf('YOUR-PROJECT') !== -1) {
    console.warn('[StudyPet] Supabase not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js.');
    window.sb = null;
    window.SUPABASE_AVAILABLE = false;
    return;
  }

  // ── 3. Factory function ───────────────────────────────────────────────────
  /**
   * Create a Supabase client with the given Web Storage adapter.
   * Pass localStorage for "Remember Me", sessionStorage for "this tab only".
   * @param {Storage} storageAdapter
   * @returns {SupabaseClient}
   */
  window.createSbClient = function (storageAdapter) {
    return supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: {
        storage: storageAdapter || localStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true  // needed to process recovery/OAuth tokens in URL hash
      }
    });
  };

  // ── 4. Detect which storage holds an existing session token ───────────────
  // Supabase v2 stores the token at: sb-{projectRef}-auth-token
  var projectRef = (cfg.SUPABASE_URL.match(/\/\/([^.]+)\.supabase/) || [])[1] || '';
  var tokenKey = 'sb-' + projectRef + '-auth-token';

  var detectedStorage = null;
  try {
    if (localStorage.getItem(tokenKey)) {
      detectedStorage = localStorage;    // returning user: Remember Me was checked
    } else if (sessionStorage.getItem(tokenKey)) {
      detectedStorage = sessionStorage;  // returning user: Remember Me was unchecked
    }
  } catch (e) {
    // localStorage/sessionStorage access can throw in certain browser security modes
    console.warn('[StudyPet] Storage access error:', e.message);
  }

  // ── 5. Create the initial client ──────────────────────────────────────────
  // For returning users: use the same storage that holds their token.
  // For new users: default to localStorage; auth.js will recreate before sign-in.
  window.sb = window.createSbClient(detectedStorage || localStorage);
  window.SUPABASE_AVAILABLE = true;

  // Expose which storage was detected so auth.js can skip recreation for
  // auto-login (returning user) paths.
  window.__SP_DETECTED_STORAGE = detectedStorage;

  console.log('[StudyPet] Supabase client ready.',
    detectedStorage ? 'Existing session found in ' + (detectedStorage === localStorage ? 'localStorage' : 'sessionStorage') + '.'
                    : 'No existing session.');
})();
