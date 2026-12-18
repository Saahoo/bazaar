'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';

interface PushSubscriptionData {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export function usePushNotifications() {
  const { user } = useAuth();
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [subscriptionData, setSubscriptionData] = useState<PushSubscriptionData | null>(null);
  const [browserSubscription, setBrowserSubscription] = useState<PushSubscriptionData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isSupported = 'serviceWorker' in navigator && 'PushManager' in window;
      setIsSupported(isSupported);
      setPermission(Notification.permission);
    }
  }, []);

  const subscribe = async () => {
    if (!user || !isSupported) return;

    setLoading(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      if (!vapidPublicKey) {
        throw new Error('VAPID public key not configured');
      }

      const browserSub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) as any,
      });

      // Convert browser PushSubscription to our data format
      const subData: PushSubscriptionData = {
        endpoint: browserSub.endpoint,
        keys: {
          p256dh: browserSub.toJSON().keys.p256dh,
          auth: browserSub.toJSON().keys.auth,
        },
      };

      // Send to backend
      const response = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: subData }),
      });

      if (!response.ok) {
        throw new Error('Failed to subscribe on server');
      }

      setBrowserSubscription(browserSub);
      setSubscriptionData(subData);
      return subData;
    } catch (error) {
      console.error('Push subscription failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const unsubscribe = async () => {
    if (!browserSubscription) return;

    setLoading(true);
    try {
      await browserSubscription.unsubscribe();

      const response = await fetch('/api/push/subscribe', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: browserSubscription.endpoint }),
      });

      if (!response.ok) {
        throw new Error('Failed to unsubscribe on server');
      }

      setBrowserSubscription(null);
      setSubscriptionData(null);
    } catch (error) {
      console.error('Push unsubscribe failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    isSupported,
    permission,
    subscription: subscriptionData,
    loading,
    subscribe,
    unsubscribe,
    requestPermission: async () => {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      return perm;
    },
  };
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}