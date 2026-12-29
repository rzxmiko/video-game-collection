const form = document.getElementById('game-form');
const formTitle = document.getElementById('form-title');
const submitButton = document.getElementById('submit-button');
const cancelEditButton = document.getElementById('cancel-edit');
const formMessage = document.getElementById('form-message');
const list = document.getElementById('game-list');
const listMessage = document.getElementById('list-message');
const genreFilter = document.getElementById('genre-filter');
const platformFilter = document.getElementById('platform-filter');
const count = document.getElementById('count');
const detailsCard = document.getElementById('details-card');
const details = document.getElementById('details');
const closeDetailsButton = document.getElementById('close-details');

// id of the game being edited; null means the form creates a new game
let editingId = null;

const searchInput = document.getElementById('search');
const sortSelect = document.getElementById('sort');
const orderSelect = document.getElementById('order');
const limitSelect = document.getElementById('limit');
const prevButton = document.getElementById('prev-page');
const nextButton = document.getElementById('next-page');
const pageInfo = document.getElementById('page-info');
const listStatus = document.getElementById('list-status');

let currentPage = 1;
let latestRequest = 0;

const genreSelect = document.getElementById('genre-select');

// Form dropdown: genres come from the database through GET /api/genres.
// The option value is the genre id (sent to the server), the text is its name.
// Filter dropdown uses genre name as value.
async function loadGenreOptions() {
    try {
        const genres = await api('/api/genres');

        genreSelect.replaceChildren();
        const formPlaceholder = document.createElement('option');
        formPlaceholder.value = '';
        formPlaceholder.textContent = 'Choose a genre';
        genreSelect.append(formPlaceholder);

        genreFilter.replaceChildren();
        const filterPlaceholder = document.createElement('option');
        filterPlaceholder.value = '';
        filterPlaceholder.textContent = 'All genres';
        genreFilter.append(filterPlaceholder);

        for (const genre of genres) {
            const option = document.createElement('option');
            option.value = genre.id;
            option.textContent = genre.name;
            genreSelect.append(option);

            const filterOption = document.createElement('option');
            filterOption.value = genre.name;
            filterOption.textContent = genre.name;
            genreFilter.append(filterOption);
        }
    } catch (error) {
        genreSelect.replaceChildren();
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'Could not load genres';
        genreSelect.append(option);
        showMessage(formMessage, `Could not load genres. ${error.message}`, 'error');
    }
}

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `message ${type}`;
    element.hidden = false;
}

// Builds a readable message from an error response:
// { error }, { error, message } or { error, details: [{ field, message }] }
function errorText(status, data) {
    if (Array.isArray(data?.details) && data.details.length > 0) {
        const parts = data.details.map(item => `${item.field}: ${item.message}`);
        return `Error ${status}: ${parts.join('; ')}`;
    }

    return `Error ${status}: ${data?.message || data?.error || 'Request failed'}`;
}

// Sends a request to the API and returns the JSON body.
// Throws an error with a readable message if the status is not 2xx.
async function api(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...options.headers }
    });

    // 204 No Content has no body
    const data = response.status === 204 ? null : await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(errorText(response.status, data));
    }

    return data;
}

function makeButton(text, className, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    if (className) button.className = className;
    button.addEventListener('click', onClick);
    return button;
}

// Safe rendering: only textContent, no innerHTML with user data
function renderGame(game) {
    const li = document.createElement('li');
    li.className = game.id === editingId ? 'game editing' : 'game';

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

    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(
        makeButton('Details', 'secondary', () => showDetails(game.id)),
        makeButton('Edit', 'secondary', () => startEdit(game)),
        makeButton('Delete', 'danger', () => removeGame(game))
    );

    side.append(rating, status, actions);
    li.append(info, side);
    return li;
}

// GET /api/games?platform=...&genre=...
async function loadGames() {
    const requestId = ++latestRequest;
    const params = new URLSearchParams();

    if (platformFilter.value) {
        params.set('platform', platformFilter.value);
    }

    if (genreFilter.value) {
        params.set('genre', genreFilter.value);
    }

    if (searchInput.value.trim()) {
        params.set('search', searchInput.value.trim());
    }

    params.set('sort', sortSelect.value);
    params.set('order', orderSelect.value);
    params.set('page', currentPage);
    params.set('limit', limitSelect.value);

    // Loading state
    showMessage(listStatus, 'Loading games...', 'loading');
    list.replaceChildren();
    prevButton.disabled = true;
    nextButton.disabled = true;

    try {
        const body = await api(`/api/games?${params.toString()}`);

        if (requestId !== latestRequest) return;

        const games = body.data;
        const pagination = body.pagination;

        if (pagination.totalPages > 0 &&
            currentPage > pagination.totalPages) {
            currentPage = pagination.totalPages;
            return loadGames();
        }

        count.textContent = `(${pagination.totalItems})`;

        pageInfo.textContent =
            `Page ${pagination.totalPages ? pagination.page : 0} of ${pagination.totalPages}`;

        prevButton.disabled = currentPage <= 1;
        nextButton.disabled = currentPage >= pagination.totalPages;

        // Empty state
        if (games.length === 0) {
            showMessage(listStatus, 'No games found', 'empty');
            return;
        }

        for (const game of games) {
            list.append(renderGame(game));
        }

        // Success state
        showMessage(
            listStatus,
            `${games.length} games shown`,
            'success'
        );

    } catch (error) {
        if (requestId !== latestRequest) return;

        count.textContent = '';
        pageInfo.textContent = '';

        // Error state
        showMessage(
            listStatus,
            `Could not load games. ${error.message}`,
            'error'
        );
    }
}

// GET /api/games/:id: show all fields of one game
async function showDetails(id) {
    try {
        const game = await api(`/api/games/${encodeURIComponent(id)}`);

        const rows = [
            ['ID', game.id],
            ['Title', game.title],
            ['Platform', game.platform],
            ['Genre', game.genre],
            ['Release year', game.releaseYear],
            ['Rating', game.rating],
            ['Completed', game.completed ? 'Yes' : 'No'],
            ['Tags', (game.tags ?? []).join(', ') || '—']
        ];

        details.replaceChildren();
        for (const [label, value] of rows) {
            const dt = document.createElement('dt');
            dt.textContent = label;
            const dd = document.createElement('dd');
            dd.textContent = String(value);
            details.append(dt, dd);
        }

        detailsCard.hidden = false;
        detailsCard.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        showMessage(listMessage, error.message, 'error');
    }
}

// Tells stats.js that the games changed, so the statistics must be reloaded
function notifyGamesChanged() {
    document.dispatchEvent(new Event('games-changed'));
}

function getFormData() {
    const fd = new FormData(form);

    const toNumber = value => (value === '' ? null : Number(value));

    return {
        title: fd.get('title'),
        platform: fd.get('platform'),
        // id of the chosen genre; empty choice -> null, so the server returns 400
        genreId: toNumber(fd.get('genreId')),
        releaseYear: toNumber(fd.get('releaseYear')),
        rating: toNumber(fd.get('rating')),
        completed: fd.get('completed') === 'on',
        tags: fd.get('tags')
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag !== '')
    };
}

// Fills the form with a game and switches it to edit mode
function startEdit(game) {
    editingId = game.id;

    form.elements.title.value = game.title;
    form.elements.platform.value = game.platform;
    form.elements.genreId.value = String(game.genreId);
    form.elements.releaseYear.value = game.releaseYear;
    form.elements.rating.value = game.rating;
    form.elements.tags.value = (game.tags ?? []).join(', ');
    form.elements.completed.checked = game.completed;

    formTitle.textContent = `Edit "${game.title}"`;
    submitButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    formMessage.hidden = true;

    form.scrollIntoView({ behavior: 'smooth' });
    loadGames();
}

// Back to "add a new game" mode
function stopEdit() {
    editingId = null;
    form.reset();
    formTitle.textContent = 'Add a game';
    submitButton.textContent = 'Add';
    cancelEditButton.hidden = true;
}

// POST /api/games (new game) or PUT /api/games/:id (edit)
form.addEventListener('submit', async event => {
    event.preventDefault();
    formMessage.hidden = true;

    const isEdit = editingId !== null;
    const url = isEdit ? `/api/games/${encodeURIComponent(editingId)}` : '/api/games';

    try {
        const game = await api(url, {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(getFormData())
        });

        showMessage(
            formMessage,
            isEdit ? `Game "${game.title}" updated!` : `Game "${game.title}" added!`,
            'success'
        );
        stopEdit();
        loadGames();
        notifyGamesChanged();
    } catch (error) {
        showMessage(formMessage, error.message, 'error');
    }
});

// DELETE /api/games/:id with a confirmation first
async function removeGame(game) {
    const ok = confirm(`Delete "${game.title}"? This cannot be undone.`);
    if (!ok) return;

    try {
        await api(`/api/games/${encodeURIComponent(game.id)}`, { method: 'DELETE' });

        if (editingId === game.id) stopEdit();
        detailsCard.hidden = true;

        notifyGamesChanged();
        await loadGames();
        showMessage(listMessage, `Game "${game.title}" deleted.`, 'success');
    } catch (error) {
        showMessage(listMessage, error.message, 'error');
    }
}

cancelEditButton.addEventListener('click', () => {
    stopEdit();
    formMessage.hidden = true;
    loadGames();
});

closeDetailsButton.addEventListener('click', () => {
    detailsCard.hidden = true;
});

// Hide the list message when filters change
function onFilterChange() {
    currentPage = 1;
    listMessage.hidden = true;
    loadGames();
}

platformFilter.addEventListener('change', onFilterChange);
genreFilter.addEventListener('change', onFilterChange);
searchInput.addEventListener('input', onFilterChange);
sortSelect.addEventListener('change', onFilterChange);
orderSelect.addEventListener('change', onFilterChange);
limitSelect.addEventListener('change', onFilterChange);

prevButton.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadGames();
    }
});

nextButton.addEventListener('click', () => {
    currentPage++;
    loadGames();
});

loadGames();
loadGenreOptions();

const externalForm = document.getElementById('external-form');
const externalQuery = document.getElementById('external-query');
const externalResults = document.getElementById('external-results');
const externalMessage = document.getElementById('external-message');

if (externalForm && externalQuery && externalResults && externalMessage) {
    externalForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const query = externalQuery.value.trim();

        externalResults.replaceChildren();

        if (!query) {
            showMessage(
                externalMessage,
                'Please enter a game title.',
                'error'
            );
            return;
        }

        showMessage(
            externalMessage,
            'Searching...',
            'loading'
        );

        try {
            const result = await api(
                `/api/external?query=${encodeURIComponent(query)}`
            );

            for (const game of result.data) {
                const article = document.createElement('article');

                const title = document.createElement('h3');
                title.textContent = game.title;

                const worth = document.createElement('p');
                worth.textContent = `Value: ${game.worth}`;

                const platforms = document.createElement('p');
                platforms.textContent = `Platforms: ${game.platforms}`;

                article.append(title, worth, platforms);

                if (game.url) {
                    const link = document.createElement('a');
                    link.href = game.url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.textContent = 'Open offer';

                    article.append(link);
                }

                externalResults.append(article);
            }

            showMessage(
                externalMessage,
                'External results loaded successfully!',
                'success'
            );
        } catch (error) {
            showMessage(
                externalMessage,
                error.message,
                'error'
            );
        }
    });
}