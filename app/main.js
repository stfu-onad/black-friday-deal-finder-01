// Bargain Beacon: the deal finder itself. Hash routes, no network:
//   #/            the board, with search and filters that work
//   #/best        the 10 deepest cuts
//   #/compare     the same product at two stores, side by side
//   #/deal/<id>   one deal, with its source and check time
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES } from "./data.js";
import {
  bestPage,
  comparePage,
  dealPage,
  listPage,
  missingPage,
  percentOff,
  saved,
} from "./views.js";

const app = document.getElementById("app");
const stats = document.getElementById("stats");

const state = { q: "", category: "", store: "", minOff: "0", signal: "", sort: "off" };

function applyFilters(all) {
  const q = state.q.trim().toLowerCase();
  const min = Number(state.minOff);
  let shown = all.filter(
    (d) =>
      (q === "" ||
        `${d.title} ${d.store} ${d.category} ${d.note}`
          .toLowerCase()
          .includes(q)) &&
      (state.category === "" || d.category === state.category) &&
      (state.store === "" || d.store === state.store) &&
      percentOff(d) >= min &&
      (state.signal === "" || d.signal === state.signal),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    save: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  }[state.sort];
  return shown.sort(by);
}

function renderStats() {
  const top = Math.max(...deals.map(percentOff));
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const newLows = deals.filter((d) => d.signal === "new-low").length;
  stats.innerHTML = `<span><strong>${deals.length}</strong> deals</span>
    <span><strong>${STORES.length}</strong> stores</span>
    <span><strong>${CATEGORIES.length}</strong> categories</span>
    <span>deepest cut <strong>${top}%</strong></span>
    <span><strong>${newLows}</strong> new lows</span>
    <span><strong>$${totalSaved.toLocaleString("en-US")}</strong> total savings on this board</span>`;
}

function wireFilters() {
  const form = app.querySelector("#filters");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render();
  });
  form.addEventListener("input", () => {
    const data = new FormData(form);
    state.q = data.get("q") ?? "";
    state.category = data.get("category") ?? "";
    state.store = data.get("store") ?? "";
    state.minOff = data.get("minOff") ?? "0";
    state.signal = data.get("signal") ?? "";
    state.sort = data.get("sort") ?? "off";
    render();
  });
  form.addEventListener("change", () => {
    const data = new FormData(form);
    state.q = data.get("q") ?? "";
    state.category = data.get("category") ?? "";
    state.store = data.get("store") ?? "";
    state.minOff = data.get("minOff") ?? "0";
    state.signal = data.get("signal") ?? "";
    state.sort = data.get("sort") ?? "off";
    render();
  });
}

function crossStoreGroups() {
  const byProduct = new Map();
  for (const d of deals) {
    if (!byProduct.has(d.product)) byProduct.set(d.product, []);
    byProduct.get(d.product).push(d);
  }
  return [...byProduct.values()].filter((g) => g.length > 1);
}

let queryRead = false;

function readListQuery() {
  // A filtered board is shareable: #/?category=TVs&minOff=40&sort=save
  // reads its filters from the hash, so a link opens the same board.
  // Read once: after that the shopper's own filter changes rule.
  if (queryRead) return;
  queryRead = true;
  const query = (location.hash.split("?")[1] ?? "").trim();
  if (query === "") return;
  const params = new URLSearchParams(query);
  const pick = (name) => params.get(name);
  if (pick("q") !== null) state.q = pick("q");
  if (pick("category") !== null) state.category = pick("category");
  if (pick("store") !== null) state.store = pick("store");
  if (pick("minOff") !== null) state.minOff = pick("minOff");
  if (pick("signal") !== null) state.signal = pick("signal");
  if (pick("sort") !== null) state.sort = pick("sort");
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Bargain Beacon`;
    app.innerHTML = found
      ? dealPage(
          found,
          deals.filter((d) => d.product === found.product && d.id !== found.id),
        )
      : missingPage();
  } else if (hash === "#/best") {
    document.title = "The 10 deepest cuts | Bargain Beacon";
    app.innerHTML = bestPage(deals);
  } else if (hash === "#/compare") {
    document.title = "Same product, two stores | Bargain Beacon";
    app.innerHTML = comparePage(crossStoreGroups());
  } else {
    document.title = "Bargain Beacon — Black Friday deal finder";
    readListQuery();
    const shown = applyFilters(deals);
    app.innerHTML = listPage(shown, state, CATEGORIES, STORES, deals.length);
    wireFilters();
    const search = app.querySelector('input[name="q"]');
    if (search && document.activeElement !== search) {
      // Keep the caret where the shopper left it after a live re-render.
      const value = search.value;
      search.focus();
      search.setSelectionRange(value.length, value.length);
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

renderStats();
window.addEventListener("hashchange", render);
render();
