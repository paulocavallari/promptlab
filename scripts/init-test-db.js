/* eslint-disable @typescript-eslint/no-require-imports */
const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "../prisma/test.db");
const migrationPath = path.join(
  __dirname,
  "../prisma/migrations/20260517201717_init/migration.sql"
);

// Delete existing test database
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

// Create new database
const db = new Database(dbPath);

// Read and execute migration
const migration = fs.readFileSync(migrationPath, "utf8");
db.exec(migration);

console.log("Test database created successfully!");
db.close();
