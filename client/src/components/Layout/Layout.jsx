import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout({ stats }) {
  const [collapsed, setCollapsed] = useState(false);

  const marginLeft = collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)';

  return (
    <div className="layout">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        stats={stats}
      />
      <main className="layout__main" style={{ marginLeft }}>
        <Outlet />
      </main>
    </div>
  );
}
