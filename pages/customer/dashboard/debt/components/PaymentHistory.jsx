import { Card, TickCircle } from 'iconsax-react';
import { PAYMENT_HISTORY } from './data';

const PaymentHistory = () => {
  return (
    <div className="rounded-lg border border-[#E5EBF2] bg-white p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#203D66]">
          Lịch sử thanh toán gần đây
        </h2>

        <button className="text-[11px] font-medium text-[#0875F5]">
          Xem tất cả →
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {PAYMENT_HISTORY.map(
          (item, index) => (
            <div
              key={`${item.date}-${index}`}
              className="flex gap-3"
            >
              <div
                className={`
                  flex size-7 shrink-0 items-center justify-center rounded-full
                  ${item.icon ===
                    'check'
                    ? 'bg-[#D1FADF] text-[#12B76A]'
                    : 'bg-[#E7F2FF] text-[#0875F5]'
                  }
                `}
              >
                {item.icon ===
                  'check' ? (
                  <TickCircle
                    size={17}
                    variant="Bold"
                  />
                ) : (
                  <Card
                    size={16}
                    variant="Bold"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] text-[#536E8B]">
                    {item.date}
                  </p>

                  <p className="whitespace-nowrap text-[11px] font-semibold text-[#12B76A]">
                    {item.amount}
                  </p>
                </div>

                <p className="mt-1 text-[10px] text-[#7890AA]">
                  Thanh toán hóa đơn{' '}
                  {item.invoice}
                </p>

                <span
                  className={`
                    mt-1 inline-flex rounded-full px-2 py-1 text-[9px]
                    ${item.type ===
                      'Đã thanh toán'
                      ? 'bg-[#D1FADF] text-[#027A48]'
                      : 'bg-[#E7F2FF] text-[#175CD3]'
                    }
                  `}
                >
                  {item.type}
                </span>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default PaymentHistory;