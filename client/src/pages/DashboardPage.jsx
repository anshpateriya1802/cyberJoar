import { useState } from 'react';
import MapView from '../components/Map/MapView';
import FilterPanel from '../components/Filters/FilterPanel';

export default function DashboardPage({ dataPoints, loading, stats, filters, toggleSource, setSearch, clearFilters, refresh }) {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="dashboard">
      <div className="dashboard__map">
        <MapView dataPoints={dataPoints} loading={loading} />

        {/* Stats overlay */}
        <div className="stats-bar">
          <div className="stats-bar__item">
            <span className="stats-bar__dot stats-bar__dot--total" />
            <span>Total</span>
            <span className="stats-bar__count">{stats?.total || 0}</span>
          </div>
          <div className="stats-bar__item">
            <span className="stats-bar__dot stats-bar__dot--csv" />
            <span>CSV</span>
            <span className="stats-bar__count">{stats?.bySource?.csv || 0}</span>
          </div>
          <div className="stats-bar__item">
            <span className="stats-bar__dot stats-bar__dot--json" />
            <span>JSON</span>
            <span className="stats-bar__count">{stats?.bySource?.json || 0}</span>
          </div>
          <div className="stats-bar__item">
            <span className="stats-bar__dot stats-bar__dot--image" />
            <span>Image</span>
            <span className="stats-bar__count">{stats?.bySource?.image || 0}</span>
          </div>
        </div>

        {/* Filter panel */}
        <FilterPanel
          show={showFilters}
          onClose={() => setShowFilters(false)}
          onToggle={() => setShowFilters(true)}
          filters={filters}
          onToggleSource={toggleSource}
          onSearchChange={setSearch}
          onClear={() => {
            clearFilters();
            setShowFilters(false);
          }}
          stats={stats}
        />
      </div>
    </div>
  );
}
