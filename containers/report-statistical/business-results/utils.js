import { DEFAULT_BUSINESS_RESULTS_ROWS, DEFAULT_NUMBER_SETTINGS } from './constants.js';

const pad = val => String(val).padStart(2, '0');

// Format số theo cấu hình dấu phân cách của hệ thống, giữ dấu ngoặc cho số âm, giá trị bằng 0 hiển thị là '-'
export const formatNumber = (value, dataSeting = DEFAULT_NUMBER_SETTINGS, _d) => {
  if (value === undefined || value === null || value === '') return '-';

  const number = Number(value);
  if (!Number.isFinite(number)) return '-';
  if (number === 0) return '-';

  const decimals = _d ?? dataSeting?.decimals_number ?? 0;
  const fractionDigits = dataSeting?.remove_decimals_on_zero == 1 && Number.isInteger(number) ? 0 : decimals;
  const locale = dataSeting?.thousand_separator === '.' && dataSeting?.decimal_separator === ',' ? 'de-DE' : 'en-US';
  const formatted = new Intl.NumberFormat(locale, {
    style: 'decimal',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    useGrouping: true,
  }).format(Math.abs(number));

  return number < 0 ? `(${formatted})` : formatted;
};

/**
 * Tính toán tham số gọi API Báo cáo KQKD theo chuẩn tài liệu ACCOUNTING_API_DOC(1).md:
 * - filter_type: 'month' | 'quarter' | 'year' | 'week' | 'custom'
 * - year: int (ví dụ: 2026)
 * - month: int (1-12) khi filter_type = 'month'
 * - quarter: int (1-4) khi filter_type = 'quarter'
 * - compare_mode: 'consecutive' (kỳ liền kề) | 'same_period_last_year' (cùng kỳ năm trước)
 * - from_date, to_date, prev_from_date, prev_to_date
 */
export const calculatePeriodDates = (
  periodType = 'month',
  year,
  monthStr,
  quarterStr,
  compareMode = 'consecutive'
) => {
  const y = parseInt(year, 10) || new Date().getFullYear();
  const filterType = periodType === 'year' ? 'year' : periodType === 'quarter' ? 'quarter' : 'month';
  const m = parseInt(monthStr, 10) || 1;
  const q = parseInt(quarterStr, 10) || 1;

  let fromDate = '';
  let toDate = '';
  let prevFromDate = '';
  let prevToDate = '';

  if (filterType === 'year') {
    // Kỳ này: từ đầu năm đến cuối năm
    fromDate = `${y}-01-01`;
    toDate = `${y}-12-31`;

    // Kỳ trước: năm trước
    prevFromDate = `${y - 1}-01-01`;
    prevToDate = `${y - 1}-12-31`;
  } else if (filterType === 'month') {
    // Kỳ này: ngày 01 đến ngày cuối tháng
    fromDate = `${y}-${pad(m)}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    toDate = `${y}-${pad(m)}-${pad(lastDay)}`;

    if (compareMode === 'same_period_last_year') {
      prevFromDate = `${y - 1}-${pad(m)}-01`;
      const prevLastDay = new Date(y - 1, m, 0).getDate();
      prevToDate = `${y - 1}-${pad(m)}-${pad(prevLastDay)}`;
    } else {
      let prevY = y;
      let prevM = m - 1;
      if (prevM === 0) {
        prevM = 12;
        prevY = y - 1;
      }
      prevFromDate = `${prevY}-${pad(prevM)}-01`;
      const prevLastDay = new Date(prevY, prevM, 0).getDate();
      prevToDate = `${prevY}-${pad(prevM)}-${pad(prevLastDay)}`;
    }
  } else {
    // filterType === 'quarter'
    const startMonth = (q - 1) * 3 + 1;
    const endMonth = q * 3;

    fromDate = `${y}-${pad(startMonth)}-01`;
    const lastDay = new Date(y, endMonth, 0).getDate();
    toDate = `${y}-${pad(endMonth)}-${pad(lastDay)}`;

    if (compareMode === 'same_period_last_year') {
      prevFromDate = `${y - 1}-${pad(startMonth)}-01`;
      const prevLastDay = new Date(y - 1, endMonth, 0).getDate();
      prevToDate = `${y - 1}-${pad(endMonth)}-${pad(prevLastDay)}`;
    } else {
      let prevY = y;
      let prevQ = q - 1;
      if (prevQ === 0) {
        prevQ = 4;
        prevY = y - 1;
      }
      const prevStartMonth = (prevQ - 1) * 3 + 1;
      const prevEndMonth = prevQ * 3;
      prevFromDate = `${prevY}-${pad(prevStartMonth)}-01`;
      const prevLastDay = new Date(prevY, prevEndMonth, 0).getDate();
      prevToDate = `${prevY}-${pad(prevEndMonth)}-${pad(prevLastDay)}`;
    }
  }

  const params = {
    filter_type: filterType,
    year: y,
    compare_mode: compareMode,
    from_date: fromDate,
    to_date: toDate,
    prev_from_date: prevFromDate,
    prev_to_date: prevToDate,
  };

  if (filterType === 'month') {
    params.month = m;
  } else if (filterType === 'quarter') {
    params.quarter = q;
  }

  return params;
};

// Map dữ liệu API giữ nguyên 100% tên biến từ backend theo ACCOUNTING_API_DOC(1).md
export const mapApiResponseToTable = (apiResponse, defaultRows = DEFAULT_BUSINESS_RESULTS_ROWS) => {
  if (!apiResponse) return defaultRows;

  // Lấy danh sách items từ các cấu trúc response của backend
  let items = [];
  if (Array.isArray(apiResponse?.data)) {
    items = apiResponse.data;
  } else if (Array.isArray(apiResponse)) {
    items = apiResponse;
  } else if (Array.isArray(apiResponse?.items)) {
    items = apiResponse.items;
  } else if (Array.isArray(apiResponse?.result)) {
    items = apiResponse.result;
  } else if (typeof apiResponse?.data === 'object' && apiResponse.data !== null) {
    items = Object.values(apiResponse.data);
  }

  if (!items || items.length === 0) return defaultRows;

  // Giữ nguyên đúng tên biến từ API backend:
  // order, name, code, notes, current_period, previous_period, ytd, is_header, is_bold, formula,
  // growth_rate, growth_diff, growth_rate_formatted, growth_diff_formatted,
  // current_period_formatted, previous_period_formatted, ytd_formatted
  return items.map((it, idx) => {
    const code = it.code !== undefined && it.code !== null ? String(it.code).trim() : '';
    const name = it.name ? String(it.name) : it.label ? String(it.label) : '';
    const isSub = code === '23' || name.trim().startsWith('-');

    return {
      order: it.order ?? idx + 1,
      name: name,
      code: code,
      notes: it.notes ?? it.explanation ?? '',
      current_period: it.current_period ?? it.current ?? 0,
      previous_period: it.previous_period ?? it.previous ?? 0,
      ytd: it.ytd ?? it.cumulative ?? 0,
      growth_rate: it.growth_rate ?? 0,
      growth_diff: it.growth_diff ?? 0,
      growth_rate_formatted: it.growth_rate_formatted ?? '',
      growth_diff_formatted: it.growth_diff_formatted ?? '',
      current_period_formatted: it.current_period_formatted ?? '',
      previous_period_formatted: it.previous_period_formatted ?? '',
      ytd_formatted: it.ytd_formatted ?? '',
      is_header: Boolean(it.is_header),
      is_bold: Boolean(it.is_bold ?? it.bold),
      formula: it.formula ?? '',
      is_sub: isSub,
    };
  });
};
