# Countries REST API

A lightweight, beginner-friendly REST API built with **Node.js** and **Express 5** that serves data for 250 countries from a local JSON dataset with filtering, sorting, and pagination.

**Live API:** `https://countries-api-1-p8hj.onrender.com`

---

## Tech Stack

- **Node.js**
- **Express** (`^5.2.1`)
- **CORS** (`^2.8.5`)
- **Nodemon** (`^3.1.11`, dev dependency)

---

## Project Structure

```text
countries_api/
├── controllers/
│   └── countriesController.js   # Request handlers, filtering, sorting, pagination
├── routes/
│   └── countriesRoutes.js       # Express router for /api/countries
├── data.json                    # Static dataset of 250 countries
├── index.js                     # Express app entry point & 404 JSON fallback
├── package.json
└── .gitignore
```

---

## API Endpoints

### 1. Health Check

- **URL:** `GET /`
- **Example:** `https://countries-api-1-p8hj.onrender.com/`
- **Response (`200 OK`):**

```text
Countries API is running
```

---

### 2. Get All Countries (Filter, Sort & Paginate)

- **URL:** `GET /api/countries`
- **Query Parameters:**
  - `region` *(optional)* — Case-insensitive region name (e.g., `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`)
  - `sort` *(optional)* — `name:asc`, `name:desc`, `population:asc`, `population:desc`
  - `page` *(optional, default `1`)* — Page number (minimum `1`)
  - `limit` *(optional, default `10`)* — Results per page (minimum `1`)
- **Example:** `https://countries-api-1-p8hj.onrender.com/api/countries?region=Asia&sort=population:desc&page=1&limit=2`
- **Response (`200 OK`):**

```json
{
  "total": 50,
  "totalPages": 25,
  "page": 1,
  "limit": 2,
  "data": [
    {
      "name": "China",
      "alpha2Code": "CN",
      "alpha3Code": "CHN",
      "capital": "Beijing",
      "region": "Asia",
      "population": 1402112000
    },
    {
      "name": "India",
      "alpha2Code": "IN",
      "alpha3Code": "IND",
      "capital": "New Delhi",
      "region": "Asia",
      "population": 1380004385
    }
  ]
}
```

---

### 3. Search Countries by Name

- **URL:** `GET /api/countries/name/:name`
- **Example:** `https://countries-api-1-p8hj.onrender.com/api/countries/name/india`
- **Response (`200 OK`):**

```json
{
  "count": 2,
  "data": [
    {
      "name": "British Indian Ocean Territory",
      "alpha2Code": "IO",
      "alpha3Code": "IOT",
      "region": "Africa"
    },
    {
      "name": "India",
      "alpha2Code": "IN",
      "alpha3Code": "IND",
      "capital": "New Delhi",
      "region": "Asia",
      "population": 1380004385
    }
  ]
}
```

- **Not Found (`404`):** `{ "message": "Country not found" }`

---

### 4. Get Countries by Region

- **URL:** `GET /api/countries/region/:region`
- **Example:** `https://countries-api-1-p8hj.onrender.com/api/countries/region/europe`
- **Response (`200 OK`):**

```json
{
  "count": 53,
  "data": [
    {
      "name": "Åland Islands",
      "alpha2Code": "AX",
      "alpha3Code": "ALA",
      "capital": "Mariehamn",
      "region": "Europe"
    }
  ]
}
```

- **Not Found (`404`):** `{ "message": "No countries found in this region" }`

---

### 5. Get Country by Code (`alpha2Code` or `alpha3Code`)

- **URL:** `GET /api/countries/code/:code`
- **Example:** `https://countries-api-1-p8hj.onrender.com/api/countries/code/IN` (or `/IND`)
- **Response (`200 OK`):**

```json
{
  "name": "India",
  "topLevelDomain": [".in"],
  "alpha2Code": "IN",
  "alpha3Code": "IND",
  "capital": "New Delhi",
  "subregion": "Southern Asia",
  "region": "Asia",
  "population": 1380004385,
  "borders": ["AFG", "BGD", "BTN", "MMR", "CHN", "NPL", "PAK", "LKA"],
  "nativeName": "भारत"
}
```

- **Not Found (`404`):** `{ "message": "Country not found" }`

---

### Unknown Routes

Any unmatched route returns `404` JSON:

```json
{
  "message": "Route not found"
}
```

---

## Local Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Parth-Khosla-1/countries-api.git
   cd countries-api
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Run the server:**

   ```bash
   # Development (with auto-reload via nodemon)
   npm run dev

   # Production
   npm start
   ```

   The server runs on `http://localhost:3000` by default (or `process.env.PORT` if set).
