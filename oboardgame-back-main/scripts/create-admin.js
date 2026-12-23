#!/usr/bin/env node
/*!
 * Crée ou promeut un compte administrateur O'Boardgame Library.
 *
 * Usage :
 *   node scripts/create-admin.js <email>
 *
 * Le compte doit déjà exister (créé via le formulaire d'inscription).
 * Ce script met à jour son rôle à 'admin' et réinitialise son token_version
 * pour révoquer toutes ses sessions existantes.
 */

"use strict";

const { QueryTypes } = require("sequelize");
const db = require("./db/db.js");

const email = process.argv[2];

if (!email || !email.includes("@")) {
  console.error("Usage : node scripts/create-admin.js <email>");
  process.exit(1);
}

async function main() {
  try {
    await db.authenticate();

    const [user] = await db.query(
      `SELECT id, pseudo, email, role FROM "user" WHERE email = $1 LIMIT 1`,
      { type: QueryTypes.SELECT, bind: [email] }
    );

    if (!user) {
      console.error(`Aucun utilisateur trouvé avec l'email : ${email}`);
      console.error("Créez d'abord un compte via le formulaire d'inscription.");
      process.exit(1);
    }

    if (user.role === "admin") {
      console.log(`L'utilisateur ${email} (id ${user.id}) est déjà administrateur.`);
      return;
    }

    await db.query(
      `UPDATE "user" SET role = 'admin', token_version = token_version + 1 WHERE id = $1`,
      { bind: [user.id] }
    );

    console.log(`Compte administrateur créé : ${email} (id ${user.id})`);
    console.log("Toutes ses sessions existantes ont été révoquées (token_version incrémenté).");
  } catch (error) {
    console.error("Erreur lors de la création du compte administrateur :", error.message);
    process.exit(1);
  } finally {
    await db.close();
  }
}

main();
