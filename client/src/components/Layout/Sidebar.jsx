import { NavLink } from 'react-router-dom';

const navItems = [
  {
    to: '/',
    label: 'Dashboard',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    to: '/upload',
    label: 'Upload Data',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
];

export default function Sidebar({ collapsed, onToggle, stats }) {
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <button className="sidebar__toggle" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
        {collapsed ? '→' : '←'}
      </button>

      <div className="sidebar__header">
        <div className="sidebar__logo">IF</div>
        {!collapsed && (
          <div>
            <div className="sidebar__title">Intel Fusion</div>
            <div className="sidebar__subtitle">Dashboard</div>
          </div>
        )}
      </div>

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <span className="sidebar__link-icon">{item.icon}</span>
            {!collapsed && <span className="sidebar__link-text">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && stats && (
        <div className="sidebar__stats">
          <div className="sidebar__stat">
            <span className="sidebar__stat-label">Total Points</span>
            <span className="sidebar__stat-value">{stats.total || 0}</span>
          </div>
          <div className="sidebar__stat">
            <span className="sidebar__stat-label">CSV</span>
            <span className="sidebar__stat-value">{stats.bySource?.csv || 0}</span>
          </div>
          <div className="sidebar__stat">
            <span className="sidebar__stat-label">JSON</span>
            <span className="sidebar__stat-value">{stats.bySource?.json || 0}</span>
          </div>
          <div className="sidebar__stat">
            <span className="sidebar__stat-label">Image</span>
            <span className="sidebar__stat-value">{stats.bySource?.image || 0}</span>
          </div>
        </div>
      )}
    </aside>
  );
}
