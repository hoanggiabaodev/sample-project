const BASE_CLASS =
  'inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium';

const ORDER_STATUS = {
  approved: { label: 'Đã duyệt', className: 'bg-[#D1FADF] text-[#027A48]' },
  un_approved: { label: 'Chờ duyệt', className: 'bg-[#FEF0C7] text-[#B54708]' },
};

const PAYMENT_STATUS = {
  unpaid: { label: 'Chưa thanh toán', className: 'bg-[#FEE4E2] text-[#D92D20]' },
  partially_paid: {
    label: 'Thanh toán một phần',
    className: 'bg-[#FFF4D6] text-[#E8A000]',
  },
  paid: { label: 'Đã thanh toán', className: 'bg-[#D1FADF] text-[#027A48]' },
};

const DELIVERY_STATUS = {
  waiting: { label: 'Chờ giao', className: 'bg-[#FFF4D6] text-[#E8A000]' },
  delivering: { label: 'Đang giao', className: 'bg-[#E5F2FF] text-[#0875F5]' },
  delivered: { label: 'Đã giao', className: 'bg-[#DCF8E7] text-[#12A150]' },
  un_approved: { label: 'Chờ duyệt', className: 'bg-[#FEF0C7] text-[#B54708]' },
  approved: { label: 'Đã duyệt', className: 'bg-[#D1FADF] text-[#027A48]' },
  safe: { label: 'An toàn', className: 'bg-[#DCF8E7] text-[#12A150]' },
  late: { label: 'Trễ hẹn', className: 'bg-[#FEE4E2] text-[#D92D20]' },
};

const DEBT_STATUS = {
  not_due: { label: 'Chưa đến hạn', className: 'bg-[#D1FADF] text-[#027A48]' },
  due_soon: { label: 'Sắp đến hạn', className: 'bg-[#FEF0C7] text-[#B54708]' },
  overdue: { label: 'Quá hạn', className: 'bg-[#FEE4E2] text-[#D92D20]' },
  paid: { label: 'Đã thanh toán', className: 'bg-[#D1FADF] text-[#027A48]' },
};

const resolveConfig = (map, status, text) =>
  map[status] || Object.values(map).find((item) => item.label === text);

const Badge = ({ config, text, className }) => (
  <span className={`${BASE_CLASS} ${config?.className || ''} ${className || ''}`}>
    {text || config?.label || '-'}
  </span>
);

export const OrderStatusBadge = ({ status, text, className }) => (
  <Badge
    config={resolveConfig(ORDER_STATUS, status, text)}
    text={text}
    className={className}
  />
);

export const PaymentStatusBadge = ({ status, text, className }) => (
  <Badge
    config={resolveConfig(PAYMENT_STATUS, status, text)}
    text={text}
    className={className}
  />
);

export const DeliveryStatusBadge = ({ status, text, className }) => (
  <Badge
    config={
      resolveConfig(DELIVERY_STATUS, status, text) || DELIVERY_STATUS.waiting
    }
    text={text}
    className={className}
  />
);

export const DebtStatusBadge = ({ status, text, className }) => (
  <Badge
    config={resolveConfig(DEBT_STATUS, status, text)}
    text={text}
    className={className}
  />
);

export default OrderStatusBadge;