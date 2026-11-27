// Builds the site into _site/ from src/ and items.json.
// Run:  node build.mjs
// GitHub Actions runs this on every push and publishes _site/ to GitHub Pages.
import { readFileSync, writeFileSync, rmSync, cpSync, existsSync } from "node:fs";

const SRC = "src";
const OUT = "_site";

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---------- load and check the list ----------
const data = JSON.parse(readFileSync("items.json", "utf8"));
const items = [...data.items].sort((a, b) => a.rank - b.rank);
const problems = [];
const seen = new Set();
for (const it of items) {
  const who = `item "${it.name || "(no name)"}"`;
  if (!Number.isInteger(it.rank) || it.rank < 1) problems.push(`${who}: rank must be a whole number, 1 or higher`);
  if (seen.has(it.rank)) problems.push(`${who}: rank ${it.rank} is used twice`);
  seen.add(it.rank);
  if (!it.name) problems.push(`${who}: missing a name`);
  if (!/^https?:\/\//.test(it.url || "")) problems.push(`${who}: url must start with https://`);
  if (it.image && !/^https?:\/\//.test(it.image) && !existsSync(`${SRC}/${it.image}`))
    problems.push(`${who}: image file not found at ${SRC}/${it.image}`);
}
if (problems.length) {
  console.error("items.json has problems:\n  " + problems.join("\n  "));
  process.exit(1);
}

// ---------- pieces ----------
const buyLabel = (store) => (store && store.length <= 14 ? `Buy at ${store}` : "Go to the store");

const photo = (it, cls, eager = false) =>
  it.image
    ? `<figure class="${cls}"><img src="${esc(it.image)}" alt="${esc(it.name)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></figure>`
    : `<figure class="${cls} ${cls}--empty"><span aria-hidden="true">${esc(it.store || "")}</span></figure>`;

const facts = (it) => {
  const rows = [
    ["Size", it.size],
    ["Color", it.color],
    ["Price", it.price],
  ].filter(([, v]) => v);
  return `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
};

const row = (it) => `
        <li class="item" value="${it.rank}">
          <p class="item__rank"><span class="visually-hidden">Rank </span>${it.rank}</p>
          ${photo(it, "item__photo")}
          <div class="item__info">
            ${it.store ? `<p class="item__store">${esc(it.store)}</p>` : ""}
            <h3><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.name)}</a></h3>
            ${it.note ? `<p class="item__note">${esc(it.note)}</p>` : ""}
            ${facts(it)}
          </div>
          <div class="item__action">
            <a class="btn" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(buyLabel(it.store))}<span class="visually-hidden"> (opens in a new tab)</span></a>
          </div>
        </li>`;

const top = items[0];
const hero = top
  ? `<a class="well top-pick" href="#item-1-anchor">
          ${photo(top, "top-pick__photo", true)}
          <p class="top-pick__label">First on the list</p>
          <p class="top-pick__name">${esc(top.name)}</p>
          ${top.price ? `<p class="top-pick__price">${esc(top.price)}</p>` : ""}
        </a>`
  : "";

const updated = new Date(data.updated + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const credits = (data.credits || []).length
  ? `<p class="footer__credits" data-credits>Stand-in photographs: ${data.credits.join(", ")}, via Wikimedia Commons.</p>`
  : "";

// ---------- write ----------
rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true });

const fill = (html) =>
  html
    .replace("<!-- HERO -->", hero)
    .replace("<!-- ITEMS -->", items.map(row).join("").replace('class="item"', 'class="item" id="item-1-anchor"'))
    .replaceAll("<!-- UPDATED -->", `<time datetime="${esc(data.updated)}">${updated}</time>`)
    .replaceAll("<!-- CREDITS -->", credits);

for (const page of ["index.html", "about.html"]) {
  writeFileSync(`${OUT}/${page}`, fill(readFileSync(`${SRC}/${page}`, "utf8")));
}
console.log(`Built ${items.length} items into ${OUT}/`);
