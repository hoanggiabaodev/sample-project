import { debounce } from 'lodash';
import { useEffect, useState } from 'react';

import ExcelFileComponent from '@/components/common/excel/ExcelFileComponent';
import ExcelIcon from '@/components/icons/common/Excel';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import {
  ColumnTable,
  HeaderTable,
  RowItemTable,
  RowTable,
} from '@/components/UI/common/Table';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import configSelectFillter from '@/configs/configSelectFillter';
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import { formatMoment } from '@/utils/helpers/formatMoment';

import { DebtStatusBadge } from '../../components/StatusBadge';
import OrderDetailModal from '../../my-orders/components/OrderDetailModal';
import { useDebt } from '../context/DebtContext';
import { useClientDebtInvoices } from '../hooks/useClientDebtInvoices';
import { DEBT_STATUS_LABEL } from './data';
import DebtDetailModal from './DebtDetailModal';

const DEFAULT_LIMIT = 15;
const GRID_COLS = 17;

const selectStyles = {
  ...configSelectFillter.styles,
  control: (base, state) => ({
    ...configSelectFillter.styles.control(base, state),
    height: 42,
    minHeight: 42,
  }),
};

const STATUS_OPTIONS = Object.entries(DEBT_STATUS_LABEL).map(
  ([value, label]) => ({ value, label })
);

const formatMoney = value =>
  `${new Intl.NumberFormat('vi-VN').format(Number(value) || 0)} đ`;

const DebtList = () => {
  const { debt } = useDebt();

  const [keyword, setKeyword] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null,
  });
  const [statusFilter, setStatusFilter] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  const isDefaultView =
    currentPage === 1 &&
    limit === DEFAULT_LIMIT &&
    !keyword.trim() &&
    !statusFilter &&
    dateRange?.startDate == null &&
    dateRange?.endDate == null;

  const params = {
    page: currentPage,
    limit: limit,
    search: keyword.trim() || null,
    status: statusFilter?.value ?? 'all',
    start_date:
      dateRange?.startDate != null
        ? formatMoment(dateRange.startDate, FORMAT_MOMENT.DATE_LONG)
        : null,
    end_date:
      dateRange?.endDate != null
        ? formatMoment(dateRange.endDate, FORMAT_MOMENT.DATE_LONG)
        : null,
  };

  const {
    data: invoicesData,
    isLoading: isLoadingInvoices,
    isFetching: isFetchingInvoices,
  } = useClientDebtInvoices(params, { enabled: !isDefaultView });

  const table = isDefaultView ? debt?.invoices_table : invoicesData;

  const list = table?.invoices ?? table?.list ?? [];
  const total = Number(table?.total ?? 0);
  const summary = table?.summary ?? null;

  const isLoading = isDefaultView ? !debt : isLoadingInvoices;
  const isFetching = isDefaultView ? false : isFetchingInvoices;

  const searchDebounce = debounce(value => setKeyword(value), 500);

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, statusFilter, dateRange, limit]);

  const headerStyle = {
    fill: { fgColor: { rgb: 'C7DFFB' } },
    font: { bold: true },
  };

  const multiDataSet = [
    {
      columns: [
        { title: 'Mã hóa đơn', width: { wpx: 120 }, style: headerStyle },
        { title: 'Đơn hàng', width: { wpx: 120 }, style: headerStyle },
        { title: 'Ngày phát sinh', width: { wpx: 110 }, style: headerStyle },
        { title: 'Hạn thanh toán', width: { wpx: 110 }, style: headerStyle },
        { title: 'Số tiền', width: { wpx: 120 }, style: headerStyle },
        { title: 'Đã thanh toán', width: { wpx: 120 }, style: headerStyle },
        { title: 'Còn lại', width: { wpx: 120 }, style: headerStyle },
        { title: 'Trạng thái', width: { wpx: 120 }, style: headerStyle },
      ],
      data: list.map(item => [
        { value: `${item?.invoice_code ?? ''}` },
        { value: `${item?.order_code ?? ''}` },
        { value: `${item?.issue_date ?? ''}` },
        { value: `${item?.due_date ?? ''}` },
        { value: `${item?.total_amount_formatted ?? ''}` },
        { value: `${item?.paid_amount_formatted ?? ''}` },
        { value: `${item?.remaining_amount_formatted ?? ''}` },
        { value: `${item?.status_text ?? ''}` },
      ]),
    },
  ];

  const [searchWidth, setSearchWidth] = useState(200);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1536px)');

    const updateWidth = () => setSearchWidth(media.matches ? 300 : 200);

    updateWidth();
    media.addEventListener('change', updateWidth);

    return () => media.removeEventListener('change', updateWidth);
  }, []);

  return (
    <div className="flex flex-col rounded-lg border border-[#E5EBF2] bg-white">
      <Customscrollbar horizontalOnly showOnHover className="w-full overflow-x-auto">
        <div className="min-w-[980px]">
          <div className="px-3 pt-2">
            <h2 className="text-[14px] font-semibold leading-tight text-[#203D66]">
              Danh sách công nợ
            </h2>

            <div className="relative z-20 mt-2.5 flex flex-nowrap items-end gap-2 pb-1">
              <SearchComponent
                placeholder="Tìm theo mã hóa đơn, đơn hàng..."
                value={keyword}
                onChange={event => searchDebounce(event.target.value)}
                classInput="!text-[12px]"
                openWidth={searchWidth}
                alwaysOpen
              />

              <DateToDateComponent
                value={dateRange}
                onChange={setDateRange}
                className="relative z-30 h-[42px]"
              />

              <SelectComponent
                options={STATUS_OPTIONS}
                value={statusFilter}
                onChange={selected => setStatusFilter(selected || null)}
                placeholder="Tất cả trạng thái"
                isClearable
                className="!min-w-[170px]"
                styles={selectStyles}
                menuPortalTarget={document.body}
              />

              {list.length > 0 && (
                <ExcelFileComponent
                  multiDataSet={multiDataSet}
                  filename="Danh sách công nợ"
                  title="DSCN"
                >
                  <button
                    type="button"
                    className="flex h-[42px] shrink-0 items-center space-x-2 rounded-lg border border-blue-fmrp bg-white px-3 transition hover:bg-primary-07"
                  >
                    <ExcelIcon className="3xl:size-5 size-4 text-blue-fmrp" />
                    <span className="responsive-text-sm whitespace-nowrap font-medium text-blue-fmrp">
                      Xuất Excel
                    </span>
                  </button>
                </ExcelFileComponent>
              )}
            </div>
          </div>

          <Customscrollbar className="mt-2 h-[480px] overflow-auto">
            <div className="flex min-h-[480px] w-full min-w-[980px] flex-col">
              <HeaderTable gridCols={GRID_COLS} className="py-1.5">
                <ColumnTable colSpan={1.5} textAlign="left">
                  Mã hóa đơn
                </ColumnTable>

                <ColumnTable colSpan={1.5} textAlign="left">
                  Đơn hàng
                </ColumnTable>

                <ColumnTable colSpan={2.5} textAlign="left">
                  Ngày phát sinh
                </ColumnTable>

                <ColumnTable colSpan={2.5} textAlign="left">
                  Hạn thanh toán
                </ColumnTable>

                <ColumnTable colSpan={2} textAlign="right">
                  Số tiền
                </ColumnTable>

                <ColumnTable colSpan={2} textAlign="right">
                  Đã thanh toán
                </ColumnTable>

                <ColumnTable colSpan={1.5} textAlign="right">
                  Còn lại
                </ColumnTable>

                <ColumnTable colSpan={2} textAlign="left">
                  Trạng thái
                </ColumnTable>

                <ColumnTable colSpan={1.5} textAlign="center">
                  Thao tác
                </ColumnTable>
              </HeaderTable>

              {isLoading ? (
                <Loading className="min-h-0 flex-1 !h-full" />
              ) : list.length > 0 ? (
                <div
                  className={`flex-1 divide-y divide-[#E8EEF4] transition-opacity ${isFetching ? 'opacity-60' : ''
                    }`}
                >
                  {list.map(item => (
                    <RowTable key={item.delivery_id} gridCols={GRID_COLS}>
                      <RowItemTable
                        colSpan={1.5}
                        textAlign="left"
                        className="whitespace-nowrap"
                      >
                        <DebtDetailModal
                          id={item.delivery_id}
                          name={item.invoice_code}
                          buttonContent={
                            <span className="cursor-pointer font-semibold text-[#0875F5] hover:underline">
                              {item.invoice_code}
                            </span>
                          }
                          buttonClassName="inline-flex items-center justify-center"
                        />
                      </RowItemTable>

                      {/* <RowItemTable
                        colSpan={1.5}
                        textAlign="left"
                        textColor="#0375F3"
                        className="whitespace-nowrap font-medium"
                      >
                        {item.order_code}
                      </RowItemTable> */}

                      <RowItemTable colSpan={1.5} textAlign="left">
                        <OrderDetailModal
                          id={item.order_id}
                          name={item.order_code}
                          buttonContent={
                            <span className="cursor-pointer font-semibold text-[#0875F5] hover:underline">
                              {item.order_code}
                            </span>
                          }
                          buttonClassName="inline-flex items-center justify-center"
                        />
                      </RowItemTable>

                      <RowItemTable
                        colSpan={2.5}
                        textAlign="left"
                        className="whitespace-nowrap"
                      >
                        {item.issue_date || '-'}
                      </RowItemTable>

                      <RowItemTable
                        colSpan={2.5}
                        textAlign="left"
                        className="whitespace-nowrap"
                      >
                        {item.due_date || '-'}
                      </RowItemTable>

                      <RowItemTable
                        colSpan={2}
                        textAlign="right"
                        className="whitespace-nowrap font-medium"
                      >
                        {item.total_amount_formatted}
                      </RowItemTable>

                      <RowItemTable
                        colSpan={2}
                        textAlign="right"
                        className="whitespace-nowrap"
                      >
                        {item.paid_amount_formatted}
                      </RowItemTable>

                      <RowItemTable
                        colSpan={1.5}
                        textAlign="right"
                        className="whitespace-nowrap font-medium"
                      >
                        {item.remaining_amount_formatted}
                      </RowItemTable>

                      <RowItemTable colSpan={2} textAlign="left">
                        <DebtStatusBadge
                          status={item.status}
                          text={item.status_text}
                        />
                      </RowItemTable>

                      <RowItemTable colSpan={1.5} textAlign="center">
                        <DebtDetailModal
                          id={item.delivery_id}
                          name={item.invoice_code}
                          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-[#315C8C] hover:underline"
                        />
                      </RowItemTable>
                    </RowTable>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-0 flex-1 items-center justify-center py-10">
                  <NoData type="table" titleText="Chưa có dữ liệu công nợ" />
                </div>
              )}
            </div>
          </Customscrollbar>

          {list.length > 0 && (
            <div className="mt-auto border-t border-[#E3EAF2] bg-[#F5F8FB]">
              <RowTable gridCols={GRID_COLS} className="min-w-[980px] text-[13px]">
                <RowItemTable colSpan={5.5} />
                <RowItemTable
                  colSpan={2.5}
                  textAlign="right"
                  className="font-semibold text-[#203D66]"
                >
                  Tổng
                </RowItemTable>
                <RowItemTable
                  colSpan={2}
                  textAlign="right"
                  className="whitespace-nowrap font-bold text-[#203D66]"
                >
                  {summary?.total_amount_formatted ?? formatMoney(0)}
                </RowItemTable>
                <RowItemTable
                  colSpan={2}
                  textAlign="right"
                  className="whitespace-nowrap font-bold text-[#203D66]"
                >
                  {summary?.paid_amount_formatted ?? formatMoney(0)}
                </RowItemTable>
                <RowItemTable
                  colSpan={1.5}
                  textAlign="right"
                  className="whitespace-nowrap font-bold text-[#203D66]"
                >
                  {summary?.remaining_amount_formatted ?? formatMoney(0)}
                </RowItemTable>
                <RowItemTable colSpan={2} />
                <RowItemTable colSpan={1.5} />
              </RowTable>
            </div>
          )}
        </div>
      </Customscrollbar>

      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF1F5] px-3 py-2 ${list.length > 0 ? '' : 'mt-auto'
          }`}
      >
        <span className="min-w-0 text-[11px] text-[#6D8299]">
          Hiển thị {list.length > 0 ? (currentPage - 1) * limit + 1 : 0} -{' '}
          {Math.min(currentPage * limit, total)} của {total} hóa đơn
        </span>

        <div className="flex items-center gap-2">
          {total > 0 && (
            <ContainerPagination>
              <Pagination
                postsPerPage={limit}
                totalPosts={total}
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
      </div>
    </div>
  );
};

export default DebtList;
