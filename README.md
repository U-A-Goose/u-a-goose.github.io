# U-A-Goose website

This Quarto project publishes the U-A-Goose Software Engineering Research Group website at https://u-a-goose.github.io/.

## Content and appearance

- `index.qmd` is the maintenance entry point for the single-page homepage: research introduction, Course, News, Team, Join us, and institutional support.
- `cmput-663-winter-2027.qmd` contains the Winter 2027 CMPUT 663 course introduction and materials. Add published course resources here as they become available.
- `publications.qmd` maintains Publications as a separate page.
- `assets/site.css`, `assets/site.js`, and `assets/site-template.html` control the shared appearance, navigation behavior, and page template.
- `index.qmd` sets `home-page: true` in its front matter. The page template uses it to tell the homepage from the other pages: on the homepage the group's name joins the floating header only after the page title has scrolled away.
- Images and institutional logos are stored in `assets/images/`.

Update the homepage directly when changing people, announcements, or admission information. Keep degree roles, joining dates, co-advisers, and admission requirements accurate.

## Local build

Build the site before committing:

```sh
quarto render
```

The generated site is written to `_site/`. For a local preview with automatic rebuilding, use:

```sh
quarto preview
```

## Deployment

Push reviewed source changes to `main`. The existing GitHub Actions workflow in `.github/workflows/publish.yml` builds the Quarto project and publishes it to `gh-pages`.

## Compatible links

Legacy page URLs remain available as redirects to the homepage, at the relevant section where one exists:

| Existing URL | Destination |
| --- | --- |
| `team.html` | `index.html#people` |
| `openings.html` | `index.html#join` |
| `vacancy.html` | `openings.html`, then `index.html#join` |
| `research.html` | `index.html#about` |
| `gallery.html` | `index.html` (the Community section it led to has been removed) |

The compatibility pages use `redirect-to` front matter, a clickable fallback link, and `search: false`. The shared page template supplies the redirect and canonical metadata. Keep the `vacancy.html` alias in `openings.qmd` so existing application links continue to work.
