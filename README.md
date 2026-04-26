# Bookmarks

A small full-stack bookmark app scaffolded with Bun, SQLite, React, and Panda CSS.

## Stack

- Bun server with `Bun.serve`
- SQLite via `bun:sqlite`
- React + Vite frontend
- Panda CSS for styling

## Structure

- `server/` contains the Bun server and SQLite setup
- `client/` contains the React app
- `panda.config.ts` configures Panda codegen
- `styled-system/` is generated after running Panda
- `data/bookmarks.sqlite` is created automatically on first server start

## Getting Started

1. Install Bun if it is not already available:

```bash
curl -fsSL https://bun.sh/install | bash
```

2. Install dependencies:

```bash
bun install
```

3. Generate Panda styles:

```bash
bun run codegen
```

4. Start the API server:

```bash
bun run dev
```

5. In a second terminal, start the React client:

```bash
bun run dev:client
```

Then open [http://localhost:5173](http://localhost:5173).

## Available Scripts

- `bun run dev` starts the Bun server on port `3000`
- `bun run dev:client` starts Vite on port `5173`
- `bun run build` generates Panda styles and builds the frontend
- `bun run check` runs the TypeScript checker

## API

- `GET /api/bookmarks`
- `POST /api/bookmarks`
- `DELETE /api/bookmarks/:id`

Each bookmark stores:

- `title`
- `url`
- `notes`
- `kind` (`link` or `youtube`)
- `createdAt`
