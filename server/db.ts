import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const dbPath = join(process.cwd(), "data", "bookmarks.sqlite");

mkdirSync(dirname(dbPath), { recursive: true });

export const db = new Database(dbPath, { create: true });

db.exec(`
  CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    notes TEXT DEFAULT '',
    kind TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

export type BookmarkRecord = {
  id: number;
  title: string;
  url: string;
  notes: string;
  kind: "link" | "youtube";
  createdAt: string;
};

const selectBookmarks = db.query(`
  SELECT
    id,
    title,
    url,
    notes,
    kind,
    created_at AS createdAt
  FROM bookmarks
  ORDER BY datetime(created_at) DESC, id DESC
`);

const insertBookmark = db.query(
  `INSERT INTO bookmarks (title, url, notes, kind) VALUES (?, ?, ?, ?)`,
);

const deleteBookmark = db.query(`DELETE FROM bookmarks WHERE id = ?`);

export function listBookmarks(): BookmarkRecord[] {
  return selectBookmarks.all() as BookmarkRecord[];
}

export function createBookmark(input: {
  title: string;
  url: string;
  notes?: string;
}): BookmarkRecord {
  const kind = getBookmarkKind(input.url);
  insertBookmark.run(input.title, input.url, input.notes ?? "", kind);

  const row = db
    .query(`
      SELECT
        id,
        title,
        url,
        notes,
        kind,
        created_at AS createdAt
      FROM bookmarks
      WHERE id = last_insert_rowid()
    `)
    .get() as BookmarkRecord | null;

  if (!row) {
    throw new Error("Bookmark insert succeeded but no row was returned.");
  }

  return row;
}

export function removeBookmark(id: number): boolean {
  const result = deleteBookmark.run(id);
  return result.changes > 0;
}

export function getBookmarkKind(url: string): "link" | "youtube" {
  const host = new URL(url).hostname.replace(/^www\./, "");
  return host === "youtube.com" || host === "youtu.be" ? "youtube" : "link";
}
