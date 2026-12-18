'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Bell, X, Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { usePushNotifications } from '@/lib/hooks/usePushNotifications';
import { cn } from '@/lib/utils/cn';

export function PushNotificationPrompt() {
  const { user } = useAuth();
  const t = useTranslations('pushNotifications');
  const { isSupported, permission, subscription, subscribe, unsubscribe, loading, requestPermission } =
    usePushNotifications();
  const [dismissed, setDismissed] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  // Check if already subscribed on mount
  useEffect(() => {
    if (subscription) {
      setSubscribed(true);
    }
  }, [subscription]);

  // Don't show if not supported, already subscribed, or dismissed
  if (!isSupported || subscribed || dismissed || !user) {
    return null;
  }

  const handleSubscribe = async () => {
    if (permission === 'default') {
      const perm = await requestPermission();
      if (perm !== 'granted') return;
    }

    try {
      await subscribe();
      setSubscribed(true);
    } catch (error) {
      console.error('Failed to subscribe:', error);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    // Store dismissal in localStorage for 30 days
    localStorage.setItem('push-prompt-dismissed', Date.now().toString());
  };

  const handleUnsubscribe = async () => {
    try {
      await unsubscribe();
      setSubscribed(false);
    } catch (error) {
      console.error('Failed to unsubscribe:', error);
    }
  };

  // Check localStorage for dismissal
  useEffect(() => {
    const dismissedAt = localStorage.getItem('push-prompt-dismissed');
    if (dismissedAt) {
      const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
      if (Date.now() - parseInt(dismissedAt) < thirtyDaysMs) {
        setDismissed(true);
      }
    }
  }, []);

  if (permission === 'denied') {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed bottom-4 right-4 z-50 max-w-sm w-full animate-slide-up',
        'md:bottom-20 md:right-4'
      )}
      role="dialog"
      aria-label={t('title')}
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-start justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">{t('title')}</h3>
              <p className="text-sm text-slate-500">{t('description')}</p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label={t('dismiss')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {subscription ? (
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-100">
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">{t('enabled')}</span>
              </div>
              <button
                onClick={handleUnsubscribe}
                className="text-sm text-slate-500 hover:text-slate-700 font-medium"
              >
                {t('disable')}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-slate-600">{t('benefits')}</p>
              <ul className="space-y-1 text-sm text-slate-500">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  {t('benefit1')}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  {t('benefit2')}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  {t('benefit3')}
                </li>
              </ul>
              <button
                onClick={handleSubscribe}
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold transition-all hover:shadow-lg hover:shadow-primary-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t('enabling')}
                  </>
                ) : (
                  <>
                    <Bell className="w-5 h-5" />
                    {t('enable')}
                  </>
                )}
              </button>
              <p className="text-xs text-slate-400 text-center">{t('privacy')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}