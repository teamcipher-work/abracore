import { getAdminAuth } from '../lib/firebase/admin.js';
import { getSupabaseAdmin } from '../lib/supabase/admin.js';

/**
 * Server-only CLI script to grant Firebase Custom Claim { role: 'admin' }
 * and synchronize Supabase admin_users + user_profiles.
 *
 * Usage:
 *   node --env-file=.env dist-server/scripts/set-admin.js admin@abracoreglobal.com
 */
async function main() {
  const rawEmail = process.argv[2];
  if (!rawEmail || !rawEmail.includes('@')) {
    console.error('Usage: node --env-file=.env dist-server/scripts/set-admin.js <email>');
    process.exit(1);
  }

  const email = rawEmail.trim().toLowerCase();
  const auth = getAdminAuth();
  const user = await auth.getUserByEmail(email);

  const existingClaims = user.customClaims || {};
  await auth.setCustomUserClaims(user.uid, { ...existingClaims, role: 'admin' });
  await auth.revokeRefreshTokens(user.uid);

  const supabase = getSupabaseAdmin();
  await supabase.from('admin_users').upsert(
    {
      firebase_uid: user.uid,
      email,
      display_name: user.displayName || null,
      role: 'super_admin',
      is_active: true,
    },
    { onConflict: 'email' },
  );

  await supabase.from('user_profiles').upsert(
    {
      firebase_uid: user.uid,
      email,
      display_name: user.displayName || null,
      role: 'admin',
      onboarding_complete: true,
      email_link_verified: true,
      password_set: user.providerData.some((p) => p.providerId === 'password'),
      auth_provider: user.providerData[0]?.providerId || 'password',
    },
    { onConflict: 'firebase_uid' },
  );

  console.log(`Promoted ${email} (uid=${user.uid}) to role=admin and revoked old tokens.`);
}

main().catch((err) => {
  console.error('Failed to promote admin:', err);
  process.exit(1);
});
