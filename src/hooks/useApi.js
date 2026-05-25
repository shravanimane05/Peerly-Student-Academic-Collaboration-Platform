import { useState, useCallback } from 'react';

const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const request = useCallback(async (apiFn, { onSuccess, onError } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFn();
      onSuccess?.(res.data);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Something went wrong';
      setError(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, request };
};

export default useApi;
