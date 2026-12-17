import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Loading from '@/components/UI/loading/loading';
import formatMoneyConfig from '@/utils/helpers/formatMoney';
import formatNumberConfig from '@/utils/helpers/formatnumber';
import { Modal } from 'antd';
import React from 'react';
import { DEFAULT_NUMBER_SETTINGS } from '../constants.js';

export const CogsDetailModal = ({ open, onClose, loading, data, dataSeting = DEFAULT_NUMBER_SETTINGS }) => {
  const formatMoney = value => {
    if (value === null || value === undefined || value === '') return '-';
    return formatMoneyConfig(Number(value), dataSeting);
  };

  const formatNumber = value => {
    if (value === null || value === undefined || value === '') return '-';
    return formatNumberConfig(Number(value), dataSeting);
  };

  // Nếu BE trả về HTML (is_html=1)
  const htmlContent = typeof data === 'string' ? data : data?.html || null;

  // Gom nhóm data.data theo delivery_id (is_html=0)
  const rawItems = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  const deliveries = React.useMemo(() => {
    const map = new Map();
    rawItems.forEach(item => {
      const key = item.delivery_id ?? item.reference_no;
      if (!map.has(key)) {
        map.set(key, {
          delivery_id: item.delivery_id,
          reference_no: item.reference_no,
          delivery_date: item.delivery_date,
          month_period: item.month_period,
          customer_name: item.customer_name,
          products: [],
          total_amount: 0,
        });
      }
      const group = map.get(key);
      group.products.push(item);
      group.total_amount += Number(item.total_cogs_amount || 0);
    });
    return Array.from(map.values());
  }, [rawItems]);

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
      width='86vw'
      centered
      maskClosable={false}
      title='Chi tiết giá vốn hàng bán (Kỳ này)'
    >
      {loading ? (
        <Loading className='h-48' color='#0f4f9e' />
      ) : htmlContent ? (
        <Customscrollbar className='max-h-[75vh]'>
          <div className='[&_*]:!overflow-visible' dangerouslySetInnerHTML={{ __html: htmlContent }} />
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
                  <th colSpan={5} className='border-t border-r border-b border-[#D9DFE7] bg-[#EBF3FF] px-2 py-2'>
                    Nguyên vật liệu cấu thành theo định mức BOM
                  </th>
                </tr>
                <tr className='bg-[#F4F8FE] text-blue-fmrp font-semibold text-center'>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[160px]'>Phiếu giao hàng</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[100px]'>Ngày giao</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[200px]'>Thành phẩm</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[80px]'>SL giao</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[100px]'>ĐG vốn / SP</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[110px]'>Tổng GV SP</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[220px]'>Nguyên vật liệu</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[95px]'>ĐM / 1 SP</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[105px]'>Tổng SL NVL</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[95px]'>ĐG BQ NVL</th>
                  <th className='border-r border-b border-[#D9DFE7] bg-[#F4F8FE] px-3 py-2 min-w-[115px]'>Thành tiền NVL</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.length === 0 ? (
                  <tr>
                    <td colSpan={12} className='border-r border-b border-[#D9DFE7] px-4 py-8 text-center text-[#667085]'>
                      Không có dữ liệu chi tiết giá vốn hàng bán trong kỳ này
                    </td>
                  </tr>
                ) : (
                  deliveries.map((delivery, dIdx) => {
                    const products = Array.isArray(delivery?.products)
                      ? delivery.products
                      : Array.isArray(delivery?.items)
                        ? delivery.items
                        : [];

                    // Tính tổng số dòng (rowSpan) của cả phiếu giao hàng
                    const deliveryRowSpan = products.reduce((sum, prod) => {
                      const mats = Array.isArray(prod?.bom_breakdown) ? prod.bom_breakdown : [];
                      return sum + Math.max(1, mats.length);
                    }, 0) || 1;

                    if (products.length === 0) {
                      return (
                        <tr key={delivery?.id || dIdx} className='hover:bg-slate-50/60'>
                          <td className='border-r border-b border-[#D9DFE7] px-2 py-2 text-center align-top font-semibold'>{dIdx + 1}</td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 align-top'>
                            <div className='font-semibold'>{delivery?.code || delivery?.delivery_code}</div>
                            <div className='text-[12px] text-[#667085]'>{delivery?.customer_name}</div>
                          </td>
                          <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-center align-top'>
                            <div>{delivery?.date || delivery?.delivery_date}</div>
                            {delivery?.period && <div className='text-[12px] text-[#667085]'>{delivery.period}</div>}
                          </td>
                          <td colSpan={9} className='border-r border-b border-[#D9DFE7] px-3 py-2 text-center text-[#667085]'>
                            Không có thành phẩm
                          </td>
                        </tr>
                      );
                    }

                    let isFirstRowOfDelivery = true;

                    return products.map((prod, pIdx) => {
                      const materials = Array.isArray(prod?.bom_breakdown) ? prod.bom_breakdown : [];
                      const prodRowSpan = Math.max(1, materials.length);

                      const rowsToRender = materials.length > 0 ? materials : [null];

                      return rowsToRender.map((mat, mIdx) => {
                        const showDeliveryCells = isFirstRowOfDelivery;
                        const showProductCells = mIdx === 0;
                        isFirstRowOfDelivery = false;

                        return (
                          <tr key={`${dIdx}-${pIdx}-${mIdx}`} className='hover:bg-slate-50/60'>
                            {showDeliveryCells && (
                              <>
                                <td rowSpan={deliveryRowSpan} className='border-r border-b border-[#D9DFE7] px-2 py-2 text-center align-top font-semibold'>
                                  {dIdx + 1}
                                </td>
                                <td rowSpan={deliveryRowSpan} className='border-r border-b border-[#D9DFE7] px-3 py-2 align-top'>
                                  <div className='font-semibold'>{delivery?.reference_no}</div>
                                  {delivery?.customer_name && (
                                    <div className='text-[12px] text-[#667085]'>{delivery.customer_name}</div>
                                  )}
                                  {products.length > 1 && (
                                    <div className='text-[12px] font-medium text-blue-fmrp mt-1'>
                                      Tổng phiếu: {formatMoney(delivery.total_amount)}
                                    </div>
                                  )}
                                </td>
                                <td rowSpan={deliveryRowSpan} className='border-r border-b border-[#D9DFE7] px-3 py-2 text-center align-top'>
                                  <div>{formatDate(delivery?.delivery_date)}</div>
                                  {delivery?.month_period && (
                                    <div className='text-[12px] text-[#667085]'>{formatPeriod(delivery.month_period)}</div>
                                  )}
                                </td>
                              </>
                            )}

                            {showProductCells && (
                              <>
                                <td rowSpan={prodRowSpan} className='border-r border-b border-[#D9DFE7] px-3 py-2 align-top'>
                                  <div className='font-semibold'>{prod?.product_code}</div>
                                  {prod?.product_name && <div className='text-[12px] text-[#344054]'>{prod.product_name}</div>}
                                  <div className='text-[12px] text-[#667085]'>
                                    {materials.length > 0 ? `BOM sản xuất (${materials.length} NVL)` : 'Chưa có BOM'}
                                  </div>
                                </td>
                                <td rowSpan={prodRowSpan} className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle font-semibold'>
                                  {formatNumber(prod?.quantity_delivered ?? prod?.quantity)}
                                </td>
                                <td rowSpan={prodRowSpan} className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle'>
                                  {formatMoney(prod?.unit_cogs_price)}
                                </td>
                                <td rowSpan={prodRowSpan} className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle font-semibold'>
                                  {formatMoney(prod?.total_cogs_amount)}
                                </td>
                              </>
                            )}

                            {mat ? (
                              <>
                                <td className='border-r border-b border-[#D9DFE7] px-3 py-2 align-top'>
                                  <div className='font-semibold'>
                                    {mat?.material_code ? `${mat.material_code.trim()} - ` : ''}
                                    {mat?.material_name}
                                  </div>
                                  {mat?.path && <div className='text-[12px] text-[#667085]'>BOM: {mat.path}</div>}
                                  {Number(mat?.loss_percent) > 0 && (
                                    <div className='text-[12px] text-[#667085]'>Hao hụt: {mat.loss_percent}%</div>
                                  )}
                                </td>
                                <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle'>
                                  {`${formatNumber(mat?.quota_per_product)}${mat?.unit_name ? ` ${mat.unit_name}` : ''}`}
                                </td>
                                <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle'>
                                  {`${formatNumber(mat?.total_material_qty)}${mat?.unit_name ? ` ${mat.unit_name}` : ''}`}
                                </td>
                                <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle'>
                                  {formatMoney(mat?.material_unit_price)}
                                </td>
                                <td className='border-r border-b border-[#D9DFE7] px-3 py-2 text-right align-middle font-semibold'>
                                  {formatMoney(mat?.total_material_cost)}
                                </td>
                              </>
                            ) : (
                              <td colSpan={5} className='border-r border-b border-[#D9DFE7] px-3 py-2 text-center text-[#667085]'>
                                {prod?.empty_bom_message || 'Thành phẩm chưa khai báo định mức BOM NVL'}
                              </td>
                            )}
                          </tr>
                        );
                      });
                    });
                  })
                )}
              </tbody>
              {deliveries.length > 0 && (
                <tfoot>
                  <tr className='bg-[#F2F4F7] font-semibold'>
                    <td colSpan={4} className='border-r border-b border-[#D9DFE7] px-3 py-2.5 text-left'>
                      Tổng cộng giá vốn hàng bán (Mã số 11 - TK 632)
                    </td>
                    <td className='border-r border-b border-[#D9DFE7] px-3 py-2.5 text-right'>
                      {totalQty !== undefined ? formatNumber(totalQty) : '-'}
                    </td>
                    <td className='border-r border-b border-[#D9DFE7] px-3 py-2.5 text-right'>-</td>
                    <td className='border-r border-b border-[#D9DFE7] px-3 py-2.5 text-right'>
                      {totalAmount !== undefined ? formatMoney(totalAmount) : '-'}
                    </td>
                    <td colSpan={4} className='border-r border-b border-[#D9DFE7] px-3 py-2.5 text-right'>
                      Tổng giá trị NVL cấu thành:
                    </td>
                    <td className='border-r border-b border-[#D9DFE7] px-3 py-2.5 text-right'>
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

