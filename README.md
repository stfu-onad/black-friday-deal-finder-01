# Bargain Beacon — Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/stfu-onad/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/stfu-onad/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A static Black Friday deal finder: 43 real deals from 8 stores, each price
checked on Black Friday itself, 27 Nov 2026, at the store or in a deals
roundup that names the store. Every deal carries its product, store, store
link, sale price, usual price, check time, source, and an honest signal of
whether it is really a deal — new low, strong price, routine sale, or
inflated list — with the evidence for it.

Search and filters by category, store, discount and signal all work, sorting
runs by biggest discount, biggest saving, lowest price or name, the 10
deepest cuts have their own page, and two products sold at two stores are
compared side by side. No network request at run time: the deals live in
`app/data.js` and everything the site loads is a file under `app/`.

## Run it

Node 22, stdlib only, nothing to install:

```sh
node serve.ts
# then open http://localhost:8080
```

Hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — the page shell
- `app/style.css` — the whole look, desktop and phone
- `app/data.js` — the 43 checked deals, with store, prices, check time, source and signal
- `app/views.js` — HTML for the board, detail, best-10 and compare pages
- `app/main.js` — hash router, live search, filters and sorting
- `main.ts` — copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny local static server for testing
- `screenshots/` — 4 real renders of the site
- `LICENSE` — MIT
