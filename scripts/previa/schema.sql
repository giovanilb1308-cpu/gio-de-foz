CREATE TABLE IF NOT EXISTS guia_browser (browser TEXT PRIMARY KEY, start_ms INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS guia_browser_age ON guia_browser(start_ms);
CREATE TABLE IF NOT EXISTS guia_material(lang TEXT PRIMARY KEY, data TEXT NOT NULL);
