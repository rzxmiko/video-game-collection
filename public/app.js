const GENRES = [
    'Action', 'Adventure', 'Action-adventure',
    'RPG', 'Simulation', 'Sandbox', 'Roguelike',
    'Puzzle', 'Battle Royale', 'Shooter',
    'Horror', 'Strategy', 'Racing', 'Sports',
    'Platformer', 'Survival', 'Fighting', 'Other'
];

const form = document.getElementById('game-form');
const formMessage = document.getElementById('form-message');
const list = document.getElementById('game-list');
const listMessage = document.getElementById('list-message');
const genreFilter = document.getElementById('genre-filter');
const platformFilter = document.getElementById('platform-filter');
const count = document.getElementById('count');

document.querySelectorAll('.genre-select').forEach(select => {
    for (const genre of GENRES) {
        const option = document.createElement('option');
        option.value = genre;
        option.textContent = genre;
        select.append(option);
    }
});

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `message ${type}`;
    element.hidden = false;
}

function renderGame(game) {
    const li = document.createElement('li');
    li.className = 'game';

    const info = document.createElement('div');

    const title = document.createElement('h3');
    title.textContent = game.title;

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `${game.platform} · ${game.genre} · ${game.releaseYear}`;

    const tags = document.createElement('div');
    tags.className = 'tags';
    for (const tag of game.tags ?? []) {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = tag;
        tags.append(span);
    }

    info.append(title, meta, tags);

    const side = document.createElement('div');
    side.className = 'side';

    const rating = document.createElement('div');
    rating.className = 'rating';
    rating.textContent = `★ ${game.rating}`;

    const status = document.createElement('div');
    status.className = game.completed ? 'status done' : 'status';
    status.textContent = game.completed ? 'Completed' : 'Not completed';

    side.append(rating, status);
    li.append(info, side);
    return li;
}

async function loadGames() {
    // Build query parameters: ?platform=PC&genre=RPG
    const params = new URLSearchParams();
    if (platformFilter.value) params.set('platform', platformFilter.value);
    if (genreFilter.value) params.set('genre', genreFilter.value);

    const query = params.toString();
    const url = query ? `/api/games?${query}` : '/api/games';

    listMessage.hidden = true;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || `Error ${response.status}`);
        }

        list.replaceChildren();
        count.textContent = `(${data.length})`;

        if (data.length === 0) {
            const empty = document.createElement('li');
            empty.className = 'empty';
            empty.textContent = 'No games found';
            list.append(empty);
            return;
        }

        for (const game of data) {
            list.append(renderGame(game));
        }
    } catch (error) {
        showMessage(listMessage, `Could not load games: ${error.message}`, 'error');
    }
}

function getFormData() {
    const fd = new FormData(form);

    const toNumber = value => (value === '' ? null : Number(value));

    return {
        title: fd.get('title'),
        platform: fd.get('platform'),
        genre: fd.get('genre'),
        releaseYear: toNumber(fd.get('releaseYear')),
        rating: toNumber(fd.get('rating')),
        completed: fd.get('completed') === 'on',
        tags: fd.get('tags')
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag !== '')
    };
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    formMessage.hidden = true;

    try {
        const response = await fetch('/api/games', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getFormData())
        });

        const data = await response.json();

        if (response.status === 201) {
            showMessage(formMessage, `Game "${data.title}" added!`, 'success');
            form.reset();
            loadGames();
        } else {
            showMessage(formMessage, `Error ${response.status}: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(formMessage, `Server is not available: ${error.message}`, 'error');
    }
});

platformFilter.addEventListener('change', loadGames);
genreFilter.addEventListener('change', loadGames);

loadGames();