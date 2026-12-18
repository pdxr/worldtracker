// Editor's columns: the editor's own articles (opinion). Newest first is handled by the site.
// Fields: id (lowercase-hyphens), title, dek (one-line standfirst), date "YYYY-MM-DD", author,
// body (Markdown-lite: blank line = new paragraph, "## " heading, "> " quote, **bold**, *italic*, [text](https://link)),
// tags ["..."] (optional; rules in tags.js also apply), place + lat + lon (optional: pins it on the map),
// added "<ISO time>" (makes it NEW in the ticker and pulsing on the map for 24 hours).
window.COLUMNS = [];
