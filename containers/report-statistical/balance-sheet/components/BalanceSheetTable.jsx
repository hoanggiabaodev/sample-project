import { CalendarIcon } from '@/components/icons';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Loading from '@/components/UI/loading/loading';
import {
  DEFAULT_NUMBER_SETTINGS,
  MONTH_OPTIONS,
  QUARTER_OPTIONS,
  YEAR_OPTIONS,
} from '../constants.js';
import { CustomFilterDropdown } from './CustomFilterDropdown.jsx';
import { NumberCell } from './NumberCell.jsx';

// Component Bảng Cân Đối Kế Toán
export const BalanceSheetTable = ({
  dataSeting = DEFAULT_NUMBER_SETTINGS,
  selectedYear,
  setSelectedYear,
  periodType,
  setPeriodType,
  selectedQuarter,
  setSelectedQuarter,
  selectedMonth,
  setSelectedMonth,
  tableData = [],
  isFetching = false,
  isLoading = false,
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
            <div
              className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${periodType === 'month' ? 'border-blue-fmrp' : 'border-[#D0D5DD] bg-white'
                }`}
            >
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
            <div
              className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                periodType === 'quarter' ? 'border-blue-fmrp' : 'border-[#D0D5DD] bg-white'
              }`}
            >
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

          {/* Radio Theo năm */}
          <label className='flex items-center gap-2 cursor-pointer select-none'>
            <div
              className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                periodType === 'year' ? 'border-blue-fmrp' : 'border-[#D0D5DD] bg-white'
              }`}
            >
              {periodType === 'year' && <div className='w-2 h-2 rounded-full bg-blue-fmrp' />}
            </div>
            <span className='text-[13px] 2xl:text-[14px] font-medium text-[#171717] whitespace-nowrap'>
              Theo năm
            </span>
            <input
              type='radio'
              name='periodType'
              value='year'
              checked={periodType === 'year'}
              onChange={() => setPeriodType('year')}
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
            options={YEAR_OPTIONS}
            value={selectedYear}
            onChange={setSelectedYear}
            icon={<CalendarIcon className='size-3.5 text-[#667085]' />}
            className='w-[105px]'
          />

          {/* Chỉ hiển thị dropdown Tháng hoặc Quý khi không chọn Theo năm */}
          {periodType !== 'year' && (
            <>
              {/* Divider */}
              <div className='h-4 w-[1px] bg-[#D9DFE7]' />

              {/* Label Tháng / Quý */}
              <span className='text-[13px] 2xl:text-[14px] font-medium text-[#171717] whitespace-nowrap'>
                {periodType === 'month' ? 'Tháng' : 'Quý'}
              </span>

              {/* Dropdown Tháng hoặc Quý */}
              <CustomFilterDropdown
                options={periodType === 'month' ? MONTH_OPTIONS : QUARTER_OPTIONS}
                value={periodType === 'month' ? selectedMonth : selectedQuarter}
                onChange={periodType === 'month' ? setSelectedMonth : setSelectedQuarter}
                icon={<CalendarIcon className='size-3.5 text-[#667085]' />}
                className={periodType === 'month' ? 'w-[130px]' : 'w-[115px]'}
              />
            </>
          )}
        </div>

        {/* NỘI DUNG: LOGO LOADING VIỆT HƯNG KHI TẢI / BẢNG DỮ LIỆU */}
        {isLoading || isFetching ? (
          <div className='w-full flex-1 min-h-[420px] flex items-center justify-center bg-white rounded-lg border border-[#D9DFE7] shadow-xs'>
            <Loading color='#0f4f9e' className='!h-full !min-h-[380px] !bg-transparent' />
          </div>
        ) : (
          <Customscrollbar className='w-full flex-1 min-h-0 min-w-0 relative'>
            {/* TABLE WRAPPER */}
            <div className='w-full min-w-[950px] bg-white border-x border-b border-[#D9DFE7]'>
              <table className='w-full border-separate border-spacing-0 text-[13px] 2xl:text-[14px] text-[#171717]'>
                {/* Tỷ lệ độ rộng cột */}
                <colgroup>
                  <col style={{ width: '45%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '11%' }} />
                  <col style={{ width: '18%' }} />
                  <col style={{ width: '18%' }} />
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
                      Thuyết minh
                    </th>
                    <th className='h-[42px] px-3 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      Số cuối kỳ
                    </th>
                    <th className='h-[42px] px-3 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-b border-[#D9DFE7]'>
                      Số đầu năm
                    </th>
                  </tr>
                </thead>

                {/* THÂN BẢNG */}
                <tbody>
                  {tableData.map(item => (
                    <tr
                      key={item.id}
                      className='bg-white hover:bg-[#F8FAFC] transition-colors'
                    >
                      {/* CỘT CHỈ TIÊU */}
                      <td
                        className={`px-3 py-1.5 align-top text-left border-r border-b border-[#D9DFE7] ${item.bold ? 'font-bold text-[#171717]' : 'font-normal text-[#171717]'
                          } ${item.italic ? 'italic' : ''}`}
                      >
                        <div
                          className={`${item.sub2 ? 'pl-8' : item.sub ? 'pl-4' : ''
                            } leading-[20px] whitespace-normal break-words`}
                        >
                          {item.label}
                        </div>
                      </td>

                      {/* CỘT MÃ SỐ */}
                      <td
                        className={`px-2 py-1.5 align-top text-center border-r border-b border-[#D9DFE7] ${item.bold ? 'font-bold' : 'font-normal'
                          } ${item.italic ? 'italic' : ''}`}
                      >
                        {item.code || ''}
                      </td>

                      {/* CỘT THUYẾT MINH */}
                      <td className='px-2 py-1.5 align-top text-center border-r border-b border-[#D9DFE7]'>
                        {item.explanation || ''}
                      </td>

                      {/* CỘT SỐ CUỐI KỲ */}
                      <td className='px-3 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.ending}
                          bold={item.bold}
                          italic={item.italic}
                          dataSeting={dataSeting}
                        />
                      </td>

                      {/* CỘT SỐ ĐẦU NĂM */}
                      <td className='px-3 py-1.5 align-top text-right border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.beginning}
                          bold={item.bold}
                          italic={item.italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Customscrollbar>
        )}
      </div>
    </div>
  );
};

