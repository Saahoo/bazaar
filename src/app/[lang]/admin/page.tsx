import { redirect, notFound } from 'next/navigation';
import { Locale, LOCALES } from '@/lib/i18n/config';
import { createClient } from '@/lib/supabase/server';
import { AdminPanel } from '@/components/admin/AdminPanel';
import { AccessDenied } from '@/components/admin/AccessDenied';

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function AdminPage({ params }: PageProps) {
  const { lang } = await params;

  if (!LOCALES.includes(lang as Locale)) {
    notFound();
  }

  const locale = lang as Locale;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Not logged in — send to login instead of a silent 404
  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, display_name')
    .eq('id', user.id)
    .maybeSingle();

  // Logged in but no profile row / not admin — show a clear access-denied page
  if (!profile) {
    return <AccessDenied locale={locale} reason="no-profile" email={user.email} />;
  }

  if ((profile.role as string) !== 'admin') {
    return <AccessDenied locale={locale} reason="not-admin" />;
  }

  // AdminPanel has its own sidebar layout, so no Header wrapper needed
  return <AdminPanel locale={locale} />;
}
