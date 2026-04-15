# CLAUDE.mdtell

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Summary

UIGen is an AI-powered React component generator. Users describe what they want in a chat interface; Claude generates the code using file-manipulation tools; the result renders live in an iframe — all without a build step or any files written to disk.

The core trick is a **virtual file system** that lives entirely in memory. Claude writes JSX files into it via streaming tool calls; the client compiles those files on the fly with Babel standalone, wraps them in an ES module import map using blob URLs, and injects the result as `srcdoc` into an iframe. Third-party packages are resolved through `esm.sh` at runtime.

Users can work anonymously (session storage) or register to persist projects to SQLite via Prisma.

## Commands

```bash
# First-time setup (install deps + generate Prisma client + run migrations)
npm run setup

# Development server (with Turbopack)
npm run dev

# Build for production
npm run build

# Lint
npm run lint

# Run all tests
npm test

# Run a single test file
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx

# Reset the database
npm run db:reset

# After changing prisma/schema.prisma
npx prisma generate && npx prisma migrate dev
```

## Environment

Copy `.env` and set `ANTHROPIC_API_KEY`. Without a key the app still runs — the chat API returns static mock responses instead of calling Claude.

`JWT_SECRET` should also be set in production; it defaults to `"development-secret-key"`.

## Architecture

**Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Prisma + SQLite, Vercel AI SDK, Anthropic Claude.

### Data flow

1. User sends a message → `POST /api/chat` (`src/app/api/chat/route.ts`)
2. Server reconstructs a `VirtualFileSystem` from serialized `files` state sent by the client
3. `streamText` (Vercel AI SDK) calls Claude with two tools: `str_replace_editor` and `file_manager`
4. Tool calls are streamed back to the client
5. `FileSystemContext` (`src/lib/contexts/file-system-context.tsx`) intercepts each tool call via `handleToolCall` and mutates the in-memory VFS
6. `PreviewFrame` re-renders the iframe whenever `refreshTrigger` increments, compiling JSX on-the-fly via Babel standalone and injecting an import map with blob URLs

### Virtual File System

`VirtualFileSystem` (`src/lib/file-system.ts`) is an entirely in-memory FS — no files are written to disk. The root is always `/`. Generated projects must have `/App.jsx` as the entry point.

- `serialize()` / `deserializeFromNodes()` convert between the Map-based tree and a plain `Record<string, FileNode>` for JSON transport
- Client state is serialized into `Project.data` (JSON string) in SQLite when a project is saved

### Preview rendering pipeline (`src/lib/transform/jsx-transformer.ts`)

- `transformJSX`: Babel-transforms `.jsx/.tsx` → plain JS, strips CSS imports, flags missing local imports
- `createImportMap`: builds an ES module import map — local files become blob URLs, third-party packages are proxied through `esm.sh`, missing local imports get empty placeholder modules
- `createPreviewHTML`: emits a full `srcdoc` HTML page with Tailwind CDN, the import map, and an inline module script that mounts the app into `#root` behind a React error boundary

### Authentication

JWT-based, server-only (`src/lib/auth.ts`). Sessions are stored in an `auth-token` httpOnly cookie (7-day expiry). The `getSession()` helper is called server-side only. Passwords are hashed with bcrypt.

Anonymous users can create components without an account; work is temporarily stored in `sessionStorage` via `src/lib/anon-work-tracker.ts` and can be claimed on sign-up.

### AI tools (server-side)

- `str_replace_editor` (`src/lib/tools/str-replace.ts`) — view, create, str_replace, insert operations on the VFS
- `file_manager` (`src/lib/tools/file-manager.ts`) — rename and delete operations
- The system prompt (`src/lib/prompts/generation.tsx`) instructs Claude to always create `/App.jsx` as the entry point and use `@/` import aliases for local files

### Key contexts

| Context | File | Purpose |
|---|---|---|
| `FileSystemProvider` | `src/lib/contexts/file-system-context.tsx` | Owns the VFS instance; routes incoming AI tool calls to VFS mutations |
| `ChatProvider` | `src/lib/contexts/chat-context.tsx` | Owns `useChat` state; forwards tool calls to `handleToolCall` |

### Database

Prisma + SQLite (`prisma/dev.db`). Schema defined in `prisma/schema.prisma`. The Prisma client is generated to `src/generated/prisma`.

**`User`**
- `id` — cuid primary key
- `email` — unique
- `password` — bcrypt hashed
- `projects` — one-to-many relation to `Project`

**`Project`**
- `id` — cuid primary key
- `name` — project name
- `userId` — optional (anonymous projects have no user)
- `messages` — JSON string (`[]`) storing chat history
- `data` — JSON string (`{}`) storing the serialized virtual file system
- `user` — optional relation to `User`, cascade deletes on user removal

### Testing

Vitest + jsdom + React Testing Library. Config is in `vitest.config.mts`. Tests live alongside source in `__tests__` subdirectories.
