CREATE TABLE administrator (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  user_id TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE workbook (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  filename TEXT NOT NULL,
  contents BLOB NOT NULL
);
--> statement-breakpoint
CREATE TABLE student (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE session (
  id TEXT PRIMARY KEY NOT NULL,
  label TEXT NOT NULL,
  started_at TEXT NOT NULL,
  closed_at TEXT
);
--> statement-breakpoint
CREATE UNIQUE INDEX single_open_session ON session ((1)) WHERE closed_at IS NULL;
--> statement-breakpoint
CREATE TABLE attendance (
  session_id TEXT NOT NULL REFERENCES session(id),
  student_id TEXT NOT NULL REFERENCES student(id),
  status TEXT NOT NULL CHECK (status IN ('出席', '請假')),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (session_id, student_id)
);

