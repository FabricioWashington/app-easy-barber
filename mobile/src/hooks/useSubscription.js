import { useState, useEffect, useCallback } from 'react';
import { getSubscription } from '../services/subscriptionService';

export function useSubscription(pollWhenBlocked = false) {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setSubscription(await getSubscription());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (!pollWhenBlocked) return;
    const sub = subscription;
    if (!sub || sub.status === 'active') return;
    const interval = setInterval(refresh, 10000);
    return () => clearInterval(interval);
  }, [subscription, pollWhenBlocked]);

  const isBlocked = subscription && subscription.status !== 'trial' && subscription.status !== 'active'
    || (subscription?.status === 'trial' && subscription?.expirado)
    || (subscription?.status === 'active' && subscription?.expirado);

  return { subscription, loading, refresh, isBlocked };
}
