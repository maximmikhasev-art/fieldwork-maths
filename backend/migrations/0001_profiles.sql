-- D1 stores only a SHA-256 lookup digest, a revision number and an encrypted save.
CREATE TABLE IF NOT EXISTS pupil_records (
    lookup TEXT PRIMARY KEY NOT NULL,
    revision INTEGER NOT NULL CHECK (revision > 0),
    iv TEXT NOT NULL CHECK (length(iv) = 16),
    box TEXT NOT NULL CHECK (length(box) BETWEEN 24 AND 174784)
) WITHOUT ROWID;

-- One counter per installation limits new records during sustained abuse.
CREATE TABLE IF NOT EXISTS creation_budget (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    day TEXT NOT NULL,
    total INTEGER NOT NULL
);
INSERT OR IGNORE INTO creation_budget VALUES (1, '', 0);
CREATE TRIGGER IF NOT EXISTS count_new_record AFTER INSERT ON pupil_records
BEGIN
    UPDATE creation_budget
    SET total = CASE WHEN day = date('now') THEN total + 1 ELSE 1 END,
        day = date('now')
    WHERE singleton = 1;
END;

-- At most 8192 fixed buckets. Old windows are reclaimed on the next request.
CREATE TABLE IF NOT EXISTS request_budget (
    bucket INTEGER PRIMARY KEY CHECK (bucket BETWEEN 0 AND 8191),
    minute INTEGER NOT NULL,
    total INTEGER NOT NULL
);
