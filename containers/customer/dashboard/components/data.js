import {
  Box,
  Chart2,
  ClipboardText,
  Home2,
  Notification,
  ProfileCircle,
  ShoppingCart,
  Truck,
  Wallet2,
} from 'iconsax-react';

export const MENU = [
  {
    label: 'Trang chủ',
    icon: Home2,
    path: '/customer/dashboard',
  },
  {
    label: 'Tạo đơn hàng',
    icon: ShoppingCart,
    path: '/customer/dashboard/create-order',
  },
  {
    label: 'Đơn hàng của tôi',
    icon: ClipboardText,
    path: '/customer/dashboard/my-orders',
  },
  // {
  //   label: 'Sản phẩm',
  //   icon: Box,
  //   path: '/customer/dashboard/products',
  // },
  {
    label: 'Lịch sử giao hàng',
    icon: Truck,
    path: '/customer/dashboard/delivery-history',
  },
  {
    label: 'Công nợ',
    icon: Wallet2,
    path: '/customer/dashboard/debt',
  },
  {
    label: 'Báo cáo',
    icon: Chart2,
    path: '/customer/dashboard/reports',
  },
  {
    label: 'Thông báo',
    icon: Notification,
    badge: 3,
    path: '/customer/dashboard/notifications',
  },
  {
    label: 'Quản lý tài khoản',
    icon: ProfileCircle,
    path: '/customer/dashboard/account',
  },
];