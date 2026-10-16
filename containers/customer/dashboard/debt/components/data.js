import {
  Calendar,
  Card,
  DollarCircle,
  TickCircle,
  Warning2,
} from 'iconsax-react';

export const DEBT_STATS_CONFIG = [
  {
    key: 'total',
    label: 'Tổng công nợ',
    valueKey: 'total_debt_formatted',
    subKey: 'total_debt_compare_label',
    color: '#6938EF',
    bg: '#F4EBFF',
    icon: DollarCircle,
  },
  {
    key: 'not-due',
    label: 'Chưa đến hạn',
    valueKey: 'not_due_amount_formatted',
    subKey: 'not_due_label',
    color: '#12B76A',
    bg: '#D1FADF',
    icon: TickCircle,
  },
  {
    key: 'soon',
    label: 'Sắp đến hạn',
    valueKey: 'due_soon_amount_formatted',
    subKey: 'due_soon_label',
    color: '#F79009',
    bg: '#FEF0C7',
    icon: Calendar,
  },
  {
    key: 'overdue',
    label: 'Quá hạn',
    valueKey: 'overdue_amount_formatted',
    subKey: 'overdue_label',
    color: '#F04438',
    bg: '#FEE4E2',
    icon: Warning2,
  },
  {
    key: 'paid',
    label: 'Đã thanh toán tháng này',
    valueKey: 'paid_this_month_formatted',
    subKey: 'paid_compare_label',
    color: '#2E90FA',
    bg: '#EFF8FF',
    icon: Card,
  },
];

export const DEBT_STATUS_LABEL = {
  not_due: 'Chưa đến hạn',
  due_soon: 'Sắp đến hạn',
  overdue: 'Quá hạn',
  paid: 'Đã thanh toán',
};
