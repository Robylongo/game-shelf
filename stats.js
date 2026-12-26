export function summarize(data, game) {
  const counts = { backlog: 0, playing: 0, completed: 0, dropped: 0 };
  let hours = 0,
    missing = 0;
  for (const id of data.games) {
    const status = data.statuses?.[id];
    counts[Object.hasOwn(counts, status) ? status : "backlog"]++;
    const time = game(id)?.main;
    if (Number.isFinite(time) && time > 0) hours += time;
    else missing++;
  }
  const total = data.games.length;
  return {
    total,
    counts,
    hours,
    missing,
    rate: total ? Math.round((100 * counts.completed) / total) : 0,
  };
}

export function statistics(data, game, escape) {
  const { total, counts, hours, missing, rate } = summarize(data, game);
  const percent = (n) => (total ? (100 * n) / total : 0);
  const statuses = Object.entries(counts);
  const estimate =
    total && missing === total
      ? "—"
      : hours.toLocaleString(undefined, { maximumFractionDigits: 1 }) + "h";
  return `<div class="library-stats">
    <div class="stats-summary">
      <div>Games<b>${total}</b>Entire library</div>
      <div>Story hours<b>${estimate}</b>${missing ? `${missing} missing` : "Estimated total"}</div>
      <div>Completion<b>${rate}%</b>${counts.completed} of ${total} games</div>
    </div>
    <h3>Play status</h3>
    ${total ? `<div class="stats-track" aria-hidden="true">${statuses.map(([status, n]) => `<span class="stat-${status}" style="width:${percent(n)}%"></span>`).join("")}</div>` : "<p>Add games to your library to track progress.</p>"}
    <ul class="stats-key">${statuses.map(([status, n]) => `<li><i class="stat-${status}"></i>${status}<b>${n}</b></li>`).join("")}</ul>
    <h3>Collections</h3>
    ${
      data.collections.length
        ? `<ul class="stats-groups">${data.collections
            .map(
              (c) => `<li><span>${escape(c.name)}</span><b>${c.games.length}</b>
    <div class="stats-track" aria-hidden="true"><span style="width:${percent(c.games.length)}%"></span></div></li>`,
            )
            .join("")}</ul>`
        : "<p>No collections yet.</p>"
    }
  </div>`;
}
