import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Loading from '@/components/UI/loading/loading';
import formatMoneyConfig from '@/utils/helpers/formatMoney';
import { sanitizeHtml } from '@/utils/helpers/sanitizeHtml';
import { Modal } from 'antd';
import { Minus as IconMinus } from 'iconsax-react';
import React, { useState } from 'react';
import { DEFAULT_NUMBER_SETTINGS } from '../constants.js';

export const CogsDetailModal = ({ open, onClose, loading, data, dataSeting = DEFAULT_NUMBER_SETTINGS }) => {
  const [expandedRows, setExpandedRows] = useState({});

  const toggleRow = key => {
    setExpandedRows(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const formatMoney = value => {
    if (value === null || value === undefined || value === '' || Number(value) === 0) return '-';
    return formatMoneyConfig(Number(value), dataSeting);
  };

  const formatNumber = value => {
    if (value === null || value === undefined || value === '' || Number(value) === 0) return '-';
    return Number(value).toLocaleString('en-US', { maximumFractionDigits: 5 });
  };

  // Nếu BE trả về HTML (is_html=1)
  const htmlContent = typeof data === 'string' ? data : data?.html || null;

  // Danh sách từng dòng thành phẩm thực giao (không group theo delivery_id)
  const rawItems = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];

  const formatDate = dateStr => {
    if (!dateStr) return '-';
    const d = dateStr.split(' ')[0];
    const parts = d.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr;
  };

  const formatPeriod = periodStr => {
    if (!periodStr) return '';
    const parts = periodStr.split('-');
    return parts.length === 2 ? `Kỳ ${parts[1]}/${parts[0]}` : periodStr;
  };

  const totalQty = data?.summary?.total_quantity_delivered;
  const totalAmount = data?.summary?.total_cogs;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={1100}
      centered
      maskClosable={false}
      title='Chi tiết giá vốn hàng bán (Kỳ này)'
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
                {' | '}Phiếu giao hàng: <span className='font-semibold text-[#171717]'>{data?.summary?.total_deliveries ?? 0}</span>
                {' | '}Thành phẩm giao: <span className='font-semibold text-[#171717]'>{data?.summary?.total_items ?? 0}</span>
                {' | '}Tổng giá vốn:{' '}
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
                  <th rowSpan={2} className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-2 py-2 w-12'>
                    STT
                  </th>
                  <th colSpan={2} className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-2 py-2'>
                    Thông tin Phiếu giao hàng
                  </th>
                  <th colSpan={4} className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-2 py-2'>
                    Thành phẩm thực giao
                  </th>
                </tr>
                <tr className='bg-[#F4F8FE] text-blue-fmrp font-semibold text-center'>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[200px]'>Phiếu giao hàng</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[120px]'>Ngày giao</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[280px]'>Thành phẩm</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[100px]'>SL giao</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[120px]'>ĐG vốn / SP</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[130px]'>Tổng giá vốn</th>
                </tr>
              </thead>
              <tbody>
                {rawItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className='border-r border-b border-[#D9DFE7] px-4 py-8 text-center text-[#667085]'>
                      Không có dữ liệu chi tiết giá vốn hàng bán trong kỳ này
                    </td>
                  </tr>
                ) : (
                  rawItems.map((prod, idx) => {
                    const materials = Array.isArray(prod?.bom_breakdown) ? prod.bom_breakdown : [];
                    const rowKey = prod?.delivery_item_id ?? idx;
                    const isExpanded = !!expandedRows[rowKey];

                    return (
                      <React.Fragment key={rowKey}>
                        <tr
                          onClick={() => toggleRow(rowKey)}
                          className='hover:bg-blue-50/40 cursor-pointer transition-colors'
                        >
                          <td className='border-r border-b border-[#D9DFE7] px-2 py-2 text-center align-top font-semibold'>
                            {idx + 1}
                          </td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 align-top'>
                            <div className='font-semibold'>{prod?.reference_no}</div>
                            {prod?.customer_name && (
                              <div className='text-[12px] text-[#667085]'>{prod.customer_name}</div>
                            )}
                          </td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-center align-top'>
                            <div>{formatDate(prod?.delivery_date)}</div>
                            {prod?.month_period && (
                              <div className='text-[12px] text-[#667085]'>{formatPeriod(prod.month_period)}</div>
                            )}
                          </td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 align-top'>
                            <div className='flex items-start gap-2'>
                              <button
                                type='button'
                                className={`${
                                  isExpanded ? 'bg-red-600' : 'bg-green-600'
                                } hover:opacity-80 transition relative flex flex-col justify-center items-center h-5 w-5 rounded-full text-white outline-none flex-shrink-0 mt-0.5`}
                              >
                                <IconMinus size={16} />
                                <IconMinus size={16} className={`${isExpanded ? '' : 'rotate-90'} transition absolute`} />
                              </button>
                              <div>
                                <div className='font-semibold'>{prod?.product_code}</div>
                                {prod?.product_name && <div className='text-[12px] text-[#344054]'>{prod.product_name}</div>}
                                <div className='text-[12px] text-[#667085]'>
                                  {materials.length > 0 ? `BOM sản xuất (${materials.length} NVL)` : 'Chưa có BOM'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle font-semibold'>
                            {formatNumber(prod?.quantity_delivered ?? prod?.quantity)}
                          </td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle'>
                            {formatMoney(prod?.unit_cogs_price)}
                          </td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle font-semibold'>
                            {formatMoney(prod?.total_cogs_amount)}
                          </td>
                        </tr>
                        <tr className='bg-[#F9FAFB]'>
                          <td
                            colSpan={7}
                            className={`border-r border-[#D9DFE7] p-0 transition-all duration-300 ${
                              isExpanded ? 'border-b' : 'border-b-0'
                            }`}
                          >
                            <div
                              className={`grid transition-all duration-300 ease-in-out ${
                                isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                              }`}
                            >
                              <div className='overflow-hidden'>
                                <div className='p-3'>
                              <div className='text-[12px] font-semibold text-blue-fmrp mb-2'>
                                Nguyên vật liệu cấu thành theo định mức BOM
                              </div>
                              {materials.length === 0 ? (
                                <div className='text-[12px] text-[#667085] py-2'>
                                  {prod?.empty_bom_message || 'Thành phẩm chưa khai báo định mức BOM NVL'}
                                </div>
                              ) : (
                                <table className='w-full border-separate border-spacing-0 border-t border-l border-[#D9DFE7] bg-white text-[12px]'>
                                  <thead>
                                    <tr className='bg-[#F4F8FE] text-blue-fmrp font-semibold text-center'>
                                      <th className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5 text-left'>Nguyên vật liệu</th>
                                      <th className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5'>ĐM / 1 SP</th>
                                      <th className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5'>Tổng SL NVL</th>
                                      <th className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5'>ĐG BQ NVL</th>
                                      <th className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5'>Thành tiền NVL</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {materials.map((mat, mIdx) => (
                                      <tr key={mIdx} className='hover:bg-slate-50/60'>
                                        <td className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5 align-top'>
                                          <div className='font-semibold'>
                                            {mat?.material_code ? `${mat.material_code.trim()} - ` : ''}
                                            {mat?.material_name}
                                          </div>
                                          {mat?.path && <div className='text-[11px] text-[#667085]'>BOM: {mat.path}</div>}
                                          {Number(mat?.loss_percent) > 0 && (
                                            <div className='text-[11px] text-[#667085]'>Hao hụt: {mat.loss_percent}%</div>
                                          )}
                                        </td>
                                        <td className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5 text-right align-middle'>
                                          {`${formatNumber(mat?.quota_per_product)}${mat?.unit_name ? ` ${mat.unit_name}` : ''}`}
                                        </td>
                                        <td className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5 text-right align-middle'>
                                          {`${formatNumber(mat?.total_material_qty)}${mat?.unit_name ? ` ${mat.unit_name}` : ''}`}
                                        </td>
                                        <td className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5 text-right align-middle'>
                                          {formatMoney(mat?.material_unit_price)}
                                        </td>
                                        <td className='border-r border-b border-[#D9DFE7] px-2.5 py-1.5 text-right align-middle font-semibold'>
                                          {formatMoney(mat?.total_material_cost)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
              {rawItems.length > 0 && (
                <tfoot className='sticky bottom-0 z-10 bg-[#F2F4F7]'>
                  <tr className='bg-[#F2F4F7] font-semibold'>
                    <td colSpan={4} className='border-t border-r border-b border-[#D9DFE7] bg-[#F2F4F7] px-3 py-2.5 text-left'>
                      Tổng cộng giá vốn hàng bán (Mã số 11 - TK 632)
                    </td>
                    <td className='border-t border-r border-b border-[#D9DFE7] bg-[#F2F4F7] px-3 py-2.5 text-right'>
                      {totalQty !== undefined ? formatNumber(totalQty) : '-'}
                    </td>
                    <td className='border-t border-r border-b border-[#D9DFE7] bg-[#F2F4F7] px-3 py-2.5 text-right'>-</td>
                    <td className='border-t border-r border-b border-[#D9DFE7] bg-[#F2F4F7] px-3 py-2.5 text-right'>
                      {totalAmount !== undefined ? formatMoney(totalAmount) : '-'}
                    </td>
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
