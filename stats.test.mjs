import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { summarize, statistics } from "./stats.js";

test("only library games count, with missing statuses defaulting to backlog", () => {
  const data = Object.freeze({
    games: [1, 2, 3, 4],
    statuses: Object.freeze({
      1: "playing",
      2: "completed",
      3: "dropped",
      5: "completed",
    }),
  });
  assert.deepEqual(
    summarize(data, (id) => ({ main: [null, 1.5, 0, null, 3][id] })),
    {
      total: 4,
      counts: { backlog: 1, playing: 1, completed: 1, dropped: 1 },
      hours: 4.5,
      missing: 2,
      rate: 25,
    },
  );
});

function dashboard(games, collections = []) {
  return JSDOM.fragment(
    statistics(
      { games, collections },
      () => ({}),
      (s) => s,
    ),
  );
}
test("empty library and collections have usable defaults", () => {
  const view = dashboard([]);
  assert.match(view.textContent, /No collections yet/);
  assert.match(view.textContent, /Add games/);
  assert.deepEqual(
    [...view.querySelectorAll(".stats-summary b")].map((b) => b.textContent),
    ["0", "0h", "0%"],
  );
});
test("unknown hours are distinct from zero and empty collections remain visible", () => {
  const view = dashboard(
    [1],
    [
      { name: "Empty", games: [] },
      { name: "Favorites", games: [1] },
    ],
  );
  assert.match(view.textContent, /—1 missing/);
  assert.equal(view.querySelector(".stats-key b").textContent, "1");
  assert.deepEqual(
    [...view.querySelectorAll(".stats-groups b")].map((b) => b.textContent),
    ["0", "1"],
  );
});
