import { useState, useEffect, useRef } from 'react';
import { useNotification } from '../contexts/NotificationContext';

const useRealtimeData = (fetchFunction, interval = 30000) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);
  const { addNotification } = useNotification();

  const fetchData = async (showNotification = false) => {
    try {
      setError(null);
      const response = await fetchFunction();
      if (response.data.success) {
        const newData = response.data.data;
        
        // Only show notification if data changed significantly
        if (showNotification && data && JSON.stringify(data) !== JSON.stringify(newData)) {
          addNotification({
            type: 'info',
            title: 'Data Updated',
            message: 'Latest data has been loaded'
          });
        }
        
        setData(newData);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch data');
      console.error('Realtime data error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchData();

    // Set up interval for real-time updates
    intervalRef.current = setInterval(() => {
      fetchData(true);
    }, interval);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const refetch = () => {
    fetchData(true);
  };

  return { data, loading, error, refetch };
};

export default useRealtimeData;