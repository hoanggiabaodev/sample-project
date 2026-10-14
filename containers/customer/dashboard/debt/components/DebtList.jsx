import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import {
  ColumnTable,
  HeaderTable,
  RowItemTable,
  RowTable,
} from '@/components/UI/common/Table';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import NoData from '@/components/UI/noData/nodata';
import configSelectFillter from '@/configs/configSelectFillter';
import { ArrowLeft2, ArrowRight2 } from 'iconsax-react';
import { useMemo, useState } from 'react';
import { DEBT_LIST, STATUS_STYLE } from './data';

const selectStyles = {
  ...configSelectFillter.styles,
  control: (base, state) => ({
    ...configSelectFillter.styles.control(base, state),
    height: 42,
    minHeight: 42,
  }),
};

const toISO = value =>
  typeof value === 'string' && value.includes('/')
    ? value.split('/').reverse().join('-')
    : value;

const DebtList = () => {
  const [keyword, setKeyword] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null,
  });
  const [statusFilter, setStatusFilter] = useState(null);

  const statusOptions = useMemo(
    () =>
      [...new Set(DEBT_LIST.map(item => item.status))].map(status => ({
        value: status,
        label: status,
      })),
    []
  );

  const filteredList = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return DEBT_LIST.filter(item => {
      const matchSearch =
        !search ||
        `${item.invoice} ${item.order}`.toLowerCase().includes(search);
      const matchStatus = !statusFilter || item.status === statusFilter;
      const itemDate = toISO(item.date);
      const matchDate =
        (!dateRange?.startDate || itemDate >= dateRange.startDate) &&
        (!dateRange?.endDate || itemDate <= dateRange.endDate);

      return matchSearch && matchStatus && matchDate;
    });
  }, [keyword, statusFilter, dateRange]);

  return (
    <div className="overflow-hidden rounded-lg border border-[#E5EBF2] bg-white">
      <div className="px-3 pt-3">
        <h2 className="text-[15px] font-semibold text-[#203D66]">
          Danh sách công nợ
        </h2>

        <div className="mt-3 flex flex-wrap items-end gap-2">
          <SearchComponent
            placeholder="Tìm theo mã hóa đơn, đơn hàng..."
            value={keyword}
            onChange={event => setKeyword(event.target.value)}
            classInput="!text-[12px]"
            openWidth={300}
            alwaysOpen
          />

          <DateToDateComponent
            value={dateRange}
            onChange={setDateRange}
            className="h-[42px]"
          />

          <SelectComponent
            options={statusOptions}
            value={
              statusFilter
                ? { value: statusFilter, label: statusFilter }
                : null
            }
            onChange={selected =>
              setStatusFilter(selected?.value || null)
            }
            placeholder="Tất cả trạng thái"
            isClearable
            className="!min-w-[170px]"
            styles={selectStyles}
          />

          <button
            type="button"
            className="flex h-[42px] items-center gap-2 rounded-md bg-[#0875F5] px-4 text-[12px] font-medium text-white"
          >
            ↓
            Tải sao kê
          </button>
        </div>
      </div>

      {filteredList.length > 0 ? (
        <Customscrollbar className="mt-2 max-h-[480px] overflow-auto">
          <div className="w-full min-w-[900px]">
            <HeaderTable gridCols={14}>
              <ColumnTable colSpan={1.5} textAlign="left">Mã hóa đơn</ColumnTable>

              <ColumnTable colSpan={1.5} textAlign="left">Đơn hàng</ColumnTable>

              <ColumnTable colSpan={1.5} textAlign="left">Ngày phát sinh</ColumnTable>

              <ColumnTable colSpan={1.5} textAlign="left">Hạn thanh toán</ColumnTable>

              <ColumnTable colSpan={2} textAlign="right">Số tiền</ColumnTable>

              <ColumnTable colSpan={2} textAlign="right">Đã thanh toán</ColumnTable>

              <ColumnTable colSpan={1.5} textAlign="right">Còn lại</ColumnTable>

              <ColumnTable textAlign="left">Trạng thái</ColumnTable>

              <ColumnTable colSpan={1.5} textAlign="center">Thao tác</ColumnTable>
            </HeaderTable>

            <div className="divide-y divide-[#E8EEF4]">
              {filteredList.map(item => (
                <RowTable key={item.invoice} gridCols={14}>
                  <RowItemTable colSpan={1.5} textAlign="left" textColor="#0375F3" className="whitespace-nowrap font-medium hover:underline">
                    {item.invoice}
                  </RowItemTable>

                  <RowItemTable colSpan={1.5} textAlign="left" textColor="#0375F3" className="whitespace-nowrap font-medium hover:underline">{item.order}</RowItemTable>

                  <RowItemTable colSpan={1.5} textAlign="left" className="whitespace-nowrap">{item.date}</RowItemTable>

                  <RowItemTable colSpan={1.5} textAlign="left" className="whitespace-nowrap">{item.due}</RowItemTable>

                  <RowItemTable colSpan={2} textAlign="right" className="whitespace-nowrap font-medium">{item.amount}</RowItemTable>

                  <RowItemTable colSpan={2} textAlign="right" className="whitespace-nowrap">{item.paid}</RowItemTable>

                  <RowItemTable colSpan={1.5} textAlign="right" className="whitespace-nowrap font-medium">{item.remain}</RowItemTable>

                  <RowItemTable textAlign="left">
                    <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 ${STATUS_STYLE[item.status]}`}>
                      {item.status}
                    </span>
                  </RowItemTable>

                  <RowItemTable colSpan={1.5} textAlign="center">
                    <button
                      type="button"
                      className="min-w-[60px] rounded border border-[#CFE0F0] px-2 py-1 text-[#315C8C]"
                    >
                      {item.status === 'Quá hạn' || item.status === 'Đã thanh toán một phần' ? 'Chi tiết' : 'Xem'}
                    </button>
                  </RowItemTable>
                </RowTable>
              ))}
            </div>
          </div>
        </Customscrollbar>
      ) : (
        <div className="py-10">
          <NoData />
        </div>
      )}

      <div className="flex items-center justify-between border-t border-[#EDF1F5] px-3 py-2">
        <span className="text-[11px] text-[#6D8299]">
          Hiển thị 1 - {filteredList.length} của {filteredList.length} hóa đơn
        </span>

        <div className="flex items-center gap-1">
          <button className="flex size-7 items-center justify-center rounded border border-[#DCE5EE]">
            <ArrowLeft2 size={12} />
          </button>

          <button className="flex size-7 items-center justify-center rounded bg-[#0875F5] text-[12px] text-white">
            1
          </button>

          <button className="flex size-7 items-center justify-center rounded border border-[#DCE5EE]">
            <ArrowRight2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DebtList;