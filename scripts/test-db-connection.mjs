import { config } from 'dotenv';
import { neon } from '@neondatabase/serverless';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: join(__dirname, '../.env.local') });

let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  try {
    const drizzleConfigPath = join(__dirname, '../drizzle.config.js');
    const drizzleConfigContent = readFileSync(drizzleConfigPath, 'utf-8');
    const urlMatch = drizzleConfigContent.match(/url:\s*['"]([^'"]+)['"]/);
    if (urlMatch && urlMatch[1]) {
      databaseUrl = urlMatch[1];
      console.log('ℹ️  Using DATABASE_URL from drizzle.config.js');
    }
  } catch (err) {
    // Ignore
  }
}

if (!databaseUrl) {
  console.error('❌ DATABASE_URL not found');
  process.exit(1);
}

console.log('🔍 Testing database connection...');
console.log(`   URL: ${databaseUrl.substring(0, 50)}...`);
console.log('');

try {
  const sql = neon(databaseUrl);
  
  // Test with a simple query
  console.log('📡 Sending test query...');
  const result = await sql`SELECT 1 as test`;
  
  console.log('✅ Database connection successful!');
  console.log(`   Test result: ${JSON.stringify(result)}`);
  console.log('');
  
  // Try to check if users table exists
  console.log('🔍 Checking if users table exists...');
  try {
    const tableCheck = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `;
    
    const tableExists = tableCheck[0]?.exists;
    if (tableExists) {
      console.log('✅ Users table exists');
      
      // Try to count users
      const countResult = await sql`SELECT COUNT(*) as count FROM users`;
      console.log(`   Total users: ${countResult[0]?.count || 0}`);
    } else {
      console.log('❌ Users table does not exist');
      console.log('   Run: npx drizzle-kit push');
    }
  } catch (err) {
    console.log('⚠️  Could not check table:', err.message);
  }
  
  process.exit(0);
} catch (error) {
  console.error('\n❌ Connection failed:');
  console.error(`   Error: ${error.message}`);
  
  if (error.cause) {
    console.error(`   Cause: ${JSON.stringify(error.cause, null, 2)}`);
  }
  
  console.error('\n💡 Troubleshooting:');
  console.error('   1. Check if DATABASE_URL is correct');
  console.error('   2. Verify your Neon database is accessible');
  console.error('   3. Check your internet connection');
  console.error('   4. Verify database credentials');
  
  process.exit(1);
}
