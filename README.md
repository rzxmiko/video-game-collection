# Video Game Collection

A web application for keeping a personal collection of video games. Users can view games, search and filter them, and add, edit or delete games.

## Features

- View all games and info about each game
- Add, edit and delete games
- Search games by title
- Filter games by genre and platform
- Sort by release year, rating or title
- Pagination
- Collection stats (total games, average rating, games by platform and genre)
- Save game data in a JSON file
- Validate data before saving
- Log server requests

## Technologies

- Node.js
- Express
- JavaScript
- HTML
- CSS
- JSON

In Assignment 1 the project used only Node.js built-in modules. In Assignment 2 we moved it to Express and split the code into layers (routes, controllers, services, repositories, middleware).

## Project Structure

```text
video-game-collection/
├── routes/
├── controllers/
├── services/
├── repositories/
├── middlewares/
├── utils/
├── data/
├── public/
├── logs/
├── app.js
├── server.js
├── package.json
└── README.md
```

- `server.js` starts the server
- `app.js` sets up Express, middleware and routes
- `routes/` connects URLs to controller functions
- `controllers/` handle requests and send responses
- `services/` contain the main logic (search, sorting, pagination)
- `repositories/` read and write `data/games.json`
- `middlewares/` validation, logging and error handling
- `utils/` shared helpers: HTTP errors, lists of platforms and genres
- `public/` the front end

## How to Run

Clone the repository:

```bash
git clone https://github.com/rzxmiko/video-game-collection.git
cd video-game-collection
```

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

Open http://localhost:3000 in your browser.

To run in development mode:

```bash
npm run dev
```

## API Routes

| Method | Route | Description |
|---|---|---|
| GET | `/api/games` | Get all games |
| GET | `/api/games/stats` | Get collection stats |
| GET | `/api/games/:id` | Get a game by ID |
| POST | `/api/games` | Add a new game |
| PUT | `/api/games/:id` | Update a game |
| PATCH | `/api/games/:id` | Update some fields of a game |
| DELETE | `/api/games/:id` | Delete a game |

`GET /api/games` supports these query parameters:

- `genre`, `platform` — filter
- `search` — search by title
- `sort` — `releaseYear`, `rating` or `title`
- `order` — `asc` or `desc`
- `page`, `limit` — pagination

Example:

```
/api/games?genre=RPG&sort=rating&order=desc&page=1&limit=5
```

## Game Fields

```json
{
  "title": "The Witcher 3: Wild Hunt",
  "genre": "RPG",
  "platform": "PC",
  "releaseYear": 2015,
  "rating": 9.8,
  "completed": true,
  "tags": ["open-world", "story-rich"]
}
```

The `id` is created by the server and can't be changed.

## Team

Group: SE-2506

- Dilara Shamelova
- Zhanbota Shyntemir
- Zhamila Bapan
- Diana Yessendos

## Assignment

Assignment 2 — Web Application Architecture with Express
