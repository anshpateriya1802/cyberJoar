import { useState, useRef } from 'react';

export default function FilterPanel({
  show,
  onClose,
  onToggle,
  filters,
  onToggleSource,
  onSearchChange,
  onClear,
  stats,
}) {
  const [searchValue, setSearchValue] = useState(filters.search);
  const debounceRef = useRef(null);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearchChange(value);
    }, 400);
  };

  const sourceTypes = [
    { key: 'csv', label: 'CSV Data', color: 'csv' },
    { key: 'json', label: 'JSON Data', color: 'json' },
    { key: 'image', label: 'Image Data', color: 'image' },
    { key: 'manual', label: 'Manual Entry', color: 'manual' },
  ];

  if (!show) {
    return (
      <button className="filter-trigger" onClick={onToggle}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        Filters
      </button>
    );
  }

  return (
    <div className="filter-panel">
      <div className="filter-panel__header">
        <span className="filter-panel__title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filters
        </span>
        <button className="filter-panel__close" onClick={onClose}>×</button>
      </div>

      <div className="filter-panel__body">
        <input
          className="filter-panel__search"
          type="text"
          placeholder="Search by title or description..."
          value={searchValue}
          onChange={handleSearch}
        />

        <span className="filter-panel__group-label">Data Sources</span>
        <div className="filter-panel__toggles">
          {sourceTypes.map((s) => {
            const active = filters.sources.includes(s.key);
            return (
              <div
                key={s.key}
                className={`filter-toggle ${active ? 'filter-toggle--active' : ''}`}
                onClick={() => onToggleSource(s.key)}
              >
                <div className={`filter-toggle__indicator filter-toggle__indicator--${s.color}`} />
                <span className="filter-toggle__label">{s.label}</span>
                <span className="filter-toggle__count">
                  {stats?.bySource?.[s.key] || 0}
                </span>
              </div>
            );
          })}
        </div>

        <button className="filter-panel__btn" onClick={onClear}>
          Reset All Filters
        </button>
      </div>
    </div>
  );
}
