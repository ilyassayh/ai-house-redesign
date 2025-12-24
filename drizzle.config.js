import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',
  schema: './config/schema.js',
  dialect: 'postgresql',
  dbCredentials: {
    url:'postgresql://neondb_owner:npg_oAvgqUC0cIS5@ep-holy-sunset-ae98bsdj-pooler.c-2.us-east-2.aws.neon.tech/desingdary?sslmode=require&channel_binding=require',
  },
});
