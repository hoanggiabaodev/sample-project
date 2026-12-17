export const REPORT_TITLE = 'Bảng Cân Đối Kế Toán';

export const BREADCRUMB_ITEMS = [
  { label: 'Báo cáo' },
  { label: REPORT_TITLE },
];

export const CURRENT_YEAR = new Date().getFullYear();
export const CURRENT_MONTH = String(new Date().getMonth() + 1);
export const CURRENT_QUARTER = String(Math.floor(new Date().getMonth() / 3) + 1);

export const YEAR_OPTIONS = Array.from({ length: 28 }, (_, i) => {
  const y = CURRENT_YEAR - i + 1;
  return {
    value: y,
    label: `${y}`,
  };
});

// Danh sách lựa chọn Quý
export const QUARTER_OPTIONS = [
  { value: '1', label: 'Quý 1' },
  { value: '2', label: 'Quý 2' },
  { value: '3', label: 'Quý 3' },
  { value: '4', label: 'Quý 4' },
];

// Danh sách lựa chọn Tháng
export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: `${i + 1}`,
  label: `Tháng ${i + 1}`,
}));

// Cấu hình định dạng số
export const DEFAULT_NUMBER_SETTINGS = {
  thousand_separator: ',',
  decimal_separator: '.',
  decimals_number: 0,
  remove_decimals_on_zero: 1,
};
