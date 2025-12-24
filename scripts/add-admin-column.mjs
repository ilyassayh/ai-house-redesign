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
    }
  } catch (err) {
    // Ignore
  }
}

if (!databaseUrl) {
  console.error('❌ DATABASE_URL not found');
  process.exit(1);
}

const sql = neon(databaseUrl);

try {
  console.log('🔍 Checking if is_admin column exists...');
  
  // Check if column exists
  const checkColumn = await sql`
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'users' 
    AND column_name = 'is_admin';
  `;
  
  if (checkColumn.length > 0) {
    console.log('✅ is_admin column already exists');
    process.exit(0);
  }
  
  console.log('📝 Adding is_admin column to users table...');
  
  // Add the column
  await sql`
    ALTER TABLE users 
    ADD COLUMN IF NOT EXISTS is_admin integer DEFAULT 0 NOT NULL;
  `;
  
  console.log('✅ Successfully added is_admin column!');
  console.log('   All existing users have been set to is_admin = 0 (not admin)');
  console.log('   You can now use: npm run make-admin <email>');
  
  process.exit(0);
} catch (error) {
  console.error('\n❌ Error:', error.message);
  
  if (error.code === '42703') {
    console.error('   Column might already exist or there was a conflict');
  }
  
  process.exit(1);
}
