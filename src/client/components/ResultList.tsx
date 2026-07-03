import { useState } from 'react';
import type { TorrentResult } from '../types';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

const SOURCE_COLORS: Record<string, string> = {
  yts: '#22c55e',
  'tpb-movies': '#3b82f6',
  'tpb-tv': '#3b82f6',
  'x1337-movies': '#f59e0b',
  'x1337-tv': '#f59e0b',
  eztv: '#a855f7',
  nyaa: '#ef4444',
  subsplease: '#ec4899',
  fitgirl: '#14b8a6',
};

export function ResultList({ results, errors, searching }: ResultListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyMagnet = (r: TorrentResult) => {
    navigator.clipboard.writeText(r.magnet).then(() => {
      setCopiedId(r.infoHash);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  if (searching) {
    return (
      <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⏳</div>
        Searching across sources...
      </div>
    );
  }

  if (results.length === 0 && errors.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔍</div>
        Search for movies, TV shows, anime, or games
      </div>
    );
  }

  return (
    <div>
      {errors.length > 0 && (
        <div style={{ marginBottom: '12px', padding: '8px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--danger)' }}>
            {errors.map((e, i) => <div key={i}>⚠️ {e}</div>)}
          </div>
        </div>
      )}

      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
        {results.length} result{results.length !== 1 ? 's' : ''}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {results.map(r => (
          <div
            key={r.infoHash}
            style={{
              background: 'var(--bg-card)',
              borderRadius: '8px',
              padding: '12px 16px',
            }}
          >
            <div style={{ fontWeight: 500, marginBottom: '4px' }}>
              {r.name}
            </div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span style={{ color: SOURCE_COLORS[r.source] || 'var(--text-secondary)', fontWeight: 600 }}>
                {r.source}
              </span>
              {r.sizeBytes > 0 && <span>{formatBytes(r.sizeBytes)}</span>}
              <span style={{ color: 'var(--success)' }}>↑ {r.seeders}</span>
              <span>↓ {r.leechers}</span>
              {r.added && <span>{new Date(r.added * 1000).toLocaleDateString()}</span>}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => copyMagnet(r)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  border: 'none',
                  background: copiedId === r.infoHash ? 'var(--success)' : 'var(--accent)',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                }}
              >
                {copiedId === r.infoHash ? '✓ Copied!' : '📋 Copy Magnet'}
              </button>
              <a
                href={r.magnet}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  border: '1px solid var(--accent)',
                  background: 'transparent',
                  color: 'var(--accent)',
                  textDecoration: 'none',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                }}
              >
                🧲 Open Magnet
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}