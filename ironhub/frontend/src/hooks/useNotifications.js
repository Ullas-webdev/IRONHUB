import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

/**
 * useNotifications()
 * Returns { notifications, unreadCount, markAllRead, refetch }
 * Polls every 60 seconds for new notifications.
 */
const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);

  const fetchNotifs = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
    } catch {
      // Silently fail — notification errors shouldn't disrupt the app
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 60_000);
    return () => clearInterval(interval);
  }, [fetchNotifs]);

  const markAllRead = useCallback(async () => {
    try {
      await api.put('/notifications/read');
      setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    } catch {}
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return { notifications, unreadCount, loading, markAllRead, refetch: fetchNotifs };
};

export default useNotifications;
