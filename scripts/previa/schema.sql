CREATE TABLE IF NOT EXISTS guia_trial (
 browser TEXT PRIMARY KEY,
 start_ms INTEGER NOT NULL,
 challenge TEXT UNIQUE,
 requested_ms INTEGER,
 last_check_ms INTEGER,
 verified_key TEXT UNIQUE,
 extra_ms INTEGER,
 CHECK ((extra_ms IS NULL AND verified_key IS NULL) OR (extra_ms >= start_ms+300000 AND verified_key IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS guia_trial_age ON guia_trial(start_ms);
CREATE TABLE IF NOT EXISTS guia_material(lang TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS guia_settings(k TEXT PRIMARY KEY,v TEXT NOT NULL);
INSERT OR IGNORE INTO guia_settings(k,v) VALUES ('trial',lower(hex(randomblob(32))));
