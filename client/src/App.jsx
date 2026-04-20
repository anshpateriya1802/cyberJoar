import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout/Layout';
import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';
import { useDataPoints } from './hooks/useDataPoints';
import { deleteDataPoint } from './services/api';
import toast from 'react-hot-toast';
import './index.css';

function AppContent() {
  const {
    dataPoints,
    stats,
    loading,
    filters,
    refresh,
    toggleSource,
    setSearch,
    clearFilters,
  } = useDataPoints();

  const handleDelete = async (id) => {
    try {
      await deleteDataPoint(id);
      toast.success('Data point deleted');
      refresh();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <Routes>
      <Route element={<Layout stats={stats} />}>
        <Route
          index
          element={
            <DashboardPage
              dataPoints={dataPoints}
              loading={loading}
              stats={stats}
              filters={filters}
              toggleSource={toggleSource}
              setSearch={setSearch}
              clearFilters={clearFilters}
              refresh={refresh}
            />
          }
        />
        <Route
          path="/upload"
          element={
            <UploadPage
              recentPoints={dataPoints}
              onUploadComplete={refresh}
              onDelete={handleDelete}
            />
          }
        />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a2035',
            color: '#f3f4f6',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            fontSize: '14px',
            fontFamily: "'Inter', sans-serif",
          },
        }}
      />
      <AppContent />
    </BrowserRouter>
  );
}
