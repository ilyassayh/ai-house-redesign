import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/neon-http';
import { users } from '../config/schema.js';
import { eq } from 'drizzle-orm';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.local
config({ path: join(__dirname, '../.env.local') });

// Try to get DATABASE_URL from environment or drizzle.config.js
let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  try {
    // Try to read from drizzle.config.js as fallback
    const drizzleConfigPath = join(__dirname, '../drizzle.config.js');
    const drizzleConfigContent = readFileSync(drizzleConfigPath, 'utf-8');
    // Extract URL from the config file (simple regex match)
    const urlMatch = drizzleConfigContent.match(/url:\s*['"]([^'"]+)['"]/);
    if (urlMatch && urlMatch[1]) {
      databaseUrl = urlMatch[1];
      console.log('ℹ️  Using DATABASE_URL from drizzle.config.js');
    }
  } catch (err) {
    // Ignore if we can't read the config
  }
}

if (!databaseUrl) {
  console.error('❌ DATABASE_URL environment variable is not set');
  console.error('   Options:');
  console.error('   1. Add DATABASE_URL to your .env.local file');
  console.error('   2. Or set it in drizzle.config.js');
  process.exit(1);
}

// Initialize drizzle - neon-http can accept connection string directly
const db = drizzle(databaseUrl);

const email = process.argv[2];

if (!email) {
  console.error('❌ Please provide an email address');
  console.log('Usage: node scripts/make-admin.mjs user@example.com');
  process.exit(1);
}

try {
  console.log(`🔍 Checking if user ${email} exists...`);
  
  const userList = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  const user = userList?.[0];

  if (!user) {
    console.error(`\n❌ User with email "${email}" not found in database`);
    console.error(`\n💡 This usually means:`);
    console.error(`   1. The user hasn't signed in yet (most common)`);
    console.error(`   2. The email address is incorrect`);
    console.error(`   3. The user was created with a different email`);
    console.error(`\n📝 To fix this:`);
    console.error(`   1. Make sure the user has signed in at least once`);
    console.error(`   2. Check the email address matches their Clerk account`);
    console.error(`   3. Sign in to your app first, then run this command again`);
    process.exit(1);
  }

  console.log(`✅ User found: ${user.name || user.email} (ID: ${user.id})`);
  console.log(`   Current admin status: ${user.isAdmin === 1 ? 'Yes' : 'No'}`);

  if (user.isAdmin === 1) {
    console.log(`\nℹ️  User ${email} is already an admin`);
    process.exit(0);
  }

  console.log(`🔄 Updating user to admin...`);
  
  const updated = await db
    .update(users)
    .set({ isAdmin: 1 })
    .where(eq(users.email, email))
    .returning();

  if (updated && updated.length > 0) {
    console.log(`\n✅ Successfully made ${email} an admin!`);
    console.log(`   You can now access /admin with this account`);
    console.log(`   Visit: http://localhost:3000/admin`);
  } else {
    console.error(`\n❌ Failed to update user. No rows were updated.`);
    process.exit(1);
  }
  
  process.exit(0);
} catch (error) {
  console.error('\n❌ Error occurred:');
  console.error(`   Message: ${error.message}`);
  
  // Try to get more details from the error
  if (error.cause) {
    console.error(`   Cause: ${JSON.stringify(error.cause, null, 2)}`);
  }
  
  // Check if it's a database connection error
  if (error.message.includes('Failed query') || error.message.includes('connection')) {
    console.error('\n💡 Database connection issue:');
    console.error('   1. Check if DATABASE_URL is correct in .env.local');
    console.error('   2. Verify your Neon database is accessible');
    console.error('   3. Check your internet connection');
  } else if (error.message.includes('not found') || error.message.includes('does not exist')) {
    console.error('\n💡 User not found:');
    console.error('   1. Make sure the user has signed in at least once');
    console.error('   2. The user account is created on first sign-in');
    console.error('   3. Check the email matches the Clerk account');
  }
  
  if (process.env.DEBUG || error.stack) {
    console.error('\nFull error details:');
    if (error.stack) console.error(error.stack);
    if (error.cause) console.error('Cause:', error.cause);
  }
  
  process.exit(1);
}
