// Allowed platforms and genres, used by the service and validateGame
export const platforms = [
    'PC', 'macOS', 'Linux',
    'PlayStation 3', 'PlayStation 4', 'PlayStation 5',
    'Xbox 360', 'Xbox One', 'Xbox Series X/S',
    'Nintendo Switch', 'Nintendo Switch 2',
    'Android', 'iOS', 'Other'
];

export const genres = [
    'Action', 'Adventure', 'Action-adventure',
    'RPG', 'Simulation', 'Sandbox', 'Roguelike',
    'Puzzle', 'Battle Royale', 'Shooter',
    'Horror', 'Strategy', 'Racing', 'Sports',
    'Platformer', 'Survival', 'Fighting', 'Other'
];

// Finds the option ignoring case and extra spaces, returns null if there is none
export function normalizeChoice(value, options) {
    if (typeof value !== 'string') {
        return null;
    }

    return options.find(option =>
        option.toLowerCase() === value.trim().toLowerCase()
    ) ?? null;
}
