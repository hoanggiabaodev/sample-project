import { DEFAULT_NUMBER_SETTINGS } from '../constants.js';
import { formatNumber } from '../utils.js';

// Component ô hiển thị giá trị số
export const NumberCell = ({
  value,
  bold = false,
  italic = false,
  dataSeting = DEFAULT_NUMBER_SETTINGS,
}) => {
  if (value === undefined || value === null || value === '') return null;

  const isNegative = Number(value) < 0;

  return (
    <span
      className={`block w-full text-right tabular-nums whitespace-nowrap ${
        isNegative ? 'text-[#E02B2B]' : 'text-[#171717]'
      } ${bold ? 'font-bold' : 'font-normal'} ${italic ? 'italic' : ''}`}
    >
      {formatNumber(value, dataSeting)}
    </span>
  );
};

