import { useState, useEffect, useCallback, useRef } from 'react';
import { SheetSnapshot } from '../types/medicine';
import { DASHBOARD_CONFIG } from '../core/config';
import { getLiveOrCachedSnapshot } from '../services/sheetService';
import { FALLBACK_SNAPSHOT } from '../data/fallbackSnapshot';

export interface UseSheetDataResult {
  snapshot: SheetSnapshot;
  isLoading: boolean;
  isRefreshing: boolean;
  isLive: boolean;
  errorMessage: string | null;
  lastRefreshed: Date | null;
  refreshData: () => Promise<void>;
}

export function useSheetData(): UseSheetDataResult {
  const [snapshot, setSnapshot] = useState<SheetSnapshot>(FALLBACK_SNAPSHOT);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const lastFetchSignatureRef = useRef<string>('');

  const loadData = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const result = await getLiveOrCachedSnapshot();
      
      // Calculate a signature to prevent unnecessary state resets if data didn't change
      const signature = `${result.snapshot.rowCount}_${result.snapshot.rows[0]?.id || ''}_${result.snapshot.generatedAt}`;
      
      if (signature !== lastFetchSignatureRef.current || isInitial) {
        lastFetchSignatureRef.current = signature;
        setSnapshot(result.snapshot);
      }

      setIsLive(result.isLive);
      setErrorMessage(result.error || null);
      setLastRefreshed(new Date());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi không xác định khi tải dữ liệu';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadData(true);
  }, [loadData]);

  // Periodic polling
  useEffect(() => {
    const interval = setInterval(() => {
      loadData(false);
    }, DASHBOARD_CONFIG.pollingIntervalMs);

    return () => clearInterval(interval);
  }, [loadData]);

  // Re-fetch on tab focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadData(false);
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    return () => window.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [loadData]);

  const refreshData = useCallback(async () => {
    await loadData(false);
  }, [loadData]);

  return {
    snapshot,
    isLoading,
    isRefreshing,
    isLive,
    errorMessage,
    lastRefreshed,
    refreshData,
  };
}
