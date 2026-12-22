function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function formatMap(map) {
  const entries = Object.entries(map || {});
  if (entries.length === 0) return '—';
  return entries
    .map(([key, count]) => `${escapeHtml(key)}: ${escapeHtml(count)}`)
    .join(', ');
}

export async function loadStats() {
  const container = document.getElementById('stats-content');
  if (!container) return;

  try {
    const res = await fetch('/api/games/stats', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const stats = await res.json();

    const total = stats.total ?? 0;
    const avgRating =
      typeof stats.averageRating === 'number'
        ? stats.averageRating.toFixed(1)
        : stats.averageRating ?? 'N/A';

    container.innerHTML = `
      <p><strong>Total games:</strong> ${escapeHtml(total)}</p>
      <p><strong>Average rating:</strong> ${escapeHtml(avgRating)}</p>
      <p><strong>By platform:</strong> ${formatMap(stats.byPlatform)}</p>
      <p><strong>By genre:</strong> ${formatMap(stats.byGenre)}</p>
    `;
  } catch (err) {
    container.textContent = `Failed to load stats: ${err.message}`;
  }
}

function initStats() {
  const refreshBtn = document.getElementById('refresh-stats');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadStats();
    });
  }
  // app.js sends this event after a game is added, edited or deleted
  document.addEventListener('games-changed', loadStats);
  loadStats();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStats, { once: true });
} else {
  initStats();
}