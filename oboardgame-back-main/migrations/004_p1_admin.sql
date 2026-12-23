-- Migration 004 : nettoyage P1 — compte de développement et administrateur.
-- Supprime le seed de développement dev@example.com / Password1.
-- Ne crée PAS de compte administrateur par défaut (pas de motif de passe en dur).
-- Pour promouvoir un compte existant en administrateur :
--   node scripts/create-admin.js <email>

DELETE FROM "passwordResetTokens" WHERE user_id IN (
    SELECT id FROM "user" WHERE email = 'dev@example.com'
);
DELETE FROM "note" WHERE user_id IN (
    SELECT id FROM "user" WHERE email = 'dev@example.com'
);
DELETE FROM "user_library" WHERE user_id IN (
    SELECT id FROM "user" WHERE email = 'dev@example.com'
);
DELETE FROM "user" WHERE email = 'dev@example.com';
