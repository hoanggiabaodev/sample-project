import { DEFAULT_NUMBER_SETTINGS } from '../constants.js';
import { formatNumber } from '../utils.js';

// Component ô hiển thị giá trị số (số 0 hiển thị dấu '-')
export const NumberCell = ({
  value,
  bold = false,
  italic = false,
  dataSeting = DEFAULT_NUMBER_SETTINGS,
}) => {
  if (value === undefined || value === null || value === '') {
    return (
      <span className='block w-full text-right tabular-nums whitespace-nowrap text-[#171717]'>
        -
      </span>
    );
  }

  const number = Number(value);
  const isZero = number === 0;
  const isNegative = number < 0;

  return (
    <span
      className={`block w-full text-right tabular-nums whitespace-nowrap ${
        isNegative ? 'text-[#E02B2B]' : 'text-[#171717]'
      } ${bold ? 'font-bold' : 'font-normal'} ${italic ? 'italic' : ''}`}
    >
      {isZero ? '-' : formatNumber(value, dataSeting)}
    </span>
  );
};
