---
# Files starting with "_" are ignored by the build. Copy this file, or run:
#   npm run new:post "Title of the post"
# The file name becomes the URL: content/blog/my-first-post.md -> #/blog/my-first-post
title: "Title shown in the list and the reader"
date: 2026-01-31 # ISO date, YYYY-MM-DD
summary: "One or two sentences for the list, the RSS feed and link previews."
tags: [backend, devops] # optional, used by the tag filter
cover: media/blog/my-first-post.webp # optional, path under public/
draft: true # optional; drafts show in `npm run dev` and never in the production build
---

Write the article in Markdown. GitHub-flavoured tables, task lists and fenced code blocks work:

```ts
const greeting = 'hello';
```

Level-two and level-three headings build the table of contents.
