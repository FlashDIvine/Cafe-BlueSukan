/**
 * Helper utilities for formatting data, table IDs, and parsing URL params
 */

/**
 * Standard 3 Table Areas for BlueSukan Cafe
 */
export const TABLE_AREAS = [
  { code: 'IN', label: 'Indoor', desc: 'Teras Beratap' },
  { code: 'OUT', label: 'Outdoor', desc: 'Area Terbuka' },
  { code: 'LT2', label: 'Lt 2', desc: 'Lantai Atas' },
];

/**
 * Legacy seating areas export (backward compatibility)
 */
export const SEATING_AREAS = [
  { id: 'indoor', name: 'Indoor', label: 'Teras Beratap', desc: 'Teras Beratap' },
  { id: 'outdoor', name: 'Outdoor', label: 'Outdoor', desc: 'Area Terbuka' },
  { id: 'lt2', name: 'Lt 2', label: 'Lt 2', desc: 'Lantai Atas' },
];

const VALID_AREA_CODES = new Set(['IN', 'OUT', 'LT2']);

/**
 * Build canonical table code (e.g. ('IN', 1) -> 'IN-01', ('LT2', 12) -> 'LT2-12')
 * @param {string} areaCode
 * @param {number|string} number
 * @returns {string}
 */
export function buildTableCode(areaCode, number) {
  const area = String(areaCode || '').trim().toUpperCase();
  if (!VALID_AREA_CODES.has(area)) return '';
  const num = parseInt(number, 10);
  if (isNaN(num) || num < 1 || num > 99) return '';
  return `${area}-${String(num).padStart(2, '0')}`;
}

/**
 * Normalize table code from URL/input (e.g. 'in-1', 'in01', 'IN-01', 'lt2-3' -> 'IN-01' / 'LT2-03')
 * Returns trimmed input as-is if it does not match the area-number pattern.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeTableCode(raw) {
  if (raw === null || raw === undefined) return '';
  const str = String(raw).trim();
  if (!str) return '';

  const match = str.match(/^(IN|OUT|LT2)[-\s_]?(\d{1,2})$/i);
  if (match) {
    const built = buildTableCode(match[1], parseInt(match[2], 10));
    if (built) return built;
  }

  return str;
}

/**
 * Parse canonical or normalizable table code into { area, number } or null
 * @param {string} code
 * @returns {{ area: string, number: string } | null}
 */
export function parseTableCode(code) {
  const normalized = normalizeTableCode(code);
  const match = normalized.match(/^(IN|OUT|LT2)-(\d{2})$/);
  if (!match) return null;
  return { area: match[1], number: match[2] };
}

/**
 * Format a number to Indonesian Rupiah currency string
 * @param {number} amount
 * @returns {string} e.g. "Rp 25.000"
 */
export function formatRupiah(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return 'Rp 0';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('IDR', 'Rp');
}

/**
 * Extract table ID from current URL query parameters (e.g. ?table=IN-01 or ?meja=in-1)
 * @param {string} fallback
 * @returns {string}
 */
export function getTableFromUrl(fallback = '') {
  if (typeof window === 'undefined') return fallback;
  const params = new URLSearchParams(window.location.search);
  const rawParam = params.get('table') || params.get('meja') || params.get('area') || params.get('lokasi');

  if (rawParam && rawParam.trim() !== '') {
    return normalizeTableCode(rawParam);
  }
  return fallback;
}

/**
 * Format location/table display label (supports IN-01, numeric, and legacy Indoor/Outdoor/Lt 2)
 * @param {string} val
 * @returns {string}
 */
export function formatLocationDisplay(val) {
  if (val === null || val === undefined) return 'Pilih meja';
  const str = String(val).trim();
  if (!str) return 'Pilih meja';

  if (/^(IN|OUT|LT2)-\d+$/i.test(str)) return `Meja ${str.toUpperCase()}`;
  if (/^\d+$/.test(str)) return `Meja ${str}`;
  if (str.toLowerCase() === 'indoor') return 'Teras Beratap';
  return str;
}

/**
 * Format timestamp to payment time string (e.g. "Dibayar pukul 14:35 WIB")
 * @param {string|Date} dateString
 * @returns {string}
 */
export function formatPaidTime(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '';
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `Dibayar pukul ${hours}:${minutes} WIB`;
}
