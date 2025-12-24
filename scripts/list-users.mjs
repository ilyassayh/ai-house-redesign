import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/neon-http';
import { users } from '../config/schema.js';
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
    const drizzleConfigPath = join(__dirname, '../drizzle.config.js');
    const drizzleConfigContent = readFileSync(drizzleConfigPath, 'utf-8');
    const urlMatch = drizzleConfigContent.match(/url:\s*['"]([^'"]+)['"]/);
    if (urlMatch && urlMatch[1]) {
      databaseUrl = urlMatch[1];
    }
  } catch (err) {
    // Ignore
  }
}

if (!databaseUrl) {
  console.error('❌ DATABASE_URL not found');
  process.exit(1);
}

// Initialize drizzle - neon-http can accept connection string directly
const db = drizzle(databaseUrl);

try {
  console.log('🔍 Testing database connection...');
  console.log(`   Database URL: ${databaseUrl.substring(0, 30)}...`);
  console.log('');
  
  console.log('🔍 Fetching all users from database...\n');
  
  const allUsers = await db.select().from(users);

  if (allUsers.length === 0) {
    console.log('ℹ️  No users found in database');
    console.log('   Users are created automatically when they sign in for the first time');
    console.log('   Make sure at least one user has signed in to your app');
    process.exit(0);
  }

  console.log(`✅ Found ${allUsers.length} user(s):\n`);
  
  allUsers.forEach((user, index) => {
    console.log(`${index + 1}. ${user.email}`);
    console.log(`   Name: ${user.name || 'N/A'}`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Credits: ${user.credits ?? 0}`);
    console.log(`   Admin: ${(user.isAdmin ?? 0) === 1 ? 'Yes ✅' : 'No'}`);
    console.log('');
  });

  console.log('💡 To make a user admin, run:');
  console.log('   npm run make-admin <email-address>');
  
  process.exit(0);
} catch (error) {
  console.error('\n❌ Error occurred:');
  console.error(`   Message: ${error.message}`);
  
  // Check for specific error types
  if (error.message.includes('Failed query')) {
    console.error('\n💡 This usually means:');
    console.error('   1. Database connection failed');
    console.error('   2. The "users" table doesn\'t exist');
    console.error('   3. Database URL is incorrect');
    console.error('   4. Network/firewall issue');
    console.error('\n📝 To fix:');
    console.error('   1. Verify DATABASE_URL in .env.local is correct');
    console.error('   2. Check if you can connect to your Neon database');
    console.error('   3. Run migrations: npx drizzle-kit push');
    console.error('   4. Check your database credentials');
  }
  
  if (error.cause) {
    console.error(`\n   Cause: ${JSON.stringify(error.cause, null, 2)}`);
  }
  
  if (error.stack && process.env.DEBUG) {
    console.error('\nStack trace:');
    console.error(error.stack);
  }
  
  process.exit(1);
}
