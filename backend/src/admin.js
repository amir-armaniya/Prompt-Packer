/**
 * Admin script for managing licenses
 * Run: node backend/src/admin.js create <email> <plan>
 * Run: node backend/src/admin.js list
 */

// For local development, use Miniflare/KV
// For production, this connects to your deployed Workers KV

const PLANS = {
  free: { optimizations: 3, period: 'total' },
  starter: { optimizations: 100, period: 'monthly' },
  pro: { optimizations: 1000, period: 'monthly' },
  team: { optimizations: -1, period: 'monthly' },
};

function generateKey(plan) {
  const prefix = { free: 'pp_free', starter: 'pp_start', pro: 'pp_pro', team: 'pp_team' };
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix[plan] || 'pp'}_${random}`;
}

function createLicense(email, plan) {
  const key = generateKey(plan);
  const license = {
    apiKey: key,
    email,
    plan,
    createdAt: new Date().toISOString(),
    expiresAt: plan === 'free' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };

  console.log('\n✅ License created:');
  console.log(JSON.stringify(license, null, 2));
  console.log(`\n🔑 Key: ${key}`);
  console.log(`📋 Plan: ${plan}`);
  console.log(`📧 Email: ${email}`);
  console.log(`💰 Optimizations: ${PLANS[plan].optimizations === -1 ? 'Unlimited' : PLANS[plan].optimizations + '/' + PLANS[plan].period}`);

  return license;
}

// CLI
const [,, action, ...args] = process.argv;

if (action === 'create') {
  const [email, plan] = args;
  if (!email || !plan) {
    console.log('Usage: node admin.js create <email> <plan>');
    console.log('Plans: free, starter, pro, team');
    process.exit(1);
  }
  if (!PLANS[plan]) {
    console.log(`Invalid plan: ${plan}. Use: ${Object.keys(PLANS).join(', ')}`);
    process.exit(1);
  }
  createLicense(email, plan);
} else {
  console.log('Prompt Packer Admin');
  console.log('Usage:');
  console.log('  node admin.js create <email> <plan>  - Create a license');
  console.log('  Plans: free, starter, pro, team');
}
