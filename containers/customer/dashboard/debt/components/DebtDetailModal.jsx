import { Eye } from 'iconsax-react';
import { useState } from 'react';
import { Tooltip } from 'react-tippy';
import { twMerge } from 'tailwind-merge';

import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import {
  ColumnTablePopup,
  HeaderTablePopup,
} from '@/components/UI/common/TablePopup';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import PopupCustom from '@/components/UI/popup';

import { DebtStatusBadge } from '../../components/StatusBadge';
import { useClientDebtDetail } from '../hooks/useClientDebtDetail';

const formatMoney = value =>
  `${new Intl.NumberFormat('vi-VN').format(Number(value) || 0)} đ`;

const dash = value =>
  value === null || value === undefined || value === '' ? '-' : value;

const InfoRow = ({ label, children, className }) => (
  <div className="my-2 grid grid-cols-6 font-medium">
    <h3 className="col-span-2 whitespace-nowrap text-[13px] font-medium text-[#5B7593]">
      {label}:
    </h3>

    <h3
      className={twMerge(
        'col-span-4 ml-3 break-words text-[13px] font-medium text-[#203D66]',
        className || ''
      )}
    >
      {children ?? '-'}
    </h3>
  </div>
);

const TotalRow = ({ label, value, strong }) => (
  <div className="flex items-center justify-between gap-3">
    <h3
      className={`text-left text-[13px] ${strong ? 'font-semibold' : 'font-normal'} text-[#5B7593]`}
    >
      {label}
    </h3>

    <h3
      className={`text-right text-[13px] text-[#0875F5] ${strong ? 'font-bold' : ''}`}
    >
      {value}
    </h3>
  </div>
);

const DebtDetailModal = ({
  id,
  name,
  className,
  buttonContent,
  buttonClassName,
}) => {
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useClientDebtDetail(open, id);

  const items = data?.items ?? [];
  const paymentHistory = data?.payment_history ?? [];

  const triggerButton =
    buttonContent || (
      <Tooltip title="Xem chi tiết" arrow theme="dark">
        <span className="inline-flex items-center justify-center">
          <Eye
            size={16}
            className="text-[#0875F5] transition-colors group-hover:text-[#0669DB]"
          />
        </span>
      </Tooltip>
    );

  return (
    <PopupCustom
      title="Chi tiết khoản nợ"
      button={triggerButton}
      onClickOpen={() => setOpen(true)}
      open={open}
      onClose={() => setOpen(false)}
      classNameBtn={
        buttonClassName ||
        `group flex h-8 w-8 items-center justify-center rounded-lg border border-transparent bg-white p-1 text-[#0875F5] transition-all ease-in-out hover:border-[#0875F5] hover:bg-[#EEF6FF] ${className || ''}`
      }
    >
      <div className="my-2 border-b border-[#E7EAEE]" />

      <div className="w-[900px] 2xl:w-[1000px] 3xl:w-[1100px]">
        <div className="flex flex-col overflow-auto">
          <h2 className="mb-2 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Thông tin chung
          </h2>

          <div className="grid grid-cols-12">
            <div className="col-span-4">
              <InfoRow label="Số hóa đơn" className="text-[#0875F5]">
                {dash(data?.invoice_code)}
              </InfoRow>
              <InfoRow label="Số phiếu giao" className="text-[#0875F5]">
                {dash(data?.delivery_code)}
              </InfoRow>
              <InfoRow label="Ngày giao hàng">
                {dash(data?.delivery_date)}
              </InfoRow>
            </div>

            <div className="col-span-4">
              <InfoRow label="Số đơn hàng" className="text-[#0BAA2E]">
                {dash(data?.order_code)}
              </InfoRow>
              <InfoRow label="Hạn thanh toán">
                {dash(data?.due_date)}
              </InfoRow>
              {/* <InfoRow label="Chi nhánh">
                {dash(data?.branch_name)}
              </InfoRow> */}
            </div>

            <div className="col-span-4">
              <InfoRow label="Trạng thái">
                <DebtStatusBadge
                  status={data?.status}
                  text={data?.status_text}
                />
              </InfoRow>
              <InfoRow label="Ghi chú">{dash(data?.note)}</InfoRow>
            </div>
          </div>

          <h2 className="mb-2 mt-4 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Mặt hàng xuất kho
          </h2>

          <div className="w-full">
            <HeaderTablePopup gridCols={12} className="!z-0">
              <ColumnTablePopup colSpan={4} textAlign="left">
                Mặt hàng
              </ColumnTablePopup>
              <ColumnTablePopup colSpan={2} textAlign="left">
                Mã
              </ColumnTablePopup>
              <ColumnTablePopup textAlign="left">ĐVT</ColumnTablePopup>
              <ColumnTablePopup textAlign="right">Số lượng</ColumnTablePopup>
              <ColumnTablePopup colSpan={2} textAlign="right">
                Đơn giá
              </ColumnTablePopup>
              <ColumnTablePopup colSpan={2} textAlign="right">
                Thành tiền
              </ColumnTablePopup>
            </HeaderTablePopup>

            {isLoading ? (
              <Loading className="max-h-40" />
            ) : items.length > 0 ? (
              <Customscrollbar className="max-h-[320px] min-h-[90px]">
                <div className="divide-y divide-slate-200">
                  {items.map((item, index) => (
                    <div
                      key={item.id ?? index}
                      className="grid grid-cols-12 items-center px-2 py-1.5 hover:bg-slate-100/40"
                    >
                      <div className="col-span-4 truncate pr-2 text-[13px] text-[#203D66]">
                        {item.product_name ?? item.name ?? '-'}
                      </div>
                      <div className="col-span-2 truncate pr-2 text-[13px] text-[#315A92]">
                        {item.product_code ?? item.code ?? '-'}
                      </div>
                      <div className="col-span-1 truncate pr-2 text-[13px] text-[#5B7593]">
                        {item.unit_name ?? '-'}
                      </div>
                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.quantity ?? 0}
                      </div>
                      <div className="col-span-2 pr-2 text-right text-[13px]">
                        {item.unit_price_formatted ??
                          formatMoney(item.unit_price)}
                      </div>
                      <div className="col-span-2 pr-2 text-right text-[13px] font-semibold text-[#203D66]">
                        {item.total_amount_formatted ??
                          formatMoney(item.total_amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </Customscrollbar>
            ) : (
              <NoData type="table" titleText="Không có mặt hàng" />
            )}
          </div>

          {/* <h2 className="mb-2 mt-4 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Lịch sử thanh toán
          </h2>

          {paymentHistory.length > 0 ? (
            <Customscrollbar className="max-h-[200px]">
              <div className="divide-y divide-slate-200">
                {paymentHistory.map((payment, index) => (
                  <div
                    key={payment.id ?? index}
                    className="grid grid-cols-12 items-center px-2 py-1.5"
                  >
                    <div className="col-span-3 text-[13px] text-[#5B7593]">
                      {dash(payment.date)}
                    </div>
                    <div className="col-span-4 text-[13px] text-[#315A92]">
                      {dash(payment.code)}
                    </div>
                    <div className="col-span-3 truncate text-[13px] text-[#607894]">
                      {dash(payment.title ?? payment.content)}
                    </div>
                    <div className="col-span-2 text-right text-[13px] font-semibold text-[#12B76A]">
                      {payment.amount_formatted ?? formatMoney(payment.amount)}
                    </div>
                  </div>
                ))}
              </div>
            </Customscrollbar>
          ) : (
            <NoData type="table" titleText="Chưa có thanh toán" />
          )} */}

          <h2 className="mb-2 mt-4 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Tổng cộng
          </h2>

          <div className="grid grid-cols-12 items-start gap-6">
            <div className="col-span-6">
              <h3 className="text-[13px] font-medium text-[#5B7593]">
                Ghi chú:
              </h3>

              <h3 className="mt-1 whitespace-pre-line break-words text-[13px] font-normal text-[#203D66]">
                {data?.note || '-'}
              </h3>
            </div>

            <div className="col-span-6 ml-auto flex w-full max-w-[420px] flex-col gap-2">
              <TotalRow
                label="Số tiền"
                value={data?.total_amount_formatted ?? formatMoney(data?.total_amount)}
              />
              <TotalRow
                label="Đã thanh toán"
                value={data?.paid_amount_formatted ?? formatMoney(data?.paid_amount)}
              />
              <TotalRow
                label="Còn lại"
                value={data?.remaining_amount_formatted ?? formatMoney(data?.remaining_amount)}
                strong
              />
            </div>
          </div>
        </div>
      </div>
    </PopupCustom>
  );
};

export default DebtDetailModal;
