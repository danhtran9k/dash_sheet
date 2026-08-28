export const DASHBOARD_CONFIG = Object.freeze({
  spreadsheetId: '1jlrQ4bHg4R5fVEJC85AjsSbSQ3-sYFlClhUlZ7n7hV0',
  tab: 'KC',
  gid: '338487331',
  gvizBaseUrl: 'https://docs.google.com/spreadsheets/d/1jlrQ4bHg4R5fVEJC85AjsSbSQ3-sYFlClhUlZ7n7hV0/gviz/tq?gid=338487331',
  
  // Polling interval in ms (3 minutes)
  pollingIntervalMs: 180000,
  
  // Threshold rules
  rules: {
    normalCoverageMax: 6,      // < 6 tháng: Bình thường
    accumulatedCoverageMin: 12, // >= 12 tháng: Tồn đọng
    inactiveMonths: 3,         // >= 3 tháng không xuất
  },

  // Pagination
  itemsPerPage: 20,
  topStockLimit: 7,
  scatterMaxPoints: 180,
  queueLimit: 4,

  // Status Labels in Vietnamese
  labels: {
    out: 'Hết hàng, còn nhu cầu',
    normal: '1 · Bình thường (< 6 tháng)',
    slow: '2 · Chậm luân chuyển (6–<12 tháng)',
    accumulated: '3 · Tồn đọng (≥ 12 tháng)',
    inactive: 'Không xuất ≥ 3 tháng',
    'no-use': 'Chưa có mức dùng TB',
    other: 'Chưa xác định',
  } as const,
  
  shortLabels: {
    out: 'Hết hàng',
    normal: '1 · Bình thường',
    slow: '2 · Chậm luân chuyển',
    accumulated: '3 · Tồn đọng',
    inactive: 'Không xuất ≥ 3 tháng',
    'no-use': 'Chưa có mức dùng TB',
    other: 'Chưa xác định',
  } as const,
});
