import { useMemo, useState } from 'react';

import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import configSelectFillter from '@/configs/configSelectFillter';
import { DELIVERY_SLIPS, DELIVERY_SLIP_STATUS } from './data';

const DeliverySlipTable = () => {
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [receiptSelected, setReceiptSelected] = useState(null);
  const [valueDate, setValueDate] = useState({ startDate: null, endDate: null });

  const statuses = useMemo(
    () => ['Tất cả', ...new Set(DELIVERY_SLIPS.map(slip => slip.status))],
    []
  );

  const statusOptions = useMemo(
    () => statuses.map(status => ({ value: status, label: status })),
    [statuses]
  );

  const receiptOptions = useMemo(
    () =>
      [...new Set(DELIVERY_SLIPS.map(slip => slip.referenceNo))].map(
        value => ({ value, label: value })
      ),
    []
  );

  const filteredSlips = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return DELIVERY_SLIPS.filter(slip => {
      const matchSearch =
        !search ||
        `
        ${slip.referenceNo}
        ${slip.orderCode}
        ${slip.address}
      `
          .toLowerCase()
          .includes(search);
      const matchStatus = statusFilter === 'Tất cả' || slip.status === statusFilter;
      const matchReceipt = !receiptSelected || slip.referenceNo === receiptSelected.value;
      const slipDate = slip.date.split('/').reverse().join('-');
      const matchDate =
        (!valueDate?.startDate || slipDate >= valueDate.startDate) &&
        (!valueDate?.endDate || slipDate <= valueDate.endDate);

      return matchSearch && matchStatus && matchReceipt && matchDate;
    });
  }, [keyword, statusFilter, receiptSelected, valueDate]);

  const totalAmount = filteredSlips.reduce(
    (sum, slip) => sum + Number(slip.grandTotal),
    0
  );

  const formatMoney = value =>
    new Intl.NumberFormat('vi-VN').format(Number(value));

  return (
    <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* SEARCH + FILTER */}

        <div className="flex flex-wrap items-center gap-2">
          <SearchComponent
            placeholder="Tìm số phiếu, số đơn hàng..."
            value={keyword}
            onChange={event =>
              setKeyword(event.target.value)
            }
            classInput="!text-[16px]"
            openWidth={340}
          />

          <DateToDateComponent
            value={valueDate}
            onChange={setValueDate}
            className="h-[42px]"
          />

          <SelectComponent
            options={receiptOptions}
            value={receiptSelected}
            onChange={selected =>
              setReceiptSelected(selected || null)
            }
            placeholder="Số giao hàng"
            isClearable
            className="!min-w-[140px]"
            styles={{
              ...configSelectFillter.styles,
              control: (base, state) => ({
                ...configSelectFillter.styles.control(base, state),
                height: 42,
                minHeight: 42,
              }),
            }}
          />

          <SelectComponent
            options={statusOptions}
            value={
              statusFilter
                ? { value: statusFilter, label: statusFilter }
                : null
            }
            onChange={selected =>
              setStatusFilter(selected?.value || 'Tất cả')
            }
            placeholder="Trạng thái"
            isClearable
            className="!min-w-[140px]"
            styles={{
              ...configSelectFillter.styles,
              control: (base, state) => ({
                ...configSelectFillter.styles.control(base, state),
                height: 42,
                minHeight: 42,
              }),
            }}
          />
        </div>
      </div>

      {/* TABLE */}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr className="bg-[#F5F8FB] text-left text-[16px] font-medium text-[#4F6986]">
              <th className="w-10 px-2 py-2 text-center">
                STT
              </th>

              <th className="px-2 py-2">
                Ngày giao hàng
              </th>

              <th className="px-2 py-2">
                Số giao hàng
              </th>

              <th className="px-2 py-2">
                Số đơn hàng
              </th>

              <th className="px-2 py-2">
                Địa chỉ giao
              </th>

              <th className="px-2 py-2 text-right">
                Thành tiền
              </th>

              <th className="px-2 py-2">
                Ghi chú
              </th>

              <th className="px-2 py-2 text-center">
                Trạng thái
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredSlips.map((slip, index) => (
              <tr
                key={slip.id}
                className="
                  border-b border-[#EDF1F5]
                  text-[16px] text-[#365575]
                  hover:bg-[#FAFCFE]
                "
              >
                <td className="px-2 py-3 text-center">
                  {index + 1}
                </td>

                <td className="whitespace-nowrap px-2 py-3">
                  {slip.date}
                </td>

                <td className="px-2 py-3">
                  <span className="cursor-pointer font-semibold text-[#0875F5] hover:underline">
                    {slip.referenceNo}
                  </span>
                </td>

                <td className="px-2 py-3">
                  <span className="cursor-pointer font-medium text-[#0875F5] hover:underline">
                    {slip.orderCode}
                  </span>
                </td>

                <td className="max-w-[220px] truncate px-2 py-3">
                  {slip.address}
                </td>

                <td className="px-2 py-3 text-right font-semibold">
                  {formatMoney(slip.grandTotal)} đ
                </td>

                <td className="max-w-[160px] truncate px-2 py-3 text-[#607894]">
                  {slip.note || '—'}
                </td>

                <td className="px-2 py-3 text-center">
                  <span
                    className={`
                      inline-flex whitespace-nowrap
                      rounded-full px-2.5 py-1
                      text-[16px] font-medium
                      ${DELIVERY_SLIP_STATUS[slip.status]}
                    `}
                  >
                    {slip.status}
                  </span>
                </td>
              </tr>
            ))}

            {filteredSlips.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-[16px] text-[#8295A9]"
                >
                  Không tìm thấy phiếu giao hàng nào
                </td>
              </tr>
            )}
          </tbody>

          {filteredSlips.length > 0 && (
            <tfoot>
              <tr className="bg-[#F5F8FB] text-[16px]">
                <td colSpan={5} className="px-2 py-3" />

                <td className="px-2 py-3 text-right font-bold text-[#203D66]">
                  {formatMoney(totalAmount)} đ
                </td>

                <td colSpan={2} className="px-2 py-3" />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  );
};

export default DeliverySlipTable;