CREATE TABLE IF NOT EXISTS clicks (
  day TEXT NOT NULL,
  destination TEXT NOT NULL,
  total INTEGER NOT NULL,
  PRIMARY KEY(day, destination)
) WITHOUT ROWID;
