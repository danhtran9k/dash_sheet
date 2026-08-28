import { SheetSnapshot } from '../types/medicine';
import { DASHBOARD_CONFIG } from '../core/config';
import { normalizeGvizResponse, GvizResponse, unwrapGvizJson } from '../core/normalizer';
import { FALLBACK_SNAPSHOT } from '../data/fallbackSnapshot';

const LOCAL_STORAGE_KEY = 'KC_DASHBOARD_SNAPSHOT_CACHE';

declare global {
  interface Window {
    [key: string]: unknown;
    google?: {
      visualization?: {
        Query?: {
          setResponse?: (res: GvizResponse) => void;
        };
      };
    };
  }
}

/**
 * Fetch Google Sheet via JSONP (works seamlessly on file:// without CORS issues)
 */
export function fetchSheetDataViaJsonp(timeoutMs = 15000): Promise<GvizResponse> {
  return new Promise((resolve, reject) => {
    const callbackName = `gviz_cb_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const script = document.createElement('script');
    let timer: number | null = null;
    let isSettled = false;

    const cleanup = () => {
      if (timer) clearTimeout(timer);
      if (script.parentNode) script.parentNode.removeChild(script);
      delete window[callbackName];
    };

    const handleSuccess = (response: GvizResponse) => {
      if (isSettled) return;
      isSettled = true;
      cleanup();

      if (!response || !response.table) {
        reject(new Error('Dữ liệu Google Sheet trả về không đúng định dạng.'));
        return;
      }
      resolve(response);
    };

    timer = window.setTimeout(() => {
      if (isSettled) return;
      isSettled = true;
      cleanup();
      reject(new Error('Yêu cầu Google Sheet bị quá thời gian (Timeout).'));
    }, timeoutMs);

    // Register dynamic callback
    window[callbackName] = (response: GvizResponse) => {
      handleSuccess(response);
    };

    // Also register default google.visualization.Query.setResponse as a safety fallback
    if (!window.google) window.google = {};
    if (!window.google.visualization) window.google.visualization = {};
    if (!window.google.visualization.Query) window.google.visualization.Query = {};
    const originalSetResponse = window.google.visualization.Query.setResponse;
    window.google.visualization.Query.setResponse = (res: GvizResponse) => {
      if (originalSetResponse) originalSetResponse(res);
      handleSuccess(res);
    };

    script.onerror = () => {
      if (isSettled) return;
      isSettled = true;
      cleanup();
      reject(new Error('Không thể tải script từ Google Sheets (Lỗi mạng hoặc bị chặn).'));
    };

    // Google Visualization API JSONP endpoint
    const url = `${DASHBOARD_CONFIG.gvizBaseUrl}&tqx=responseHandler:${callbackName}&_t=${Date.now()}`;
    script.src = url;
    document.head.appendChild(script);
  });
}

/**
 * Alternative fetch via direct HTTP request (useful when running under localhost or web server)
 */
export async function fetchSheetDataViaFetch(): Promise<GvizResponse> {
  const url = `${DASHBOARD_CONFIG.gvizBaseUrl}&tqx=out:json&_t=${Date.now()}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
  }
  const text = await res.text();
  return unwrapGvizJson(text);
}

/**
 * Fetch the latest snapshot using JSONP (or fetch fallback), update cache, or return offline data
 */
export async function getLiveOrCachedSnapshot(): Promise<{
  snapshot: SheetSnapshot;
  isLive: boolean;
  error?: string;
}> {
  try {
    let gvizResponse: GvizResponse;
    
    // Try JSONP first (works on file:// and web)
    try {
      gvizResponse = await fetchSheetDataViaJsonp(12000);
    } catch (jsonpErr) {
      // If JSONP fails, try standard fetch if origin supports it
      try {
        gvizResponse = await fetchSheetDataViaFetch();
      } catch {
        throw jsonpErr;
      }
    }

    const normalized = normalizeGvizResponse(gvizResponse);

    // Cache successful snapshot
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore localStorage quota errors
    }

    return {
      snapshot: normalized,
      isLive: true,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);

    // Try reading from localStorage
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as SheetSnapshot;
        if (parsed && Array.isArray(parsed.rows) && parsed.rows.length > 0) {
          return {
            snapshot: parsed,
            isLive: false,
            error: `Đang dùng dữ liệu đã lưu gần nhất (${errorMsg})`,
          };
        }
      }
    } catch {
      // ignore
    }

    // Fallback to embedded build-time snapshot
    return {
      snapshot: FALLBACK_SNAPSHOT,
      isLive: false,
      error: `Đang dùng dữ liệu mặc định (${errorMsg})`,
    };
  }
}
