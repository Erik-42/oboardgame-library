#!/usr/bin/env node
/*!
 * Script de migration versionnée O'Boardgame Library.
 *
 * Applique les fichiers SQL du dossier migrations/ qui n'ont pas encore été
 * appliqués (suivi dans la table schema_migrations). Chaque migration est
 * exécutée dans sa propre transaction.
 *
 * Usage :
 *   node scripts/migrate.js          # applique les migrations en attente
 *   node scripts/migrate.js --status # liste l'état des migrations
 */

"use strict";

const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

const MIGRATIONS_DIR = path.join(__dirname, "..", "migrations");

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Variable d'environnement manquante : ${name}`);
    process.exit(1);
  }
  return value;
}

async function listMigrationFiles() {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    return [];
  }
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort()
    .map((file) => path.join(MIGRATIONS_DIR, file));
}

async function ensureSchemaMigrations(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
    )
  `);
}

async function getAppliedVersions(client) {
  const { rows } = await client.query("SELECT version FROM schema_migrations ORDER BY version");
  return new Set(rows.map((row) => row.version));
}

async function applyMigration(client, filePath) {
  const version = path.basename(filePath);
  const sql = fs.readFileSync(filePath, "utf8");

  await client.query("BEGIN");
  try {
    await client.query(sql);
    await client.query(
      "INSERT INTO schema_migrations (version, applied_at) VALUES ($1, CURRENT_TIMESTAMP)",
      [version]
    );
    await client.query("COMMIT");
    console.log(`[migrate] Appliqué : ${version}`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(`[migrate] Échec sur ${version}: ${error.message}`);
    throw error;
  }
}

async function run() {
  const isStatus = process.argv.includes("--status");

  const client = new Client({
    host: process.env.PGHOST || "localhost",
    port: process.env.PGPORT || 5433,
    user: requiredEnv("PGUSER"),
    password: process.env.PGPASSWORD || "",
    database: requiredEnv("PGDATABASE"),
  });

  await client.connect();

  try {
    await ensureSchemaMigrations(client);
    const applied = await getAppliedVersions(client);
    const files = await listMigrationFiles();

    if (files.length === 0) {
      console.log("[migrate] Aucun fichier de migration trouvé dans migrations/");
      return;
    }

    const pending = files.filter((file) => !applied.has(path.basename(file)));

    if (isStatus) {
      console.log("=== État des migrations ===");
      for (const file of files) {
        const version = path.basename(file);
        const mark = applied.has(version) ? "[OK ]" : "[...]";
        console.log(`${mark} ${version}`);
      }
      return;
    }

    if (pending.length === 0) {
      console.log("[migrate] Aucune migration en attente. Schéma à jour.");
      return;
    }

    console.log(`[migrate] ${pending.length} migration(s) en attente :`);
    for (const file of pending) {
      console.log(`  - ${path.basename(file)}`);
    }

    for (const file of pending) {
      await applyMigration(client, file);
    }

    console.log("[migrate] Toutes les migrations ont été appliquées avec succès.");
  } finally {
    await client.end();
  }
}

run().catch((error) => {
  console.error("[migrate] Erreur fatale :", error.message);
  process.exit(1);
});
