# Alex's 2026 Christmas List

A two-page site (the list and an About page) published free on GitHub Pages.

## Editing the list

Everything on the list lives in **`items.json`**. Each item looks like this:

```json
{
  "rank": 1,
  "name": "Cable knit sweater",
  "store": "J.Crew",
  "url": "https://www.example.com/the-product",
  "size": "Medium",
  "color": "Oatmeal",
  "price": "$68.00",
  "image": "images/sweater.jpg",
  "note": "Optional short note"
}
```

- `rank` is your ranking. 1 shows first. No two items can share a rank.
- `size`, `color`, `note` and `image` can be left as `""` and that line is hidden.
- Photos go in `src/images/` and are referenced as `images/<file name>`.
- Change `"updated"` at the top to today's date.

You can edit `items.json` right on github.com (open the file and click the pencil icon). Saving it republishes the site in about a minute.

## Previewing on your computer

```
node build.mjs
node serve.mjs
```

Then open http://localhost:4173.

`build.mjs` also checks the list and refuses to publish if a rank repeats, a link is malformed or a photo file is missing.
