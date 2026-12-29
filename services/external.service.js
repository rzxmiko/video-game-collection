const EXTERNAL_API_URL =
    process.env.EXTERNAL_API_URL ||
    'https://www.gamerpower.com/api/giveaways';

function createHttpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

export async function searchExternalGames(query) {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
        throw createHttpError(400, 'Query is required');
    }

    let response;
    try {
        const url = new URL(EXTERNAL_API_URL);
        url.searchParams.set('title', cleanQuery);

        response = await fetch(url, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(10000)
        });
    } catch (err) {
        console.error('External API error:', err.message);
        throw createHttpError(502, 'External API is unavailable');
    }

    if (!response.ok) {
        throw createHttpError(502, 'External API request failed');
    }

    let data;
    try {
        data = await response.json();
    } catch {
        throw createHttpError(502, 'Invalid API response');
    }

    if (!Array.isArray(data)) {
        if (data && data.status === 0) {
            throw createHttpError(404, 'No games found');
        }
        throw createHttpError(502, 'Unexpected API response format');
    }

    const needle = cleanQuery.toLowerCase();
    const filtered = data.filter(
        (item) => typeof item?.title === 'string' && item.title.toLowerCase().includes(needle)
    );

    if (filtered.length === 0) {
        throw createHttpError(404, 'No games found');
    }

    return filtered.slice(0, 5).map((item) => ({
        title: item.title ?? 'Unknown',
        worth: item.worth ?? 'Not specified',
        platforms: item.platforms ?? 'Not specified',
        url: item.open_giveaway_url ?? ''
    }));
}