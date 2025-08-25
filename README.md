# School Management APIs (Node.js + Express + MySQL)

Implements two endpoints:
- `POST /addSchool` — add a school (name, address, latitude, longitude)
- `GET /listSchools?lat=<userLat>&lng=<userLng>` — list schools sorted by proximity (km)

## Quick Start (Local)

1) Install dependencies
```bash
npm install
cp .env.example .env
# update .env with your MySQL credentials
```

2) Create database + table
```bash
# in MySQL
CREATE DATABASE IF NOT EXISTS school_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
SOURCE sql/schema.sql;
```

3) Run the server
```bash
npm run dev
# or
npm start
```

## Docker (App + MySQL)

```bash
docker compose up -d --build
```

The app will be on `http://localhost:3000` and MySQL on `localhost:3307` (mapped).

## API Docs

### POST /addSchool

**Body JSON**
```json
{
  "name": "Springfield Elementary",
  "address": "742 Evergreen Terrace, Springfield",
  "latitude": 28.6139,
  "longitude": 77.2090
}
```

**Response**
```json
{ "success": true, "data": { "id": 1 } }
```

### GET /listSchools?lat=28.6&lng=77.2

**Response**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Springfield Elementary",
      "address": "742 Evergreen Terrace, Springfield",
      "latitude": 28.6139,
      "longitude": 77.209,
      "distance_km": 1.23
    }
  ]
}
```

## Postman

Import `postman/School-API.postman_collection.json` and use the pre-filled examples.

## Notes

- Distances are computed using the Haversine formula in SQL for sorting and returned as `distance_km`.
- Input is validated with `express-validator`.
- Basic hardening: Helmet, CORS, and rate limiting enabled.
