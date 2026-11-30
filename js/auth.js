/**
 * STUDYPET v2 — AuthManager
 * Handles all authentication UI and session management.
 * Renders inside #auth-root BEFORE any app scripts are loaded.
 *
 * Calls window.bootStudyPet(uid) when auth is resolved:
 *   uid = string UUID  → authenticated user
 *   uid = null         → guest mode
 *
 * Does NOT depend on any app globals (dataStore, app, etc.).
 * window.sb and window.SUPABASE_AVAILABLE must be set by supabase-client.js first.
 */

class AuthManager {
  constructor() {
    this.authRoot   = document.getElementById('auth-root');
    this.panel      = 'login';   // 'login'|'signup'|'reset'|'recovery'|'check-inbox'
    this.isFileProt = window.location.protocol === 'file:';
    this.pendingEmail = '';      // stored for "resend" in check-inbox panel
    this._bootCalled  = false;

    // English string constants (§15.5)
    this.S = {
      errInvalid:  'Invalid email or password.',
      errNetwork:  'Network error. Please try again.',
      errWeak:     'Password must be at least 8 characters.',
      errExists:   'This email is already registered.',
      errMismatch: 'Passwords do not match.',
      errHandle:   'Username must be 3–20 characters: lowercase letters, numbers, underscores only.',
      errExpired:  'This reset link has expired. Please request a new one.',
      errGeneric:  'Something went wrong. Please try again.',
      fileWarn:    'Password reset links require HTTP hosting (e.g. VS Code Live Server). Email login and Guest mode still work from file://.',
      guestBanner: 'Guest mode: progress is only saved on this device. Create an account to back it up.',
    };
  }

  /* ── Entry point ──────────────────────────────────────────────────────── */
  async init() {
    // 1. Check for password recovery token in URL hash (must be first)
    if (this._detectRecoveryToken()) {
      await this._handleRecoveryToken();
      return;
    }

    // 2. Check for existing valid session
    if (window.SUPABASE_AVAILABLE && window.sb) {
      try {
        const { data: { session }, error } = await window.sb.auth.getSession();
        if (session && !error) {
          this._proceed(session.user.id);
          return;
        }
      } catch (e) {
        console.warn('[StudyPet Auth] getSession error:', e.message);
      }
    }

    // 3. No session → show login screen
    this._render();

    // 4. Listen for cross-tab sign-out
    if (window.SUPABASE_AVAILABLE && window.sb) {
      window.sb.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT' && !this._bootCalled) {
          // Another tab signed out; stay on login screen
          this.panel = 'login';
          this._render();
        }
      });
    }
  }

  /* ── Recovery token detection ─────────────────────────────────────────── */
  _detectRecoveryToken() {
    const hash = window.location.hash;
    return hash.includes('type=recovery') || hash.includes('type=signup');
  }

  async _handleRecoveryToken() {
    if (!window.SUPABASE_AVAILABLE || !window.sb) {
      this._render();
      return;
    }
    // Supabase JS processes the hash fragment automatically on getSession()
    try {
      const { data: { session } } = await window.sb.auth.getSession();
      // Clear hash to prevent token reuse / bookmarking
      if (history.replaceState) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      if (session) {
        // Check if this is a recovery (password reset) or email confirmation
        const params = new URLSearchParams(window.location.hash.slice(1));
        const type = params.get('type') || '';
        // For 'signup' type (email confirm), just proceed normally
        if (type === 'signup') {
          this._proceed(session.user.id);
          return;
        }
        // For 'recovery' type, show the new-password form
        this.panel = 'recovery';
        this._render();
        return;
      }
    } catch (e) {
      console.warn('[StudyPet Auth] Recovery token error:', e.message);
    }
    // Token expired or invalid → show login with error message
    this.panel = 'login';
    this._render();
    setTimeout(() => this._showError(this.S.errExpired), 100);
  }

  /* ── Proceed to boot ──────────────────────────────────────────────────── */
  _proceed(uid) {
    if (this._bootCalled) return;
    this._bootCalled = true;
    if (typeof window.bootStudyPet === 'function') {
      window.bootStudyPet(uid);
    } else {
      console.error('[StudyPet Auth] window.bootStudyPet not defined. Is boot.js loaded?');
    }
  }

  /* ── Render ───────────────────────────────────────────────────────────── */
  _render() {
    if (!this.authRoot) return;
    this.authRoot.innerHTML = this._buildScreen();
    this._attachListeners();
    this._startParallax();
  }

  _buildScreen() {
    // Generate a stable set of star positions (not random on re-render)
    const stars = [
      [8,12,0.3,2.1],[15,45,0.7,3.0],[22,8,0.5,2.5],[30,70,0.4,1.8],
      [45,20,0.9,2.7],[52,55,0.6,3.2],[60,10,0.3,1.9],[68,80,0.8,2.3],
      [75,35,0.5,2.8],[82,15,0.7,1.6],[88,60,0.4,3.1],[92,42,0.6,2.4]
    ].map(([l,t,del,dur]) =>
      `<div class="sp-star" style="left:${l}%;top:${t}%;animation-delay:${del}s;animation-duration:${dur}s">✦</div>`
    ).join('');

    return `
      <div class="sp-auth-screen" id="sp-auth-screen" role="main">
        ${stars}

        <!-- Left scene -->
        <div class="sp-scene-left" aria-hidden="true">
          <div class="sp-scene-window">
            <div class="sp-moon">🌙</div>
            <div class="sp-castle">🏰</div>
          </div>
          <div class="sp-lantern">🏮</div>
          <div class="sp-scene-cat-left">
            <div class="sp-wizard-cat">🐱</div>
            <div class="sp-crystal-ball">🔮</div>
          </div>
        </div>

        <!-- Center: logo + panel -->
        <div class="sp-auth-center">
          <div class="sp-cat-peek" aria-hidden="true">
            <span class="sp-zzz sp-zzz-1">z</span>
            <span class="sp-zzz sp-zzz-2">Z</span>
            😺
          </div>

          <div class="sp-auth-logo" aria-label="StudyPet">
            <span class="sp-logo-text">StudyPet</span>
            <span class="sp-logo-paw" aria-hidden="true">🐾</span>
            <div class="sp-logo-ring" aria-hidden="true"></div>
          </div>

          <div class="sp-auth-panel" id="sp-auth-panel">
            ${this._buildPanel()}
          </div>
        </div>

        <!-- Right scene -->
        <div class="sp-scene-right" aria-hidden="true">
          <div class="sp-paw-banner">🐾</div>
          <div class="sp-cauldron">🫧</div>
          <div class="sp-open-book">📖</div>
        </div>
      </div>`;
  }

  _buildPanel() {
    switch (this.panel) {
      case 'signup':      return this._buildSignupPanel();
      case 'reset':       return this._buildResetPanel();
      case 'recovery':    return this._buildRecoveryPanel();
      case 'check-inbox': return this._buildCheckInboxPanel();
      default:            return this._buildLoginPanel();
    }
  }

  /* ── Login panel ──────────────────────────────────────────────────────── */
  _buildLoginPanel() {
    const noCloud = !window.SUPABASE_AVAILABLE;
    const googleBtn = (window.STUDYPET_CONFIG?.FEATURES?.googleLogin && !this.isFileProt) ? `
      <button type="button" class="sp-btn-google" id="sp-google-btn">
        <span class="sp-google-icon" aria-hidden="true">G</span>
        Log In with Google
      </button>` : '';

    return `
      <form id="sp-login-form" class="sp-auth-form" autocomplete="on" novalidate>
        <div class="sp-panel-error" id="sp-panel-error" role="alert" aria-live="polite"></div>
        ${noCloud ? `<div class="sp-protocol-warning">☁️ Cloud unavailable. You can continue as Guest to use local data.</div>` : ''}

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-email">
            <span class="sp-input-icon" aria-hidden="true">✉️</span> Email
          </label>
          <input class="sp-input" type="email" id="sp-email" name="email"
            autocomplete="email" placeholder="scholar@example.com"
            ${noCloud ? 'disabled' : ''} required>
        </div>

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-password">
            <span class="sp-input-icon" aria-hidden="true">🔒</span> Password
          </label>
          <div class="sp-input-wrapper">
            <input class="sp-input" type="password" id="sp-password" name="password"
              autocomplete="current-password" placeholder="••••••••"
              ${noCloud ? 'disabled' : ''} required>
            <button type="button" class="sp-eye-btn" id="sp-eye-btn" aria-label="Show password" tabindex="-1">👁️</button>
          </div>
        </div>

        <div class="sp-remember-row">
          <label class="sp-checkbox-label">
            <input type="checkbox" id="sp-remember-me" name="remember" checked>
            <span>Remember Me</span>
          </label>
          <button type="button" class="sp-link" id="sp-forgot-link">Forgot Password?</button>
        </div>

        <button type="submit" class="sp-btn-primary" id="sp-login-btn" ${noCloud ? 'disabled' : ''}>
          Log In ▸
        </button>

        <div class="sp-auth-divider"><span>or</span></div>
        ${googleBtn}
        <button type="button" class="sp-btn-guest" id="sp-guest-btn">Continue as Guest</button>

        <p class="sp-auth-footer">
          Don't have an account?
          <button type="button" class="sp-link" id="sp-signup-link">Sign Up Now! ›</button>
        </p>
      </form>`;
  }

  /* ── Sign-up panel ────────────────────────────────────────────────────── */
  _buildSignupPanel() {
    return `
      <form id="sp-signup-form" class="sp-auth-form" autocomplete="on" novalidate>
        <div class="sp-panel-error" id="sp-panel-error" role="alert" aria-live="polite"></div>

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-username">
            <span class="sp-input-icon" aria-hidden="true">🎓</span> Scholar username
          </label>
          <input class="sp-input" type="text" id="sp-username" name="username"
            autocomplete="username" placeholder="cozy_scholar" required
            minlength="3" maxlength="20" pattern="[a-z0-9_]{3,20}">
          <div class="sp-input-hint">3–20 chars · lowercase letters, numbers, underscores</div>
        </div>

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-email">
            <span class="sp-input-icon" aria-hidden="true">✉️</span> Email
          </label>
          <input class="sp-input" type="email" id="sp-email" name="email"
            autocomplete="email" placeholder="scholar@example.com" required>
        </div>

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-password">
            <span class="sp-input-icon" aria-hidden="true">🔒</span> Password
          </label>
          <div class="sp-input-wrapper">
            <input class="sp-input" type="password" id="sp-password" name="password"
              autocomplete="new-password" placeholder="At least 8 characters" required minlength="8">
            <button type="button" class="sp-eye-btn" id="sp-eye-btn" aria-label="Show password" tabindex="-1">👁️</button>
          </div>
        </div>

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-confirm-password">
            <span class="sp-input-icon" aria-hidden="true">🔒</span> Confirm password
          </label>
          <input class="sp-input" type="password" id="sp-confirm-password"
            autocomplete="new-password" placeholder="••••••••" required>
        </div>

        <button type="submit" class="sp-btn-primary" id="sp-signup-btn">Create Account ▸</button>

        <p class="sp-auth-footer">
          Already have an account?
          <button type="button" class="sp-link" id="sp-login-link">Log In</button>
        </p>
      </form>`;
  }

  /* ── Forgot-password panel ────────────────────────────────────────────── */
  _buildResetPanel() {
    return `
      <form id="sp-reset-form" class="sp-auth-form" novalidate>
        <h3 class="sp-panel-title">Reset your password</h3>
        <div class="sp-panel-error"   id="sp-panel-error"   role="alert" aria-live="polite"></div>
        <div class="sp-panel-success" id="sp-panel-success" aria-live="polite"></div>

        ${this.isFileProt ? `<div class="sp-protocol-warning">${this.S.fileWarn}</div>` : ''}

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-email">
            <span class="sp-input-icon" aria-hidden="true">✉️</span> Email
          </label>
          <input class="sp-input" type="email" id="sp-email" name="email"
            autocomplete="email" placeholder="scholar@example.com" required
            ${this.isFileProt ? 'disabled' : ''}>
        </div>

        <button type="submit" class="sp-btn-primary" id="sp-reset-btn"
          ${this.isFileProt ? 'disabled' : ''}>
          Send Reset Link ▸
        </button>

        <p class="sp-auth-footer">
          <button type="button" class="sp-link" id="sp-back-login">← Back to Login</button>
        </p>
      </form>`;
  }

  /* ── New-password panel (after clicking reset link) ───────────────────── */
  _buildRecoveryPanel() {
    return `
      <form id="sp-recovery-form" class="sp-auth-form" novalidate>
        <h3 class="sp-panel-title">🔐 Set a New Password</h3>
        <div class="sp-panel-error" id="sp-panel-error" role="alert" aria-live="polite"></div>

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-new-password">
            <span class="sp-input-icon" aria-hidden="true">🔒</span> New password
          </label>
          <div class="sp-input-wrapper">
            <input class="sp-input" type="password" id="sp-new-password"
              autocomplete="new-password" placeholder="At least 8 characters" required minlength="8">
            <button type="button" class="sp-eye-btn" id="sp-eye-btn" aria-label="Show password" tabindex="-1">👁️</button>
          </div>
        </div>

        <div class="sp-input-group">
          <label class="sp-input-label" for="sp-confirm-new-password">
            <span class="sp-input-icon" aria-hidden="true">🔒</span> Confirm new password
          </label>
          <input class="sp-input" type="password" id="sp-confirm-new-password"
            autocomplete="new-password" placeholder="••••••••" required>
        </div>

        <div class="sp-panel-hint">Password must be at least 8 characters.</div>

        <button type="submit" class="sp-btn-primary" id="sp-recovery-btn">Set New Password ▸</button>
      </form>`;
  }

  /* ── Check-inbox panel ────────────────────────────────────────────────── */
  _buildCheckInboxPanel() {
    return `
      <div class="sp-auth-form sp-check-inbox">
        <div class="sp-check-inbox-icon" aria-hidden="true">📬</div>
        <h3 class="sp-panel-title">Check your inbox!</h3>
        <p class="sp-panel-text">
          A confirmation link has been sent to <strong>${this._escapeHTML(this.pendingEmail)}</strong>.<br>
          Click it to activate your account and log in.
        </p>
        <div class="sp-panel-success" id="sp-panel-success" aria-live="polite" style="display:none"></div>
        <button type="button" class="sp-btn-primary" id="sp-resend-btn">Resend Email</button>
        <p class="sp-auth-footer">
          <button type="button" class="sp-link" id="sp-back-login">← Back to Login</button>
        </p>
      </div>`;
  }

  /* ── Event listeners ──────────────────────────────────────────────────── */
  _attachListeners() {
    const $ = (id) => document.getElementById(id);

    // Eye toggle (show/hide password)
    const eyeBtn = $('sp-eye-btn');
    if (eyeBtn) {
      eyeBtn.addEventListener('click', () => {
        const pwd = $('sp-password') || $('sp-new-password');
        if (!pwd) return;
        const show = pwd.type === 'password';
        pwd.type = show ? 'text' : 'password';
        eyeBtn.textContent = show ? '🙈' : '👁️';
        eyeBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    }

    // Panel-specific forms
    const loginForm    = $('sp-login-form');
    const signupForm   = $('sp-signup-form');
    const resetForm    = $('sp-reset-form');
    const recoveryForm = $('sp-recovery-form');

    if (loginForm)    loginForm.addEventListener('submit',    (e) => { e.preventDefault(); this._handleLogin(); });
    if (signupForm)   signupForm.addEventListener('submit',   (e) => { e.preventDefault(); this._handleSignup(); });
    if (resetForm)    resetForm.addEventListener('submit',    (e) => { e.preventDefault(); this._handleReset(); });
    if (recoveryForm) recoveryForm.addEventListener('submit', (e) => { e.preventDefault(); this._handleRecovery(); });

    // Navigation links
    const nav = {
      'sp-signup-link': () => { this.panel = 'signup';  this._render(); },
      'sp-login-link':  () => { this.panel = 'login';   this._render(); },
      'sp-forgot-link': () => { this.panel = 'reset';   this._render(); },
      'sp-back-login':  () => { this.panel = 'login';   this._render(); },
      'sp-guest-btn':   () => this._handleGuest(),
      'sp-google-btn':  () => this._handleGoogle(),
      'sp-resend-btn':  () => this._handleResend(),
    };
    Object.entries(nav).forEach(([id, fn]) => {
      const el = $(id);
      if (el) el.addEventListener('click', fn);
    });

    // Keyboard: Escape closes subpanels
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && (this.panel === 'reset' || this.panel === 'recovery')) {
        this.panel = 'login';
        this._render();
      }
    }, { once: true });
  }

  /* ── Login ────────────────────────────────────────────────────────────── */
  async _handleLogin() {
    const email    = this._val('sp-email');
    const password = this._val('sp-password');
    const remember = document.getElementById('sp-remember-me')?.checked !== false;

    this._clearError();
    if (!email || !password) { this._showError(this.S.errInvalid); return; }

    this._setLoading(true, 'sp-login-btn', 'Logging in…');

    // Recreate Supabase client with correct storage adapter BEFORE sign-in
    if (window.SUPABASE_AVAILABLE && window.createSbClient) {
      window.sb = window.createSbClient(remember ? localStorage : sessionStorage);
    }

    try {
      const { data, error } = await window.sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      this._proceed(data.user.id);
    } catch (err) {
      this._setLoading(false, 'sp-login-btn', 'Log In ▸');
      this._showError(this._mapError(err));
      this._shakePanel();
    }
  }

  /* ── Sign-up ──────────────────────────────────────────────────────────── */
  async _handleSignup() {
    const username = this._val('sp-username');
    const email    = this._val('sp-email');
    const password = this._val('sp-password');
    const confirm  = this._val('sp-confirm-password');

    this._clearError();

    // Client-side validation first (no network call)
    if (!/^[a-z0-9_]{3,20}$/.test(username)) { this._showError(this.S.errHandle);   return; }
    if (password.length < 8)                  { this._showError(this.S.errWeak);    return; }
    if (password !== confirm)                 { this._showError(this.S.errMismatch); return; }

    this._setLoading(true, 'sp-signup-btn', 'Creating account…');

    // Sign-up always uses localStorage (new users → "remember me" on by default)
    if (window.SUPABASE_AVAILABLE && window.createSbClient) {
      window.sb = window.createSbClient(localStorage);
    }

    try {
      const { data, error } = await window.sb.auth.signUp({
        email,
        password,
        options: { data: { username } }
      });
      if (error) throw error;

      if (data.session) {
        // Email confirmation disabled → immediate login
        this._proceed(data.user.id);
      } else {
        // Email confirmation enabled → show check-inbox panel
        this.pendingEmail = email;
        this.panel = 'check-inbox';
        this._render();
      }
    } catch (err) {
      this._setLoading(false, 'sp-signup-btn', 'Create Account ▸');
      this._showError(this._mapError(err));
      this._shakePanel();
    }
  }

  /* ── Forgot password ──────────────────────────────────────────────────── */
  async _handleReset() {
    if (this.isFileProt) return;
    const email = this._val('sp-email');
    this._clearError();
    if (!email) return;

    this._setLoading(true, 'sp-reset-btn', 'Sending…');

    try {
      const redirectTo = window.location.origin + window.location.pathname;
      await window.sb.auth.resetPasswordForEmail(email, { redirectTo });
      // Always show neutral message (no email enumeration)
      const success = document.getElementById('sp-panel-success');
      if (success) {
        success.textContent = 'If this email is registered, a reset link has been sent. Check your inbox.';
        success.classList.add('visible');
      }
    } catch (err) {
      this._showError(this._mapError(err));
    } finally {
      this._setLoading(false, 'sp-reset-btn', 'Send Reset Link ▸');
    }
  }

  /* ── New password (after reset link) ─────────────────────────────────── */
  async _handleRecovery() {
    const pwd     = this._val('sp-new-password');
    const confirm = this._val('sp-confirm-new-password');
    this._clearError();

    if (pwd.length < 8)      { this._showError(this.S.errWeak);    return; }
    if (pwd !== confirm)     { this._showError(this.S.errMismatch); return; }

    this._setLoading(true, 'sp-recovery-btn', 'Saving…');

    try {
      const { data, error } = await window.sb.auth.updateUser({ password: pwd });
      if (error) throw error;
      // Success → auto-login (recovery session is now full session)
      await new Promise(r => setTimeout(r, 1200)); // brief "success" pause
      this._proceed(data.user.id);
    } catch (err) {
      this._setLoading(false, 'sp-recovery-btn', 'Set New Password ▸');
      const msg = (err.message || '').toLowerCase().includes('expired')
        ? this.S.errExpired
        : this._mapError(err);
      this._showError(msg);
    }
  }

  /* ── Resend confirmation email ────────────────────────────────────────── */
  async _handleResend() {
    if (!this.pendingEmail) return;
    const btn = document.getElementById('sp-resend-btn');
    if (btn) { btn.textContent = 'Sending…'; btn.disabled = true; }

    try {
      await window.sb.auth.resend({ type: 'signup', email: this.pendingEmail });
      const s = document.getElementById('sp-panel-success');
      if (s) { s.textContent = 'Email resent! Check your inbox.'; s.style.display = ''; s.classList.add('visible'); }
    } catch (_) {
      /* silently ignore — Supabase rate-limits resend internally */
    } finally {
      setTimeout(() => {
        if (btn) { btn.textContent = 'Resend Email'; btn.disabled = false; }
      }, 15000);  // 15 s cooldown in UI
    }
  }

  /* ── Google OAuth ─────────────────────────────────────────────────────── */
  async _handleGoogle() {
    if (!window.SUPABASE_AVAILABLE || !window.sb) return;
    try {
      await window.sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      // Page will navigate away; auth is handled on return via detectRecoveryToken / onAuthStateChange
    } catch (err) {
      this._showError(this._mapError(err));
    }
  }

  /* ── Guest mode ───────────────────────────────────────────────────────── */
  _handleGuest() {
    this._proceed(null);  // null UID → guest mode → STORAGE_KEY = 'studypet-save-v1'
  }

  /* ── Helpers ──────────────────────────────────────────────────────────── */
  _val(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  _showError(msg) {
    const el = document.getElementById('sp-panel-error');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
  }

  _clearError() {
    const el = document.getElementById('sp-panel-error');
    if (el) { el.textContent = ''; el.classList.remove('visible'); }
  }

  _setLoading(on, btnId, label) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.disabled = on;
    btn.textContent = label;
    btn.classList.toggle('sp-btn-loading', on);
  }

  _shakePanel() {
    const panel = document.getElementById('sp-auth-panel');
    if (!panel) return;
    panel.classList.remove('sp-shake');
    void panel.offsetWidth; // reflow to restart animation
    panel.classList.add('sp-shake');
    panel.addEventListener('animationend', () => panel.classList.remove('sp-shake'), { once: true });
  }

  _mapError(err) {
    const msg = (err?.message || '').toLowerCase();
    if (msg.includes('invalid login') || msg.includes('invalid credentials') || msg.includes('email not confirmed')) return this.S.errInvalid;
    if (msg.includes('already registered') || msg.includes('user already')) return this.S.errExists;
    if (msg.includes('password should be') || msg.includes('weak password')) return this.S.errWeak;
    if (msg.includes('network') || msg.includes('fetch') || msg.includes('failed to fetch')) return this.S.errNetwork;
    if (msg.includes('expired') || msg.includes('invalid token')) return this.S.errExpired;
    return this.S.errGeneric;
  }

  _escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── Ambient parallax (desktop only) ─────────────────────────────────── */
  _startParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const left  = document.querySelector('.sp-scene-left');
    const right = document.querySelector('.sp-scene-right');
    if (!left || !right) return;

    const screen = document.getElementById('sp-auth-screen');
    screen?.addEventListener('mousemove', (e) => {
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;  // -1 to 1
      const dy = (e.clientY - cy) / cy;
      const MAX = 6; // px
      left.style.transform  = `translate(${-dx * MAX}px, ${-dy * MAX * 0.5}px)`;
      right.style.transform = `translate(${dx  * MAX}px, ${-dy * MAX * 0.5}px)`;
    }, { passive: true });
  }
}

// AuthManager is instantiated by boot.js, not auto-started here.
// This allows boot.js to show the loading screen first, then ask auth to resolve.
window.AuthManager = AuthManager;
