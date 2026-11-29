-- CreamByte Kiosk — Full SQL Dump (Schema + Data)
-- CreamByte Kiosk — Relational SQLite Schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 10,
  pin_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  order_type TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  member_id TEXT,
  subtotal REAL NOT NULL,
  redeemed_points INTEGER NOT NULL DEFAULT 0,
  discounted_subtotal REAL NOT NULL,
  vat REAL NOT NULL,
  total REAL NOT NULL,
  points_earned INTEGER NOT NULL DEFAULT 0,
  member_balance INTEGER,
  created_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL,
  item_index INTEGER NOT NULL,
  order_type TEXT NOT NULL,
  flavor TEXT NOT NULL,
  size TEXT NOT NULL,
  topping TEXT NOT NULL,
  sauce TEXT NOT NULL,
  extra TEXT NOT NULL,
  unit_price REAL NOT NULL,
  quantity INTEGER NOT NULL,
  line_total REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS points_ledger (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  order_id TEXT,
  delta INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_member_id ON orders(member_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_points_ledger_member_id ON points_ledger(member_id);

-- Data for table: members
INSERT OR REPLACE INTO members (id, name, points, pin_hash, created_at, updated_at) VALUES ('MBR-16137', 'Michael', 10, 'db54ff8d3f1ca7dd9a5ebb2c3916151f:9d4897a758135952c14ec47b9de1f20c14128c8f5d7cbe6403b9bb858d795532d257300bc73a1ef8e1efa0ae6182f74da28d5b34b98307ed6e8c77562157e0d9', '2026-11-29T14:58:22.228Z', '2026-11-29T14:58:22.228Z');
INSERT OR REPLACE INTO members (id, name, points, pin_hash, created_at, updated_at) VALUES ('MBR-09150', 'Michael', 35, '492706915a95d5a3fd50ed59bfebed95:4a4407a0e479c44ece822bff96d8fcf5399cbe40381ed871546006453243f28427ebb13b582d896bfc85a24aa26d3e638fc2358a8a483ac696ecf62f3bc5aad4', '2026-11-29T14:58:55.700Z', '2026-11-29T15:16:21.275Z');

-- Data for table: orders
INSERT OR REPLACE INTO orders (id, order_number, order_type, payment_method, member_id, subtotal, redeemed_points, discounted_subtotal, vat, total, points_earned, member_balance, created_at) VALUES ('734a5fcf-326b-41af-a423-aca3f50d7f96', '93772', 'Takeaway', 'counter', 'MBR-09150', 190, 0, 190, 22.8, 212.8, 5, 15, '2026-11-29T14:59:17.600Z');
INSERT OR REPLACE INTO orders (id, order_number, order_type, payment_method, member_id, subtotal, redeemed_points, discounted_subtotal, vat, total, points_earned, member_balance, created_at) VALUES ('ecfcc19e-7668-4f3e-a77b-f6a4783b8654', '17050', 'Dine-in', 'cashless', 'MBR-09150', 225, 0, 225, 27, 252, 5, 20, '2026-11-29T15:03:25.325Z');
INSERT OR REPLACE INTO orders (id, order_number, order_type, payment_method, member_id, subtotal, redeemed_points, discounted_subtotal, vat, total, points_earned, member_balance, created_at) VALUES ('778fdcf5-6bcd-4bcc-8e99-0120b64ab018', '45382', 'Takeaway', 'instapay', 'MBR-09150', 200, 0, 200, 24, 224, 5, 25, '2026-11-29T15:03:47.524Z');
INSERT OR REPLACE INTO orders (id, order_number, order_type, payment_method, member_id, subtotal, redeemed_points, discounted_subtotal, vat, total, points_earned, member_balance, created_at) VALUES ('c24b9c90-f6e1-4444-90dc-5f0cb76ce5e0', '65308', 'Takeaway', 'counter', 'MBR-09150', 135, 0, 135, 16.2, 151.2, 5, 30, '2026-11-29T15:11:58.722Z');
INSERT OR REPLACE INTO orders (id, order_number, order_type, payment_method, member_id, subtotal, redeemed_points, discounted_subtotal, vat, total, points_earned, member_balance, created_at) VALUES ('e4e4793f-2b68-455f-a027-b7a582d209d3', '44556', 'Dine-in', 'cashless', 'MBR-09150', 230, 0, 230, 27.6, 257.6, 5, 35, '2026-11-29T15:16:21.275Z');

-- Data for table: order_items
INSERT OR REPLACE INTO order_items (id, order_id, item_index, order_type, flavor, size, topping, sauce, extra, unit_price, quantity, line_total) VALUES (2, '734a5fcf-326b-41af-a423-aca3f50d7f96', 1, 'Takeaway', 'Choco-Straw Twirl', 'Sugar Cone', 'Rainbow Sprinkles', 'Strawberry', 'No Extra', 190, 1, 190);
INSERT OR REPLACE INTO order_items (id, order_id, item_index, order_type, flavor, size, topping, sauce, extra, unit_price, quantity, line_total) VALUES (3, 'ecfcc19e-7668-4f3e-a77b-f6a4783b8654', 1, 'Dine-in', 'Choco-Straw Twirl', 'Medium Cup', 'Chocolate Chips', 'Strawberry', 'Chocolate Chips', 225, 1, 225);
INSERT OR REPLACE INTO order_items (id, order_id, item_index, order_type, flavor, size, topping, sauce, extra, unit_price, quantity, line_total) VALUES (4, '778fdcf5-6bcd-4bcc-8e99-0120b64ab018', 1, 'Takeaway', 'Watermelon', 'Sugar Cone', 'Chocolate Chips', 'Honey', 'Chocolate Chips', 200, 1, 200);
INSERT OR REPLACE INTO order_items (id, order_id, item_index, order_type, flavor, size, topping, sauce, extra, unit_price, quantity, line_total) VALUES (5, 'c24b9c90-f6e1-4444-90dc-5f0cb76ce5e0', 1, 'Takeaway', 'Watermelon', 'Classic Cone', 'No Topping', 'No Sauce', 'No Extra', 135, 1, 135);
INSERT OR REPLACE INTO order_items (id, order_id, item_index, order_type, flavor, size, topping, sauce, extra, unit_price, quantity, line_total) VALUES (6, 'e4e4793f-2b68-455f-a027-b7a582d209d3', 1, 'Dine-in', 'Vanilla', 'Crepe Cup', 'Chocolate Chips', 'Chocolate', 'Extra Scoop', 230, 1, 230);

-- Data for table: points_ledger
INSERT OR REPLACE INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at) VALUES ('f66dec6f-36ea-40f9-ac8f-0d29888cfb79', 'MBR-16137', NULL, 10, 10, 'welcome_bonus', '2026-11-29T14:58:22.228Z');
INSERT OR REPLACE INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at) VALUES ('d3c9cbd2-a207-4c20-b708-b2590c7057f0', 'MBR-09150', NULL, 10, 10, 'welcome_bonus', '2026-11-29T14:58:55.700Z');
INSERT OR REPLACE INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at) VALUES ('6f0f295b-72d7-4756-aadc-c7b6da499240', 'MBR-09150', '734a5fcf-326b-41af-a423-aca3f50d7f96', 5, 15, 'order_reward', '2026-11-29T14:59:17.600Z');
INSERT OR REPLACE INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at) VALUES ('c549d17f-75b2-4348-8327-72eb21f9dbbc', 'MBR-09150', 'ecfcc19e-7668-4f3e-a77b-f6a4783b8654', 5, 20, 'order_reward', '2026-11-29T15:03:25.325Z');
INSERT OR REPLACE INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at) VALUES ('11fa15cd-13db-4202-8b7a-e27931eb1583', 'MBR-09150', '778fdcf5-6bcd-4bcc-8e99-0120b64ab018', 5, 25, 'order_reward', '2026-11-29T15:03:47.524Z');
INSERT OR REPLACE INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at) VALUES ('68a7abd2-c1b4-45cd-b2c2-58b13de864dd', 'MBR-09150', 'c24b9c90-f6e1-4444-90dc-5f0cb76ce5e0', 5, 30, 'order_reward', '2026-11-29T15:11:58.722Z');
INSERT OR REPLACE INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at) VALUES ('04a9c319-9dd3-40ef-8f95-3a1402344380', 'MBR-09150', 'e4e4793f-2b68-455f-a027-b7a582d209d3', 5, 35, 'order_reward', '2026-11-29T15:16:21.275Z');
