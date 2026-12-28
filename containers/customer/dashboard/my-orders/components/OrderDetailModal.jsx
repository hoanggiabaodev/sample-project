import { Eye } from 'iconsax-react';
import { useEffect, useState } from 'react';
import ModalImage from 'react-modal-image';
import { Tooltip } from 'react-tippy';
import { twMerge } from 'tailwind-merge';

import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import {
  ColumnTablePopup,
  HeaderTablePopup,
} from '@/components/UI/common/TablePopup';
import PopupCustom from '@/components/UI/popup';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';

import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../../components/StatusBadge';
import { useCustomerOrderDetail } from '../hooks/useCustomerOrderDetail';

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

const OrderDetailModal = ({
  id,
  name,
  className,
  buttonContent,
  buttonClassName,
  defaultOpen = false,
  onClose,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  const handleClose = () => {
    setOpen(false);
    onClose?.();
  };

  const { data, isLoading } = useCustomerOrderDetail(open, id);

  const summary = data?.summary ?? {};
  const triggerButton =
    buttonContent || (
      <Tooltip title='Xem chi tiết' arrow theme='dark'>
        <span className='inline-flex items-center justify-center'>
          <Eye
            size={20}
            className='text-[#0875F5] transition-colors group-hover:text-[#0669DB]'
          />
        </span>
      </Tooltip>
    );

  return (
    <PopupCustom
      title='Chi tiết đơn hàng'
      button={triggerButton}
      onClickOpen={() => setOpen(true)}
      open={open}
      onClose={handleClose}
      classNameBtn={
        buttonClassName ||
        `group flex h-8 w-8 items-center justify-center rounded-lg border border-transparent bg-white p-1 text-[#0875F5] transition-all ease-in-out hover:border-[#0875F5] hover:bg-[#EEF6FF] ${className || ''}`
      }
    >
      <div className="my-2 border-b border-[#E7EAEE]" />

      <div className="3xl:w-[1100px] 2xl:w-[1000px] xl:w-[900px] w-[900px]">
        <div className="flex flex-col overflow-auto">
          <h2 className="mb-2 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Thông tin chung
          </h2>

          <div className="grid grid-cols-12">
            <div className="col-span-4">
              <InfoRow label="Ngày đơn hàng">
                {dash(data?.order_date)}
              </InfoRow>

              <InfoRow label="Số đơn hàng" className="text-[#0875F5]">
                {dash(data?.order_code)}
              </InfoRow>

              <div className="my-2 grid grid-cols-6 items-center font-medium">
                <h3 className="col-span-2 whitespace-nowrap text-[13px] font-medium text-[#5B7593]">
                  Trạng thái TT:
                </h3>

                <div className="col-span-4 ml-3">
                  <PaymentStatusBadge
                    status={data?.status_payment}
                    text={data?.status_payment_text}
                  />
                </div>
              </div>
            </div>

            <div className="col-span-4">
              <InfoRow label="Người liên lạc">
                {dash(data?.contact_name)}
              </InfoRow>

              <InfoRow label="Số điện thoại">
                {dash(data?.contact_phone)}
              </InfoRow>

              {/* <InfoRow label="Chi nhánh">
                {dash(data?.branch_name)}
              </InfoRow> */}
            </div>

            <div className="col-span-4">
              <div className="my-2 grid grid-cols-6 items-center font-medium">
                <h3 className="col-span-2 whitespace-nowrap text-[13px] font-medium text-[#5B7593]">
                  Trạng thái đơn hàng:
                </h3>

                <div className="col-span-4 ml-10">
                  <OrderStatusBadge
                    status={data?.status}
                    text={data?.status_text}
                  />
                </div>
              </div>

              <InfoRow label="Địa chỉ giao">
                {dash(data?.delivery_address)}
              </InfoRow>

            </div>
          </div>

          {/* <h2 className="mb-2 mt-4 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Mặt hàng
          </h2> */}

          <div className="w-full">
            <HeaderTablePopup gridCols={16} className="!z-0">
              <ColumnTablePopup colSpan={3} textAlign="left">
                Mặt hàng
              </ColumnTablePopup>

              <ColumnTablePopup colSpan={2} textAlign="left">
                Biến thể
              </ColumnTablePopup>

              <ColumnTablePopup textAlign="left">ĐVT</ColumnTablePopup>

              <ColumnTablePopup textAlign="right">Số lượng</ColumnTablePopup>

              <ColumnTablePopup textAlign="right">Đơn giá</ColumnTablePopup>

              <ColumnTablePopup textAlign="right">% CK</ColumnTablePopup>

              <ColumnTablePopup textAlign="center">
                Đơn giá sau CK
              </ColumnTablePopup>

              <ColumnTablePopup textAlign="right">% Thuế</ColumnTablePopup>

              <ColumnTablePopup colSpan={2} textAlign="right">
                Thanh tiền
              </ColumnTablePopup>

              <ColumnTablePopup colSpan={2} textAlign="center">
                Thời gian YC giao hàng
              </ColumnTablePopup>

              <ColumnTablePopup textAlign="left">Ghi chú</ColumnTablePopup>
            </HeaderTablePopup>

            {isLoading ? (
              <Loading className="max-h-40" />
            ) : (data?.items?.length ?? 0) > 0 ? (
              <Customscrollbar className="max-h-[320px] min-h-[90px]">
                <div className="divide-y divide-slate-200">
                  {data.items.map(item => (
                    <div
                      key={item.id}
                      className="grid items-center px-2 py-1.5 hover:bg-slate-100/40"
                      style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
                    >
                      <div className="col-span-3 rounded-md py-0.5 pr-2 flex items-center gap-1">
                        {item.image ? (
                          <ModalImage
                            small={item.image}
                            large={item.image}
                            alt={item.name}
                            className="custom-modal-image object-cover rounded w-[50px] h-[60px] flex-shrink-0"
                          />
                        ) : (
                          <div className="w-[50px] h-[60px] object-cover flex items-center justify-center rounded flex-shrink-0">
                            <ModalImage
                              small="/icon/noimagelogo.png"
                              large="/icon/noimagelogo.png"
                              className="object-contain w-full h-full p-1 rounded"
                            />
                          </div>
                        )}
                        <h6 className="text-[13px] py-0.5 text-left">
                          {item.name || '-'}
                          <p className="text-[11px] text-blue-fmrp">
                            {item.code || '-'}
                          </p>
                        </h6>
                      </div>

                      <div className="col-span-2 break-words pr-2 text-[13px] text-[#315A92]">
                        {item.variation || '-'}
                      </div>

                      <div className="col-span-1 truncate pr-2 text-[13px] text-[#5B7593]">
                        {item.unit_name || '-'}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.quantity ?? 0}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.price_formatted || '-'}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.discount_percent_formatted || '-'}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.price_after_discount_formatted || '-'}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.tax_rate_formatted || '-'}
                      </div>

                      <div className="col-span-2 pr-2 text-right text-[13px] font-semibold text-[#203D66]">
                        {item.total_amount_formatted || '-'}
                      </div>

                      <div className="col-span-2 truncate pr-2 text-center text-[13px] text-[#5B7593]">
                        {item.delivery_date || '-'}
                      </div>

                      <div
                        className="col-span-1 truncate text-[13px] text-[#607894]"
                        title={item.note}
                      >
                        {item.note || '-'}
                      </div>
                    </div>
                  ))}
                </div>
              </Customscrollbar>
            ) : (
              <NoData type="table" titleText="Không có mặt hàng" />
            )}
          </div>

          <h2 className="mb-2 mt-4 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Tổng cộng
          </h2>

          <div className="grid grid-cols-12 items-start gap-6">
            <div className="col-span-6">
              <h3 className="text-[13px] font-medium text-[#5B7593]">
                Ghi chú:
              </h3>

              <h3 className="mt-1 whitespace-pre-line break-words text-[13px] font-normal text-[#203D66]">
                {data?.note}
              </h3>
            </div>

            <div className="col-span-6 ml-auto flex w-full max-w-[420px] flex-col gap-2">
              <TotalRow
                label="Tổng tiền hàng"
                value={summary.total_price_formatted ?? '-'}
              />

              <TotalRow
                label="Tiền chiết khấu"
                value={summary.total_discount_formatted ?? '-'}
              />

              <TotalRow
                label="Tiền sau chiết khấu"
                value={summary.total_price_after_discount_formatted ?? '-'}
              />

              <TotalRow
                label="Thuế GTGT"
                value={summary.total_tax_formatted ?? '-'}
              />

              <TotalRow
                label="Thành tiền"
                value={summary.total_amount_formatted ?? '-'}
                strong
              />

              <TotalRow
                label="Đã thanh toán"
                value={summary.total_payment_formatted ?? '-'}
              />

              <TotalRow
                label="Còn lại"
                value={summary.remaining_payment_formatted ?? '-'}
                strong
              />
            </div>
          </div>
        </div>
      </div>
    </PopupCustom>
  );
};

export default OrderDetailModal;