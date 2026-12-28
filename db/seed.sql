-- Сначала жанры, потому что игры на них ссылаются
INSERT INTO genres (name) VALUES
  ('Action'), ('Adventure'), ('Action-adventure'), ('RPG'),
  ('Simulation'), ('Sandbox'), ('Roguelike'), ('Puzzle'),
  ('Battle Royale'), ('Shooter'), ('Horror'), ('Strategy'),
  ('Racing'), ('Sports'), ('Platformer'), ('Survival'),
  ('Fighting'), ('Other');

-- Номер жанра находим по его названию
INSERT INTO games (title, platform, release_year, rating, completed, tags, genre_id) VALUES
  ('The Witcher 3: Wild Hunt', 'PC', 2015, 9.8, true, ARRAY['open-world', 'story-rich'], (SELECT id FROM genres WHERE name = 'RPG')),
  ('Genshin Impact', 'PC', 2020, 8.6, false, ARRAY['open-world', 'gacha', 'anime'], (SELECT id FROM genres WHERE name = 'RPG')),
  ('The Sims 4', 'PC', 2014, 8.2, false, ARRAY['life-sim', 'creative'], (SELECT id FROM genres WHERE name = 'Simulation')),
  ('Minecraft', 'PC', 2011, 9.2, false, ARRAY['survival', 'creative', 'multiplayer'], (SELECT id FROM genres WHERE name = 'Sandbox')),
  ('Hades', 'Nintendo Switch', 2020, 9.3, true, ARRAY['indie', 'action'], (SELECT id FROM genres WHERE name = 'Roguelike')),
  ('Portal 2', 'PC', 2011, 9.5, true, ARRAY['co-op', 'sci-fi'], (SELECT id FROM genres WHERE name = 'Puzzle')),
  ('God of War', 'PlayStation 4', 2018, 9.4, true, ARRAY['mythology', 'story-rich'], (SELECT id FROM genres WHERE name = 'Action')),
  ('Fortnite', 'PlayStation 5', 2017, 8, false, ARRAY['multiplayer', 'shooter'], (SELECT id FROM genres WHERE name = 'Battle Royale')),
  ('Hollow Knight', 'PC', 2017, 9.5, false, ARRAY['metroidvania', 'indie'], (SELECT id FROM genres WHERE name = 'Action-adventure')),
  ('Celeste', 'PC', 2018, 9.4, true, ARRAY['platformer', 'indie'], (SELECT id FROM genres WHERE name = 'Platformer')),
  ('Red Dead Redemption 2', 'PC', 2018, 9.7, true, ARRAY['open-world', 'story-rich'], (SELECT id FROM genres WHERE name = 'Action')),
  ('Stardew Valley', 'PC', 2016, 9.1, false, ARRAY['farming', 'indie'], (SELECT id FROM genres WHERE name = 'Simulation')),
  ('Elden Ring', 'PlayStation 5', 2022, 9.6, false, ARRAY['open-world', 'fantasy'], (SELECT id FROM genres WHERE name = 'RPG')),
  ('Overwatch 2', 'PC', 2022, 8.2, false, ARRAY['multiplayer', 'team-based'], (SELECT id FROM genres WHERE name = 'Shooter')),
  ('Animal Crossing: New Horizons', 'Nintendo Switch', 2020, 9, false, ARRAY['life-sim', 'creative'], (SELECT id FROM genres WHERE name = 'Simulation')),
  ('Cyberpunk 2077', 'PC', 2020, 8.5, true, ARRAY['open-world', 'sci-fi'], (SELECT id FROM genres WHERE name = 'RPG')),
  ('Among Us', 'PC', 2018, 8, true, ARRAY['multiplayer', 'social'], (SELECT id FROM genres WHERE name = 'Other')),
  ('Hogwarts Legacy', 'PlayStation 5', 2023, 8.8, false, ARRAY['fantasy', 'magic'], (SELECT id FROM genres WHERE name = 'RPG')),
  ('Resident Evil 4', 'PlayStation 5', 2023, 9, false, ARRAY['survival', 'horror'], (SELECT id FROM genres WHERE name = 'Horror')),
  ('Hollow Knight: Silksong', 'PC', 2025, 8.9, false, ARRAY['metroidvania', 'indie'], (SELECT id FROM genres WHERE name = 'Action-adventure')),
  ('Halo Infinite', 'Xbox Series X/S', 2021, 8, false, ARRAY['multiplayer', 'sci-fi'], (SELECT id FROM genres WHERE name = 'Shooter')),
  ('Forza Horizon 5', 'Xbox Series X/S', 2021, 9, true, ARRAY['open-world', 'cars'], (SELECT id FROM genres WHERE name = 'Racing')),
  ('The Legend of Zelda: Breath of the Wild', 'Nintendo Switch', 2017, 9.7, true, ARRAY['open-world', 'exploration'], (SELECT id FROM genres WHERE name = 'Action-adventure')),
  ('Super Mario Odyssey', 'Nintendo Switch', 2017, 9.5, true, ARRAY['family', 'colorful'], (SELECT id FROM genres WHERE name = 'Platformer')),
  ('Age of Empires II: Definitive Edition', 'PC', 2019, 8.8, false, ARRAY['rts', 'historical'], (SELECT id FROM genres WHERE name = 'Strategy'));