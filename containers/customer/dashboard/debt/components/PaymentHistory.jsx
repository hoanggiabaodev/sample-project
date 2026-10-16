import { TickCircle } from 'iconsax-react';
import { useState } from 'react';

import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import Pagination from '@/components/UI/pagination';
import PopupCustom from '@/components/UI/popup';

import { useClientDebtRecentPayments } from '../hooks/useClientDebtRecentPayments';
import { useDebt } from '../context/DebtContext';

const MODAL_LIMIT = 10;


const PaymentItem = ({ item, index }) => (
  <div className="flex gap-3">
    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#D1FADF] text-[#12B76A]">
      <TickCircle
        size={17}
        variant="Bold"
      />
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-[#536E8B]">
          {item.date || '-'}
        </p>

        <p className="whitespace-nowrap text-xs font-semibold text-[#12B76A]">
          {item.amount_formatted ?? '0 đ'}
        </p>
      </div>

      <p className="mt-1 truncate text-xs text-[#7890AA]">
        {item.title || item.code || '-'}
      </p>

      <span className="mt-1 inline-flex rounded-full bg-[#D1FADF] px-2 py-1 text-[10px] text-[#027A48]">
        {item.status_text ?? 'Đã thanh toán'}
      </span>
    </div>
  </div>
);

const PaymentHistory = () => {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { debt, isLoading: isLoadingWidget } = useDebt();

  const {
    data: allData,
    isLoading: isLoadingAll,
  } = useClientDebtRecentPayments(
    {
      page,
      limit: MODAL_LIMIT,
    },
    { enabled: open }
  );

  const list = debt?.recent_payments ?? [];
  const allList = allData?.list ?? [];
  const total = allData?.total ?? 0;

  const handleOpen = () => {
    setPage(1);
    setOpen(true);
  };

  return (
    <div className="flex flex-col rounded-lg border border-[#E5EBF2] bg-white p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-semibold leading-tight text-[#203D66]">
          Lịch sử thanh toán gần đây
        </h2>

        {/* <PopupCustom
          title="Lịch sử thanh toán"
          button={
            <span className="cursor-pointer text-[11px] font-medium text-[#0875F5]">
              Xem tất cả →
            </span>
          }
          onClickOpen={handleOpen}
          open={open}
          onClose={() => setOpen(false)}
          classNameBtn="flex items-center"
        >
          <div className="my-2 border-b border-[#E7EAEE]" />

          <div className="w-[560px]">
            <Customscrollbar className="max-h-[440px]">
              {isLoadingAll ? (
                <Loading className="max-h-60" />
              ) : allList.length > 0 ? (
                <div className="space-y-4 py-2">
                  {allList.map((item, index) => (
                    <PaymentItem
                      key={item.id ?? `${item.date}-${index}`}
                      item={item}
                      index={index}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-8">
                  <NoData />
                </div>
              )}
            </Customscrollbar>

            {total > 0 && (
              <div className="mt-2">
                <ContainerPagination>
                  <Pagination
                    postsPerPage={MODAL_LIMIT}
                    totalPosts={total}
                    paginate={setPage}
                    currentPage={page}
                  />
                </ContainerPagination>
              </div>
            )}
          </div>
        </PopupCustom> */}
      </div>

      <div className="mt-4 flex min-h-[480px] flex-1 flex-col gap-4">
        {isLoadingWidget ? (
          <Loading className="min-h-0 flex-1 !h-full" />
        ) : list.length > 0 ? (
          list.map((item, index) => (
            <PaymentItem
              key={item.id ?? `${item.date}-${index}`}
              item={item}
              index={index}
            />
          ))
        ) : (
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <NoData />
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentHistory;
