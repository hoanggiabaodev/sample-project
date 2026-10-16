import TabFilter from '@/components/UI/TabFilter';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import {
  ColumnTable,
  HeaderTable,
  RowItemTable,
  RowTable,
} from '@/components/UI/common/Table';
import { ContainerFilterTab } from '@/components/UI/common/layout';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import configSelectFillter from '@/configs/configSelectFillter';
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import useTab from '@/hooks/useTab';
import { formatMoment } from '@/utils/helpers/formatMoment';
import { debounce } from 'lodash';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { DeliveryStatusBadge } from '../../components/StatusBadge';
import OrderDetailModal from '../../my-orders/components/OrderDetailModal';
import { useCustomerDeliveries } from '../hooks/useCustomerDeliveries';
import { useCustomerDeliveryFilterBar } from '../hooks/useCustomerDeliveryFilterBar';
import DeliveryDetailModal from './DeliveryDetailModal';

const DEFAULT_LIMIT = 15;
const GRID_COLS = 13;

const formatMoney = value =>
  `${new Intl.NumberFormat('vi-VN').format(Number(value) || 0)} đ`;

const buildFilterTabOptions = (list = []) =>
  list.map(item => ({
    value: item?.code ?? String(item?.id ?? item?.value ?? 'all'),
    label: item?.label ?? item?.name ?? '',
    total: Number(item?.count ?? item?.total ?? 0),
  }));

const DeliveryHistoryTable = () => {
  const router = useRouter();
  const { handleTab } = useTab('all');

  const [keyword, setKeyword] = useState('');
  const [valueDate, setValueDate] = useState({
    startDate: null,
    endDate: null,
  });
  const [statusSelected, setStatusSelected] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  const tabStatus = router.query?.tab ?? 'all';

  const params = {
    page: currentPage,
    limit: limit,
    search: keyword.trim() || null,
    status: tabStatus === 'all' ? 'all' : tabStatus,
    start_date:
      valueDate?.startDate != null
        ? formatMoment(valueDate.startDate, FORMAT_MOMENT.DATE_LONG)
        : null,
    end_date:
      valueDate?.endDate != null
        ? formatMoment(valueDate.endDate, FORMAT_MOMENT.DATE_LONG)
        : null,
  };

  const { data, isLoading, isFetching } = useCustomerDeliveries(params);

  const { data: filterBarData, isLoading: isLoadingFilterBar } =
    useCustomerDeliveryFilterBar({
      search: keyword.trim() || null,
      start_date:
        valueDate?.startDate != null
          ? formatMoment(valueDate.startDate, FORMAT_MOMENT.DATE_LONG)
          : null,
      end_date:
        valueDate?.endDate != null
          ? formatMoment(valueDate.endDate, FORMAT_MOMENT.DATE_LONG)
          : null,
    });

  const filterTabOptions = buildFilterTabOptions(filterBarData ?? []);

  const list = data?.list ?? [];
  const total = data?.total ?? 0;

  const searchDebounce = debounce(value => setKeyword(value), 500);

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, tabStatus, valueDate, limit]);

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-[10px] border border-[#E3EAF2] bg-white p-4">
      <ContainerFilterTab className="shrink-0 border-b border-[#E3EAF2]">
        {filterTabOptions.map(option => (
          <TabFilter
            key={option.value}
            active={option.value}
            onClick={() => handleTab(option.value)}
            total={option.total}
            className=""
          >
            {option.label}
          </TabFilter>
        ))}
      </ContainerFilterTab>

      <div className="mt-3 flex shrink-0 flex-wrap items-center gap-2">
        <SearchComponent
          placeholder="Tìm số giao hàng, số đơn hàng, ghi chú..."
          value={keyword}
          onChange={event => searchDebounce(event.target.value)}
          classInput="!text-[16px]"
          openWidth={420}
          alwaysOpen
        />

        <DateToDateComponent
          value={valueDate}
          onChange={setValueDate}
          className="h-[42px]"
        />

      </div>

      <Customscrollbar className="mt-4 min-h-0 flex-1">
        <div className="w-full min-w-[1180px]">
          <HeaderTable gridCols={GRID_COLS} className="py-1.5">
            <ColumnTable colSpan={0.5} textAlign="center">
              STT
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="left">
              Ngày giao hàng
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="left">
              Số giao hàng
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="left">
              Số đơn hàng
            </ColumnTable>

            <ColumnTable colSpan={2.5} textAlign="left">
              Địa chỉ giao
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="right">
              Thành tiền
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="left">
              Ghi chú
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="center">
              Trạng thái
            </ColumnTable>

            <ColumnTable colSpan={1} textAlign="center">
              Thao tác
            </ColumnTable>
          </HeaderTable>

          {isLoading ? (
            <Loading className="h-80" />
          ) : list.length > 0 ? (
            <>
              <div
                className={`divide-y divide-slate-200 transition-opacity ${isFetching ? 'opacity-60' : ''
                  }`}
              >
                {list.map((item, index) => (
                  <RowTable key={item.delivery_id} gridCols={GRID_COLS}>
                    <RowItemTable colSpan={0.5} textAlign="center">
                      {(currentPage - 1) * limit + index + 1}
                    </RowItemTable>

                    <RowItemTable
                      colSpan={1.5}
                      textAlign="left"
                      className="whitespace-nowrap"
                    >
                      {item.delivery_date || '-'}
                    </RowItemTable>

                    <RowItemTable colSpan={1.5} textAlign="left">
                      <DeliveryDetailModal
                        id={item.delivery_id}
                        name={item.delivery_code}
                        buttonContent={
                          <span className="cursor-pointer font-semibold text-[#0875F5] hover:underline">
                            {item.delivery_code}
                          </span>
                        }
                        buttonClassName="inline-flex items-center justify-center"
                      />
                    </RowItemTable>

                    <RowItemTable colSpan={1.5} textAlign="left">
                      {item.order_id ? (
                        <OrderDetailModal
                          id={item.order_id}
                          name={item.order_code}
                          buttonContent={
                            <span className="cursor-pointer font-medium text-[#0875F5] hover:underline">
                              {item.order_code}
                            </span>
                          }
                          buttonClassName="inline-flex items-center justify-center"
                        />
                      ) : (
                        <span className="font-medium text-[#0875F5]">
                          {item.order_code}
                        </span>
                      )}
                    </RowItemTable>

                    <RowItemTable
                      colSpan={2.5}
                      textAlign="left"
                      className="truncate"
                    >
                      {item.delivery_address || '-'}
                    </RowItemTable>

                    <RowItemTable
                      colSpan={1.5}
                      textAlign="right"
                      className="whitespace-nowrap"
                    >
                      {formatMoney(item.grand_total ?? item.total_amount)}
                    </RowItemTable>

                    <RowItemTable
                      colSpan={1.5}
                      textAlign="left"
                      textColor="#607894"
                      className="truncate"
                    >
                      {item.note || '-'}
                    </RowItemTable>

                    <RowItemTable colSpan={1.5} textAlign="center">
                      <DeliveryStatusBadge
                        status={item.status}
                        text={item.status_text}
                      />
                    </RowItemTable>

                    <RowItemTable colSpan={1} textAlign="center">
                      <DeliveryDetailModal
                        id={item.delivery_id}
                        name={item.delivery_code}
                        className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-[#0875F5] hover:underline"
                      />
                    </RowItemTable>
                  </RowTable>
                ))}
              </div>
            </>
          ) : (
            <NoData type="table" titleText="Chưa có lịch sử giao hàng" />
          )}
        </div>
      </Customscrollbar>

      {list.length > 0 && (
        <div className="mt-4 shrink-0 overflow-hidden border border-[#E3EAF2] bg-[#F5F8FB]">
          <RowTable gridCols={GRID_COLS} className="text-[16px]">
            <RowItemTable colSpan={5} />
            <RowItemTable
              colSpan={2.5}
              textAlign="left"
              className="px-4 font-semibold text-[#203D66]"
            >
              Tổng cộng
            </RowItemTable>
            <RowItemTable
              colSpan={1.5}
              textAlign="right"
              className="whitespace-nowrap font-bold text-[#203D66]"
            >
              {formatMoney(data?.summary?.total_amount)}
            </RowItemTable>
            <RowItemTable colSpan={1.5} />
            <RowItemTable colSpan={1.5} />
            <RowItemTable colSpan={1} />
          </RowTable>
        </div>
      )}

      <div className="mt-2 flex shrink-0 items-center justify-between gap-2">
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
    </section>
  );
};

export default DeliveryHistoryTable;