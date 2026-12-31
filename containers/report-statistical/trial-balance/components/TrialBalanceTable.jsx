import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import DateToDateReport from '@/components/UI/filterComponents/dateTodateReport';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import { NumberCell } from '../../business-results/components/NumberCell.jsx';
import { DEFAULT_NUMBER_SETTINGS } from '../constants.js';

export const TrialBalanceTable = ({
  dataSeting = DEFAULT_NUMBER_SETTINGS,
  dateRange,
  onDateChange,
  tableData = [],
  totals = {},
  isFetching = false,
  isLoading = false,
}) => {
  return (
    <div className='w-full h-full min-h-0 min-w-0 bg-white flex flex-col items-center'>
      <div className='w-full max-w-[1280px] h-full min-h-0 min-w-0 mx-auto flex flex-col'>
        {/* BỘ LỌC TỪ NGÀY ĐẾN NGÀY */}
        <div className='w-full bg-[#F4F7FC] rounded-lg px-6 py-2.5 mb-3 flex items-center gap-4 flex-shrink-0 flex-wrap'>
          <span className='text-[13px] 2xl:text-[14px] font-bold text-[#171717] whitespace-nowrap'>
            Thời gian
          </span>

          <DateToDateReport
            placeholder='Từ ngày - Đến ngày'
            value={dateRange}
            onChange={onDateChange}
            className='w-[260px] bg-white'
          />
        </div>

        {/* BẢNG DỮ LIỆU */}
        {isLoading || isFetching ? (
          <div className='w-full flex-1 min-h-[420px] flex items-center justify-center bg-white rounded-lg border border-[#D9DFE7] shadow-xs'>
            <Loading color='#0f4f9e' className='!h-full !min-h-[380px] !bg-transparent' />
          </div>
        ) : (
          <Customscrollbar className='w-full flex-1 min-h-0 min-w-0 relative'>
            <div className='w-full min-w-[1250px] bg-white border-x border-b border-[#D9DFE7]'>
              <table className='w-full border-separate border-spacing-0 text-[13px] 2xl:text-[14px] text-[#171717]'>
                <colgroup>
                  <col style={{ width: '7%' }} />
                  <col style={{ width: '21%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '9%' }} />
                </colgroup>

                <thead className='sticky top-0 z-30 bg-[#EBF3FF]'>
                  <tr className='bg-[#EBF3FF]'>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      Mã TK
                    </th>
                    <th className='h-[42px] px-3 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      Tên tài khoản
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      Dư nợ đầu kỳ
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      Dư có đầu kỳ
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      PS nợ
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      PS có
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      PS nợ lũy kế
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      PS có lũy kế
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-r border-b border-[#D9DFE7]'>
                      Dư nợ cuối kỳ
                    </th>
                    <th className='h-[42px] px-2 py-2 text-center font-bold text-blue-fmrp bg-[#EBF3FF] border-t border-b border-[#D9DFE7]'>
                      Dư có cuối kỳ
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {tableData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className='py-10 bg-white border-b border-[#D9DFE7]'
                      >
                        <NoData />
                      </td>
                    </tr>
                  ) : (
                    tableData.map(item => (
                    <tr
                      key={item.code}
                      className={`bg-white hover:bg-[#F8FAFC] transition-colors ${
                        item.is_bold ? 'bg-[#FAFCFF]' : ''
                      }`}
                    >
                      <td
                        className={`px-2 py-1.5 align-top text-left border-r border-b border-[#D9DFE7] ${
                          item.is_bold ? 'font-bold' : 'font-normal'
                        } ${item.is_italic ? 'italic' : ''}`}
                      >
                        {item.code}
                      </td>
                      <td
                        className={`px-3 py-1.5 align-top text-left border-r border-b border-[#D9DFE7] ${
                          item.is_bold ? 'font-bold text-[#171717]' : 'font-normal text-[#171717]'
                        } ${item.level === 1 ? 'pl-5' : ''} ${
                          item.level === 2 ? 'pl-8 italic text-[#374151]' : ''
                        }`}
                      >
                        <div className='leading-[20px] whitespace-normal break-words'>
                          {item.name}
                        </div>
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.opening_debit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.opening_credit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.period_debit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.period_credit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.accumulated_debit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.accumulated_credit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-r border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.closing_debit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                      <td className='px-2 py-1.5 align-top text-right border-b border-[#D9DFE7]'>
                        <NumberCell
                          value={item.closing_credit}
                          bold={item.is_bold}
                          italic={item.is_italic}
                          dataSeting={dataSeting}
                        />
                      </td>
                    </tr>
                    ))
                  )}
                </tbody>

                <tfoot className='sticky bottom-0 z-20 bg-[#EBF3FF]'>
                  <tr className='bg-[#EBF3FF] font-bold text-blue-fmrp'>
                    <td
                      colSpan={2}
                      className='px-3 py-2 text-center font-bold border-t border-r border-[#D9DFE7]'
                    >
                      TỔNG CỘNG
                    </td>
                    <td className='px-2 py-2 text-right border-t border-r border-[#D9DFE7]'>
                      <NumberCell value={totals.opening_debit} bold dataSeting={dataSeting} />
                    </td>
                    <td className='px-2 py-2 text-right border-t border-r border-[#D9DFE7]'>
                      <NumberCell value={totals.opening_credit} bold dataSeting={dataSeting} />
                    </td>
                    <td className='px-2 py-2 text-right border-t border-r border-[#D9DFE7]'>
                      <NumberCell value={totals.period_debit} bold dataSeting={dataSeting} />
                    </td>
                    <td className='px-2 py-2 text-right border-t border-r border-[#D9DFE7]'>
                      <NumberCell value={totals.period_credit} bold dataSeting={dataSeting} />
                    </td>
                    <td className='px-2 py-2 text-right border-t border-r border-[#D9DFE7]'>
                      <NumberCell value={totals.accumulated_debit} bold dataSeting={dataSeting} />
                    </td>
                    <td className='px-2 py-2 text-right border-t border-r border-[#D9DFE7]'>
                      <NumberCell value={totals.accumulated_credit} bold dataSeting={dataSeting} />
                    </td>
                    <td className='px-2 py-2 text-right border-t border-r border-[#D9DFE7]'>
                      <NumberCell value={totals.closing_debit} bold dataSeting={dataSeting} />
                    </td>
                    <td className='px-2 py-2 text-right border-t border-[#D9DFE7]'>
                      <NumberCell value={totals.closing_credit} bold dataSeting={dataSeting} />
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Customscrollbar>
        )}
      </div>
    </div>
  );
};

