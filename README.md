# CRMHub — QA Demo Platform

A Customer Relationship Management demo app for QA Engineers to practice functional bug discovery.

## Running with Docker

```bash
docker-compose up --build
```

Then open [http://localhost:5000](http://localhost:5000)

**Login credentials:**
- Email: `admin@crmhub.io`
- Password: `Admin@123`

## Running Locally (Dev)

**Server:**
```bash
cd server && npm install && node index.js
```

**Client (separate terminal):**
```bash
cd client && npm install && npm start
```

Client runs on `http://localhost:3000`, proxies API calls to `:5000`.

## Modules

- **Dashboard** — Overview stats and pipeline summary
- **Contacts** — Add, edit, search, filter, sort, and delete contacts
- **Deals** — Manage deals with value, stage, probability, and closing date

## Task

There are **10 functional bugs** hidden in this application. Your job is to find them all. Document each bug with:
1. Steps to reproduce
2. Expected behavior
3. Actual behavior
