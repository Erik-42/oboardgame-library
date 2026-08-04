SET client_encoding = 'UTF8';

-- Compte de développement : email=dev@example.com / password=Password1
INSERT INTO "user" (id, pseudo, email, password, "check") VALUES
(1, 'Dev', 'dev@example.com', '$2b$10$KmgnyzcIlV8Ofe.1BgsD.e/rIg8.rCukWg2wYxIDsI0PWMJjHXcUi', true)
ON CONFLICT (id) DO UPDATE SET
  pseudo = EXCLUDED.pseudo,
  email = EXCLUDED.email,
  password = EXCLUDED.password,
  "check" = EXCLUDED."check";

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

INSERT INTO "user_library" (user_id, boardgame_id, status, borrower_name, borrowed_at, return_at, created_at, updated_at) VALUES
(1, 1, 'possédé', NULL, NULL, NULL, NOW(), NOW()),
(1, 2, 'souhaité', NULL, NULL, NULL, NOW(), NOW()),
(1, 3, 'joué', NULL, NULL, NULL, NOW(), NOW()),
(1, 11, 'possédé', NULL, NULL, NULL, NOW(), NOW()),
(1, 12, 'possédé', NULL, NULL, NULL, NOW(), NOW()),
(1, 8, 'emprunté', 'Alice', NOW(), NOW() + INTERVAL '7 days', NOW(), NOW())
ON CONFLICT (user_id, boardgame_id) DO NOTHING;

INSERT INTO "note" (user_id, boardgame_id, rating, comment, created_at, updated_at) VALUES
(1, 11, 8, 'Excellent jeu de colonisation', NOW(), NOW()),
(1, 12, 9, 'Rapide et très beau', NOW(), NOW())
ON CONFLICT (user_id, boardgame_id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('"user"', 'id'), COALESCE((SELECT MAX(id) FROM "user"), 1));
SELECT setval(pg_get_serial_sequence('boardgame', 'id'), COALESCE((SELECT MAX(id) FROM boardgame), 1));
SELECT setval(pg_get_serial_sequence('user_library', 'id'), COALESCE((SELECT MAX(id) FROM user_library), 1));
SELECT setval(pg_get_serial_sequence('note', 'id'), COALESCE((SELECT MAX(id) FROM note), 1));
