import type { SourceGroup } from '../types';

interface SourceFilterProps {
  sources: SourceGroup[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

export function SourceFilter({ sources, selected, onChange }: SourceFilterProps) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  const toggleAll = () => {
    onChange(selected.length === 0 ? sources.flatMap(g => g.sources.map(s => s.id)) : []);
  };

  return (
    <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
      <button
        onClick={toggleAll}
        style={{
          padding: '4px 12px',
          borderRadius: '6px',
          border: '1px solid var(--border)',
          background: selected.length === 0 ? 'var(--accent)' : 'transparent',
          color: selected.length === 0 ? '#fff' : 'var(--text-secondary)',
          cursor: 'pointer',
          fontSize: '0.75rem',
        }}
      >
        All
      </button>
      {sources.map(g => (
        <div key={g.group} style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{g.group}:</span>
          {g.sources.map(s => (
            <button
              key={s.id}
              onClick={() => toggle(s.id)}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                background: selected.includes(s.id) ? 'var(--accent)' : 'transparent',
                color: selected.includes(s.id) ? '#fff' : 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '0.75rem',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}