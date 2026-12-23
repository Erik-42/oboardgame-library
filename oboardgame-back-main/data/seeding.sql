SET client_encoding = 'UTF8';

-- Jeu de référence pour le développement (aucun compte utilisateur n'est créé ici).
-- Le compte de développement dev@example.com / Password1 a été supprimé (migration 004).
-- Pour créer un compte administrateur après le déploiement :
--   1. Créer un compte via le formulaire d'inscription.
--   2. Le promouvoir en administrateur :
--      node scripts/create-admin.js <email>
--      ou SQL : UPDATE "user" SET role = 'admin' WHERE email = '<email>';

INSERT INTO "boardgame" (id, name, player_min, player_max, time, age, type) VALUES
(1, 'Deadlies', 2, 5, 30, 8, 'Cartes'),
(2, 'SubTerra', 1, 5, 60, 14, 'Plateau'),
(3, 'Zombicide', 1, 6, 60, 13, 'Plateau'),
(4, 'Smile life', 2, 6, 60, 12, 'Cartes'),
(5, 'Cerbere', 3, 6, 45, 10, 'Plateau'),
(6, 'Le règne de Cthulhu', 2, 4, 60, 14, 'Plateau'),
(7, 'Aeon s end', 1, 4, 60, 14, 'Cartes'),
(8, 'Mille sabords', 2, 5, 30, 8, 'Dés'),
(9, 'Peur primate', 2, 6, 60, 12, 'Cartes'),
(10, 'The loop', 1, 4, 60, 12, 'Plateau'),
(11, 'Catan', 3, 4, 90, 10, 'Plateau'),
(12, 'Azul', 2, 4, 45, 8, 'Plateau'),
(13, 'Skyjo', 2, 8, 30, 8, 'Cartes')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  player_min = EXCLUDED.player_min,
  player_max = EXCLUDED.player_max,
  time = EXCLUDED.time,
  age = EXCLUDED.age,
  type = EXCLUDED.type;

SELECT setval(pg_get_serial_sequence('boardgame', 'id'), COALESCE((SELECT MAX(id) FROM boardgame), 1));
