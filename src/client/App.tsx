import { useState, useCallback } from 'react';
import { SearchBar } from './components/SearchBar';
import { SourceFilter } from './components/SourceFilter';
import { ResultList } from './components/ResultList';
import type { TorrentResult, SourceGroup } from './types';

export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TorrentResult[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [sources, setSources] = useState<SourceGroup[]>([]);

  useState(() => {
    fetch('/api/sources')
      .then(r => r.json())
      .then(setSources)
      .catch(() => {});
  });

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setSearching(true);
    setErrors([]);
    try {
      const params = new URLSearchParams({ q: query });
      if (selectedSources.length > 0) params.set('sources', selectedSources.join(','));
      const res = await fetch(`/api/search?${params}`);
      const data = await res.json();
      setResults(data.results || []);
      setErrors(data.errors || []);
    } catch (e: any) {
      setErrors([e.message]);
    } finally {
      setSearching(false);
    }
  }, [query, selectedSources]);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px', marginTop: '16px' }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 700,
          background: 'linear-gradient(135deg, #6366f1, #a855f7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '4px',
        }}>
          🔍 torlink-search
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Search torrents across multiple sources — get magnet links instantly
        </p>
      </div>

      {/* Search */}
      <SearchBar
        query={query}
        onChange={setQuery}
        onSearch={handleSearch}
        searching={searching}
      />

      <SourceFilter
        sources={sources}
        selected={selectedSources}
        onChange={setSelectedSources}
      />

      {/* Results */}
      <ResultList
        results={results}
        errors={errors}
        searching={searching}
      />

      {/* Footer */}
      <div style={{ textAlign: 'center', marginTop: '48px', padding: '16px', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
        Inspired by <a href="https://github.com/baairon/torlink" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>torlink</a> — This is a search-only tool. No files are hosted or downloaded here.
      </div>
    </div>
  );
}