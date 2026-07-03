# torlink-search

> **Inspired by [torlink](https://github.com/baairon/torlink)** by [bairon](https://github.com/baairon)
>
> torlink is a sleek, zero-setup terminal torrent finder. This project takes its search sources
> concept and brings it to the web as a **search-only** tool — find torrents and copy magnet links.
> No downloads, no seeding, just search and share magnet URIs.

A clean, dark-themed web UI for searching torrents across multiple sources and getting magnet links.

## Features

- 🔍 Search across 8 sources (YTS, 1337x, PirateBay, EZTV, Nyaa, SubsPlease, FitGirl)
- 📋 One-click copy magnet link
- 🧲 Open magnet link directly
- 🎨 Dark theme UI
- ⚡ Fast, lightweight — no download engine

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173 (dev) or http://localhost:3098 (production)

## Production

```bash
npm run build
npm start
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/sources | List available sources |
| GET | /api/search?q=...&sources=... | Search torrents |

## Architecture

- **Backend:** Express (search-only, no WebTorrent)
- **Frontend:** React + Vite + Tailwind CSS
- **Sources:** YTS (API), PirateBay (API), EZTV (API), 1337x (scraping), Nyaa (scraping), SubsPlease (API), FitGirl (placeholder)

## License

MIT