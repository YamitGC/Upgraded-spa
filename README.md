# ReservaSpace — SPA

A vanilla JavaScript Single Page Application for managing workspace reservations. Built without any frontend framework.

## Description

ReservaSpace lets employees book shared company spaces (meeting rooms, private offices, coworking areas, auditoriums). Admins manage and approve all reservations; regular users handle only their own.

## Technologies Used

- Vanilla JavaScript (ES Modules)
- HTML5 / CSS3 (custom properties, no framework)
- json-server (mock REST API)
- localStorage (session persistence)

## Installation

1. Install json-server globally:
   ```bash
   npm install -g json-server
   ```

2. Clone or download this project.

## Running the Project

1. Start the mock API (from the project root):
   ```bash
   json-server --watch db.json
   ```
   The API will be available at `http://localhost:3000`.

2. Open `index.html` with Live Server (VS Code extension) or any static file server.

3. Navigate to `http://127.0.0.1:5500` (or wherever your server runs).

## Test Users

| Role  | Email             | Password |
|-------|-------------------|----------|
| Admin | admin@test.com    | 1234     |
| User  | ana@test.com      | abcd     |
| User  | luis@test.com     | abcd     |

## Project Structure

```
├── index.html
├── db.json                  # Mock database (users, spaces, reservations)
├── css/
│   └── style.css            # All styles including dark mode
└── js/
    ├── app.js               # Entry point
    ├── router.js            # Hash-based router with auth + role guards
    ├── auth.js              # Login, logout, session via localStorage
    ├── api.js               # All fetch() calls to json-server
    ├── navbar.js            # Shared navbar component
    ├── toast.js             # Toast notification system
    ├── theme.js             # Dark mode toggle (persisted in localStorage)
    └── views/
        ├── login.js         # Login form
        ├── dashboard.js     # Stats dashboard (role-aware)
        ├── reservations.js  # Reservation CRUD + business rules
        ├── spaces.js        # Space management (admin only)
        └── accessDenied.js  # 403-style view for unauthorized access
```

## Role Permissions

| Action                        | Admin | User        |
|-------------------------------|-------|-------------|
| View all reservations         | ✓     | ✗ (own only)|
| Create reservation            | ✓     | ✓           |
| Edit reservation              | ✓     | Pending only|
| Cancel reservation            | ✓     | ✓           |
| Approve / Reject reservation  | ✓     | ✗           |
| Delete reservation            | ✓     | ✗           |
| Manage spaces (CRUD)          | ✓     | ✗           |
| View spaces list              | ✓     | ✗           |

## Technical Decisions

- **Hash-based routing** — No server configuration needed for SPA navigation (`#/dashboard`, `#/reservations`, etc.).
- **ES Modules** — Native browser modules without a bundler; `import/export` keeps each file focused on one responsibility.
- **Role guards in router** — Route protection lives in `router.js`, not scattered across views. Admin-only routes are declared in a single array (`ADMIN_ONLY_ROUTES`).
- **Shared navbar component** — `navbar.js` renders the nav and attaches its events separately (`renderNavbar` + `attachNavbarEvents`), so views don't duplicate that logic.
- **Duplicate detection** — Before creating or editing a reservation, the app checks for time-slot conflicts on the same space and date, skipping canceled/rejected reservations.
- **Toast notifications** — Non-blocking feedback appended to a persistent `#toast-container` in `index.html`, animated via CSS transitions.
- **Dark mode** — Implemented via a `.dark` class on `<body>` toggling CSS custom properties. Preference persisted in `localStorage` independently of the session.
- **Error handling** — All `fetch` calls are wrapped in `try/catch`; errors surface as toast messages or inline alerts rather than silent failures.
