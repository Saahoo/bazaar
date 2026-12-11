// src/components/dashboard/DashboardCharts.tsx
// Enhanced Dashboard with real data visualizations using Recharts

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from 'recharts';
import { createClient } from '@/lib/supabase/client';
import { Locale } from '@/lib/i18n/config';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { AlertTriangle } from 'lucide-react';

interface DashboardChartProps {
  locale: Locale;
}

interface TimeSeriesData {
  date: string;
  listings: number;
  users: number;
  revenue: number;
}

interface CategoryDistribution {
  category: string;
  count: number;
  color: string;
}

interface StatusDistribution {
  status: string;
  count: number;
  color: string;
}

interface GeographicData {
  city: string;
  listings: number;
  users: number;
}

const CHART_COLORS = [
  '#0066FF', // primary
  '#FF6600', // accent
  '#22c55e', // success
  '#f59e0b', // warning
  '#ef4444', // error
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
];

const STATUS_COLORS = {
  active: '#22c55e',
  pending: '#f59e0b',
  sold: '#0066FF',
  expired: '#64748b',
  deleted: '#ef4444',
};

export const DashboardCharts: React.FC<DashboardChartProps> = ({ locale }) => {
  const supabaseRef = React.useRef(createClient());
  const supabase = supabaseRef.current;

  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryDistribution[]>([]);
  const [statusData, setStatusData] = useState<StatusDistribution[]>([]);
  const [geoData, setGeoData] = useState<GeographicData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Custom tooltip formatter
  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat(locale === 'en' ? 'en-US' : locale === 'fa' ? 'fa-IR' : 'ps-AF', {
      style: 'currency',
      currency: 'AFN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch time series data (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [listingsRes, usersRes, categoriesRes, geoRes] = await Promise.all([
        // Listings over time
        supabase
          .from('listings')
          .select('created_at, price, status')
          .gte('created_at', thirtyDaysAgo.toISOString())
          .order('created_at', { ascending: true }),
        // Users over time
        supabase
          .from('profiles')
          .select('created_at')
          .gte('created_at', thirtyDaysAgo.toISOString())
          .order('created_at', { ascending: true }),
        // Categories distribution
        supabase
          .from('categories')
          .select('id, name_en, name_ps, name_fa')
          .is('parent_id', null),
        // Geographic data
        supabase
          .from('cities')
          .select('name_en, name_ps, name_fa')
          .eq('featured', true)
          .order('sort_order', { ascending: true })
          .limit(10),
      ]);

      // Process time series data
      if (listingsRes.data && usersRes.data) {
        const listingsByDate: Record<string, { listings: number; revenue: number }> = {};
        const usersByDate: Record<string, number> = {};

        listingsRes.data.forEach((listing) => {
          const date = new Date(listing.created_at).toISOString().split('T')[0];
          if (!listingsByDate[date]) {
            listingsByDate[date] = { listings: 0, revenue: 0 };
          }
          listingsByDate[date].listings++;
          listingsByDate[date].revenue += Number(listing.price) || 0;
        });

        usersRes.data.forEach((user) => {
          const date = new Date(user.created_at).toISOString().split('T')[0];
          usersByDate[date] = (usersByDate[date] || 0) + 1;
        });

        // Merge into time series
        const allDates = new Set([...Object.keys(listingsByDate), ...Object.keys(usersByDate)]);
        const sortedDates = Array.from(allDates).sort();

        const timeSeries = sortedDates.map((date) => ({
          date,
          listings: listingsByDate[date]?.listings || 0,
          users: usersByDate[date] || 0,
          revenue: listingsByDate[date]?.revenue || 0,
        }));

        setTimeSeriesData(timeSeries);
      }

      // Process category distribution
      if (categoriesRes.data) {
        // Get listing counts per category
        const categoryIds = categoriesRes.data.map((c) => c.id);
        const { data: listingCounts } = await supabase
          .from('listings')
          .select('category_id')
          .in('category_id', categoryIds)
          .is('deleted_at', null);

        const countsByCategory: Record<number, number> = {};
        listingCounts?.forEach((l) => {
          countsByCategory[l.category_id] = (countsByCategory[l.category_id] || 0) + 1;
        });

        const categoryDist = categoriesRes.data
          .map((cat, index) => ({
            category: locale === 'ps' ? cat.name_ps : locale === 'fa' ? cat.name_fa : cat.name_en,
            count: countsByCategory[cat.id] || 0,
            color: CHART_COLORS[index % CHART_COLORS.length],
          }))
          .filter((c) => c.count > 0)
          .sort((a, b) => b.count - a.count)
          .slice(0, 8);

        setCategoryData(categoryDist);
      }

      // Process status distribution
      const { data: statusCounts } = await supabase
        .from('listings')
        .select('status')
        .is('deleted_at', null);

      if (statusCounts) {
        const statusDist: Record<string, number> = {};
        statusCounts.forEach((l) => {
          statusDist[l.status] = (statusDist[l.status] || 0) + 1;
        });

        const statusDistArray = Object.entries(statusDist)
          .map(([status, count]) => ({
            status,
            count,
            color: STATUS_COLORS[status as keyof typeof STATUS_COLORS] || '#64748b',
          }))
          .sort((a, b) => b.count - a.count);

        setStatusData(statusDistArray);
      }

      // Process geographic data
      if (geoRes.data) {
        const cityNames = geoRes.data.map((c) => c.name_en);
        const { data: cityListings } = await supabase
          .from('listings')
          .select('city')
          .in('city', cityNames)
          .is('deleted_at', null);

        const { data: cityUsers } = await supabase
          .from('profiles')
          .select('city')
          .in('city', cityNames);

        const listingsByCity: Record<string, number> = {};
        cityListings?.forEach((l) => {
          listingsByCity[l.city] = (listingsByCity[l.city] || 0) + 1;
        });

        const usersByCity: Record<string, number> = {};
        cityUsers?.forEach((u) => {
          usersByCity[u.city] = (usersByCity[u.city] || 0) + 1;
        });

        const geoDist = geoRes.data
          .map((city) => ({
            city: locale === 'ps' ? city.name_ps : locale === 'fa' ? city.name_fa : city.name_en,
            listings: listingsByCity[city.name_en] || 0,
            users: usersByCity[city.name_en] || 0,
          }))
          .filter((g) => g.listings > 0 || g.users > 0)
          .sort((a, b) => b.listings - a.listings)
          .slice(0, 8);

        setGeoData(geoDist);
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(String(err));
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, supabaseRef]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-8 bg-slate-200/60 rounded w-1/4 mb-4" />
            <div className="h-64 bg-slate-100/60 rounded-2xl" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <p className="text-red-700">Failed to load dashboard data</p>
        <p className="text-sm text-red-500 mt-1">{error}</p>
      </div>
    );
  }

  interface TooltipPayloadEntry {
    name: string;
    value: number;
    color: string;
    payload: unknown;
  }

  interface CustomTooltipProps {
    active?: boolean;
    payload?: TooltipPayloadEntry[];
    label?: string;
  }

  const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 min-w-[200px]">
          <p className="font-medium text-slate-900 mb-2">{label}</p>
          {payload.map((entry, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Listings & Users Growth - Area Chart */}
      <Card variant="elevated" padding="lg">
        <CardHeader>
          <CardTitle>
            {locale === 'en' ? 'Listings & Users Growth' : locale === 'ps' ? 'د اعلانونو او کارونکو لږدي' : 'رشد آگهی‌ها و کاربران'}
          </CardTitle>
          <CardDescription>
            {locale === 'en' ? '30-day trend of new listings and user registrations' : locale === 'ps' ? 'د نوی اعلانونو او کارونکوinsideکموند ۳۰ روژني رجحان' : 'روند ۳۰ روزه آگهی‌های جدید و ثبت‌نام کاربران'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorListings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0066FF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0066FF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6600" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FF6600" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => new Date(value).toLocaleDateString(locale === 'en' ? 'en-US' : locale === 'fa' ? 'fa-IR' : 'ps-AF', { month: 'short', day: 'numeric' })}
                  stroke="#94a3b8"
                  fontSize={11}
                  tick={{ fill: '#64748b' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tick={{ fill: '#64748b' }}
                  tickFormatter={formatNumber}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="listings"
                  name={locale === 'en' ? 'Listings' : locale === 'ps' ? 'اعلانونه' : 'آگهی‌ها'}
                  stroke="#0066FF"
                  fillOpacity={1}
                  fill="url(#colorListings)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  name={locale === 'en' ? 'Users' : locale === 'ps' ? 'کارونکي' : 'کاربران'}
                  stroke="#FF6600"
                  fillOpacity={1}
                  fill="url(#colorUsers)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Trend - Line Chart */}
      <Card variant="elevated" padding="lg">
        <CardHeader>
          <CardTitle>
            {locale === 'en' ? 'Revenue Trend' : locale === 'ps' ? 'د عاید رجحان' : 'روند درآمد'}
          </CardTitle>
          <CardDescription>
            {locale === 'en' ? '30-day revenue from listing prices' : locale === 'ps' ? '۳۰ روځني عاید له اعلانانو قیمتونو څخه' : 'درآمد ۳۰ روزه از قیمت آگهی‌ها'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => new Date(value).toLocaleDateString(locale === 'en' ? 'en-US' : locale === 'fa' ? 'fa-IR' : 'ps-AF', { month: 'short', day: 'numeric' })}
                  stroke="#94a3b8"
                  fontSize={11}
                  tick={{ fill: '#64748b' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tick={{ fill: '#64748b' }}
                  tickFormatter={(value) => formatCurrency(value)}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name={locale === 'en' ? 'Revenue (AFN)' : locale === 'ps' ? 'عاید (افغاني)' : 'درآمد (افغانی)'}
                  stroke="#22c55e"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Category Distribution - Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated" padding="lg">
          <CardHeader>
            <CardTitle>
              {locale === 'en' ? 'Listings by Category' : locale === 'ps' ? 'د کټګورۍ اعلانونه' : 'آگهی‌ها بر اساس دسته‌بندی'}
            </CardTitle>
            <CardDescription>
              {locale === 'en' ? 'Distribution of active listings across categories' : locale === 'ps' ? 'د فعال اعلانونو تقسیم بندي په کټګوري کې' : 'توزیع آگهی‌های فعال بر اساس دسته‌بندی‌ها'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="category"
                    label={({ category, percent }) => `${category} ${(percent * 100).toFixed(1)}%`}
                    labelLine={false}
                    stroke="white"
                    strokeWidth={2}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<CustomTooltip />}
                    formatter={(value: number) => [value.toLocaleString(), 'Listings']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Status Distribution - Bar Chart */}
        <Card variant="elevated" padding="lg">
          <CardHeader>
            <CardTitle>
              {locale === 'en' ? 'Listings by Status' : locale === 'ps' ? 'د حالت له مخې اعلانونه' : 'آگهی‌ها بر اساس وضعیت'}
            </CardTitle>
            <CardDescription>
              {locale === 'en' ? 'Current status distribution of all listings' : locale === 'ps' ? 'د ټولو اعلان حالت بندي' : 'توزیع وضعیت تمام آگهی‌ها'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} tick={{ fill: '#64748b' }} tickFormatter={formatNumber} />
                  <YAxis type="category" dataKey="status" stroke="#94a3b8" fontSize={11} tick={{ fill: '#64748b' }} width={100} />
                  <Tooltip content={<CustomTooltip />} formatter={(value: number) => [value.toLocaleString(), 'Listings']} />
                  <Bar dataKey="count" name="Listings" radius={[0, 4, 4, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geographic Distribution - Horizontal Bar Chart */}
      <Card variant="elevated" padding="lg">
        <CardHeader>
          <CardTitle>
            {locale === 'en' ? 'Top Cities by Activity' : locale === 'ps' ? 'د فعاليت په اړه برخو ښارونه' : 'برترین شهرها بر اساس فعالیت'}
          </CardTitle>
          <CardDescription>
            {locale === 'en' ? 'Featured cities ranked by listing and user count' : locale === 'ps' ? 'د ښکاره شوي ښارونه یې اعلان او کارونکي له مخې لږلي شوي' : 'شهرهای برجسته بر اساس تعداد آگهی و کاربران'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={geoData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tick={{ fill: '#64748b' }} tickFormatter={formatNumber} />
                <YAxis type="category" dataKey="city" stroke="#94a3b8" fontSize={11} tick={{ fill: '#64748b' }} width={120} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar
                  dataKey="listings"
                  name={locale === 'en' ? 'Listings' : locale === 'ps' ? 'اعلانونه' : 'آگهی‌ها'}
                  fill="#0066FF"
                  radius={[0, 4, 4, 0]}
                />
                <Bar
                  dataKey="users"
                  name={locale === 'en' ? 'Users' : locale === 'ps' ? 'کارونکي' : 'کاربران'}
                  fill="#FF6600"
                  radius={[0, 4, 4, 0]}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardCharts;