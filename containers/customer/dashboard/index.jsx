import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import {
  ColumnTable, HeaderTable, RowItemTable, RowTable,
} from '@/components/UI/common/Table';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Pagination from '@/components/UI/pagination';
import configSelectFillter from '@/configs/configSelectFillter';
import { IMAGES } from '@/constants/images';
import { 
  ArrowRight2, Box, ClipboardText, Clock, DocumentText, Eye, TickCircle, Truck, Wallet2
} from 'iconsax-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import PageLayout from './components/PageLayout';

const readProfile = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('customer_profile_fmrp');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/* ================= STATS ================= */

const STATS = [
  {
    key: 'total',
    label: 'Tổng đơn hàng',
    value: '26',
    note: '↑ 12% so với tháng trước',
    color: '#0875F5',
    bg: '#E7F2FF',
    noteColor: '#12B76A',
    icon: ClipboardText,
  },
  {
    key: 'production',
    label: 'Đang sản xuất',
    value: '8',
    note: '30.8% tổng đơn',
    color: '#12B76A',
    bg: '#D1FADF',
    icon: Box,
  },
  {
    key: 'delivered',
    label: 'Đã giao hàng',
    value: '15',
    note: '57.7% tổng đơn',
    color: '#F79009',
    bg: '#FEF0C7',
    icon: Truck,
  },
  {
    key: 'late',
    label: 'Trễ hạn',
    value: '3',
    note: '11.5% tổng đơn',
    color: '#F04438',
    bg: '#FEE4E2',
    valueColor: '#F04438',
    icon: Clock,
  },
  {
    key: 'debt',
    label: 'Công nợ hiện tại',
    value: '125,400,000 đ',
    note: 'Xem chi tiết →',
    color: '#6938EF',
    bg: '#F4EBFF',
    noteColor: '#0875F5',
    icon: Wallet2,
  },
];

/* ================= CHART ================= */

const MONTH_RANGE_OPTIONS = [
  { value: 3, label: '3 tháng gần đây' },
  { value: 6, label: '6 tháng gần đây' },
  { value: 12, label: '12 tháng gần đây' },
];

const selectStyles = {
  ...configSelectFillter.styles,
  control: (base, state) => ({
    ...configSelectFillter.styles.control(base, state),
    minHeight: 32,
    height: 32,
    minWidth: 150,
    borderRadius: 6,
    borderColor: '#D8E3EE',
  }),
};

const DELIVERY_DATA = [
  {
    month: 'Tháng 4',
    onTime: 17,
    delivered: 4,
    late: 5,
  },
  {
    month: 'Tháng 5',
    onTime: 35,
    delivered: 10,
    late: 3,
  },
  {
    month: 'Tháng 6',
    onTime: 21,
    delivered: 7,
    late: 3,
  },
  {
    month: 'Tháng 7',
    onTime: 18,
    delivered: 14,
    late: 0,
  },
  {
    month: 'Tháng 8',
    onTime: 24,
    delivered: 5,
    late: 6,
  },
  {
    month: 'Tháng 9',
    onTime: 18,
    delivered: 6,
    late: 10,
  },
];

const ORDER_STATUS = [
  {
    name: 'Đã giao',
    value: 15,
    percent: '57.7%',
    color: '#12B76A',
  },
  {
    name: 'Đang sản xuất',
    value: 8,
    percent: '30.8%',
    color: '#2E90FA',
  },
  {
    name: 'Chờ duyệt',
    value: 2,
    percent: '7.7%',
    color: '#F79009',
  },
  {
    name: 'Trễ hạn',
    value: 3,
    percent: '11.5%',
    color: '#F04438',
  },
];

/* ================= ORDERS ================= */

const RECENT_ORDERS = [
  {
    code: 'DH2025091601',
    date: '16/09/2026',
    customer: 'Nguyễn Văn An',
    products: 5,
    quantity: '1,200',
    delivery: '25/09/2026',
    status: 'Đang sản xuất',
    progress: 60,
  },
  {
    code: 'DH2025091503',
    date: '15/09/2026',
    customer: 'Trần Thị Mai',
    products: 3,
    quantity: '850',
    delivery: '20/09/2026',
    status: 'Chờ duyệt',
    progress: 20,
  },
  {
    code: 'DH2025091207',
    date: '12/09/2026',
    customer: 'Nguyễn Văn An',
    products: 8,
    quantity: '2,500',
    delivery: '18/09/2026',
    status: 'Đã giao',
    progress: 100,
  },
  {
    code: 'DH2025091002',
    date: '10/09/2026',
    customer: 'Lê Minh Hoàng',
    products: 4,
    quantity: '1,000',
    delivery: '28/09/2026',
    status: 'Trễ hạn',
    progress: 75,
  },
  {
    code: 'DH2025090801',
    date: '08/09/2026',
    customer: 'Nguyễn Văn An',
    products: 6,
    quantity: '1,600',
    delivery: '15/09/2026',
    status: 'Đã giao',
    progress: 100,
  },
  {
    code: 'DH2025090605',
    date: '06/09/2026',
    customer: 'Phạm Quốc Bảo',
    products: 2,
    quantity: '600',
    delivery: '12/09/2026',
    status: 'Đã giao',
    progress: 100,
  },
  {
    code: 'DH2025090403',
    date: '04/09/2026',
    customer: 'Trần Thị Mai',
    products: 7,
    quantity: '2,100',
    delivery: '22/09/2026',
    status: 'Đang sản xuất',
    progress: 45,
  },
  {
    code: 'DH2025090201',
    date: '02/09/2026',
    customer: 'Lê Minh Hoàng',
    products: 5,
    quantity: '1,450',
    delivery: '10/09/2026',
    status: 'Trễ hạn',
    progress: 80,
  },
  {
    code: 'DH2025083012',
    date: '30/08/2026',
    customer: 'Nguyễn Văn An',
    products: 4,
    quantity: '980',
    delivery: '08/09/2026',
    status: 'Đã giao',
    progress: 100,
  },
  {
    code: 'DH2025082809',
    date: '28/08/2026',
    customer: 'Hoàng Thu Hà',
    products: 3,
    quantity: '720',
    delivery: '05/09/2026',
    status: 'Chờ duyệt',
    progress: 15,
  },
  {
    code: 'DH2025082607',
    date: '26/08/2026',
    customer: 'Phạm Quốc Bảo',
    products: 9,
    quantity: '3,050',
    delivery: '12/09/2026',
    status: 'Đang sản xuất',
    progress: 55,
  },
];

const STATUS_STYLE = {
  'Đang sản xuất': 'bg-[#E7F2FF] text-[#0875F5]',
  'Chờ duyệt': 'bg-[#FEF0C7] text-[#B54708]',
  'Đã giao': 'bg-[#D1FADF] text-[#027A48]',
  'Trễ hạn': 'bg-[#FEE4E2] text-[#D92D20]',
};

/* ================= PRODUCTS ================= */

const QUICK_PRODUCTS = [
  {
    name: 'Lọc gió động cơ',
    code: 'VHA1025',
  },
  {
    name: 'Lọc nhớt',
    code: 'VHA2025',
  },
  {
    name: 'Lọc dầu',
    code: 'VHA3030',
  },
  {
    name: 'Lọc nhiên liệu',
    code: 'VHA4040',
  },
  {
    name: 'Thùng lọc gió',
    code: 'VHA5050',
  },
];

const ACTIVITIES = [
  {
    type: 'success',
    title: 'Đơn hàng DH2025091207 đã giao hàng',
    time: '2 giờ trước',
  },
  {
    type: 'production',
    title: 'Đơn hàng DH2025091601 đã được xác nhận sản xuất',
    time: '1 ngày trước',
  },
  {
    type: 'order',
    title: 'Bạn đã tạo đơn hàng DH2025091503',
    time: '2 ngày trước',
  },
  {
    type: 'delivery',
    title: 'Đơn hàng DH2025090801 đã hoàn thành',
    time: '3 ngày trước',
  },
  {
    type: 'late',
    title: 'Đơn hàng DH2025091002 bị trễ 3 ngày',
    time: '3 ngày trước',
  },
];

const RECENT_ORDERS_LIMIT = 10;

const Home = () => {
  const [profile, setProfile] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(RECENT_ORDERS_LIMIT);
  const [monthRange, setMonthRange] = useState(6);

  useEffect(() => {
    setProfile(readProfile());
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [limit]);

  const customerName = profile?.company || profile?.name || '';

  const deliveryData = DELIVERY_DATA.slice(-monthRange);
  const selectedMonthRange = MONTH_RANGE_OPTIONS.find(
    option => option.value === monthRange
  );

  const totalOrders = RECENT_ORDERS.length;
  const pagedOrders = RECENT_ORDERS.slice(
    (currentPage - 1) * limit,
    currentPage * limit
  );

  return (
    <PageLayout title="Khách hàng | Trang chủ">
      {/* ================= HERO ================= */}

      {/* ================= HERO ================= */}
      <section className="relative min-h-[100px] overflow-hidden border-b border-[#E4EBF3] bg-[#EFF8FF]">
        <div className="absolute right-6 top-1/2 hidden h-[120px] w-[500px] -translate-y-1/2 xl:block">
          <Image
            src={IMAGES.dashboardBg}
            alt="Viet Hung Auto"
            fill
            priority
            className="object-contain object-right"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-[#F7FBFF] via-[#F7FBFF]/90 to-transparent" />

        <div className="relative z-10 flex min-h-[100px] items-center justify-between px-6 py-2">
          <div>
            <h1 className="text-[26px] font-bold leading-tight text-[#102A56]">
              Xin chào, {customerName}!
            </h1>

            <p className="mt-1 text-[15px] text-[#536E8D]">
              Cảm ơn bạn đã đồng hành cùng VietHungAuto.
            </p>

            <p className="mt-1 text-[14px] text-[#637C9A]">
              Dưới đây là tổng quan tình hình đơn hàng, công nợ và kế hoạch giao hàng của bạn.
            </p>
          </div>

          <div className="hidden pr-[430px] text-right xl:block">
            <p className="text-[17px] font-medium text-[#0875F5]">
              “Chất lượng tạo niềm tin
            </p>

            <p className="mt-1 text-[17px] font-medium text-[#0875F5]">
              Hợp tác cùng phát triển”
            </p>
          </div>
        </div>
      </section>

      <div className="bg-[#F5F9FD] p-3">
        {/* ================= STAT CARDS ================= */}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {STATS.map(item => {
            const Icon = item.icon;

            return (
              <div
                key={item.key}
                className="flex min-h-[108px] items-start gap-4 rounded-[10px] border border-[#E3EAF2] bg-white p-4 shadow-[0_2px_8px_rgba(16,42,86,0.03)]"
              >
                <div
                  className="flex size-[40px] 2xl:size-[52px] shrink-0 items-center justify-center rounded-[10px]"
                  style={{
                    color: item.color,
                    backgroundColor: item.bg,
                  }}
                >
                  <Icon
                    size={28}
                    variant="Bold"
                    className='size-5 2xl:size-7'
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[13px] 2xl:text-[14px] text-[#607894]">
                    {item.label}
                  </p>

                  <p
                    className="mt-1 whitespace-nowrap text-[18px] 2xl:text-[26px] font-bold leading-7 text-[#102A56]"
                    style={{
                      color: item.valueColor,
                    }}
                  >
                    {item.value}
                  </p>

                  <p
                    className="mt-2 text-[11px] 2xl:text-[12px]"
                    style={{
                      color:
                        item.noteColor || '#6E86A2',
                    }}
                  >
                    {item.note}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ================= MAIN AREA ================= */}

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_285px]">
          {/* LEFT */}
          <div className="relative min-w-0">
            <div className="flex flex-col xl:absolute xl:inset-0">
              {/* CHARTS */}

              <div className="grid shrink-0 grid-cols-1 gap-3 xl:grid-cols-[1.8fr_1fr]">
                {/* DELIVERY CHART */}

                <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[15px] font-semibold leading-tight text-[#203D66]">
                      Kế hoạch giao hàng theo tháng
                    </h2>

                    <SelectComponent
                      options={MONTH_RANGE_OPTIONS}
                      value={selectedMonthRange}
                      onChange={selected =>
                        setMonthRange(selected?.value ?? 6)
                      }
                      isClearable={false}
                      isSearchable={false}
                      placeholder="6 tháng gần đây"
                      classParent="w-[180px] shrink-0"
                      className="min-w-0 text-[13px]"
                      styles={selectStyles}
                    />
                  </div>

                  {/* Legend */}
                  <div className="mt-3 flex justify-end gap-6 text-[13px] text-[#647D99]">
                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full bg-[#12B76A]" />
                      Đúng hạn
                    </span>

                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full bg-[#2E90FA]" />
                      Giao sớm
                    </span>

                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full bg-[#F04438]" />
                      Trễ hạn
                    </span>
                  </div>

                  <div className="mt-1 h-[185px]">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <BarChart
                        data={deliveryData}
                        barGap={3}
                        margin={{
                          top: 15,
                          right: 5,
                          left: -20,
                          bottom: 0,
                        }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke="#EAF0F5"
                        />

                        <XAxis
                          dataKey="month"
                          tickLine={false}
                          axisLine={false}
                          tick={{
                            fontSize: 12,
                            fill: '#657D98',
                          }}
                        />

                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          tick={{
                            fontSize: 12,
                            fill: '#657D98',
                          }}
                        />

                        <Tooltip />

                        <Bar
                          dataKey="onTime"
                          fill="#12B76A"
                          maxBarSize={16}
                        />

                        <Bar
                          dataKey="delivered"
                          fill="#2E90FA"
                          maxBarSize={16}
                        />

                        <Bar
                          dataKey="late"
                          fill="#F04438"
                          maxBarSize={16}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                {/* ORDER STATUS */}

                <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
                  <h2 className="text-[15px] font-semibold leading-tight text-[#203D66]">
                    Tình trạng đơn hàng
                  </h2>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative h-[155px] w-[155px] shrink-0">
                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                      >
                        <PieChart>
                          <Pie
                            data={ORDER_STATUS}
                            dataKey="value"
                            innerRadius={48}
                            outerRadius={70}
                            stroke="white"
                            strokeWidth={1}
                          >
                            {ORDER_STATUS.map(item => (
                              <Cell
                                key={item.name}
                                fill={item.color}
                              />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-[24px] font-bold text-[#102A56]">
                          26
                        </p>

                        <p className="text-[12px] text-[#687F9B]">
                          Đơn hàng
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                      {ORDER_STATUS.map(item => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between gap-3 text-[12px]"
                        >
                          <span className="flex items-center gap-2 text-[#617A98]">
                            <span
                              className="size-2.5 rounded-full"
                              style={{
                                backgroundColor:
                                  item.color,
                              }}
                            />

                            {item.name}
                          </span>

                          <span className="whitespace-nowrap font-semibold text-[#203D66]">
                            {item.value}

                            <span className="ml-1 font-normal text-[#7890AA]">
                              ({item.percent})
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>

              {/* ================= RECENT ORDERS ================= */}

              <section className="relative isolate mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-[#E3EAF2] bg-white">
                <div className="flex shrink-0 items-center justify-between px-4 py-3">
                  <h2 className="text-[15px] font-semibold leading-tight text-[#203D66]">
                    Đơn hàng gần đây
                  </h2>

                  <Link
                    href="/customer/dashboard/my-orders"
                    className="flex items-center gap-1 text-[13px] font-medium text-[#0875F5]"
                  >
                    Xem tất cả
                    <ArrowRight2 size={13} />
                  </Link>
                </div>

                <div className="relative z-0 min-h-0 flex-1 overflow-hidden">
                  <Customscrollbar className="max-h-[420px] xl:h-full xl:max-h-none">
                    <div className="w-full min-w-[1000px] px-2">
                      <HeaderTable gridCols={11} className="py-1.5">
                        <ColumnTable colSpan={1.5} textAlign="left">
                          Mã đơn hàng
                        </ColumnTable>

                        <ColumnTable colSpan={1} textAlign="left">
                          Ngày đặt
                        </ColumnTable>

                        <ColumnTable colSpan={1.5} textAlign="left">
                          Người đặt
                        </ColumnTable>

                        <ColumnTable colSpan={1} textAlign="left">
                          Số lượng
                        </ColumnTable>

                        <ColumnTable colSpan={1.5} textAlign="left">
                          Ngày giao (dự kiến)
                        </ColumnTable>

                        <ColumnTable colSpan={1.5} textAlign="center">
                          Trạng thái
                        </ColumnTable>

                        <ColumnTable colSpan={2} textAlign="left">
                          Tiến độ
                        </ColumnTable>

                        <ColumnTable colSpan={1} textAlign="center">
                          Thao tác
                        </ColumnTable>
                      </HeaderTable>

                      <div className="divide-y divide-slate-200 transition-opacity">
                        {pagedOrders.map(order => (
                          <RowTable key={order.code} gridCols={11}>
                            <RowItemTable colSpan={1.5} textAlign="left">
                              <Link
                                href="#"
                                className="font-semibold text-[#0875F5] hover:underline"
                              >
                                {order.code}
                              </Link>
                            </RowItemTable>

                            <RowItemTable
                              colSpan={1}
                              textAlign="left"
                              className="whitespace-nowrap"
                            >
                              {order.date}
                            </RowItemTable>

                            <RowItemTable colSpan={1.5} textAlign="left">
                              {order.customer}
                            </RowItemTable>

                            <RowItemTable colSpan={1} textAlign="left">
                              {order.quantity}
                            </RowItemTable>

                            <RowItemTable
                              colSpan={1.5}
                              textAlign="left"
                              className="whitespace-nowrap"
                            >
                              {order.delivery}
                            </RowItemTable>

                            <RowItemTable colSpan={1.5} textAlign="center">
                              <span
                                className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium ${STATUS_STYLE[order.status]}`}
                              >
                                {order.status}
                              </span>
                            </RowItemTable>

                            <RowItemTable colSpan={2} textAlign="left">
                              <div className="flex min-w-[130px] items-center gap-2">
                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E8EEF5]">
                                  <div
                                    className={`h-full rounded-full ${order.progress === 100
                                      ? 'bg-[#12B76A]'
                                      : 'bg-[#2E90FA]'
                                      }`}
                                    style={{
                                      width: `${order.progress}%`,
                                    }}
                                  />
                                </div>

                                <span className="w-8 text-[11px]">
                                  {order.progress}%
                                </span>
                              </div>
                            </RowItemTable>

                            <RowItemTable colSpan={1} textAlign="center">
                              <button
                                type="button"
                                title="Xem chi tiết"
                                className="group mx-auto flex size-8 items-center justify-center rounded-lg border border-transparent bg-white text-[#0875F5] transition-all ease-in-out hover:border-[#0875F5] hover:bg-[#EEF6FF]"
                              >
                                <Eye size={16} />
                              </button>
                            </RowItemTable>
                          </RowTable>
                        ))}
                      </div>
                    </div>
                  </Customscrollbar>
                </div>

                <div className="relative z-10 mt-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#E3EAF2] bg-white px-4 py-2">
                  {totalOrders > 0 && (
                    <ContainerPagination>
                      <Pagination
                        postsPerPage={limit}
                        totalPosts={totalOrders}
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

              {/* ================= QUICK PRODUCTS ================= */}

              {/* <section className="mt-3 rounded-[10px] border border-[#E3EAF2] bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold leading-tight text-[#203D66]">
                  Sản phẩm đặt hàng nhanh
                </h2>

                <Link
                  href="/customer/dashboard/products"
                  className="flex items-center gap-1 text-[13px] font-medium text-[#0875F5]"
                >
                  Xem tất cả sản phẩm
                  <ArrowRight2 size={13} />
                </Link>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {QUICK_PRODUCTS.map(product => (
                  <div
                    key={product.code}
                    className="flex min-h-[90px] items-center gap-3 rounded-lg border border-[#DCE6F0] bg-white p-3"
                  >
                    <div className="flex size-[58px] shrink-0 items-center justify-center rounded-md bg-[#F5F7FA]">
                      <Box
                        size={30}
                        color="#5E7187"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] text-[#526C89]">
                        {product.name}
                      </p>

                      <p className="mt-1 text-[13px] font-medium text-[#304F73]">
                        {product.code}
                      </p>

                      <button
                        type="button"
                        className="mt-2 flex h-7 w-full items-center justify-center gap-1 rounded-md border border-[#8CC4FF] text-[12px] font-medium text-[#0875F5]"
                      >
                        <span className="text-[18px] leading-none">
                          +
                        </span>

                        Chọn
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section> */}
            </div>
          </div>

          {/* ================= RIGHT ================= */}

          <aside className="grid grid-cols-1 gap-3">
            {/* DEBT */}

            <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold leading-tight text-[#203D66]">
                  Công nợ
                </h2>

                <Link
                  href="/customer/dashboard/debt"
                  className="flex items-center gap-1 text-[12px] font-medium text-[#0875F5]"
                >
                  Xem chi tiết

                  <ArrowRight2 size={12} />
                </Link>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-lg bg-[#F8FAFC] p-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#F0EBFF] text-[#6938EF]">
                  <Wallet2
                    size={24}
                    variant="Bold"
                  />
                </div>

                <div>
                  <p className="text-[12px] text-[#6C839D]">
                    Tổng công nợ hiện tại
                  </p>

                  <p className="mt-1 text-[18px] 2xl:text-[23px] font-bold text-[#102A56]">
                    125,400,000 đ
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-4 text-[13px]">
                <div className="flex justify-between gap-3">
                  <span className="text-[#566F8C]">
                    Chưa đến hạn
                  </span>

                  <span className="font-semibold text-[#12B76A]">
                    45,200,000 đ
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#566F8C]">
                    Đến hạn (≤ 7 ngày)
                  </span>

                  <span className="font-semibold text-[#F79009]">
                    32,600,000 đ
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#566F8C]">
                    Quá hạn
                  </span>

                  <span className="font-semibold text-[#F04438]">
                    47,600,000 đ
                  </span>
                </div>
              </div>

              <Link
                href="/customer/dashboard/debt"
                className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#258CF5] text-[13px] font-medium text-[#0875F5]"
              >
                <DocumentText size={16} />

                Xem chi tiết công nợ
              </Link>
            </section>

            {/* ACTIVITY */}

            <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold leading-tight text-[#203D66]">
                  Hoạt động gần đây
                </h2>

                <button
                  type="button"
                  className="flex items-center gap-1 text-[12px] font-medium text-[#0875F5]"
                >
                  Xem tất cả
                  <ArrowRight2 size={12} />
                </button>
              </div>

              <div className="mt-5">
                {ACTIVITIES.map((item, index) => {
                  const isLast =
                    index === ACTIVITIES.length - 1;

                  const iconConfig = {
                    success: {
                      icon: TickCircle,
                      bg: '#D1FADF',
                      color: '#12B76A',
                    },
                    production: {
                      icon: Box,
                      bg: '#E7F2FF',
                      color: '#0875F5',
                    },
                    order: {
                      icon: ClipboardText,
                      bg: '#E7F2FF',
                      color: '#0875F5',
                    },
                    delivery: {
                      icon: Truck,
                      bg: '#E7F2FF',
                      color: '#0875F5',
                    },
                    late: {
                      icon: Clock,
                      bg: '#FEE4E2',
                      color: '#F04438',
                    },
                  }[item.type];

                  const Icon = iconConfig.icon;

                  return (
                    <div
                      key={`${item.title}-${index}`}
                      className="relative flex gap-3 pb-6"
                    >
                      {!isLast && (
                        <div className="absolute left-[13px] top-7 h-[calc(100%-18px)] w-px bg-[#DDE6EF]" />
                      )}

                      <div
                        className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor:
                            iconConfig.bg,
                          color: iconConfig.color,
                        }}
                      >
                        <Icon
                          size={16}
                          variant="Bold"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[12px] leading-4 text-[#304E70]">
                            {item.title}
                          </p>

                          <span className="shrink-0 text-[10px] text-[#8A9DB1]">
                            {item.time}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </PageLayout>
  );
};

export default Home;