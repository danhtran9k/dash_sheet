const numberFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const wholeFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatNumber = (v: number | null | undefined): string => {
  if (v == null) return '—';
  return numberFormatter.format(v);
};

export const formatWhole = (v: number | null | undefined): string => {
  if (v == null) return '0';
  return wholeFormatter.format(v);
};

export const formatMonths = (v: number | null | undefined): string => {
  if (v == null) return '—';
  return `${numberFormatter.format(v)} tháng`;
};

export const formatDate = (isoOrDate: string | Date | null | undefined): string => {
  if (!isoOrDate) return '—';
  try {
    const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
    return dateFormatter.format(d);
  } catch {
    return '—';
  }
};
