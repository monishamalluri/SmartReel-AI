import sqlite3

from .config import DB_PATH

SCHEMA = """
CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    original_name TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    thumbnail_path TEXT,
    duration REAL NOT NULL DEFAULT 0,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    width INTEGER NOT NULL DEFAULT 0,
    height INTEGER NOT NULL DEFAULT 0,
    category TEXT NOT NULL DEFAULT 'Other',
    confidence REAL NOT NULL DEFAULT 0,
    scores TEXT NOT NULL DEFAULT '{}',
    summary TEXT NOT NULL DEFAULT '',
    explanation TEXT NOT NULL DEFAULT '',
    benefit_about TEXT NOT NULL DEFAULT '',
    benefit_learn TEXT NOT NULL DEFAULT '',
    benefit_gain TEXT NOT NULL DEFAULT '',
    benefit_useful_for TEXT NOT NULL DEFAULT '',
    benefit_action TEXT NOT NULL DEFAULT '',
    signals TEXT NOT NULL DEFAULT '{}',
    corrected INTEGER NOT NULL DEFAULT 0,
    user_category TEXT,
    status TEXT NOT NULL DEFAULT 'processing',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
"""

# Columns added after the first version of the app.
NEW_COLUMNS = [
    ("benefit_about", "TEXT NOT NULL DEFAULT ''"),
    ("benefit_learn", "TEXT NOT NULL DEFAULT ''"),
    ("benefit_gain", "TEXT NOT NULL DEFAULT ''"),
    ("benefit_useful_for", "TEXT NOT NULL DEFAULT ''"),
    ("benefit_action", "TEXT NOT NULL DEFAULT ''"),
    ("signals", "TEXT NOT NULL DEFAULT '{}'"),
]


def get_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    return connection


def init_db() -> None:
    connection = get_connection()
    try:
        connection.executescript(SCHEMA)
        existing = {row[1] for row in connection.execute("PRAGMA table_info(videos)")}
        for name, definition in NEW_COLUMNS:
            if name not in existing:
                connection.execute(f"ALTER TABLE videos ADD COLUMN {name} {definition}")
        connection.commit()
    finally:
        connection.close()
