import { CalendarIcon, CaretDownIcon } from '@/components/icons';
import Breadcrumb from '@/components/UI/breadcrumb/BreadcrumbCustom';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import { EmptyExprired } from '@/components/UI/common/EmptyExprired';
import { LayOutTableDynamic } from '@/components/UI/common/layout';
import useStatusExprired from '@/hooks/useStatusExprired';
import Head from 'next/head';
import React, { useEffect, useMemo, useRef, useState } from 'react';

const title = 'Báo Cáo Kết Quả Hoạt Động Kinh Doanh';
const breadcrumbItems = [{ label: 'Báo cáo' }, { label: title }];
const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 28 }, (_, i) => {
  const y = currentYear - i + 1;
  return {
    value: y,
    label: `${y}`,
  };
});

// Danh sách lựa chọn Quý
const quarterOptions = [
  { value: '1', label: 'Quý 1' },
  { value: '2', label: 'Quý 2' },
  { value: '3', label: 'Quý 3' },
  { value: '4', label: 'Quý 4' },
];

// Danh sách lựa chọn Tháng
const monthOptions = Array.from({ length: 12 }, (_, i) => ({
  value: `${i + 1}`,
  label: `Tháng ${i + 1}`,
}));

// Dữ liệu bảng Báo cáo kết quả hoạt động kinh doanh theo ảnh mẫu
const businessResultsData = [
  // {
  //   id: 'section-1',
  //   label: 'I. Chỉ tiêu 1',
  //   bold: true,
  // },
  {
    id: '1',
    label: '1.  Doanh thu bán hàng và cung cấp dịch vụ',
    code: '01',
    explanation: 'VII.1',
    current: 8787107777,
    previous: 0,
    cumulative: 8787107777,
  },
  {
    id: '2',
    label: '2.  Các khoản giảm trừ doanh thu',
    code: '02',
    explanation: 'VII.2',
    current: 0,
    previous: 0,
    cumulative: 0,
  },
  {
    id: '3',
    title: '3.  Doanh thu thuần về bán hàng và',
    subTitle: 'cung cấp dịch vụ (10=01-02)',
    code: '10',
    current: 8787107777,
    previous: 0,
    cumulative: 8787107777,
    bold: true,
  },
  {
    id: '4',
    label: '4.  Giá vốn hàng bán',
    code: '11',
    explanation: 'VII.3',
    current: 4221561409,
    previous: 0,
    cumulative: 4221561409,
  },
  {
    id: '5',
    title: '5.  Lợi nhuận gộp về bán hàng và',
    subTitle: 'cung cấp dịch vụ (20=10-11)',
    code: '20',
    current: 4565546368,
    previous: 0,
    cumulative: 4565546368,
    bold: true,
  },
  {
    id: '6',
    label: '6.  Doanh thu hoạt động tài chính',
    code: '21',
    explanation: 'VII.4',
    current: 58396,
    previous: 12748,
    cumulative: 58396,
  },
  {
    id: '7',
    label: '7.  Chi phí tài chính',
    code: '22',
    explanation: 'VII.5',
    current: 1733759517,
    previous: 1225380511,
    cumulative: 1733759517,
  },
  {
    id: '7-1',
    label: '- Trong đó : Chi phí lãi vay',
    code: '23',
    current: 1733759517,
    previous: 1225380511,
    cumulative: 1733759517,
    sub: true,
    italic: true,
  },
  {
    id: '8',
    label: '8.  Chi phí bán hàng',
    code: '25',
    explanation: 'VII.8',
    current: 1333022353,
    previous: 0,
    cumulative: 1333022353,
  },
  {
    id: '9',
    label: '9.  Chi phí quản lý doanh nghiệp',
    code: '26',
    explanation: 'VII.8',
    current: 570966139,
    previous: 210753283,
    cumulative: 570966139,
  },
  {
    id: '10',
    title: '10. Lợi nhuận thuần từ hoạt động kinh doanh',
    subTitle: '30 = 20 + (21 - 22) - (25 + 26)',
    code: '30',
    current: 927856755,
    previous: -1436121046,
    cumulative: 927856755,
    bold: true,
  },
  {
    id: '11',
    label: '11. Thu nhập khác',
    code: '31',
    explanation: 'VII.6',
    current: 0,
    previous: 0,
    cumulative: 0,
  },
  {
    id: '12',
    label: '12. Chi phí khác',
    code: '32',
    explanation: 'VII.7',
    current: 0,
    previous: 0,
    cumulative: 0,
  },
  {
    id: '13',
    label: '13. Lợi nhuận khác (40=31-32)',
    code: '40',
    current: 0,
    previous: 0,
    cumulative: 0,
    bold: true,
  },
  {
    id: '14',
    label: '14. Tổng lợi nhuận kế toán trước thuế (30+40)',
    code: '50',
    current: 927856755,
    previous: -1436121046,
    cumulative: 927856755,
    bold: true,
  },
  {
    id: '15',
    label: '15. Chi phí thuế TNDN hiện hành',
    code: '51',
    explanation: 'VII10',
    current: 0,
    previous: 0,
    cumulative: 0,
  },
  {
    id: '15-1',
    label: '- Chi phí dương',
    code: 'T1',
    explanation: '-',
    current: 0,
    previous: 0,
    cumulative: 0,
    sub: true,
    italic: true,
  },
  {
    id: '15-2',
    label: '- Chi phí âm',
    code: 'T2',
    explanation: '-',
    current: 0,
    previous: 0,
    cumulative: 0,
    sub: true,
    italic: true,
  },
  {
    id: '16',
    label: '16. Chi phí thuế TNDN hoãn lại',
    code: '52',
    explanation: 'VII11',
    current: 0,
    previous: 0,
    cumulative: 0,
  },
  {
    id: '16-1',
    label: '- Chi phí dương',
    code: 'T3',
    explanation: '-',
    current: 0,
    previous: 0,
    cumulative: 0,
    sub: true,
    italic: true,
  },
  {
    id: '16-2',
    label: '- Chi phí âm',
    code: 'T4',
    explanation: '-',
    current: 0,
    previous: 0,
    cumulative: 0,
    sub: true,
    italic: true,
  },
  {
    id: '17',
    label: '17. Lợi nhuận sau thuế TNDN (60=50-51-52)',
    code: '60',
    current: 927856755,
    previous: -1436121046,
    cumulative: 927856755,
    bold: true,
  },
  {
    id: '18',
    label: '18. Lãi cơ bản trên cổ phiếu (*)',
    code: '70',
    current: 0,
    previous: 0,
    cumulative: 0,
  },
  {
    id: '19',
    label: '19. Lãi suy giảm trên cổ phiếu (*)',
    code: '71',
    current: 0,
    previous: 0,
    cumulative: 0,
  },
];

// Cấu hình mặc định cho báo cáo (có thể thay bằng dataSeting của hệ thống).
const defaultNumberSettings = {
  thousand_separator: ',',
  decimal_separator: '.',
  decimals_number: 0,
  remove_decimals_on_zero: 1,
};

// Format số theo cấu hình dấu phân cách của hệ thống, giữ dấu ngoặc cho số âm.
const formatNumber = (value, dataSeting = defaultNumberSettings, _d) => {
  if (value === undefined || value === null || value === '') return '';

  const number = Number(value);
  if (!Number.isFinite(number)) return '0';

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

// Component ô hiển thị giá trị số
const NumberCell = ({ value, bold = false, italic = false, dataSeting = defaultNumberSettings }) => {
  if (value === undefined || value === null || value === '') return null;

  const isNegative = Number(value) < 0;

  return (
    <span className={`block w-full text-right tabular-nums whitespace-nowrap ${isNegative ? 'text-[#E02B2B]' : 'text-[#171717]'} ${bold ? 'font-bold' : 'font-normal'} ${italic ? 'italic' : ''}`}>
      {formatNumber(value, dataSeting)}
    </span>
  );
};

// Component Dropdown bộ lọc gọn theo mẫu UI với Customscrollbar
const CustomFilterDropdown = ({ options, value, onChange, icon, className = 'w-[110px]' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find(opt => String(opt.value) === String(value)) || options[0];

  useEffect(() => {
    const handleClickOutside = event => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type='button'
        onClick={() => setIsOpen(prev => !prev)}
        className='w-full h-[36px] px-2.5 bg-white border border-[#D0D5DD] hover:border-[#3276FA] rounded-lg flex items-center justify-between gap-1.5 shadow-sm transition-colors cursor-pointer outline-none'
      >
        <div className='flex items-center gap-1.5 min-w-0'>
          {icon}
          <span className='text-[13px] 2xl:text-[14px] text-[#171717] font-normal truncate'>
            {selectedOption?.label}
          </span>
        </div>
        <CaretDownIcon className={`size-3 text-[#667085] transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className='absolute top-full left-0 mt-1 z-50 bg-white border border-[#E4E7EC] rounded-xl shadow-lg min-w-full overflow-hidden py-1'>
          <Customscrollbar className='max-h-56 overflow-auto'>
            {options.map(opt => {
              const isSelected = String(opt.value) === String(value);
              return (
                <div
                  key={opt.value}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`px-3 py-1.5 text-[13px] cursor-pointer transition-colors flex items-center justify-between ${isSelected
                    ? 'bg-[#EBF3FF] text-blue-fmrp font-medium'
                    : 'text-[#171717] hover:bg-[#F2F4F7]'
                    }`}
                >
                  <span>{opt.label}</span>
                </div>
              );
            })}
          </Customscrollbar>
        </div>
      )}
    </div>
  );
};

// Component Bảng Báo cáo Kết quả Hoạt động Kinh doanh
const BusinessResultsTable = ({
  dataSeting = defaultNumberSettings,
  selectedYear,
  setSelectedYear,
  periodType,
  setPeriodType,
  selectedQuarter,
  setSelectedQuarter,
  selectedMonth,
  setSelectedMonth,
}) => {
  return (
    <div className='w-full h-full min-h-0 min-w-0 bg-white flex flex-col items-center'>

      {/* CONTAINER CĂN GIỮA BẢNG VÀ BỘ LỌC */}
      <div className='w-full max-w-[950px] h-full min-h-0 min-w-0 mx-auto flex flex-col'>

        {/* BỘ LỌC KỲ BÁO CÁO THEO MẪU */}
        <div className='w-full bg-[#F4F7FC] rounded-lg px-6 py-2.5 mb-3 flex items-center gap-5 flex-shrink-0'>
          {/* Label Kỳ báo cáo */}
          <span className='text-[13px] 2xl:text-[14px] font-bold text-[#171717] whitespace-nowrap'>
            Kỳ báo cáo
          </span>

          {/* Radio Theo tháng */}
          <label className='flex items-center gap-2 cursor-pointer select-none'>
            <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${periodType === 'month' ? 'border-blue-fmrp' : 'border-[#D0D5DD] bg-white'}`}>
              {periodType === 'month' && <div className='w-2 h-2 rounded-full bg-blue-fmrp' />}
            </div>
            <span className='text-[13px] 2xl:text-[14px] font-medium text-[#171717] whitespace-nowrap'>
              Theo tháng
            </span>
            <input
              type='radio'
              name='periodType'
              value='month'
              checked={periodType === 'month'}
              onChange={() => setPeriodType('month')}
              className='hidden'
            />
          </label>

          {/* Radio Theo quý */}
          <label className='flex items-center gap-2 cursor-pointer select-none'>
            <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${periodType === 'quarter' ? 'border-blue-fmrp' : 'border-[#D0D5DD] bg-white'}`}>
              {periodType === 'quarter' && <div className='w-2 h-2 rounded-full bg-blue-fmrp' />}
            </div>
            <span className='text-[13px] 2xl:text-[14px] font-medium text-[#171717] whitespace-nowrap'>
              Theo quý
            </span>
            <input
              type='radio'
              name='periodType'
              value='quarter'
              checked={periodType === 'quarter'}
              onChange={() => setPeriodType('quarter')}
              className='hidden'
            />
          </label>

          {/* Divider */}
          <div className='h-4 w-[1px] bg-[#D9DFE7]' />

          {/* Label Năm */}
          <span className='text-[13px] 2xl:text-[14px] font-medium text-[#171717] whitespace-nowrap'>
            Năm
          </span>

          {/* Dropdown Năm */}
          <CustomFilterDropdown
            options={yearOptions}
            value={selectedYear}
            onChange={setSelectedYear}
            icon={<CalendarIcon className='size-3.5 text-[#667085]' />}
            className='w-[105px]'
          />

          {/* Divider */}
          <div className='h-4 w-[1px] bg-[#D9DFE7]' />

          {/* Label Tháng / Quý */}
          <span className='text-[13px] 2xl:text-[14px] font-medium text-[#171717] whitespace-nowrap'>
            {periodType === 'month' ? 'Tháng' : 'Quý'}
          </span>

          {/* Dropdown Tháng hoặc Quý */}
          <CustomFilterDropdown
            options={periodType === 'month' ? monthOptions : quarterOptions}
            value={periodType === 'month' ? selectedMonth : selectedQuarter}
            onChange={periodType === 'month' ? setSelectedMonth : setSelectedQuarter}
            icon={<CalendarIcon className='size-3.5 text-[#667085]' />}
            className={periodType === 'month' ? 'w-[130px]' : 'w-[115px]'}
          />
        </div>

        {/* DÙNG CUSTOMSCROLLBAR CỦA HỆ THỐNG CHO CẢ CUỘN NGANG VÀ DỌC */}
        <Customscrollbar className='w-full flex-1 min-h-0 min-w-0'>

          {/* TABLE WRAPPER */}
          <div className='w-full min-w-[950px] bg-white border-x border-b border-[#D9DFE7]'>

            <table className='w-full border-separate border-spacing-0 text-[13px] 2xl:text-[14px] text-[#171717]'>

              {/* Tỷ lệ độ rộng cột */}
              <colgroup>
                <col style={{ width: '32%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '14.5%' }} />
                <col style={{ width: '14.5%' }} />
                <col style={{ width: '19%' }} />
              </colgroup>

              {/* HEADER BẢNG */}
              <thead className='sticky top-0 z-30 bg-[#EBF3FF]'>
                <tr className='bg-[#EBF3FF]'>

                  <th className='h-[42px] px-3 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                    Chỉ tiêu
                  </th>

                  <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                    Mã số
                  </th>

                  <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                    Thuyết Minh
                  </th>

                  <th className='h-[42px] px-3 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                    Kỳ này
                  </th>

                  <th className='h-[42px] px-3 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                    Kỳ trước
                  </th>

                  <th className='h-[42px] px-3 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-b border-[#D9DFE7]'>
                    Lũy kế từ đầu năm
                  </th>

                </tr>
              </thead>

              {/* THÂN BẢNG */}
              <tbody>
                {businessResultsData.map(item => (
                  <tr
                    key={item.id}
                    className='bg-white hover:bg-[#F8FAFC] transition-colors'
                  >

                    {/* CỘT CHỈ TIÊU */}
                    <td className={`px-3 py-1.5 align-top text-left border-r border-b border-[#D9DFE7] ${item.bold ? 'font-bold text-[#171717]' : 'font-normal text-[#171717]'} ${item.italic ? 'italic' : ''}`}>
                      {item.subTitle ? (
                        <div className='leading-[20px]'>
                          <div>{item.title}</div>
                          <div className='pl-5'>{item.subTitle}</div>
                        </div>
                      ) : (
                        <div className={`${item.sub ? 'pl-6' : ''} leading-[20px] whitespace-normal break-words`}>
                          {item.label}
                        </div>
                      )}
                    </td>

                    {/* CỘT MÃ SỐ */}
                    <td className={`px-3 py-1.5 align-top text-left border-r border-b border-[#D9DFE7] ${item.bold ? 'font-bold' : 'font-normal'} ${item.italic ? 'italic' : ''}`}>
                      {item.code || ''}
                    </td>

                    {/* CỘT THUYẾT MINH */}
                    <td className='px-3 py-1.5 align-top text-left border-r border-b border-[#D9DFE7]'>
                      {item.explanation || ''}
                    </td>

                    {/* CỘT KỲ NÀY */}
                    <td className='px-3 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                      <NumberCell value={item.current} bold={item.bold} italic={item.italic} dataSeting={dataSeting} />
                    </td>

                    {/* CỘT KỲ TRƯỚC */}
                    <td className='px-3 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                      <NumberCell value={item.previous} bold={item.bold} italic={item.italic} dataSeting={dataSeting} />
                    </td>

                    {/* CỘT LŨY KẾ TỪ ĐẦU NĂM */}
                    <td className='px-3 py-1.5 align-top text-right border-b border-[#D9DFE7]'>
                      <NumberCell value={item.cumulative} bold={item.bold} italic={item.italic} dataSeting={dataSeting} />
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Customscrollbar>
      </div>
    </div>
  );
};

// TRANG BÁO CÁO KẾT QUẢ HOẠT ĐỘNG KINH DOANH
const BusinessResults = () => {
  const statusExprired = useStatusExprired();
  const [selectedYear, setSelectedYear] = useState(2026);
  const [periodType, setPeriodType] = useState('month'); // 'month' | 'quarter'
  const [selectedQuarter, setSelectedQuarter] = useState('4'); // '1'..'4'
  const [selectedMonth, setSelectedMonth] = useState('11'); // '1'..'12'

  const periodLabel = useMemo(() => {
    if (periodType === 'quarter') {
      const quarterRomanMap = { '1': 'I', '2': 'II', '3': 'III', '4': 'IV' };
      const roman = quarterRomanMap[selectedQuarter] || selectedQuarter;
      return `Năm ${selectedYear}, quý ${roman}`;
    }
    return `Năm ${selectedYear}, tháng ${selectedMonth}`;
  }, [selectedYear, periodType, selectedQuarter, selectedMonth]);

  return (
    <React.Fragment>
      <LayOutTableDynamic
        head={
          <Head>
            <title>{title}</title>
          </Head>
        }
        breadcrumb={
          <>
            {statusExprired ? (
              <EmptyExprired />
            ) : (
              <Breadcrumb
                items={breadcrumbItems}
                className='3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]'
              />
            )}
          </>
        }
        titleButton={
          <div className='w-full flex flex-col items-center justify-center mb-1'>
            <h2 className='text-title-section text-[#171717] capitalize font-semibold'>
              {title}
            </h2>
            <span className='text-[14px] 2xl:text-[15px] text-[#171717] font-semibold mt-1'>
              {periodLabel}
            </span>
          </div>
        }
        table={
          <div className='w-full h-full min-w-0 flex justify-center'>
            <BusinessResultsTable
              dataSeting={defaultNumberSettings}
              selectedYear={selectedYear}
              setSelectedYear={setSelectedYear}
              periodType={periodType}
              setPeriodType={setPeriodType}
              selectedQuarter={selectedQuarter}
              setSelectedQuarter={setSelectedQuarter}
              selectedMonth={selectedMonth}
              setSelectedMonth={setSelectedMonth}
            />
          </div>
        }
      />
    </React.Fragment>
  );
};

export default BusinessResults;
