import { Eye } from 'iconsax-react';
import { useState } from 'react';
import ModalImage from 'react-modal-image';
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

import { DeliveryStatusBadge } from '../../components/StatusBadge';
import { useCustomerDeliveryDetail } from '../hooks/useCustomerDeliveryDetail';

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

const DeliveryDetailModal = ({
  id,
  name,
  className,
  buttonContent,
  buttonClassName,
}) => {
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useCustomerDeliveryDetail(open, id);

  const summary = data?.summary ?? {};

  const triggerButton =
    buttonContent || (
      <Tooltip title='Xem chi tiết' arrow theme='dark'>
        <span className='inline-flex items-center justify-center'>
          <Eye
            size={16}
            className='text-[#0875F5] transition-colors group-hover:text-[#0669DB]'
          />
        </span>
      </Tooltip>
    );

  return (
    <PopupCustom
      title="Chi tiết phiếu giao hàng"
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

      <div className="3xl:w-[1100px] 2xl:w-[1000px] xl:w-[900px] w-[900px]">
        <div className="flex flex-col overflow-auto">
          <h2 className="mb-2 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Thông tin chung
          </h2>

          <div className="grid grid-cols-12">
            <div className="col-span-4">
              <InfoRow label="Ngày giao hàng">
                {dash(data?.order_date)}
              </InfoRow>
              <InfoRow label="Số giao hàng" className="text-[#0875F5]">
                {dash(data?.delivery_code)}
              </InfoRow>
              <InfoRow label="Địa chỉ giao">{dash(data?.delivery_address)}</InfoRow>
            </div>

            <div className="col-span-4">
              <InfoRow label="Số đơn hàng" className="text-[#0BAA2E]">
                {dash(data?.order_code)}
              </InfoRow>

              <InfoRow label="Ngày giao hàng">
                {dash(data?.delivery_date)}
              </InfoRow>

              <InfoRow label="Trạng thái">
                <DeliveryStatusBadge
                  status={data?.status}
                  text={data?.status_text}
                />
              </InfoRow>

              {/* <InfoRow label="Chi nhánh">
                {dash(data?.branch_name)}
              </InfoRow> */}
            </div>

            <div className="col-span-4">
              <InfoRow label="Người nhận">
                {dash(data?.contact_name)}
              </InfoRow>

              <InfoRow label="Số điện thoại">
                {dash(data?.contact_phone)}
              </InfoRow>
            </div>
          </div>

          <div className="mt-2">

          </div>

          {/* <h2 className="mb-2 mt-4 rounded bg-[#ECF0F4] p-2 text-[14px] font-medium text-[#203D66]">
            Mặt hàng
          </h2> */}

          <div className="w-full">
            <HeaderTablePopup gridCols={12} className="!z-0">
              <ColumnTablePopup colSpan={3} textAlign="left">
                Mặt hàng
              </ColumnTablePopup>

              <ColumnTablePopup textAlign="left">Biến thể</ColumnTablePopup>

              <ColumnTablePopup textAlign="left">ĐVT</ColumnTablePopup>

              <ColumnTablePopup textAlign="right">Số lượng</ColumnTablePopup>

              <ColumnTablePopup textAlign="right">Đơn giá</ColumnTablePopup>

              <ColumnTablePopup textAlign="center">% CK</ColumnTablePopup>

              <ColumnTablePopup textAlign="center">
                Đơn giá sau CK
              </ColumnTablePopup>

              <ColumnTablePopup textAlign="right">% Thuế</ColumnTablePopup>

              <ColumnTablePopup textAlign="right">Thành tiền</ColumnTablePopup>

              <ColumnTablePopup textAlign="center">Ghi chú</ColumnTablePopup>
            </HeaderTablePopup>

            {isLoading ? (
              <Loading className="max-h-40" />
            ) : (data?.items?.length ?? 0) > 0 ? (
              <Customscrollbar className="max-h-[320px] min-h-[90px]">
                <div className="divide-y divide-slate-200">
                  {data.items.map(item => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 items-center px-2 py-1.5 hover:bg-slate-100/40"
                    >
                      <div
                        className="col-span-3 rounded-md py-0.5 pr-2 flex items-center gap-1"
                        title={item.name}
                      >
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

                      <div className="col-span-1 truncate pr-2 text-[13px] text-[#315A92]">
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

                      <div className="col-span-1 pr-2 text-center text-[13px]">
                        {item.discount_percent_formatted || '-'}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.price_after_discount_formatted || '-'}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px]">
                        {item.tax_rate_formatted || '-'}
                      </div>

                      <div className="col-span-1 pr-2 text-right text-[13px] font-semibold text-[#203D66]">
                        {item.total_amount_formatted || '-'}
                      </div>

                      <div
                        className="col-span-1 text-center truncate text-[13px] text-[#607894]"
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
                label="Tổng tiền"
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
                label="Tổng thanh toán"
                value={summary.total_amount_formatted ?? '-'}
                strong
              />
            </div>
          </div>

          {data?.total_amount_word && (
            <p className="mt-3 text-right text-[13px] italic text-[#5B7593]">
              {data.total_amount_word}
            </p>
          )}
        </div>
      </div>
    </PopupCustom>
  );
};

export default DeliveryDetailModal;