# FloodSafe🌊

Live deployed on:https://flood-safe-2fxu.vercel.app/login

An emergency response system for floods. Residents report floods and ask for help, volunteers carry out rescue and relief tasks, and the authority (admin) verifies reports, defines flood zones, manages relief centers and assigns volunteers. Everything is shown on a live map.

Built for Web Engineering (CS-344).

## Features

**Everyone (no login)**
- Live map with verified flood reports, flood zones and relief centers
- Safety tips page

**Resident**
- Report a flood with a description, a photo and a pin on the map
- See the status of their own reports
- Find the nearest relief centers (within 50 km, using the device location or a dropped pin)
- Ask for assistance at a relief center and track the request

**Volunteer**
- Sign up and log in as a volunteer
- See assigned tasks, start, complete or decline them, with a task progress tracker
- Choose their skills (first aid, swimming, boat rescue, and so on) on the Skills page

**Authority (admin)**
- Dashboard with live counts
- Verify or reject pending flood reports
- Define flood zones (a map pin plus a radius, stored as a polygon)
- Create, edit and delete relief centers, with capacity and free spaces
- Accept assistance requests and assign a volunteer with a priority; the volunteer's skills are shown while assigning

**Map and center rules**
- A relief center dot is orange when its free spaces equal its capacity, grey when closed, and green otherwise
- On the Nearby list, a center closed by the admin has its name in red
- Capacity tanks on the Nearby list show how full each center is

## Tech stack

| Part | Technology |
| --- | --- |
| Client | Next.js 15, React 19, Leaflet (OpenStreetMap), plain CSS |
| Server | Node.js, Express 4 |
| Database | PostgreSQL with PostGIS |
| Auth | JWT in an HttpOnly cookie, passwords hashed with bcryptjs |
| Uploads | multer (photos are stored in `server/uploads`) |

The client proxies `/api` and `/uploads` to the Express server (see `client/next.config.js`).

## Project structure

```
FloodSafe/
├── client/                 Next.js front end
│   └── src/
│       ├── app/            pages: (auth) login and register, (app) all role pages
│       ├── components/     Sidebar, Navbar, MapView, shared UI
│       └── lib/            API helper, role and tab setup, shared state
└── server/                 Express API
    ├── server.js           all routes and startup
    └── schema.sql          tables and indexes, plus two demo relief centers
```

## Getting started

### Requirements
- Node.js 18 or newer
- PostgreSQL with the PostGIS extension

### 1. Database
```bash
createdb floodsafe
psql -d floodsafe -f server/schema.sql
```

### 2. Server
```bash
cd server
cp .env.example .env     # then fill in DB_PASSWORD, ADMIN_PASSWORD and JWT_SECRET
npm install
npm run dev
```
The server runs on http://localhost:4000. On first start it creates the administrator account (login `admin@floodsafe.pk`, or the value of `ADMIN_CONTACT`, with the password from `ADMIN_PASSWORD`).

### 3. Client
```bash
cd client
cp .env.local.example .env.local
npm install
npm run dev
```
Open http://localhost:3000.

## Accounts and roles

| Role | How to get one |
| --- | --- |
| Resident ("User") | Register on the sign-up page |
| Volunteer | Register on the sign-up page |
| Authority ("Admin") | Created automatically by the server; admins cannot self-register |

On the login screen, choose the role that matches the account. If the account belongs to a different role, the app says it is not an account of the role you picked.

## Environment variables

`server/.env`

| Variable | Purpose |
| --- | --- |
| `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_NAME` | PostgreSQL connection |
| `PORT` | Server port (4000) |
| `ADMIN_PASSWORD` | Password for the administrator account created on first start |
| `JWT_SECRET` | Signing secret for login tokens; if empty, a random one is used and everyone is logged out when the server restarts |

`client/.env.local`

| Variable | Purpose |
| --- | --- |
| `API_URL` | Where the Express server is running (`http://localhost:4000`) |

Never commit `.env` or `.env.local`.

## Design

The client follows the FloodSafe Figma design from Assignment 2: palette #1A535C / #0073CF / #48C9B0 / #AED6F1 / #F39C12 / #F4F7F6 / #2C3E50, Inter font, depth-gauge navigation, capacity tanks (Nearby), task tide tracker (Volunteer) and a split-screen login. Styles are in `client/src/app/globals.css`.

## Team

Malaika Ansar (team lead) and Maryam Tariq, BESE-15A.
