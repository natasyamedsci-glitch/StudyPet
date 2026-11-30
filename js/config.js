/**
 * STUDYPET v2 — Supabase Configuration & Feature Flags
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a Supabase project at https://supabase.com
 * 2. Go to Project Settings → API and copy your Project URL and anon public key.
 * 3. Replace the placeholder values below.
 * 4. Run supabase/schema.sql in the Supabase SQL Editor.
 * 5. Go to Auth → Providers and enable Email.
 *
 * HOSTING NOTE:
 * - Guest mode works fully offline from file:// (open index.html directly).
 * - Email login and cloud sync are NOT guaranteed from file:// and may not work
 *   in all browsers due to security restrictions on the file: protocol.
 * - Password reset links and Google OAuth REQUIRE HTTP hosting.
 *
 * RECOMMENDED DEV ENVIRONMENT:
 *   VS Code → Live Server (http://localhost:5500)
 *   OR: open a terminal in this folder and run: npx serve .
 *   Then add http://localhost:5500 (or the npx serve port) to:
 *   Supabase → Auth → URL Configuration → Redirect URLs
 *
 * SECURITY: The anon key is safe to commit. Supabase RLS policies protect all data.
 * NEVER put the service_role key or any AI API key in this file.
 */

window.STUDYPET_CONFIG = {
  // ── Replace these two lines with your real project values ──────────────────
  SUPABASE_URL:      'https://qreasrbdhiwvvaqektua.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_OXWSKMfw9me9D5uxxlGgeA_z-dDiqj6',
  // ───────────────────────────────────────────────────────────────────────────

  FEATURES: {
    // Set to true only after configuring Google OAuth in Supabase and
    // adding your redirect URL. Requires HTTP hosting (not file://).
    googleLogin: false,

    // Phase 2+ features (not built yet, flags reserved for future use)
    leaderboard: false,
    aiCoach: false,
    wrapped: false
  }
};
