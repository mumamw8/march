# March

March is an articles and directory site for AI tools and use cases.

- Articles: `/articles.html`
- Tools directory: `/index.html`
- Use cases: `/usecases.html`

Catalog entries live in `public/data/articles.json`, `public/data/tools.json`, and `public/data/usecases.json`. The current entries are sample data.

Serve the `public` folder with any static server, for example:

```bash
python3 -m http.server 8000 --directory public
```
