import { DEFAULT_NUMBER_SETTINGS } from './constants.js';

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

// Tính toán các mốc ngày (từ ngày - đến ngày) cho kỳ này và kỳ trước
export const calculatePeriodDates = (
  periodType = 'month',
  year,
  monthStr,
  quarterStr,
  compareMode = 'consecutive'
) => {
  const y = parseInt(year, 10) || new Date().getFullYear();
  const filterType = periodType === 'quarter' ? 'quarter' : 'month';
  const m = parseInt(monthStr, 10) || 1;
  const q = parseInt(quarterStr, 10) || 1;

  let fromDate = '';
  let toDate = '';
  let prevFromDate = '';
  let prevToDate = '';

  if (filterType === 'month') {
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
