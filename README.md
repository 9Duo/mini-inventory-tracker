# Mini Inventory Tracker

A small web application for adding, listing, editing and deleting inventory items. It supports name search, status filtering and persistent PostgreSQL storage. Editing an item also allows its quantity to be adjusted.

**Author:** Steven Polup

## Stack

HTML, CSS, vanilla JavaScript, Supabase PostgreSQL and its automatically generated REST API. No custom server, framework, build step or package installation is required.

## Run locally

1. Download or clone this repository and enter the project directory.
2. The supplied `config.js` points to the shared assessment database using its browser-safe publishable API key. Internet access is needed. Use only disposable test records.
3. Start a local static server using Python 3: `python -m http.server 8000` (on Windows, `py -m http.server 8000` also works).
4. Open `http://localhost:8000` in a modern browser. Do not double-click `index.html` because browser module loading requires HTTP.

To use a separate database instead, create a Supabase project with Data API enabled, run `schema.sql` once in its SQL Editor, optionally run `seed.sql` once, and replace the URL and publishable key in `config.js`. In Integrations > Data API > Settings, ensure the public schema and the inventory_items table are exposed, if the project has explicit table exposure controls. Never use a secret key or database password in browser code.

## Source layout

- `index.html`: accessible forms and inventory table.
- `style.css`: basic responsive styling.
- `app.js`: UI events, form state, messages, and safe DOM rendering.
- `api.js`: REST requests, validation, filtering, and CRUD operations.
- `config.js`: public Supabase URL and publishable key.
- `schema.sql`: database table, grants and row-level policies.
- `seed.sql`: optional sample inventory.
- `tests/`: dependency-free Node.js tests using a mocked HTTP API.
- `TESTING.md`: manual acceptance checklist.

## Implementation and validation

CRUD maps to HTTP POST, GET, PATCH and DELETE. Updates and deletes include a specific item ID. The browser checks required strings, integer quantity (0 through PostgreSQL's signed integer maximum), and the status allowlist. Database constraints enforce the required fields, nonnegative integer quantity and permitted statuses. Errors are presented to the user. Item values are rendered with textContent rather than HTML interpolation.

## Trade-offs and shortcuts

- No login or complex permissions, as requested. RLS is enabled, but anonymous policies deliberately allow anyone with API access to read and change the shared sample data. This is a disposable assessment environment, not a secure public inventory system.
- Status is manually chosen independently of quantity; no low-stock threshold was specified.
- Search and status filtering run in the browser after reading the inventory in batches. This keeps the implementation simple for small datasets; concurrent changes may require a refresh. Internet access is needed even when the frontend runs locally.
- AI assistance was used during development, as permitted by the assessment. The source is organized to support a line-by-line walkthrough.

## One production improvement

Add user authentication and ownership/role-based RLS policies so only authorized people can modify inventory records. Remove the anonymous write policies before using real data.

## Testing

For automated unit and mocked API tests, use Node.js 22+ and run `npm test` (no npm install required). See `TESTING.md` for end-to-end checks against the real Supabase database. Mocked tests do not establish live connectivity.

## Hosting

This is a static site. GitHub Pages can publish it directly from the repository root (main branch), with no build configuration. All paths are relative so it also works at a project subpath.
