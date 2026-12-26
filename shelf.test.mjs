import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
beforeEach(async (t) => {
  const html = readFileSync("docs/index.html", "utf8");
  const { window } = new JSDOM(html, {
    url: "https://example.org/game-shelf/",
  });
  for (const k of [
    "document",
    "window",
    "localStorage",
    "Element",
    "Node",
    "HTMLElement",
    "MutationObserver",
    "HTMLTemplateElement",
  ])
    globalThis[k] = window[k];
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.onclose?.();
  };
  globalThis.fetch = async () => ({
    json: async () => JSON.parse(readFileSync("docs/games.json")),
  });
  await import(
    "./docs/" +
      html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1] +
      "?test=" +
      encodeURIComponent(t.name)
  );
});
test("search, collect, sort and remove games without changing the original sample IDs", async () => {
  const $ = (s) => document.querySelector(s),
    click = (a) => $('[data-action="' + a + '"]').click();
  assert.equal(document.querySelectorAll(".card").length, 12);
  assert.ok($("strong svg"));
  click("add");
  function search(q) {
    $("#query").value = q;
    $("#query").dispatchEvent(new window.Event("input"));
  }
  search("elden rng");
  assert.match($(".result").textContent, /Elden Ring/);
  search("balatro");
  $(".result").click();
  assert.equal($("dialog h2").textContent, "Balatro");
  $("dialog .primary").click();
  assert.equal($(".card h3").textContent, "Balatro");
  click("select");
  $(".card").click();
  click("assign");
  $("#name").value = "Spring 23";
  click("create");
  click("nav:3");
  assert.equal($(".card h3").textContent, "Balatro");
  click("select");
  $(".card").click();
  click("remove");
  click("confirm");
  assert.equal($(".card"), null);
  click("nav:-1");
  assert.equal($(".card h3").textContent, "Balatro");
  $("select").selectedIndex = 4;
  $("select").dispatchEvent(new window.Event("change"));
  assert.equal($(".meta b").textContent, "96");
  globalThis.confirm = () => true;
  click("reset");
  assert.equal($(".card h3").textContent, "Balatro");
  assert.equal(
    JSON.parse(localStorage.getItem("game-shelf-v1")).games.length,
    1,
  );
});

test("settings switch themes, restore on reload and preserve the library", () => {
  document.querySelector('[data-action="new"]').click();
  document.querySelector("#name").value = "Saved collection";
  document.querySelector('[data-action="make"]').click();
  document.querySelector('[data-action="nav:-1"]').click();
  document.querySelector('[data-action="select"]').click();
  document.querySelector(".card").click();
  const library = localStorage.getItem("game-shelf-v1");
  assert.ok(library);
  const click = (action) =>
    document.querySelector(`[data-action="${action}"]`).click();
  click("settings");
  for (const mode of ["dark", "light", "system"]) {
    click("theme:" + mode);
    assert.equal(
      document.querySelector('.appearance [aria-pressed="true"]').dataset
        .action,
      "theme:" + mode,
    );
    const expected = mode === "system" ? "" : mode;
    assert.equal(document.documentElement.dataset.theme, expected || undefined);
    assert.equal(localStorage.getItem("game-shelf-theme"), expected || null);
    const reload = new JSDOM(readFileSync("docs/index.html", "utf8"), {
      url: "https://example.org/game-shelf/",
      runScripts: "dangerously",
      beforeParse(win) {
        if (expected) win.localStorage.setItem("game-shelf-theme", expected);
      },
    });
    assert.equal(
      reload.window.document.documentElement.dataset.theme,
      expected || undefined,
    );
  }
  assert.equal(localStorage.getItem("game-shelf-v1"), library);
  click("close");
  assert.ok(document.querySelector(".card.chosen"));
});
