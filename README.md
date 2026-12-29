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
- Store games and genres in a PostgreSQL database
- Search free game giveaways through an external API (GamerPower)
- Validate data before saving
- Log server requests

## Technologies

- Node.js
- Express
- PostgreSQL (`pg` driver, no ORM)
- dotenv
- JavaScript
- HTML
- CSS

In Assignment 1 the project used only Node.js built-in modules. In Assignment 2 we moved it to Express and split the code into layers (routes, controllers, services, repositories, middleware). In Assignment 3 we replaced the JSON file with PostgreSQL and added an external API.

## Project Structure

```text
video-game-collection/
├── config/
├── db/
├── routes/
├── controllers/
├── services/
├── repositories/
├── middlewares/
├── utils/
├── public/
├── logs/
├── .env.example
├── app.js
├── server.js
├── package.json
└── README.md
```

- `server.js` starts the server
- `app.js` sets up Express, middleware and routes
- `config/db.js` creates the connection pool to PostgreSQL
- `db/schema.sql` creates the tables, `db/seed.sql` adds 18 genres and 25 games
- `routes/` connects URLs to controller functions
- `controllers/` handle requests and send responses
- `services/` contain the main logic (checks, sorting, pagination, statistics, external API request)
- `repositories/` run SQL queries (including filter and search)
- `middlewares/` validation, logging and error handling
- `utils/` shared helpers: HTTP errors, lists of platforms and genres
- `public/` the front end

## Database

There are two tables. One genre has many games.

- `genres`: `id`, `name`
- `games`: `id`, `title`, `platform`, `genre_id`, `release_year`, `rating`, `completed`, `tags`

`games.genre_id` is a foreign key to `genres.id` with `ON DELETE RESTRICT`: a genre that still has games cannot be deleted.

## How to Run

You need Node.js and PostgreSQL.

Clone the repository:

```bash
git clone https://github.com/rzxmiko/video-game-collection.git
cd video-game-collection
```

Install dependencies:

```bash
npm install
```

Create a database named `video_games` (in pgAdmin or with this command):

```bash
psql -U postgres -c "CREATE DATABASE video_games"
```

Create the tables and add the data. Run `schema.sql` first, then `seed.sql`:

```bash
psql -U postgres -d video_games -f db/schema.sql
psql -U postgres -d video_games -f db/seed.sql
```

In pgAdmin you can open both files in the Query Tool of `video_games` and run them in the same order.

Copy `.env.example` to a new file `.env` and write your own PostgreSQL password:

```text
PORT=3000
DATABASE_URL=postgres://postgres:your_password@localhost:5432/video_games
EXTERNAL_API_URL=https://www.gamerpower.com/api/giveaways
```

The `.env` file is not uploaded to GitHub.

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
| GET | `/api/genres` | Get all genres |
| GET | `/api/external?query=hades` | Search free giveaways in the external API |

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

## External API

The browser calls our server, and the server calls [GamerPower](https://www.gamerpower.com/api-read) with `fetch()`. The response has up to 5 results with `title`, `worth`, `platforms` and `url`.

## Error Codes

| Code | When |
|---|---|
| 400 | Invalid data, invalid ID, unknown genre or empty `query` |
| 404 | Game, route or giveaway not found |
| 405 | Method is not allowed |
| 409 | The same game on the same platform already exists |
| 500 | Server or database error |
| 502 | The external API is unavailable |

## Game Fields

```json
{
  "title": "The Witcher 3: Wild Hunt",
  "genreId": 4,
  "platform": "PC",
  "releaseYear": 2015,
  "rating": 9.8,
  "completed": true,
  "tags": ["open-world", "story-rich"]
}
```

`genreId` is an ID from `GET /api/genres`. Responses also contain the genre name in `genre`.

The `id` is created by the server and can't be changed.

## Team

Group: SE-2506

- Dilara Shamelova
- Zhanbota Shyntemir
- Zhamila Bapan
- Diana Yessendos

## Assignment

Assignment 3 — PostgreSQL Database and External API
