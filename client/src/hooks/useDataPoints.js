import { useState, useEffect, useCallback } from 'react';
import { fetchDataPoints, fetchDataPointStats } from '../services/api';

export function useDataPoints() {
  const [dataPoints, setDataPoints] = useState([]);
  const [stats, setStats] = useState({ total: 0, bySource: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    sources: ['csv', 'json', 'image', 'manual'],
    search: '',
  });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const sourceFilter = filters.sources.length < 4
        ? filters.sources.join(',')
        : '';

      const [pointsRes, statsRes] = await Promise.all([
        fetchDataPoints({
          source: sourceFilter,
          search: filters.search,
        }),
        fetchDataPointStats(),
      ]);

      setDataPoints(pointsRes.data || []);
      setStats(statsRes);
    } catch (err) {
      console.error('Failed to load data points:', err);
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => {
    load();
  }, [load]);

  const toggleSource = useCallback((source) => {
    setFilters((prev) => {
      const sources = prev.sources.includes(source)
        ? prev.sources.filter((s) => s !== source)
        : [...prev.sources, source];
      return { ...prev, sources };
    });
  }, []);

  const setSearch = useCallback((search) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({ sources: ['csv', 'json', 'image', 'manual'], search: '' });
  }, []);

  return {
    dataPoints,
    stats,
    loading,
    error,
    filters,
    refresh,
    toggleSource,
    setSearch,
    clearFilters,
  };
}
