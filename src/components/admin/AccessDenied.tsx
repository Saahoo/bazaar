// src/components/admin/AccessDenied.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { Locale } from '@/lib/i18n/config';

interface AccessDeniedProps {
  locale: Locale;
  reason: 'no-profile' | 'not-admin';
  email?: string;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({ locale, reason, email }) => {
  const t = useTranslations('adminAccess');

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/60 bg-white/80 shadow-lg shadow-slate-900/5 backdrop-blur-xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100">
          <ShieldAlert className="h-8 w-8 text-amber-600" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">
          {reason === 'no-profile' ? t('noProfileTitle') : t('notAdminTitle')}
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          {reason === 'no-profile'
            ? t('noProfileDesc', { email: email ?? '' })
            : t('notAdminDesc')}
        </p>
        {reason === 'no-profile' && (
          <p className="mb-6 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500 font-mono break-all">
            {email}
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('backHome')}
          </Link>
          <Link
            href={`/${locale}/login`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/25 transition hover:shadow-xl"
          >
            <LogOut className="h-4 w-4" />
            {t('loginAnother')}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
