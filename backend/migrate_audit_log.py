
import sqlite3
from pathlib import Path

# Locate the existing SQLite database
db_path = Path(__file__).parent / "civiccase.db"

connection = sqlite3.connect(db_path)
cursor = connection.cursor()

# Check existing table columns
cursor.execute("PRAGMA table_info(cases)")
columns = [column[1] for column in cursor.fetchall()]

if "audit_log" not in columns:
    cursor.execute(
        "ALTER TABLE cases ADD COLUMN audit_log JSON DEFAULT '[]'"
    )
    connection.commit()
    print("Successfully added audit_log column.")
else:
    print("audit_log column already exists.")

connection.close()
