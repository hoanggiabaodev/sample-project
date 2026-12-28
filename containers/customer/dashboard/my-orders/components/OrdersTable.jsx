import { debounce } from 'lodash';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { EditIcon, TrashIcon } from '@/components/icons';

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
import PopupConfim from '@/components/UI/popupConfim/popupConfim';
import configSelectFillter from '@/configs/configSelectFillter';
import { FORMAT_MOMENT } from '@/constants/formatDate/formatDate';
import useTab from '@/hooks/useTab';
import useToast from '@/hooks/useToast';
import { formatMoment } from '@/utils/helpers/formatMoment';

import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../../components/StatusBadge';
import { useCustomerOrderFilterBar } from '../hooks/useCustomerOrderFilterBar';
import { useCustomerOrders } from '../hooks/useCustomerOrders';
import { useDeleteCustomerOrder } from '../hooks/useDeleteCustomerOrder';
import OrderDetailModal from './OrderDetailModal';

const DEFAULT_LIMIT = 15;
const GRID_COLS = 12;

const selectStyles = {
  ...configSelectFillter.styles,
  control: (base, state) => ({
    ...configSelectFillter.styles.control(base, state),
    height: 42,
    minHeight: 42,
  }),
};

const formatMoney = value =>
  `${new Intl.NumberFormat('vi-VN').format(Number(value) || 0)} đ`;

const isPendingApproval = order =>
  order?.status === 'un_approved' || order?.status_text === 'Chờ duyệt';

const buildFilterTabOptions = (list = []) =>
  list.map(item => ({
    value: item?.id ?? item?.code ?? item?.value ?? 'all',
    label: item?.label ?? item?.name ?? '',
    total: Number(item?.count ?? item?.total ?? 0),
  }));

const OrdersTable = () => {
  const router = useRouter();
  const isShow = useToast();
  const { handleTab } = useTab('all');

  const [keyword, setKeyword] = useState('');
  const [valueDate, setValueDate] = useState({
    startDate: null,
    endDate: null,
  });
  const [statusSelected, setStatusSelected] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [autoOpenOrderId, setAutoOpenOrderId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const deleteOrder = useDeleteCustomerOrder({
    onSuccess: response => {
      if (response?.isSuccess === false || response?.result === 0) {
        isShow('error', response?.message || 'Xóa đơn hàng thất bại');
        return;
      }
      isShow('success', response?.message || 'Xóa đơn hàng thành công');
      setDeleteTarget(null);
    },
    onError: error => {
      isShow('error', error?.response?.data?.message || 'Không thể xóa đơn hàng');
    },
  });

  const tabStatus = router.query?.tab ?? 'all';
  const queryOrderId = router.query?.order_id ? String(router.query.order_id) : null;

  useEffect(() => {
    if (queryOrderId) {
      setAutoOpenOrderId(queryOrderId);
    }
  }, [queryOrderId]);

  const handleCloseAutoDetail = () => {
    setAutoOpenOrderId(null);
    if (router.query?.order_id) {
      const nextQuery = { ...router.query };
      delete nextQuery.order_id;
      router.replace({ pathname: router.pathname, query: nextQuery }, undefined, { shallow: true });
    }
  };

  const params = {
    page: currentPage,
    limit: limit,
    search: keyword.trim() || null,
    status: statusSelected?.value ?? 'all',
    status_bar: tabStatus,
    start_date:
      valueDate?.startDate != null
        ? formatMoment(valueDate.startDate, FORMAT_MOMENT.DATE_LONG)
        : null,
    end_date:
      valueDate?.endDate != null
        ? formatMoment(valueDate.endDate, FORMAT_MOMENT.DATE_LONG)
        : null,
  };

  const { data, isLoading, isFetching } = useCustomerOrders(params);

  const { data: filterBarData } = useCustomerOrderFilterBar({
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

  const resetFilter = () => {
    setKeyword('');
    setValueDate({ startDate: null, endDate: null });
    setStatusSelected(null);
    handleTab('all');
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, statusSelected, tabStatus, valueDate, limit]);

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
          placeholder="Tìm số đơn hàng, ghi chú..."
          value={keyword}
          onChange={event => searchDebounce(event.target.value)}
          classInput="!text-[16px]"
          openWidth={340}
          alwaysOpen
        />

        <DateToDateComponent
          value={valueDate}
          onChange={setValueDate}
          className="h-[42px]"
        />

        {/* <SelectComponent
          options={ORDER_STATUS_OPTIONS}
          value={statusSelected}
          onChange={selected => setStatusSelected(selected || null)}
          placeholder="Trạng thái đơn hàng"
          isClearable
          className="!min-w-[170px]"
          styles={selectStyles}
        /> */}
      </div>

      <Customscrollbar className="mt-4 min-h-0 flex-1">
        <div className="w-full min-w-[1100px]">
          <HeaderTable gridCols={GRID_COLS} className="py-1.5">
            <ColumnTable colSpan={0.5} textAlign="center">
              STT
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="left">
              Ngày đơn hàng
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="left">
              Số đơn hàng
            </ColumnTable>

            <ColumnTable colSpan={1.5} textAlign="right">
              Thành tiền
            </ColumnTable>

            <ColumnTable colSpan={2} textAlign="center">
              Trạng thái đơn hàng
            </ColumnTable>

            <ColumnTable colSpan={2} textAlign="center">
              Trạng thái thanh toán
            </ColumnTable>

            {/* <ColumnTable colSpan={1.5} textAlign="left">
              Chi nhánh
            </ColumnTable> */}

            <ColumnTable colSpan={2} textAlign="left">
              Ghi chú
            </ColumnTable>

            <ColumnTable colSpan={1} textAlign="center">
              Tác vụ
            </ColumnTable>
          </HeaderTable>

          {isLoading || isFetching ? (
            <Loading className="h-80" />
          ) : list.length > 0 ? (
            <>
              <div className="divide-y divide-slate-200 transition-opacity">
                {list.map((order, index) => (
                  <RowTable key={order.order_id} gridCols={GRID_COLS}>
                    <RowItemTable colSpan={0.5} textAlign="center">
                      {(currentPage - 1) * limit + index + 1}
                    </RowItemTable>

                    <RowItemTable
                      colSpan={1.5}
                      textAlign="left"
                      className="whitespace-nowrap"
                    >
                      {order.order_date || '-'}
                    </RowItemTable>

                    <RowItemTable colSpan={1.5} textAlign="left">
                      <OrderDetailModal
                        id={order.order_id}
                        name={order.order_code}
                        buttonContent={
                          <span className="cursor-pointer font-semibold text-[#0875F5] hover:underline">
                            {order.order_code}
                          </span>
                        }
                        buttonClassName="inline-flex items-center justify-center"
                      />
                    </RowItemTable>

                    <RowItemTable
                      colSpan={1.5}
                      textAlign="right"
                      className="whitespace-nowrap"
                    >
                      {formatMoney(order.total_amount)}
                    </RowItemTable>

                    <RowItemTable colSpan={2} textAlign="center">
                      <OrderStatusBadge
                        status={order.status}
                        text={order.status_text}
                      />
                    </RowItemTable>

                    <RowItemTable colSpan={2} textAlign="center">
                      <PaymentStatusBadge
                        status={order.status_payment}
                        text={order.status_payment_text}
                      />
                    </RowItemTable>

                    {/* <RowItemTable
                      colSpan={1.5}
                      textAlign="left"
                      className="truncate"
                    >
                      {order.branch_name || '-'}
                    </RowItemTable> */}

                    <RowItemTable
                      colSpan={2}
                      textAlign="left"
                      textColor="#607894"
                      className="truncate"
                    >
                      {order.note || '-'}
                    </RowItemTable>

                    <RowItemTable colSpan={1} textAlign="center">
                      <div className="inline-flex items-center justify-center gap-1">
                        {/* <OrderDetailModal
                          id={order.order_id}
                          name={order.order_code}
                        /> */}
                        <button
                          type="button"
                          onClick={() => {
                            if (!isPendingApproval(order)) {
                              isShow(
                                'error',
                                'Đơn hàng đã duyệt, không thể chỉnh sửa. Vui lòng liên hệ quản trị viên!'
                              );
                              return;
                            }
                            router.push(
                              `/customer/dashboard/my-orders/form?order_id=${order.order_id}`
                            );
                          }}
                          title="Chỉnh sửa"
                          className="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent p-1 transition-all ease-in-out hover:border-[#064E3B] hover:bg-[#064E3B]/10"
                        >
                          <EditIcon className="size-5 transition-all duration-300" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!isPendingApproval(order)) {
                              isShow(
                                'error',
                                'Đơn hàng đã duyệt, không thể xóa. Vui lòng liên hệ quản trị viên!'
                              );
                              return;
                            }
                            setDeleteTarget(order);
                          }}
                          title="Xóa"
                          className="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent p-1 transition-all ease-in-out hover:border-red-01 hover:bg-red-02"
                        >
                          <TrashIcon className="size-5 text-[#EE1E1E] transition-all duration-300" />
                        </button>
                      </div>
                    </RowItemTable>
                  </RowTable>
                ))}
              </div>
            </>
          ) : (
            <NoData type="table" titleText="Chưa có đơn hàng" />
          )}
        </div>
      </Customscrollbar>

      {list.length > 0 && (
        <div className="mt-4 shrink-0 overflow-hidden border border-[#E3EAF2] bg-[#F5F8FB]">
          <RowTable gridCols={GRID_COLS} className="text-[16px]">
            <RowItemTable colSpan={2} />
            <RowItemTable
              colSpan={1.5}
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
            <RowItemTable colSpan={2} />
            <RowItemTable colSpan={2} />
            <RowItemTable colSpan={2} />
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

      {autoOpenOrderId && (
        <OrderDetailModal
          id={autoOpenOrderId}
          defaultOpen={true}
          buttonClassName="hidden"
          onClose={handleCloseAutoDetail}
        />
      )}

      <PopupConfim
        type="warning"
        forceConfirm={true}
        title="Xác nhận xóa đơn hàng"
        subtitle={`Bạn có chắc chắn muốn xóa đơn hàng ${deleteTarget?.order_code || ''} không?`}
        isOpen={Boolean(deleteTarget)}
        save={() => {
          if (deleteTarget?.order_id && !deleteOrder.isPending) {
            deleteOrder.mutate(deleteTarget.order_id);
          }
        }}
        cancel={() => {
          if (!deleteOrder.isPending) setDeleteTarget(null);
        }}
      />
    </section>
  );
};

export default OrdersTable;