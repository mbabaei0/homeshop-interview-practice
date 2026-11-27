-- Runs automatically on the first `docker compose up` (empty volume only).

CREATE TABLE stores (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  city          TEXT NOT NULL,
  address       TEXT NOT NULL,
  opening_hours TEXT NOT NULL
);

INSERT INTO stores (name, city, address, opening_hours) VALUES
  ('HomeShop Södermalm', 'Stockholm', 'Möbelgatan 12',    '10–20'),
  ('HomeShop Hisingen',  'Göteborg',  'Snickarvägen 4',   '10–20'),
  ('HomeShop Hyllie',    'Malmö',     'Lampvägen 8',      '10–19'),
  ('HomeShop Centrum',   'Uppsala',   'Soffgatan 3',      '10–18');
