
const EXTERNAL_API_URL =
    process.env.EXTERNAL_API_URL ||
    'https://www.gamerpower.com/api/giveaways';

export async function searchExternalGames(query) {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
        const error = new Error('Query is required');
        error.status = 400;
        throw error;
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

        const error = new Error('External API is unavailable');
        error.status = 502;
        throw error;
    }

    if (!response.ok) {
        const error = new Error('External API request failed');
        error.status = 502;
        throw error;
    }

    let data;

    try {
        data = await response.json();
    } catch (err) {
        const error = new Error('Invalid API response');
        error.status = 502;
        throw error;
    }

    if (!Array.isArray(data) || data.length === 0) {
        const error = new Error('No games found');
        error.status = 404;
        throw error;
    }

    return data.slice(0, 5).map(item => ({
        title: item.title ?? 'Unknown',
        worth: item.worth ?? 'Not specified',
        platforms: item.platforms ?? 'Not specified',
        url: item.open_giveaway_url ?? ''
    }));
}
