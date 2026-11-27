// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page, so a deal's text can never break the markup.

import { SIGNALS } from "./data.js";

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;

export const checkTime = (iso) => {
  const d = new Date(iso);
  const wib = d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  });
  const utc = d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  return `${wib} WIB (${utc} UTC)`;
};

export function signalBadge(d) {
  return `<span class="signal signal-${escape(d.signal)}">${escape(
    SIGNALS[d.signal] || d.signal,
  )}</span>`;
}

export function priceLine(d) {
  const per = d.perMonth ? "/mo" : "";
  return `<p class="price"><strong>${usd(d.price)}${per}</strong> <s>${usd(
    d.was,
  )}${per}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}${per === "/mo" ? " a month" : ""}</p>`;
}

export function dealCard(d) {
  return `<article class="card">
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(
    d.category,
  )}</p>
  ${priceLine(d)}
  <p class="verdict">${signalBadge(d)} <span class="note">${escape(
    d.note,
  )}</span></p>
  <p class="checked">Checked ${checkTime(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(
    d.store,
  )} ↗</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function dealRows(deals) {
  if (deals.length === 0)
    return `<p class="empty">No deal matches those filters. Loosen the search or pick another category.</p>`;
  return `<div class="grid">${deals.map(dealCard).join("")}</div>`;
}

export function filterBar(state, categories, stores) {
  const opt = (value, label, current) =>
    `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(
      label,
    )}</option>`;
  return `<form class="filters" id="filters">
  <label>Search <input type="search" name="q" value="${escape(
    state.q,
  )}" placeholder="Try “Dyson”, “TV”, “AirPods”…"></label>
  <label>Category <select name="category">
    ${opt("", "All categories", state.category)}
    ${categories.map((c) => opt(c, c, state.category)).join("")}
  </select></label>
  <label>Store <select name="store">
    ${opt("", "All stores", state.store)}
    ${stores.map((s) => opt(s, s, state.store)).join("")}
  </select></label>
  <label>Discount <select name="minOff">
    ${opt("0", "Any discount", state.minOff)}
    ${opt("20", "20% off or more", state.minOff)}
    ${opt("30", "30% off or more", state.minOff)}
    ${opt("40", "40% off or more", state.minOff)}
    ${opt("50", "50% off or more", state.minOff)}
  </select></label>
  <label>Signal <select name="signal">
    ${opt("", "Any signal", state.signal)}
    ${Object.entries(SIGNALS)
      .map(([v, l]) => opt(v, l, state.signal))
      .join("")}
  </select></label>
  <label>Sort by <select name="sort">
    ${opt("off", "Biggest discount", state.sort)}
    ${opt("save", "Biggest saving ($)", state.sort)}
    ${opt("price", "Lowest price", state.sort)}
    ${opt("name", "Name A–Z", state.sort)}
  </select></label>
  <button class="btn" type="submit">Apply</button>
</form>`;
}

export function listPage(deals, state, categories, stores, total) {
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">${total} real deals from ${stores.length} stores, each price read at its store or in a deals roundup that names the store, on <strong>27 Nov 2026</strong>. Every card says whether it is really a deal — and why.</p>
${filterBar(state, categories, stores)}
<p class="count" id="count">${deals.length} of ${total} deals shown</p>
${dealRows(deals)}`;
}

export function bestPage(deals) {
  const top = [...deals]
    .sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a))
    .slice(0, 10);
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>The 10 deepest cuts</h1>
<p class="lede">Ranked by discount, biggest first. The top saving in dollars is the Dyson V12 at $300 off; the top percentage is the Paramount+ Premium subscription at 79% off.</p>
<ol class="ranked">${top
    .map(
      (d, i) => `<li value="${i + 1}">${dealCard(d)}</li>`,
    )
    .join("")}</ol>`;
}

export function comparePage(groups) {
  const rows = groups
    .map(
      (g) => `<section class="compare-group">
  <h2>${escape(g[0].title)}</h2>
  <table class="compare">
    <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>Signal</th><th></th></tr></thead>
    <tbody>${g
      .map(
        (d) => `<tr>
      <td>${escape(d.store)}</td>
      <td><strong>${usd(d.price)}</strong></td>
      <td><s>${usd(d.was)}</s></td>
      <td>${percentOff(d)}%</td>
      <td>${signalBadge(d)}</td>
      <td><a href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(
          d.store,
        )} ↗</a></td>
    </tr>`,
      )
      .join("")}</tbody>
  </table>
  <p class="note">${escape(g[0].title)} is cheapest at <strong>${escape(
    [...g].sort((a, b) => a.price - b.price)[0].store,
  )}</strong> today.</p>
</section>`,
    )
    .join("");
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>Same product, two stores</h1>
<p class="lede">Two products in this board are sold at more than one store. Here they are side by side, so the cheaper store wins.</p>
${rows}`;
}

export function dealPage(d, others) {
  const per = d.perMonth ? "/mo" : "";
  const cross =
    others.length > 0
      ? `<h2>Same product elsewhere</h2>
  <ul>${others
    .map(
      (o) =>
        `<li><a href="#/deal/${encodeURIComponent(o.id)}">${escape(
          o.store,
        )}: ${usd(o.price)}${per} (${percentOff(o)}% off)</a> — ${escape(
          SIGNALS[o.signal],
        )}</li>`,
    )
    .join("")}</ul>
  <p><a href="#/compare">Compare all cross-store products &rarr;</a></p>`
      : "";
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(
    d.category,
  )}</p>
  ${priceLine(d)}
  <p class="verdict">${signalBadge(d)} <span class="note">${escape(
    d.note,
  )}</span></p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}${per}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}${per}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}${
    per === "/mo" ? " a month" : ""
  }</dd>
    <dt>Price checked</dt><dd>${checkTime(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(
    d.store,
  )} ↗</a></p>
  <p class="fineprint">Prices move all day on Black Friday — check the price at checkout before you buy. This board lists the price as read at ${checkTime(
    d.checked,
  )}.</p>
  ${cross}
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
