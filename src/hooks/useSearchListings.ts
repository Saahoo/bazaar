'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Listing } from '@/lib/hooks/useListings';
import type { ListingFilters } from '@/lib/hooks/useListings';

interface UseSearchListingsOptions {
  filters: ListingFilters;
  useServerSearch?: boolean;
}

interface UseSearchListingsReturn {
  listings: Listing[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  refetch: () => Promise<void>;
  loadMore: () => Promise<void>;
}

export function useSearchListings({
  filters,
  useServerSearch = true,
}: UseSearchListingsOptions): UseSearchListingsReturn {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const supabase = createClient();
  const abortControllerRef = useRef<AbortController | null>(null);

  const buildSearchParams = useCallback((currentOffset: number) => {
    const params = new URLSearchParams();

    if (filters.category) params.set('category', filters.category.toString());
    if (filters.query) params.set('query', filters.query);
    if (filters.city) params.set('city', filters.city);
    if (filters.priceMin !== undefined) params.set('priceMin', filters.priceMin.toString());
    if (filters.priceMax !== undefined) params.set('priceMax', filters.priceMax.toString());
    if (filters.conditions?.length) params.set('conditions', filters.conditions.join(','));
    if (filters.wheelDriveType) params.set('wheelDriveType', filters.wheelDriveType);
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    params.set('limit', '20');
    params.set('offset', currentOffset.toString());

    // Add all filter parameters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && key !== 'searchTick') {
        if (Array.isArray(value)) {
          if (value.length > 0) {
            params.set(key, value.join(','));
          }
        } else if (typeof value === 'object') {
          params.set(key, JSON.stringify(value));
        } else {
          params.set(key, String(value));
        }
      }
    });

    return params.toString();
  }, [filters]);

  const fetchListings = useCallback(async (currentOffset: number, isLoadMore = false) => {
    // Abort previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    if (!isLoadMore) {
      setLoading(true);
    }
    setError(null);

    try {
      let listingsData: any[] = [];
      let totalCount = 0;
      let hasMoreData = false;

      if (useServerSearch) {
        // Use server-side search API
        const params = buildSearchParams(currentOffset);
        const response = await fetch(`/api/search/listings?${params}`, {
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error('Search failed');
        }

        const data = await response.json();
        listingsData = data.listings || [];
        totalCount = data.count || 0;
        hasMoreData = data.hasMore || false;
      } else {
        // Fallback to client-side (useListings hook pattern)
        // This would use the existing useListings hook
        const { data, error, count } = await supabase
          .from('listings')
          .select(`
            *,
            profiles(display_name, avatar_url, phone),
            photos(photo_url, display_order)
          `, { count: 'exact' })
          .eq('status', 'active')
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .range(currentOffset, currentOffset + 19);

        if (error) throw error;

        listingsData = (data || []).map((row: any) => {
          const profiles = row.profiles as any;
          const photos = row.photos as any[];
          return {
            ...row,
            seller_name: profiles?.display_name || '',
            seller_avatar: profiles?.avatar_url || null,
            seller_phone: profiles?.phone || null,
            photos: (photos || [])
              .sort((a: any, b: any) => a.display_order - b.display_order)
              .map((p: any) => p.photo_url),
          };
        });
        totalCount = count || 0;
        hasMoreData = (currentOffset + listingsData.length) < (count || 0);
      }

      if (isLoadMore) {
        setListings(prev => [...prev, ...listingsData]);
      } else {
        setListings(listingsData);
      }
      setHasMore(hasMoreData);
      setOffset(currentOffset + listingsData.length);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to fetch listings');
        console.error('Search error:', err);
      }
    } finally {
      if (!abortControllerRef.current?.signal.aborted) {
        setLoading(false);
      }
    }
  }, [filters, buildSearchParams, useServerSearch]);

  const refetch = useCallback(async () => {
    setOffset(0);
    await fetchListings(0, false);
  }, [fetchListings]);

  const loadMore = useCallback(async () => {
    if (!loading && hasMore) {
      await fetchListings(offset, true);
    }
  }, [fetchListings, loading, hasMore, offset]);

  // Initial fetch and refetch when filters change
  useEffect(() => {
    setOffset(0);
    fetchListings(0, false);
  }, [filters.category, filters.query, filters.city, filters.priceMin, filters.priceMax,
      filters.conditions, filters.wheelDriveType, filters.sortBy, filters.searchTick]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    listings,
    loading,
    error,
    hasMore,
    refetch,
    loadMore,
  };
}