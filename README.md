# 30-Day DSA Mastery -- Interactive Website

A static, single-page web app for browsing 30 days of Data Structures & Algorithms content with syntax-highlighted Java code, progress tracking, and full-text search.

## Usage

Open `index.html` in any modern browser -- no server or build step needed.

## Features

- Dark/Light theme
- Full-text search across all days (`/` to open)
- Progress tracking via localStorage
- Syntax-highlighted code blocks with copy button
- Keyboard navigation (`←` `→` arrows)
- Responsive (mobile + desktop)

## Files

| File         | Purpose                                 |
| ------------ | --------------------------------------- |
| `index.html` | Page structure                          |
| `style.css`  | Theming and layout                      |
| `app.js`     | Navigation, search, progress, rendering |
| `data.js`    | All 30 days of content (auto-generated) |

## Tech Stack

Vanilla HTML/CSS/JS + [marked.js](https://marked.js.org/) + [highlight.js](https://highlightjs.org/) (loaded via CDN).
