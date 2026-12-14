# Video Game Collection

A web application for keeping a personal collection of video games. Users can view games, filter them by genre and add new games.

## Features

- View all games in the collection
- Filter games by genre
- Add new games
- View game information and ratings
- Save game data in a JSON file
- Validate data before saving
- Log server requests

## Technologies

- Node.js
- JavaScript
- HTML
- CSS
- JSON

The project uses Node.js built-in modules without Express or other frameworks.

## Project Structure

```text
video-game-collection/
├── modules/
├── data/
├── public/
├── logs/
├── server.js
├── package.json
└── README.md
```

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
| GET | `/api/games?genre=RPG` | Filter games by genre |
| GET | `/api/games/:id` | Get a game by ID |
| POST | `/api/games` | Add a new game |

## Team

Group: SE-2506

- Dilara Shamelova
- Zhanbota Shyntemir
- Zhamila Bapan
- Diana Yessendos

## Assignment

Assignment 1 — Server-Side Programming Fundamentals with Node.js