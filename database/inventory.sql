-- BrewBin database. Import this in phpMyAdmin (Import tab).
-- Online hosting: if your host already gave you a database, delete the
-- CREATE DATABASE and USE lines, select that database, then import.
-- Importing again resets all the data.

CREATE DATABASE IF NOT EXISTS brewbin CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE brewbin;

DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS users;

CREATE TABLE inventory (
  item_id       INT AUTO_INCREMENT PRIMARY KEY,
  item_name     VARCHAR(100)  NOT NULL,
  category      VARCHAR(50)   NOT NULL,
  quantity      INT           NOT NULL DEFAULT 0,
  unit          VARCHAR(20)   NOT NULL,
  unit_price    DECIMAL(10,2) NOT NULL,
  date_received DATE          NOT NULL,
  image_path    VARCHAR(255)  NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  username      VARCHAR(20)  NOT NULL UNIQUE,
  email         VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Demo login for the lecturer:  demo / brewbin2026
INSERT INTO users (full_name, username, email, password_hash) VALUES
  ('Demo Staff', 'demo', 'demo@brewbin.test', '$2y$10$Q5qNrE5bg/jvYHMdTCZ4iOTcg9FWFt/tVBP0KkIiw6CFIXLjSjEc6');

INSERT INTO inventory (item_id, item_name, category, quantity, unit, unit_price, date_received, image_path) VALUES
  (1, 'Jasmine Green Tea', 'Tea', 24, 'kg', 45.00, '2026-11-20', 'uploads/jasmine-tea.svg'),
  (2, 'Earl Grey Tea Bags (100 pcs)', 'Tea', 8, 'box', 32.50, '2026-12-01', 'uploads/earl-grey.svg'),
  (3, 'Ceremonial Matcha Powder', 'Tea', 6, 'kg', 260.00, '2026-12-05', 'uploads/matcha.svg'),
  (4, 'Thai Tea Mix', 'Tea', 18, 'kg', 38.00, '2026-11-28', 'uploads/thai-tea.svg'),
  (5, 'Oolong Tea Leaves', 'Tea', 11, 'kg', 70.00, '2026-12-09', 'uploads/oolong.svg'),
  (6, 'Arabica Coffee Beans', 'Coffee', 30, 'kg', 85.00, '2026-12-03', 'uploads/arabica-beans.svg'),
  (7, 'Robusta Ground Coffee', 'Coffee', 0, 'kg', 52.00, '2026-11-15', 'uploads/robusta-ground.svg'),
  (8, 'Instant Coffee Granules', 'Coffee', 14, 'pack', 27.90, '2026-12-08', 'uploads/instant-coffee.svg'),
  (9, 'Caramel Syrup 750ml', 'Syrups & Mixes', 20, 'bottle', 29.00, '2026-12-02', 'uploads/caramel-syrup.svg'),
  (10, 'Brown Sugar Syrup 1L', 'Syrups & Mixes', 4, 'bottle', 24.50, '2026-12-10', 'uploads/brown-sugar-syrup.svg'),
  (11, 'Hazelnut Syrup 750ml', 'Syrups & Mixes', 12, 'bottle', 31.00, '2026-11-25', 'uploads/hazelnut-syrup.svg'),
  (12, 'Tapioca Pearls', 'Syrups & Mixes', 3, 'kg', 18.00, '2026-12-01', 'uploads/tapioca-pearls.svg'),
  (13, 'Paper Cups 12oz (1000 pcs)', 'Cups & Packaging', 40, 'box', 120.00, '2026-11-18', 'uploads/paper-cups.svg'),
  (14, 'Boba Straws (500 pcs)', 'Cups & Packaging', 9, 'pack', 22.00, '2026-12-04', 'uploads/boba-straws.svg'),
  (15, 'Cup Sealing Film Roll', 'Cups & Packaging', 15, 'pcs', 65.00, '2026-12-06', 'uploads/sealing-film.svg');
