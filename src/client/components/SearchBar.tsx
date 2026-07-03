interface SearchBarProps {
  query: string;
  onChange: (q: string) => void;
  onSearch: () => void;
  searching: boolean;
}

export function SearchBar({ query, onChange, onSearch, searching }: SearchBarProps) {
  return (
    <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
      <input
        type="text"
        value={query}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onSearch()}
        placeholder="Search movies, TV shows, anime, games..."
        style={{
          flex: 1,
          padding: '12px 16px',
          borderRadius: '10px',
          border: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          fontSize: '1rem',
          outline: 'none',
        }}
      />
      <button
        onClick={onSearch}
        disabled={searching}
        style={{
          padding: '12px 24px',
          borderRadius: '10px',
          border: 'none',
          background: searching ? 'var(--text-secondary)' : 'var(--accent)',
          color: '#fff',
          fontSize: '1rem',
          fontWeight: 600,
          cursor: searching ? 'wait' : 'pointer',
          opacity: searching ? 0.7 : 1,
        }}
      >
        {searching ? '⏳ Searching...' : '🔍 Search'}
      </button>
    </div>
  );
}