import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

/**
 * useApi(url, options)
 * Lightweight data-fetching hook.
 *
 * const { data, loading, error, refetch } = useApi('/members');
 */
const useApi = (url, { method = 'get', body = null, immediate = true } = {}) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error,   setError]   = useState(null);

  const execute = useCallback(async (overrideBody) => {
    setLoading(true); setError(null);
    try {
      const res = await api[method](url, overrideBody || body);
      setData(res.data.data ?? res.data);
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally { setLoading(false); }
  }, [url, method, body]);

  useEffect(() => { if (immediate) execute(); }, [url]);

  return { data, loading, error, refetch: execute };
};

export default useApi;
