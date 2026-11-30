/**
 * STUDYPET v2 — Boot Gate & Loading Screen Controller
 *
 * Responsibilities:
 * 1. Show the loading screen while AuthManager resolves the session.
 * 2. If no session, let AuthManager render #auth-root (login screen).
 * 3. Once auth resolves (uid string or null for guest), set window.__STUDYPET_UID,
 *    show the loading screen with real progress, and inject the 13 original app
 *    scripts sequentially in their exact original dependency order.
 * 4. Guarantee single initialization of StudyPetApp.
 * 5. Initialize CloudSync (for authenticated users) or Guest banner (for guests).
 * 6. Inject js/magic-cursor.js last, reveal #app-root, and fade out loading screen.
 */

(function () {
  'use strict';

  const APP_SCRIPTS = [
    'js/audio.js',
    'js/storage.js',
    'js/pet-renderer.js',
    'js/pet.js',
    'js/timer.js',
    'js/tasks.js',
    'js/calendar.js',
    'js/shop.js',
    'js/quests.js',
    'js/future-me.js',
    'js/stats.js',
    'js/settings.js',
    'js/app.js'
  ];

  const LOADING_TIPS = [
    "Little steps, big dreams. You're doing great! ♡",
    'Take a break. Grow your pet, grow yourself.',
    'Small steps today, big results tomorrow.',
    'Your companion is cheering for you!'
  ];

  let loadingEl = null;
  let tipInterval = null;
  let slowTimer = null;
  let currentProgress = 0;
  let targetProgress = 0;
  let rafId = null;
  let bootStartedAt = 0;
  let booted = false;

  /* ── Loading Screen UI ─────────────────────────────────────────────────── */
  function createLoadingScreen() {
    if (loadingEl) return loadingEl;

    const stars = [
      [10, 14, 0.2, 2.2], [18, 52, 0.6, 2.9], [28, 12, 0.4, 2.4],
      [72, 16, 0.5, 2.1], [82, 48, 0.9, 2.7], [88, 22, 0.3, 2.5]
    ].map(([l, t, del, dur]) =>
      `<div class="sp-loading-star" style="left:${l}%;top:${t}%;animation-delay:${del}s;animation-duration:${dur}s">✦</div>`
    ).join('');

    const el = document.createElement('div');
    el.id = 'sp-loading-screen';
    el.className = 'sp-loading-screen';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      ${stars}
      <div class="sp-loading-side sp-loading-side-left" aria-hidden="true">
        <div class="sp-side-parchment">🐾<br>Learn<br>Play<br>Grow<br>Together ♡</div>
        <div>🔮</div>
      </div>

      <div class="sp-loading-logo">
        <span class="sp-loading-logo-text">StudyPet</span>
        <span class="sp-loading-logo-paw" aria-hidden="true">🐾</span>
      </div>

      <div class="sp-loading-hero" aria-hidden="true">
        <div class="sp-loading-orbit"></div>
        <div class="sp-loading-zzz-container">
          <span class="sp-loading-zzz">z</span>
          <span class="sp-loading-zzz">Z</span>
          <span class="sp-loading-zzz">Z</span>
        </div>
        <div class="sp-loading-cat">🐱</div>
        <div class="sp-loading-books">📚</div>
      </div>

      <div class="sp-progress-container">
        <div class="sp-progress-track">
          <div class="sp-progress-fill" id="sp-progress-fill" style="width: 5%">
            <span class="sp-progress-paw" aria-hidden="true">🐾</span>
          </div>
        </div>
      </div>

      <div class="sp-loading-text">
        <span class="sp-loading-text-sparkle" aria-hidden="true">✦</span>
        <span>Loading…</span>
        <span class="sp-loading-text-sparkle" aria-hidden="true">✦</span>
      </div>

      <div class="sp-loading-tip" id="sp-loading-tip">${LOADING_TIPS[0]}</div>

      <div class="sp-loading-slow" id="sp-loading-slow">
        <p>This is taking longer than usual.</p>
        <div class="sp-loading-slow-btns">
          <button type="button" class="sp-loading-slow-btn" id="sp-slow-retry">Retry</button>
          <button type="button" class="sp-loading-slow-btn" id="sp-slow-offline">Continue offline</button>
        </div>
      </div>

      <div class="sp-loading-side sp-loading-side-right" aria-hidden="true">
        <div class="sp-side-parchment">☑ Learn<br>☑ Play<br>☑ Grow Together</div>
        <div>⏳</div>
      </div>

      <div class="sp-loading-clouds" aria-hidden="true"></div>
    `;

    document.body.appendChild(el);
    loadingEl = el;
    startTipRotation();
    return el;
  }

  function startTipRotation() {
    if (tipInterval) clearInterval(tipInterval);
    let idx = 0;
    tipInterval = setInterval(() => {
      const tipEl = document.getElementById('sp-loading-tip');
      if (!tipEl) return;
      tipEl.classList.add('sp-tip-fade');
      setTimeout(() => {
        idx = (idx + 1) % LOADING_TIPS.length;
        tipEl.textContent = LOADING_TIPS[idx];
        tipEl.classList.remove('sp-tip-fade');
      }, 300);
    }, 3000);
  }

  function setProgress(pct) {
    targetProgress = Math.max(targetProgress, Math.min(100, pct));
    if (!rafId) {
      const step = () => {
        if (currentProgress < targetProgress) {
          currentProgress += Math.max(0.5, (targetProgress - currentProgress) * 0.18);
          if (targetProgress - currentProgress < 0.4) currentProgress = targetProgress;
          const fill = document.getElementById('sp-progress-fill');
          if (fill) fill.style.width = currentProgress.toFixed(1) + '%';
          rafId = requestAnimationFrame(step);
        } else {
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(step);
    }
  }

  function showLoadingScreen() {
    createLoadingScreen();
    loadingEl.style.display = 'flex';
    loadingEl.classList.remove('sp-fade-out');
  }

  function hideLoadingScreen() {
    if (tipInterval) { clearInterval(tipInterval); tipInterval = null; }
    if (slowTimer)   { clearTimeout(slowTimer);    slowTimer = null; }
    if (rafId)       { cancelAnimationFrame(rafId); rafId = null; }
    if (!loadingEl) return;
    loadingEl.classList.add('sp-fade-out');
    setTimeout(() => {
      if (loadingEl) loadingEl.style.display = 'none';
    }, 320);
  }

  /* ── Sequential Script Injection ───────────────────────────────────────── */
  function injectScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load script: ' + src));
      document.body.appendChild(s);
    });
  }

  async function injectScriptsSequentially(list, startPct, endPct) {
    for (let i = 0; i < list.length; i++) {
      await injectScript(list[i]);
      const pct = startPct + ((i + 1) / list.length) * (endPct - startPct);
      setProgress(pct);
    }
  }

  /* ── Guest Mode Banner ─────────────────────────────────────────────────── */
  function renderGuestBanner() {
    if (document.getElementById('sp-guest-banner')) return;
    const mainWrapper = document.querySelector('.main-wrapper');
    if (!mainWrapper) return;

    const banner = document.createElement('div');
    banner.id = 'sp-guest-banner';
    banner.className = 'sp-guest-banner';

    const text = document.createElement('span');
    text.textContent = 'Guest mode: progress is only saved on this device. Create an account to back it up.';

    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'sp-guest-banner-link';
    link.textContent = 'Sign Up / Log In';
    link.addEventListener('click', () => {
      location.reload();
    });

    banner.appendChild(text);
    banner.appendChild(link);

    const contentArea = document.getElementById('view-container');
    if (contentArea && contentArea.parentNode === mainWrapper) {
      mainWrapper.insertBefore(banner, contentArea);
    } else {
      mainWrapper.prepend(banner);
    }
  }

  /* ── Reveal App UI ─────────────────────────────────────────────────────── */
  function revealApp() {
    const authRoot = document.getElementById('auth-root');
    if (authRoot) {
      authRoot.innerHTML = '';
      authRoot.style.display = 'none';
    }

    const appRoot = document.getElementById('app-root');
    if (appRoot) appRoot.style.display = '';

    const mobileNav = document.querySelector('.mobile-nav-bar');
    if (mobileNav) mobileNav.style.display = '';
  }

  /* ── Main Boot Entry (called by AuthManager) ───────────────────────────── */
  window.bootStudyPet = async function (uid) {
    if (booted) return;
    booted = true;
    bootStartedAt = Date.now();

    // Hide login UI and show loading screen
    const authRoot = document.getElementById('auth-root');
    if (authRoot) {
      authRoot.innerHTML = '';
      authRoot.style.display = 'none';
    }
    showLoadingScreen();
    setProgress(10);

    // 15s slow-load fallback
    let offlineBypass = false;
    slowTimer = setTimeout(() => {
      const slowEl = document.getElementById('sp-loading-slow');
      if (slowEl) slowEl.classList.add('visible');

      const retryBtn = document.getElementById('sp-slow-retry');
      if (retryBtn) {
        retryBtn.onclick = () => location.reload();
      }

      const offlineBtn = document.getElementById('sp-slow-offline');
      if (offlineBtn) {
        offlineBtn.onclick = () => {
          offlineBypass = true;
          revealApp();
          hideLoadingScreen();
        };
      }
    }, 15000);

    // Set UID BEFORE storage.js is injected
    window.__STUDYPET_UID = uid || null;
    window.__STUDYPET_BOOT_PENDING = true;

    try {
      // 1. Inject all 13 original app scripts in strict dependency order (10% -> 70%)
      await injectScriptsSequentially(APP_SCRIPTS, 10, 70);

      // 2. Single-boot guard for StudyPetApp
      if (!window.app && typeof StudyPetApp === 'function') {
        window.__STUDYPET_BOOT_PENDING = false;
        window.app = new StudyPetApp();
      }
      setProgress(75);

      // 3. Cloud Sync (authenticated only) or Guest banner (guest only)
      if (window.__STUDYPET_UID && window.SUPABASE_AVAILABLE && window.sb) {
        await injectScript('js/cloud-sync.js');
        if (typeof window.CloudSync === 'function') {
          window.cloudSync = new window.CloudSync(window.__STUDYPET_UID);
          if (!offlineBypass) {
            await window.cloudSync.init();
          }
        }
      } else if (!window.__STUDYPET_UID) {
        renderGuestBanner();
      }
      setProgress(90);

      // 4. Inject magic-cursor.js last (same as original index.html)
      await injectScript('js/magic-cursor.js');
      setProgress(100);

      // 5. Enforce minimum 1.2s loading screen display to avoid flicker
      const elapsed = Date.now() - bootStartedAt;
      const remaining = Math.max(0, 1200 - elapsed);
      if (remaining > 0) {
        await new Promise((r) => setTimeout(r, remaining));
      }

      revealApp();
      hideLoadingScreen();
    } catch (err) {
      console.error('[StudyPet Boot] Fatal boot error:', err);
      const slowEl = document.getElementById('sp-loading-slow');
      if (slowEl) {
        slowEl.classList.add('visible');
        const p = slowEl.querySelector('p');
        if (p) p.textContent = 'Failed to load application scripts. Please retry.';
        const retryBtn = document.getElementById('sp-slow-retry');
        if (retryBtn) retryBtn.onclick = () => location.reload();
      }
    }
  };

  /* ── Startup on DOMContentLoaded ───────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', async () => {
    showLoadingScreen();
    setProgress(5);

    if (typeof window.AuthManager !== 'function') {
      console.error('[StudyPet Boot] AuthManager missing — falling back to guest mode.');
      window.bootStudyPet(null);
      return;
    }

    window.authManager = new window.AuthManager();
    await window.authManager.init();
    setProgress(10);

    // If AuthManager rendered the login screen instead of calling bootStudyPet,
    // hide the loading screen so the login UI is cleanly interactive.
    if (!booted) {
      hideLoadingScreen();
    }
  });
})();
