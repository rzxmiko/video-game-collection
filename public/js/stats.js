function renderKeyValueList(parent, title, obj) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = `${title}: `;
  p.appendChild(strong);

  const entries = Object.entries(obj || {});
  const text = entries.length ? entries.map(([k, v]) => `${k}: ${v}`).join(", ") : "—";
  p.appendChild(document.createTextNode(text));
  parent.appendChild(p);
}

export async function loadStats() {
  const container = document.getElementById("stats-content");
  if (!container) return;

  container.textContent = "Loading stats...";

  try {
    const res = await fetch("/api/games/stats");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const stats = await res.json();

    container.replaceChildren();

    const totalP = document.createElement("p");
    totalP.innerHTML = "<strong>Total games:</strong> ";
    totalP.appendChild(document.createTextNode(String(stats.total ?? 0)));
    container.appendChild(totalP);

    const avgP = document.createElement("p");
    avgP.innerHTML = "<strong>Average rating:</strong> ";
    avgP.appendChild(
      document.createTextNode(stats.averageRating == null ? "N/A" : String(stats.averageRating))
    );
    container.appendChild(avgP);

    renderKeyValueList(container, "By platform", stats.byPlatform);
    renderKeyValueList(container, "By genre", stats.byGenre);
  } catch (err) {
    container.textContent = `Failed to load stats: ${err.message}`;
  }
}