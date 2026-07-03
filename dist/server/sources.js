const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';
async function fetchResilient(url, retries = 2) {
    let lastError = new Error('No attempts made');
    for (let i = 0; i <= retries; i++) {
        try {
            const res = await fetch(url, {
                headers: { 'User-Agent': USER_AGENT },
            });
            return res;
        }
        catch (e) {
            lastError = e;
        }
    }
    throw lastError instanceof Error ? lastError : new Error('Fetch failed');
}
// ─── Utils ────────────────────────────────────────────────────────────
function buildMagnet(infoHash, name, trackers) {
    let m = `magnet:?xt=urn:btih:${infoHash}&dn=${encodeURIComponent(name)}`;
    if (trackers) {
        for (const t of trackers)
            m += `&tr=${encodeURIComponent(t)}`;
    }
    return m;
}
const TRACKERS = [
    'udp://tracker.opentrackr.org:1337/announce',
    'udp://open.stealth.si:80/announce',
    'udp://tracker.torrent.eu.org:451/announce',
    'udp://tracker.bittor.pw:1337/announce',
    'udp://public.popcorn-tracker.org:6969/announce',
    'udp://tracker.dler.org:6969/announce',
    'udp://exodus.desync.com:6969/announce',
    'udp://open.demonii.com:1337/announce',
];
// ─── YTS ──────────────────────────────────────────────────────────────
const yts = {
    id: 'yts',
    label: 'YTS',
    group: 'Movies',
    homepage: 'https://yts.mx',
    async search(query) {
        const params = new URLSearchParams({ limit: '50' });
        if (query)
            params.set('query_term', query);
        else
            params.set('sort_by', 'date_added');
        const hosts = ['yts.mx', 'yts.am', 'yts.rs'];
        let json = null;
        for (const host of hosts) {
            try {
                const res = await fetchResilient(`https://${host}/api/v2/list_movies.json?${params.toString()}`);
                if (res.ok) {
                    json = await res.json();
                    break;
                }
            }
            catch { }
        }
        if (!json?.data?.movies)
            return [];
        const out = [];
        for (const movie of json.data.movies) {
            const base = movie.title_long || movie.title || 'Unknown';
            for (const t of (movie.torrents || [])) {
                if (!t.hash)
                    continue;
                const infoHash = t.hash.toLowerCase();
                const tag = [t.quality, t.type].filter(Boolean).join(' ');
                const name = tag ? `${base} [${tag}]` : base;
                out.push({
                    infoHash, name,
                    sizeBytes: t.size_bytes ?? 0,
                    seeders: t.seeds ?? 0,
                    leechers: t.peers ?? 0,
                    source: 'yts',
                    magnet: buildMagnet(infoHash, name, TRACKERS),
                    added: movie.date_uploaded_unix,
                });
            }
        }
        return out;
    }
};
// ─── Pirate Bay ───────────────────────────────────────────────────────
const tpbMovies = {
    id: 'tpb-movies',
    label: 'The Pirate Bay (Movies)',
    group: 'Movies',
    homepage: 'https://thepiratebay.org',
    async search(query) {
        return searchTPB(query);
    }
};
const tpbTv = {
    id: 'tpb-tv',
    label: 'The Pirate Bay (TV)',
    group: 'TV',
    homepage: 'https://thepiratebay.org',
    async search(query) {
        return searchTPB(query);
    }
};
async function searchTPB(query) {
    if (!query)
        return [];
    try {
        const res = await fetchResilient(`https://apibay.org/q.php?q=${encodeURIComponent(query)}&cat=0`);
        if (!res.ok)
            return [];
        const data = await res.json();
        if (!Array.isArray(data))
            return [];
        return data.slice(0, 50).map((t) => ({
            infoHash: t.info_hash?.toLowerCase() || '',
            name: t.name || 'Unknown',
            sizeBytes: parseInt(t.size) || 0,
            seeders: parseInt(t.seeders) || 0,
            leechers: parseInt(t.leechers) || 0,
            source: 'tpb-movies',
            magnet: buildMagnet(t.info_hash, t.name, TRACKERS),
        })).filter((r) => r.infoHash);
    }
    catch {
        return [];
    }
}
// ─── 1337x ────────────────────────────────────────────────────────────
const x1337Movies = {
    id: 'x1337-movies',
    label: '1337x (Movies)',
    group: 'Movies',
    homepage: 'https://1337x.to',
    async search(query) {
        return search1337x(query);
    }
};
const x1337Tv = {
    id: 'x1337-tv',
    label: '1337x (TV)',
    group: 'TV',
    homepage: 'https://1337x.to',
    async search(query) {
        return search1337x(query);
    }
};
async function search1337x(query) {
    if (!query)
        return [];
    try {
        const res = await fetchResilient(`https://1337x.to/search/${encodeURIComponent(query)}/1/`);
        if (!res.ok)
            return [];
        const html = await res.text();
        const results = [];
        const rowRe = /<tr>[\s\S]*?<a\s+href="\/torrent\/(\d+)\/[^"]*"[^>]*>([^<]+)<\/a>[\s\S]*?<td[^>]*>(\d+)<\/td>\s*<td[^>]*>(\d+)<\/td>/gi;
        let m;
        while ((m = rowRe.exec(html)) !== null) {
            const id = m[1], name = m[2].trim(), seeders = parseInt(m[3]), leechers = parseInt(m[4]);
            results.push({
                infoHash: id,
                name,
                sizeBytes: 0,
                seeders, leechers,
                source: 'x1337-movies',
                magnet: buildMagnet(id, name, TRACKERS),
            });
        }
        return results;
    }
    catch {
        return [];
    }
}
// ─── EZTV ──────────────────────────────────────────────────────────────
const eztv = {
    id: 'eztv',
    label: 'EZTV',
    group: 'TV',
    homepage: 'https://eztv.re',
    async search(query) {
        if (!query)
            return [];
        try {
            const res = await fetchResilient(`https://eztv.re/api/get-torrents?limit=50&q=${encodeURIComponent(query)}`);
            if (!res.ok)
                return [];
            const data = await res.json();
            if (!data.torrents)
                return [];
            return data.torrents.slice(0, 50).map((t) => ({
                infoHash: t.hash?.toLowerCase() || '',
                name: t.title || 'Unknown',
                sizeBytes: parseInt(t.size_bytes) || 0,
                seeders: parseInt(t.seeds) || 0,
                leechers: parseInt(t.peers) || 0,
                source: 'eztv',
                magnet: t.magnet_url || buildMagnet(t.hash, t.title, TRACKERS),
            })).filter((r) => r.infoHash);
        }
        catch {
            return [];
        }
    }
};
// ─── Nyaa ─────────────────────────────────────────────────────────────
const nyaa = {
    id: 'nyaa',
    label: 'Nyaa',
    group: 'Anime',
    homepage: 'https://nyaa.si',
    async search(query) {
        if (!query)
            return [];
        try {
            const res = await fetchResilient(`https://nyaa.si/?f=0&c=0_0&q=${encodeURIComponent(query)}&s=seeders&o=desc`);
            if (!res.ok)
                return [];
            const html = await res.text();
            const results = [];
            const rowRe = /<a\s+href="\/view\/(\d+)"[^>]*>([^<]+)<\/a>[\s\S]*?<td[^>]*>(\d+)<\/td>\s*<td[^>]*>(\d+)<\/td>\s*<td[^>]*>([^<]+)<\/td>/gi;
            let m;
            while ((m = rowRe.exec(html)) !== null) {
                const name = m[2].trim(), seeders = parseInt(m[3]), leechers = parseInt(m[4]);
                results.push({
                    infoHash: m[1],
                    name,
                    sizeBytes: 0,
                    seeders, leechers,
                    source: 'nyaa',
                    magnet: buildMagnet(m[1], name, TRACKERS),
                });
            }
            return results;
        }
        catch {
            return [];
        }
    }
};
// ─── SubsPlease ────────────────────────────────────────────────────────
const subsplease = {
    id: 'subsplease',
    label: 'SubsPlease',
    group: 'Anime',
    homepage: 'https://subsplease.org',
    async search(query) {
        if (!query)
            return [];
        try {
            const res = await fetchResilient(`https://subsplease.org/api/?f=search&sz=page&s=${encodeURIComponent(query)}`);
            if (!res.ok)
                return [];
            const data = await res.json();
            const out = [];
            for (const ep of Object.values(data?.eps ?? data ?? {})) {
                const e = ep;
                if (!e?.magnet)
                    continue;
                const infoHashMatch = e.magnet.match(/btih:([a-f0-9]{40})/i);
                if (!infoHashMatch)
                    continue;
                out.push({
                    infoHash: infoHashMatch[1].toLowerCase(),
                    name: e.page || 'Unknown',
                    sizeBytes: 0,
                    seeders: 0,
                    leechers: 0,
                    source: 'subsplease',
                    magnet: e.magnet,
                });
            }
            return out;
        }
        catch {
            return [];
        }
    }
};
// ─── FitGirl ───────────────────────────────────────────────────────────
const fitgirl = {
    id: 'fitgirl',
    label: 'FitGirl',
    group: 'Games',
    homepage: 'https://fitgirl-repacks.site',
    async search(query) {
        // FitGirl doesn't have a public API
        return [];
    }
};
// ─── Registry ─────────────────────────────────────────────────────────
export const SOURCES = [
    fitgirl,
    yts,
    tpbMovies,
    x1337Movies,
    eztv,
    tpbTv,
    x1337Tv,
    nyaa,
    subsplease,
];
const GROUP_ORDER = ['Games', 'Movies', 'TV', 'Anime'];
export function sourcesByGroup() {
    return GROUP_ORDER.map(group => ({
        group,
        sources: SOURCES.filter(s => s.group === group),
    })).filter(g => g.sources.length > 0);
}
