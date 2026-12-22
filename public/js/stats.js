export async function loadStats() {
  const container = document.getElementById("stats-content");
  if (!container) return;

  try {
    const res = await fetch("/api/games/stats");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const stats = await res.json();

    const platformsText = Object.entries(stats.byPlatform || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ") || "—";

    const genresText = Object.entries(stats.byGenre || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ") || "—";

    container.innerHTML = `
      <p><strong>Total games:</strong> ${stats.total}</p>
      <p><strong>Average rating:</strong> ${stats.averageRating ?? "N/A"}</p>
      <p><strong>By platform:</strong> ${platformsText}</p>
      <p><strong>By genre:</strong> ${genresText}</p>
    `;
  } catch (err) {
    container.textContent = `Failed to load stats: ${err.message}`;
  }
}