import { existsSync } from "node:fs";
import { join } from "node:path";
import { createBookmark, listBookmarks, removeBookmark } from "./db";

const PORT = Number(process.env.PORT ?? 3000);
const clientDist = join(process.cwd(), "client", "dist");

type ErrorBody = { error: string };

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    },
  });
}

function error(message: string, status = 400): Response {
  return json({ error: message } satisfies ErrorBody, status);
}

function serveStatic(pathname: string): Response | null {
  if (!existsSync(clientDist)) {
    return null;
  }

  const requested = pathname === "/" ? "/index.html" : pathname;
  const file = Bun.file(join(clientDist, requested));

  if (file.size > 0) {
    return new Response(file);
  }

  const index = Bun.file(join(clientDist, "index.html"));
  return new Response(index);
}

function validatePayload(payload: unknown): { title: string; url: string; notes: string } {
  if (!payload || typeof payload !== "object") {
    throw new Error("Request body must be a JSON object.");
  }

  const { title, url, notes } = payload as Record<string, unknown>;

  if (typeof title !== "string" || title.trim().length < 2) {
    throw new Error("Title must be at least 2 characters.");
  }

  if (typeof url !== "string") {
    throw new Error("URL is required.");
  }

  try {
    new URL(url);
  } catch {
    throw new Error("URL must be valid.");
  }

  if (notes !== undefined && typeof notes !== "string") {
    throw new Error("Notes must be a string.");
  }

  return {
    title: title.trim(),
    url: url.trim(),
    notes: typeof notes === "string" ? notes.trim() : "",
  };
}

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
        },
      });
    }

    if (url.pathname === "/api/bookmarks" && req.method === "GET") {
      return json({ bookmarks: listBookmarks() });
    }

    if (url.pathname === "/api/bookmarks" && req.method === "POST") {
      try {
        const payload = validatePayload(await req.json());
        const bookmark = createBookmark(payload);
        return json({ bookmark }, 201);
      } catch (caught) {
        const message =
          caught instanceof Error ? caught.message : "Unable to create bookmark.";
        const status = message.includes("UNIQUE constraint failed") ? 409 : 400;
        return error(message === "UNIQUE constraint failed: bookmarks.url" ? "That URL is already saved." : message, status);
      }
    }

    if (url.pathname.startsWith("/api/bookmarks/") && req.method === "DELETE") {
      const id = Number(url.pathname.split("/").at(-1));

      if (!Number.isInteger(id) || id <= 0) {
        return error("Bookmark id must be a positive integer.");
      }

      const removed = removeBookmark(id);
      return removed ? new Response(null, { status: 204 }) : error("Bookmark not found.", 404);
    }

    const staticResponse = serveStatic(url.pathname);
    if (staticResponse) {
      return staticResponse;
    }

    return json(
      {
        message:
          "Frontend build not found yet. Run `bun install`, `bun run codegen`, and `bun run dev:client` for local development.",
      },
      200,
    );
  },
});

console.log(`Listening on http://localhost:${PORT}`);
