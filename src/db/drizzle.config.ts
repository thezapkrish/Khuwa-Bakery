
import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

dotenv.config();

const databaseUrl = process.env.SUPABASE_DB_URL?.trim();

if (!databaseUrl) {
  throw new Error("SUPABASE_DB_URL must be set.");
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: {
    url: databaseUrl,
    ssl: "require",
  },
  verbose: true,
});
