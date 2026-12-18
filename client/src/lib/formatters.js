const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatPaiseToINR(paise) {
  const safePaise = Number.isFinite(paise) ? paise : 0;
  return inrFormatter.format(safePaise / 100);
}

export function formatPaiseToRupeesInput(paise) {
  const safePaise = Number.isFinite(paise) ? paise : 0;
  return (safePaise / 100).toFixed(2);
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatDateRange(start, end) {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function toDateInputValue(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export const CATEGORY_META = {
  fuel: { label: 'Fuel', color: '#D97706', bgClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  food: { label: 'Food & Dining', color: '#2E9D72', bgClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  stay: { label: 'Stay', color: '#2876B8', bgClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  transport: { label: 'Transport & Tolls', color: '#183B56', bgClass: 'bg-slate-100 text-slate-800 border-slate-200' },
  activities: { label: 'Activities', color: '#7C3AED', bgClass: 'bg-violet-50 text-violet-800 border-violet-200' },
  other: { label: 'Other', color: '#667085', bgClass: 'bg-gray-100 text-gray-700 border-gray-200' }
};

export const TRIP_STATUS_META = {
  planned: { label: 'Planned', className: 'bg-sky-50 text-[#2876B8] border-sky-200' },
  ongoing: { label: 'Ongoing', className: 'bg-[#FFF4E5] text-[#D97706] border-amber-200' },
  completed: { label: 'Completed', className: 'bg-[#E8F5EF] text-[#2E9D72] border-emerald-200' }
};
