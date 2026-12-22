import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Loading from '@/components/UI/loading/loading';
import formatMoneyConfig from '@/utils/helpers/formatMoney';
import { sanitizeHtml } from '@/utils/helpers/sanitizeHtml';
import { Modal } from 'antd';
import React from 'react';
import { DEFAULT_NUMBER_SETTINGS } from '../constants.js';

export const IndicatorDetailModal = ({ open, onClose, loading, data, title, dataSeting = DEFAULT_NUMBER_SETTINGS }) => {
  const formatMoney = value => {
    if (value === null || value === undefined || value === '' || Number(value) === 0) return '-';
    return formatMoneyConfig(Number(value), dataSeting);
  };

  const formatDate = dateStr => {
    if (!dateStr) return '-';
    const d = dateStr.split(' ')[0];
    const parts = d.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr;
  };

  // Nếu BE trả về HTML (is_html=1)
  const htmlContent = typeof data === 'string' ? data : data?.html || null;

  const rows = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  const isPayslip = data?.indicator?.voucher_type === 'payslip' || rows.some(r => r?.cost_name || r?.cost_code);
  const totalAmount = data?.summary?.total_amount;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={1100}
      centered
      maskClosable={false}
      title='Chi tiết chứng từ chỉ tiêu (Kỳ này)'
    >
      {loading ? (
        <Loading className='h-48' color='#0f4f9e' />
      ) : htmlContent ? (
        <Customscrollbar className='max-h-[75vh]'>
          <div className='[&_*]:!overflow-visible' dangerouslySetInnerHTML={{ __html: sanitizeHtml(htmlContent) }} />
        </Customscrollbar>
      ) : (
        <>
          {data?.indicator && (
            <div className='mb-3'>
              <div className='text-[15px] font-bold text-[#171717]'>
                {data.indicator.name} (Mã số {data.indicator.code} - TK {data.indicator.account_code})
              </div>
              <div className='text-[13px] text-[#475467] mt-1'>
                Kỳ đối soát: <span className='font-semibold text-[#171717]'>{data?.period?.label}</span>{' '}
                {data?.period?.from_date && data?.period?.to_date && (
                  <span>
                    ({formatDate(data.period.from_date)} - {formatDate(data.period.to_date)})
                  </span>
                )}
                {' | '}Số chứng từ: <span className='font-semibold text-[#171717]'>{data?.summary?.total_vouchers ?? 0}</span>
                {' | '}Tổng giá trị:{' '}
                <span className='font-semibold text-blue-fmrp'>
                  {formatMoney(totalAmount)} {data?.period?.currency || 'VND'}
                </span>
              </div>
            </div>
          )}
          <Customscrollbar className='max-h-[68vh]'>
            <table className='w-full border-separate border-spacing-0 border-l border-[#D9DFE7] text-[13px] text-[#171717]'>
              <thead className='sticky top-0 z-10 bg-[#EBF3FF]'>
                <tr className='bg-[#EBF3FF] text-blue-fmrp font-semibold text-center'>
                  <th className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-2 py-2.5 w-12'>STT</th>
                  <th className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-3 py-2.5 min-w-[130px]'>Mã chứng từ</th>
                  <th className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-3 py-2.5 min-w-[110px]'>Ngày chứng từ</th>
                  <th className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-3 py-2.5 min-w-[220px] text-left'>Đối tượng</th>
                  {isPayslip && (
                    <th className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-3 py-2.5 min-w-[190px] text-left'>
                      Khoản mục chi phí
                    </th>
                  )}
                  <th className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-3 py-2.5 min-w-[130px] text-right'>Số tiền</th>
                  <th className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-3 py-2.5 min-w-[160px] text-left'>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={isPayslip ? 7 : 6} className='border-r border-b border-[#D9DFE7] px-4 py-8 text-center text-[#667085]'>
                      Không có dữ liệu chứng từ trong kỳ này
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => (
                    <tr key={row?.detail_id ?? row?.voucher_id ?? idx} className='hover:bg-blue-50/40 transition-colors'>
                      <td className='border-r border-b border-[#D9DFE7] px-2 py-2 text-center font-semibold'>{idx + 1}</td>
                      <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-center font-semibold text-blue-fmrp'>
                        {row?.voucher_code || '-'}
                      </td>
                      <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-center'>
                        {formatDate(row?.voucher_date)}
                      </td>
                      <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-left'>
                        {row?.object_name || '-'}
                      </td>
                      {isPayslip && (
                        <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-left'>
                          {row?.cost_name ? `${row.cost_name}${row?.cost_code ? ` (${row.cost_code})` : ''}` : '-'}
                        </td>
                      )}
                      <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right font-semibold'>
                        {formatMoney(row?.amount ?? row?.grand_total)}
                      </td>
                      <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-left text-[#475467]'>
                        {row?.note || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {rows.length > 0 && (
                <tfoot className='sticky bottom-0 z-10 bg-[#F2F4F7]'>
                  <tr className='bg-[#F2F4F7] font-semibold'>
                    <td colSpan={isPayslip ? 5 : 4} className='border-t border-r border-b border-[#D9DFE7] bg-[#F2F4F7] px-3 py-2.5 text-left'>
                      Tổng cộng
                    </td>
                    <td className='border-t border-r border-b border-[#D9DFE7] bg-[#F2F4F7] px-3 py-2.5 text-right'>
                      {totalAmount !== undefined ? formatMoney(totalAmount) : '-'}
                    </td>
                    <td className='border-t border-r border-b border-[#D9DFE7] bg-[#F2F4F7] px-3 py-2.5' />
                  </tr>
                </tfoot>
              )}
            </table>
          </Customscrollbar>
        </>
      )}
    </Modal>
  );
};

