import "@fontsource-variable/manrope";
import "./style.css";
import "./status.css";
import Fuse from "fuse.js";
import {
  createIcons,
  Gamepad2,
  LibraryBig,
  ChartPie,
  Folder,
  Plus,
  Search,
  Settings2,
  LayoutGrid,
  List,
  SquareCheck,
  Clock3,
  ArrowDownWideNarrow,
  X,
  Check,
  Trash2,
  ArrowUpRight,
  ChevronDown,
  Menu,
  Ellipsis,
  Bookmark,
  Star,
  Download,
  Upload,
  FolderPlus,
  ArrowUpDown,
} from "lucide";
import "./stats.css";
import { statistics } from "./stats.js";
const icons = {
  Gamepad2,
  LibraryBig,
  ChartPie,
  Folder,
  Plus,
  Search,
  Settings2,
  LayoutGrid,
  List,
  SquareCheck,
  Clock3,
  ArrowDownWideNarrow,
  X,
  Check,
  Trash2,
  ArrowUpRight,
  ChevronDown,
  Menu,
  Ellipsis,
  Bookmark,
  Star,
  Download,
  Upload,
  FolderPlus,
  ArrowUpDown,
};
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("dialog");
const catalog = await (await fetch("./games.json")).json();
const byId = new Map(catalog.map((g) => [g.id, g]));
const search = new Fuse(catalog, {
  keys: ["name"],
  threshold: 0.34,
  ignoreLocation: true,
});
const ids = catalog.slice(0, 12).map((g) => g.id);
const key = "game-shelf-v1";
let data = JSON.parse(localStorage.getItem(key)) || {
  games: [...ids],
  collections: [
    { name: "Winter games", games: [ids[0], ids[2], ids[7]] },
    { name: "Indie gems", games: [ids[1], ids[3], ids[6], ids[10]] },
    { name: "Weekend picks", games: [ids[9], ids[10]] },
  ],
  custom: [],
  demo: true,
};
let group = -1,
  selected = null,
  sort = 0,
  list = false,
  timer;
const statuses = ["backlog", "playing", "completed", "dropped"];
const statusLabel = (value) => value[0].toUpperCase() + value.slice(1);
function statusOf(id) {
  const value = data.statuses?.[id];
  return statuses.includes(value) ? value : "backlog";
}
function badge(id) {
  const value = statusOf(id);
  return `<span class="status-badge ${value}">${statusLabel(value)}</span>`;
}
const active = () => data.collections[group] || data;
const game = (id) => byId.get(id) || data.custom.find((g) => g.id === id);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (n) => '<i data-lucide="' + n + '"></i>';
const btn = (action, label, cls = "", title = "") =>
  `<button data-action="${action}" class="${cls}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ""}>${label}</button>`;
const time = (t) => (t ? Math.round(t * 2) / 2 + "h" : "—");
const cover = (g) =>
  `<div class="art"><span>${esc(g.name)}</span>${g.steam ? `<img alt="" src="https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${g.steam}/library_600x900.jpg" data-fallback="${esc(g.header)}">` : ""}</div>`;
document.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (img.tagName === "IMG") {
      if (img.dataset.fallback) {
        img.src = img.dataset.fallback;
        delete img.dataset.fallback;
      } else img.remove();
    }
  },
  true,
);
const paint = () => createIcons({ icons });
function save(msg) {
  localStorage.setItem(key, JSON.stringify(data));
  modal.close();
  selected = null;
  render();
  clearTimeout(timer);
  $("#toast").textContent = msg;
  timer = setTimeout(() => ($("#toast").textContent = ""), 2600);
}
const sorts = [
  "Recently added",
  "Shortest story",
  "Longest story",
  "Shortest 100%",
  "Highest score",
  "Newest release",
  "Oldest release",
  "Title A–Z",
];
function render() {
  const a = active(),
    games = a.games.map(game),
    hours = games.reduce((s, g) => s + (g.main || 0), 0);
  const metrics = [
    null,
    "main",
    "main",
    "full",
    "score",
    "date",
    "date",
    "name",
  ];
  if (sort)
    games.sort((x, y) => {
      let k = metrics[sort],
        u = x[k],
        v = y[k];
      return !u || !v
        ? Number(!!v) - Number(!!u)
        : ([2, 4, 5].includes(sort) ? -1 : 1) *
            (typeof u === "string" ? u.localeCompare(v) : u - v);
    });
  const nav = (c, i) =>
    btn(
      "nav:" + i,
      icon(i < 0 ? "library-big" : "folder") +
        "<span>" +
        esc(c.name || "All games") +
        "</span><small>" +
        c.games.length +
        "</small>",
      group === i ? "active" : "",
    );
  app.innerHTML = `<aside><strong><b>${icon("gamepad-2")}</b>GameShelf</strong><nav><label>Library</label>${nav(data, -1)}${btn("statistics", icon("chart-pie") + "Statistics")}<label>Collections ${btn("new", icon("plus"), "bare", "New collection")}</label>${data.collections.map(nav).join("")}${btn("new", icon("plus") + "New collection", "new")}</nav>${btn("settings", icon("settings-2") + "Settings", "settings")}</aside>
<main><header>${btn("menu", icon("menu"), "mobile", "Open library")}<div class="search">${icon("search")}<input id="query" placeholder="Search for a game…" aria-label="Search game catalog" autocomplete="off"><kbd>/</kbd><section hidden></section></div>${btn("add", icon("plus") + " Add game", "primary")}</header>
<article><div class="row"><h1>${esc(a.name || "My backlog")}</h1>${group >= 0 ? btn("edit", icon("ellipsis"), "", "Manage collection") : ""}</div>
<p class="stats">${games.length} game${games.length === 1 ? "" : "s"} <em>·</em> ${icon("clock-3")} ${Math.round(hours).toLocaleString()}h of main story${games.some((g) => !g.main) ? " (known times)" : ""}</p>
<div class="tools">${selected ? btn("cancel", "Cancel") + btn("assign", icon("folder-plus") + " Collect") + btn("remove", icon("trash-2") + " Remove (" + selected.size + ")", "danger") : `<div class="sort">${icon("arrow-down-wide-narrow")}<select aria-label="Sort games">${sorts.map((s, i) => "<option " + (i === sort ? "selected" : "") + ">" + s + "</option>").join("")}</select>${icon("chevron-down")}</div><div class="space"></div>${btn("select", icon("square-check") + " Select")}<div class="toggle">${btn("grid", icon("layout-grid"), list ? "" : "on", "Grid view")}${btn("list", icon("list"), list ? "on" : "", "List view")}</div>`}</div>
<div class="games ${list ? "list" : ""}">${games.map((g) => btn("game:" + g.id, cover(g) + (selected ? '<b class="box">' + (selected.has(g.id) ? icon("check") : "") + "</b>" : "") + `<div class="info"><h3>${esc(g.name)}</h3><div class="meta">${g.score ? '<b title="Metacritic score">' + g.score + "</b>" : ""}${g.date?.slice(0, 4) || "—"} <em>·</em> ${icon("clock-3")}${time(g.main)}</div>${badge(g.id)}</div>`, "card " + (selected?.has(g.id) ? "chosen" : ""))).join("")}</div>
${!games.length ? "<center><h2>Your shelf is empty</h2>" + btn("add", "Find a game", "primary") + "</center>" : ""}
${data.demo ? "<footer>Includes sample games. " + btn("reset", "Start fresh", "bare") + "</footer>" : ""}</article></main>`;
  $(".sort select")?.addEventListener("change", (e) => {
    sort = e.target.selectedIndex;
    render();
  });
  $("#query").oninput = results;
  $("#query").onfocus = results;
  paint();
}
function results() {
  const q = $("#query").value.trim(),
    panel = $("section");
  const matches = q
    ? search.search(q, { limit: 8 }).map((r) => r.item)
    : catalog.slice(12, 18);
  panel.hidden = false;
  panel.innerHTML =
    "<label>" +
    (q ? "Search results" : "Suggestions") +
    "</label>" +
    matches
      .map((g) =>
        btn(
          "detail:" + g.id,
          cover(g) +
            "<span>" +
            esc(g.name) +
            "<small> " +
            (g.date?.slice(0, 4) || "") +
            "</small></span>" +
            (data.games.includes(g.id) ? icon("check") : icon("plus")),
          "result",
        ),
      )
      .join("") +
    (q
      ? btn("custom", icon("plus") + " Add “" + esc(q) + "” manually", "result")
      : "");
  paint();
}
function show(title, body) {
  modal.innerHTML =
    '<div class="row"><h2>' +
    esc(title) +
    "</h2>" +
    btn("close", icon("x"), "bare", "Close") +
    "</div>" +
    body;
  paint();
  if (!modal.open) modal.showModal();
}
const videos = [
  "0uav6zQKiMQ",
  "NDMXQo_LalQ",
  "z1rUP17fayA",
  "hg25ONutphA",
  "dIynuCeLOoc",
  "yoFvVAMcwOE",
  "dkYOLIirm5w",
  "x_MtcOznfM4",
];
const notes = [
  [
    "Exploration rewards curiosity with hidden dungeons and wildly different builds.",
    "Quest objectives can be hard to follow.",
  ],
  [
    "Character stories keep moving forward even after a failed escape.",
    "Repeated rooms can feel familiar late in a run.",
  ],
  [
    "Strong character writing gives side quests real weight.",
    "The original PC review covers launch bugs and predates major updates.",
  ],
  [
    "Interconnected areas reward careful exploration.",
    "Long walks back to bosses can slow retries.",
  ],
  [
    "Creative combat and meaningful choices support very different playthroughs.",
    "Managing a full party’s inventory can be tedious.",
  ],
  [
    "Detailed environments make even quiet rides memorable.",
    "Deliberate animations slow everyday tasks.",
  ],
  [
    "Farming, friendships and exploration leave room for personal goals.",
    "Short days can make early chores feel rushed.",
  ],
  [
    "A strong father–son story complements weighty combat.",
    "Some miniboss encounters repeat.",
  ],
];
const link = (url, label) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ${icon("arrow-up-right")}</a>`;
function detail(id) {
  const g = game(id),
    i = ids.indexOf(id),
    q = encodeURIComponent(g.name),
    owned = data.games.includes(id);
  show(
    g.name,
    `<p>${esc(g.genre || "Custom game")} · ${esc(g.date || "Release unknown")}</p><div class="detail">${cover(g)}<div><label>Main story</label>${time(g.main)}<label>100% completion</label>${time(g.full)}<label>Metacritic</label>${g.score ? g.score + "/100" : "—"}</div></div>
${owned ? `<label class="status-field">Status<select id="game-status">${statuses.map((value) => `<option value="${value}" ${value === statusOf(id) ? "selected" : ""}>${statusLabel(value)}</option>`).join("")}</select></label>` : ""}
${id > 0 ? link("https://howlongtobeat.com/game/" + id, "HowLongToBeat estimates") : ""}
<h3>Reviews</h3>${(g.reviews || []).map((r) => "<p>" + esc(r) + "</p>").join("")}${notes[i] ? "<p><strong>Pro</strong> " + notes[i][0] + "</p><p><strong>Con</strong> " + notes[i][1] + "</p>" : ""}
${g.steam ? link("https://store.steampowered.com/app/" + g.steam + "/#app_reviews_hash", "Steam player reviews") : ""}
${link("https://www.metacritic.com/search/" + q + "/", "Find critic reviews on Metacritic")}
${videos[i] ? link("https://www.youtube.com/watch?v=" + videos[i], "Watch IGN review") : link("https://www.youtube.com/results?search_query=" + q + "+IGN+review", "Search YouTube for IGN reviews")}
${link("https://www.youtube.com/results?search_query=" + q + "+ACG+review", "Search YouTube for ACG reviews")}
<div class="actions">${!active().games.includes(id) ? btn("insert:" + id, group < 0 ? "Add to backlog" : "Add to collection", "primary") : ""}${owned ? btn("organize:" + id, "Collections") + btn("delete:" + id, "Remove", "danger") : ""}</div>`,
  );
  if (owned) {
    $("#game-status").onchange = (event) => {
      (data.statuses ??= {})[id] = event.target.value;
      localStorage.setItem(key, JSON.stringify(data));
      render();
    };
  }
}
function insert(id) {
  for (const c of new Set([data, active()]))
    if (!c.games.includes(id)) c.games.unshift(id);
  save("Game added");
}
function organize(items) {
  if (!items.length) return;
  show(
    "Add to collection",
    data.collections
      .map((c, i) => btn("choose:" + i, icon("folder") + esc(c.name), "result"))
      .join("") +
      '<input id="name" maxlength="50" placeholder="New collection name">' +
      btn("create", "Create and add", "primary"),
  );
  modal.onclick = (e) => {
    const [cmd, index] = (
      e.target.closest("button")?.dataset.action || ""
    ).split(":");
    if (cmd === "create" || cmd === "choose") {
      const c = cmd === "create" ? newGroup() : data.collections[index];
      if (!c) return;
      c.games = [...new Set([...items, ...c.games])];
      save("Added to " + c.name);
    }
  };
}
function newGroup(edit = false) {
  const name = $("#name").value.trim();
  if (
    !name ||
    data.collections.some(
      (c) =>
        c.name.toLowerCase() === name.toLowerCase() &&
        (!edit || c !== active()),
    )
  ) {
    $("#name").setCustomValidity("Enter a unique collection name");
    $("#name").reportValidity();
    return;
  }
  if (edit) {
    active().name = name;
    return active();
  }
  const c = { games: [], name };
  data.collections.push(c);
  return c;
}
function remove(items) {
  if (!items.length) return;
  show(
    "Remove " + items.length + " game" + (items.length === 1 ? "" : "s") + "?",
    "<p>" +
      (group < 0
        ? "This removes your selection from the backlog and all collections."
        : "Games will stay in your backlog.") +
      "</p>" +
      btn("confirm", "Remove", "danger"),
  );
  modal.querySelector("[data-action=confirm]").onclick = () => {
    for (const c of group < 0 ? [data, ...data.collections] : [active()])
      c.games = c.games.filter((id) => !items.includes(id));
    if (group < 0) for (const id of items) delete data.statuses?.[id];
    save("Removed selection");
  };
}
function restore(raw) {
  const d = JSON.parse(raw);
  if (
    !Array.isArray(d.custom) ||
    !Array.isArray(d.collections) ||
    !Array.isArray(d.games)
  )
    throw Error();
  const clean = { custom: [], games: [], collections: [], demo: !!d.demo };
  for (const g of d.custom) {
    if (
      typeof g.name !== "string" ||
      !Number.isSafeInteger(g.id) ||
      g.id >= -1000000000
    )
      throw Error();
    clean.custom.push({ name: g.name, id: g.id });
  }
  const valid = new Set([...byId.keys(), ...clean.custom.map((g) => g.id)]);
  if (!d.games.every((id) => valid.has(id))) throw Error();
  clean.games = [...new Set(d.games)];
  if (d.statuses !== undefined) {
    if (
      !d.statuses ||
      typeof d.statuses !== "object" ||
      Array.isArray(d.statuses)
    )
      throw Error();
    const members = new Set(clean.games.map(String));
    clean.statuses = {};
    for (const [id, value] of Object.entries(d.statuses)) {
      if (!members.has(id) || !statuses.includes(value)) throw Error();
      clean.statuses[id] = value;
    }
  }
  for (const c of d.collections) {
    if (
      typeof c.name !== "string" ||
      !c.games.every((id) => clean.games.includes(id))
    )
      throw Error();
    clean.collections.push({ name: c.name, games: [...new Set(c.games)] });
  }
  if (confirm("Replace this browser’s backlog with the backup?")) {
    data = clean;
    group = -1;
    save("Backup restored");
  }
}
document.addEventListener("click", (e) => {
  if (!e.target.closest("aside,.mobile")) $("aside").classList.remove("open");
  if (!e.target.closest(".search") && $("section")) $("section").hidden = true;
  const action = e.target.closest("button")?.dataset.action;
  if (!action) return;
  const [cmd, arg] = action.split(":"),
    id = Number(arg);
  switch (cmd) {
    case "menu":
      $("aside").classList.toggle("open");
      break;
    case "nav":
      group = id;
      selected = null;
      render();
      break;
    case "add":
      $("#query").focus();
      results();
      break;
    case "custom": {
      const g = { id: -Date.now(), name: $("#query").value.trim() };
      data.custom.push(g);
      insert(g.id);
      break;
    }
    case "game":
      if (selected) {
        selected.has(id) ? selected.delete(id) : selected.add(id);
        render();
        break;
      }
    case "detail":
      $("section").hidden = true;
      detail(id);
      break;
    case "insert":
      insert(id);
      break;
    case "close":
      modal.close();
      break;
    case "grid":
    case "list":
      list = cmd === "list";
      render();
      break;
    case "select":
    case "cancel":
      selected = cmd === "select" ? new Set() : null;
      render();
      break;
    case "assign":
      organize([...selected]);
      break;
    case "organize":
      organize([id]);
      break;
    case "delete":
      remove([id]);
      break;
    case "remove":
      remove([...selected]);
      break;
    case "new":
    case "edit":
      show(
        cmd === "edit" ? "Manage collection" : "New collection",
        '<input id="name" maxlength="50" placeholder="Collection name" value="' +
          (cmd === "edit" ? esc(active().name) : "") +
          '">' +
          btn(cmd === "edit" ? "rename" : "make", "Save", "primary") +
          (cmd === "edit" ? btn("drop", "Delete collection", "danger") : ""),
      );
      $("#name").focus();
      break;
    case "make":
    case "rename":
      if (newGroup(cmd === "rename")) {
        if (cmd === "make") group = data.collections.length - 1;
        save("Collection saved");
      }
      break;
    case "drop":
      if (confirm("Delete collection? Games stay in your backlog.")) {
        data.collections.splice(group, 1);
        group = -1;
        save("Collection deleted");
      }
      break;
    case "reset":
      if (
        confirm(
          "Remove the 12 sample titles from all lists and discard empty sample collections?",
        )
      ) {
        for (const c of [data, ...data.collections])
          c.games = c.games.filter((i) => !ids.includes(i));
        data.collections = data.collections.filter(
          (c) =>
            c.games.length ||
            !["Winter games", "Indie gems", "Weekend picks"].includes(c.name),
        );
        group = -1;
        for (const id of ids) delete data.statuses?.[id];
        data.demo = false;
        save("Samples cleared");
      }
      break;
    case "theme": {
      const scheme = arg === "system" ? "" : arg;
      if (scheme) document.documentElement.dataset.theme = scheme;
      else delete document.documentElement.dataset.theme;
      if (scheme) localStorage.setItem("game-shelf-theme", scheme);
      else localStorage.removeItem("game-shelf-theme");
      for (const button of modal.querySelectorAll(".appearance button")) {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.action === action),
        );
      }
      break;
    }
    case "statistics":
      show("Library statistics", statistics(data, game, esc));
      break;
    case "settings":
      show(
        "Settings",
        `<fieldset class="appearance"><legend>Appearance</legend>
          ${["system", "light", "dark"]
            .map(
              (mode) =>
                `<button data-action="theme:${mode}" aria-pressed="${mode === (document.documentElement.dataset.theme || "system")}">${mode[0].toUpperCase() + mode.slice(1)}</button>`,
            )
            .join("")}
        </fieldset>` +
          "<p>Your library is saved in this browser. Export a backup before clearing site data or switching devices.</p>" +
          btn("export", icon("download") + "Export backup") +
          btn("import", icon("upload") + "Import backup") +
          '<input type="file" hidden accept=".json"><p>Times are community estimates from HowLongToBeat. Scores are Metacritic snapshots via Steam. A dash means data is unavailable.</p>' +
          (data.demo ? btn("reset", "Clear sample games") : ""),
      );
      break;
    case "export": {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      a.download = "gameshelf.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      break;
    }
    case "import": {
      const file = $("input[type=file]");
      file.onchange = async () => {
        try {
          restore(await file.files[0].text());
        } catch {
          alert("Cannot read this backup. Your current library is unchanged.");
        }
      };
      file.click();
      break;
    }
  }
});
modal.onclose = () => (modal.onclick = null);
document.addEventListener("input", (e) => e.target.setCustomValidity?.(""));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    $("section").hidden = true;
    $("aside").classList.remove("open");
    $("#query").blur();
  }
  if (e.key === "/" && !modal.open && e.target !== $("#query")) {
    e.preventDefault();
    $("#query").focus();
  }
  if (e.key === "Enter" && e.target.id === "name") $("dialog .primary").click();
  if (e.key === "Enter" && e.target.id === "query" && !$("section").hidden)
    $(".result")?.click();
});
render();
