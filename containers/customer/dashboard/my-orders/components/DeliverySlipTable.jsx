import { useEffect, useMemo, useState } from 'react';

import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import Pagination from '@/components/UI/pagination';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import {
  ColumnTable,
  HeaderTable,
  RowItemTable,
  RowTable,
} from '@/components/UI/common/Table';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import NoData from '@/components/UI/noData/nodata';
import configSelectFillter from '@/configs/configSelectFillter';
import { DELIVERY_SLIPS, DELIVERY_SLIP_STATUS } from './data';

const DEFAULT_LIMIT = 15;

const DeliverySlipTable = () => {
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [receiptSelected, setReceiptSelected] = useState(null);
  const [valueDate, setValueDate] = useState({ startDate: null, endDate: null });
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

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

  const paginatedSlips = useMemo(() => {
    const start = (currentPage - 1) * limit;
    return filteredSlips.slice(start, start + limit);
  }, [filteredSlips, currentPage, limit]);

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, statusFilter, receiptSelected, valueDate, limit]);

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

      <Customscrollbar className="mt-4 max-h-[600px] overflow-auto">
        <div className="w-full min-w-[900px]">
          <HeaderTable gridCols={8}>
            <ColumnTable colSpan={0.5} textAlign="center">
              STT
            </ColumnTable>

            <ColumnTable textAlign="left">Ngày giao hàng</ColumnTable>

            <ColumnTable textAlign="left">Số giao hàng</ColumnTable>

            <ColumnTable textAlign="left">Số đơn hàng</ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="left">
              Địa chỉ giao
            </ColumnTable>

            <ColumnTable textAlign="right">Thành tiền</ColumnTable>

            <ColumnTable textAlign="left">Ghi chú</ColumnTable>

            <ColumnTable textAlign="center">Trạng thái</ColumnTable>
          </HeaderTable>

          {filteredSlips.length > 0 ? (
            <>
              <div className="divide-y divide-slate-200">
                {paginatedSlips.map((slip, index) => (
                  <RowTable key={slip.id} gridCols={8}>
                    <RowItemTable colSpan={0.5} textAlign="center">
                      {(currentPage - 1) * limit + index + 1}
                    </RowItemTable>

                    <RowItemTable textAlign="left" className="whitespace-nowrap">
                      {slip.date}
                    </RowItemTable>

                    <RowItemTable textAlign="left">
                      <span className="cursor-pointer font-semibold text-[#0875F5] hover:underline">
                        {slip.referenceNo}
                      </span>
                    </RowItemTable>

                    <RowItemTable textAlign="left">
                      <span className="cursor-pointer font-medium text-[#0875F5] hover:underline">
                        {slip.orderCode}
                      </span>
                    </RowItemTable>

                    <RowItemTable colSpan={1.5} textAlign="left" className="truncate">
                      {slip.address}
                    </RowItemTable>

                    <RowItemTable textAlign="right" className="whitespace-nowrap">
                      {formatMoney(slip.grandTotal)} đ
                    </RowItemTable>

                    <RowItemTable textAlign="left" className="truncate text-[#607894]">
                      {slip.note || '—'}
                    </RowItemTable>

                    <RowItemTable textAlign="center">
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
                    </RowItemTable>
                  </RowTable>
                ))}
              </div>

              <RowTable gridCols={8} className="bg-[#F5F8FB] text-[16px]">
                <RowItemTable colSpan={0.5} />
                <RowItemTable />
                <RowItemTable />
                <RowItemTable />
                <RowItemTable colSpan={1.5} />
                <RowItemTable textAlign="right" className="font-bold text-[#203D66]">
                  {formatMoney(totalAmount)} đ
                </RowItemTable>
                <RowItemTable />
                <RowItemTable />
              </RowTable>
            </>
          ) : (
            <NoData />
          )}
        </div>
      </Customscrollbar>

      <div className="mt-4 flex items-center justify-between gap-2">
        {filteredSlips.length > 0 && (
          <ContainerPagination>
            <Pagination
              postsPerPage={limit}
              totalPosts={filteredSlips.length}
              paginate={setCurrentPage}
              currentPage={currentPage}
            />
          </ContainerPagination>
        )}

        <DropdowLimit
          sLimit={setLimit}
          limit={limit}
          dataLang={{ display: 'Hiển thị' }}
        />
      </div>
    </section>
  );
};

export default DeliverySlipTable;