-- Schema used by the post-purchase Worker. Run against the intended D1 database only.
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, ref TEXT NOT NULL, email_hash TEXT NOT NULL,
  product_id TEXT NOT NULL, service TEXT NOT NULL, status TEXT NOT NULL, updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_ref_email ON orders(ref, email_hash);
CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, received INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, order_id TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS submissions (order_id TEXT PRIMARY KEY, data TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS acceptances (reference TEXT PRIMARY KEY, data TEXT NOT NULL, received INTEGER NOT NULL);
