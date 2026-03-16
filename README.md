# EML-MSG Viewer

A web application for viewing and inspecting .eml and .msg email files. Supports drag-and-drop upload, attachment handling, and structured display of email metadata and content.

## Prerequisites

- Node.js 18+

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

   Or with pnpm:

   ```bash
   pnpm install
   ```

2. Run the dev server:

   ```bash
   npm run dev
   ```

   The app is available at `http://localhost:3000`.

## Scripts

| Command   | Description                    |
|-----------|--------------------------------|
| `npm run dev`     | Start development server (port 3000) |
| `npm run build`   | Build for production              |
| `npm run preview` | Preview production build          |
| `npm run lint`    | Run TypeScript checks             |

## Supported Formats

- **EML** — Standard email format (RFC 5322)
- **MSG** — Outlook message format

## Tech Stack

- React 19 + Vite
- Tailwind CSS
- Express backend
- SQLite (better-sqlite3)
