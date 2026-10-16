import {
    ArrowDown2,
    Box,
    Calendar,
    Coin,
    DocumentText,
    ExportCurve,
    ShoppingCart,
    TickCircle,
    TruckFast,
} from 'iconsax-react';
import { useState } from 'react';

import { IMAGES } from '@/constants/images';

import Image from 'next/image';

const tabs = [
    'Tổng quan',
    'Đơn hàng',
    'Sản phẩm',
    'Giao hàng',
    'Công nợ',
];

const revenueData = [
    {
        date: '01/09/2026',
        label: '01/09',
        value: 3200000,
        x: 0,
        y: 118,
    },
    {
        date: '02/09/2026',
        label: '02/09',
        value: 4500000,
        x: 38,
        y: 107,
    },
    {
        date: '03/09/2026',
        label: '03/09',
        value: 5800000,
        x: 77,
        y: 98,
    },
    {
        date: '04/09/2026',
        label: '04/09',
        value: 7200000,
        x: 115,
        y: 85,
    },
    {
        date: '05/09/2026',
        label: '05/09',
        value: 9200000,
        x: 154,
        y: 72,
    },
    {
        date: '06/09/2026',
        label: '06/09',
        value: 6800000,
        x: 192,
        y: 92,
    },
    {
        date: '07/09/2026',
        label: '07/09',
        value: 8500000,
        x: 231,
        y: 78,
    },
    {
        date: '08/09/2026',
        label: '08/09',
        value: 5600000,
        x: 269,
        y: 101,
    },
    {
        date: '09/09/2026',
        label: '09/09',
        value: 4800000,
        x: 308,
        y: 110,
    },
    {
        date: '10/09/2026',
        label: '10/09',
        value: 8100000,
        x: 346,
        y: 82,
    },
    {
        date: '11/09/2026',
        label: '11/09',
        value: 12100000,
        x: 385,
        y: 50,
    },
    {
        date: '12/09/2026',
        label: '12/09',
        value: 16250000,
        x: 423,
        y: 25,
    },
    {
        date: '13/09/2026',
        label: '13/09',
        value: 9200000,
        x: 462,
        y: 75,
    },
    {
        date: '14/09/2026',
        label: '14/09',
        value: 7100000,
        x: 500,
        y: 88,
    },
    {
        date: '15/09/2026',
        label: '15/09',
        value: 10500000,
        x: 520,
        y: 65,
    },
];

const recentOrders = [
    {
        code: 'DH250916001',
        date: '16/09/2026',
        total: 3840000,
        status: 'Đã giao',
    },
    {
        code: 'DH250915030',
        date: '15/09/2026',
        total: 2150000,
        status: 'Đã giao',
    },
    {
        code: 'DH250914022',
        date: '14/09/2026',
        total: 4320000,
        status: 'Đã giao',
    },
    {
        code: 'DH250912018',
        date: '12/09/2026',
        total: 1680000,
        status: 'Đã giao',
    },
    {
        code: 'DH250910015',
        date: '10/09/2026',
        total: 5200000,
        status: 'Đã giao',
    },
];

const carriers = [
    {
        name: 'Giao Hàng Nhanh',
        short: 'GHN',
        orders: 28,
        rate: '50.0%',
    },
    {
        name: 'Viettel Post',
        short: 'viettel',
        orders: 12,
        rate: '21.4%',
    },
    {
        name: 'Nhất Tín Express',
        short: 'NTX',
        orders: 8,
        rate: '14.3%',
    },
    {
        name: 'J&T Express',
        short: 'J&T',
        orders: 6,
        rate: '10.7%',
    },
    {
        name: 'Khác',
        short: 'K',
        orders: 2,
        rate: '3.6%',
    },
];

const regions = [
    {
        name: 'TP. Hồ Chí Minh',
        orders: 18,
        rate: '32.1%',
    },
    {
        name: 'Hà Nội',
        orders: 10,
        rate: '17.9%',
    },
    {
        name: 'Bình Dương',
        orders: 8,
        rate: '14.3%',
    },
    {
        name: 'Đồng Nai',
        orders: 6,
        rate: '10.7%',
    },
    {
        name: 'Các tỉnh khác',
        orders: 14,
        rate: '25.0%',
    },
];

const topProducts = [
    {
        name: 'Lọc gió động cơ',
        value: 120,
        width: '100%',
    },
    {
        name: 'Lọc nhớt',
        value: 95,
        width: '79%',
    },
    {
        name: 'Lọc dầu',
        value: 80,
        width: '67%',
    },
    {
        name: 'Bugi',
        value: 65,
        width: '54%',
    },
    {
        name: 'Má phanh',
        value: 42,
        width: '35%',
    },
];

const ReportDashboard = () => {
    const [activeTab, setActiveTab] =
        useState('Tổng quan');

    return (
        <>
            {/* HERO */}
            <section className="relative min-h-[100px] overflow-hidden border-b border-[#E4EBF3] bg-[#EFF8FF]">
                <div className="absolute right-6 top-1/2 hidden h-[120px] w-[500px] -translate-y-1/2 xl:block">
                    <Image
                        src={IMAGES.dashboardBg}
                        alt="Viet Hung Auto"
                        fill
                        className="object-contain object-right"
                    />
                </div>

                <div className="absolute inset-0 bg-gradient-to-r from-[#F7FBFF] via-[#F7FBFF]/90 to-transparent" />

                <div className="relative z-10 flex min-h-[100px] items-center justify-between px-6 py-4">
                    <div>
                        <h1 className="text-[26px] font-bold leading-tight text-[#102A56]">
                            Báo cáo
                        </h1>

                        <p className="mt-1 text-[15px] text-[#536E8D]">
                            Tổng quan tình hình mua hàng và giao hàng của bạn tại Việt Hưng Auto.
                        </p>
                    </div>

                    <div className="hidden items-center gap-3 pr-[430px] xl:flex">
                        <button type="button" className="flex h-10 min-w-[255px] items-center justify-between rounded-md border border-[#D8E2ED] bg-white px-4 text-[12px] font-medium text-[#26486D]">
                            <div className="flex items-center gap-2">
                                <Calendar
                                    size={17}
                                    color="#315A92"
                                />

                                <span>01/09/2026</span>

                                <span className="text-[#94A3B8]">
                                    -
                                </span>

                                <span>16/09/2026</span>
                            </div>

                            <ArrowDown2 size={14} />
                        </button>

                        <button type="button" className="flex h-10 items-center gap-2 rounded-md border border-[#0875F5] bg-white px-5 text-[12px] font-medium text-[#0875F5] hover:bg-[#F4F9FF]">
                            <ExportCurve size={17} />

                            Xuất báo cáo
                        </button>
                    </div>
                </div>
            </section>

            <div className="p-3">
                {/* TABS */}
                <div className="mt-0 flex max-w-full overflow-x-auto">
                    {tabs.map(tab => (
                        <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={`h-10 min-w-[120px] border border-[#E8EEF4] px-5 text-[12px] font-medium transition ${activeTab === tab ? 'border-[#0875F5] bg-[#0875F5] text-white' : 'bg-white text-[#536F8E] hover:bg-[#F7FAFD]'}`}>
                            {tab}
                        </button>
                    ))}
                </div>

            {/* KPI */}
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-4">
                <KpiCard icon={<DocumentText size={25} />} title="Tổng đơn hàng" value="56" growth="12%" note="So với kỳ trước" />

                <KpiCard icon={<ShoppingCart size={25} />} title="Tổng số lượng" value="320" growth="8%" note="So với kỳ trước" />

                <KpiCard icon={<Coin size={25} />} title="Tổng giá trị đơn hàng" value="86.420.000 đ" growth="15%" note="So với kỳ trước" />

                <DeliveryCard />
            </div>

            {/* CHARTS */}
            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.3fr_1fr_1fr]">
                <RevenueChart />

                <OrderStatusChart />

                <TopProducts />
            </div>

            {/* TABLES */}
            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.25fr_1fr_1fr]">
                <RecentOrders />

                <CarrierTable />

                <RegionTable />
            </div>
            </div>
        </>
    );
};

const KpiCard = ({
    icon,
    title,
    value,
    growth,
    note,
}) => {
    return (
        <div className="flex min-h-[105px] items-center gap-4 rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-[#EAF4FF] text-[#0875F5]">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-[12px] text-[#6F839A]">
                    {title}
                </p>

                <p className="mt-0.5 truncate text-[21px] font-bold text-[#102A56]">
                    {value}
                </p>

                <p className="mt-1 text-[11px] font-semibold text-[#16B43B]">
                    ↑ {growth}
                </p>

                <p className="mt-0.5 text-xs text-[#91A1B3]">
                    {note}
                </p>
            </div>
        </div>
    );
};

const DeliveryCard = () => {
    return (
        <div className="flex min-h-[105px] items-center justify-between rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-[#EAF4FF] text-[#0875F5]">
                    <TruckFast size={25} />
                </div>

                <div>
                    <p className="text-[12px] text-[#6F839A]">
                        Đã giao hàng
                    </p>

                    <p className="mt-0.5 text-[21px] font-bold text-[#102A56]">
                        48
                    </p>

                    <p className="mt-1 text-[11px] font-semibold text-[#16B43B]">
                        ↑ 20%
                    </p>

                    <p className="mt-0.5 text-xs text-[#91A1B3]">
                        Tỷ lệ giao hàng: 85.7%
                    </p>
                </div>
            </div>

            <div className="relative flex size-[78px] items-center justify-center rounded-full" style={{ background: 'conic-gradient(#1687F8 0deg 308deg, #E7EEF6 308deg 360deg)' }}>
                <div className="flex size-[58px] items-center justify-center rounded-full bg-white text-[15px] font-bold text-[#143D76]">
                    85.7%
                </div>
            </div>
        </div>
    );
};

const RevenueChart = () => {
    const [activeIndex, setActiveIndex] =
        useState(11);

    const activePoint =
        revenueData[activeIndex];

    const linePoints = revenueData
        .map(item => `${item.x},${item.y}`)
        .join(' ');

    const areaPath = `M ${revenueData[0].x},${revenueData[0].y} ${revenueData
        .slice(1)
        .map(
            item =>
                `L ${item.x},${item.y}`
        )
        .join(' ')} L 520,145 L 0,145 Z`;

    const tooltipLeft = Math.min(
        Math.max(
            (activePoint.x / 520) * 100,
            12
        ),
        82
    );

    const tooltipTop = Math.max(
        (activePoint.y / 150) * 100 - 22,
        0
    );

    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">
                        Doanh số theo thời gian
                    </h3>

                    <p className="mt-1 text-xs text-[#8193A7]">
                        Triệu (VND)
                    </p>
                </div>

                <button type="button" className="flex h-8 items-center gap-3 rounded-md border border-[#DCE5EE] px-3 text-xs font-medium text-[#466481]">
                    Theo ngày

                    <ArrowDown2 size={12} />
                </button>
            </div>

            <div className="relative mt-2 h-[170px]">
                {/* GRID */}
                <div className="absolute inset-x-0 top-0 flex h-[140px] flex-col justify-between">
                    {[20, 15, 10, 5, 0].map(
                        item => (
                            <div key={item} className="flex items-center">
                                <span className="w-7 shrink-0 text-[9px] text-[#91A2B4]">
                                    {item}
                                </span>

                                <span className="h-px flex-1 bg-[#EDF2F7]" />
                            </div>
                        )
                    )}
                </div>

                {/* CHART */}
                <div className="absolute bottom-[22px] left-7 right-0 top-0">
                    <svg viewBox="0 0 520 150" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                        <defs>
                            <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#1687F8" stopOpacity="0.20" />

                                <stop offset="100%" stopColor="#1687F8" stopOpacity="0.02" />
                            </linearGradient>
                        </defs>

                        {/* AREA */}
                        <path d={areaPath} fill="url(#revenueArea)" />

                        {/* LINE */}
                        <polyline points={linePoints} fill="none" stroke="#1687F8" strokeWidth="2" vectorEffect="non-scaling-stroke" />

                        {/* ACTIVE LINE */}
                        <line x1={activePoint.x} y1={activePoint.y} x2={activePoint.x} y2="145" stroke="#1687F8" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" vectorEffect="non-scaling-stroke" />

                        {/* POINTS */}
                        {revenueData.map(
                            (item, index) => (
                                <g key={item.date}>
                                    <circle cx={item.x} cy={item.y} r="14" fill="transparent" className="cursor-pointer" onMouseEnter={() => setActiveIndex(index)} />

                                    <circle cx={item.x} cy={item.y} r={activeIndex === index ? 4.5 : 3} fill="#FFFFFF" stroke="#1687F8" strokeWidth={activeIndex === index ? 3 : 2} className="pointer-events-none" vectorEffect="non-scaling-stroke" />
                                </g>
                            )
                        )}
                    </svg>

                    {/* TOOLTIP */}
                    <div className="pointer-events-none absolute z-20 min-w-[145px] -translate-x-1/2 rounded-md border border-[#D8E3EF] bg-white px-3 py-2 shadow-[0_4px_12px_rgba(16,42,86,0.12)] transition-all duration-150" style={{ left: `${tooltipLeft}%`, top: `${tooltipTop}%` }}>
                        <p className="text-[9px] text-[#63809E]">
                            {activePoint.date}
                        </p>

                        <p className="mt-0.5 whitespace-nowrap text-xs font-medium text-[#264B78]">
                            Doanh số:{' '}
                            {activePoint.value.toLocaleString(
                                'vi-VN'
                            )}{' '}
                            đ
                        </p>
                    </div>
                </div>

                {/* X AXIS */}
                <div className="absolute bottom-0 left-7 right-0 flex justify-between text-[9px] text-[#8295A9]">
                    {revenueData
                        .filter(
                            (_, index) =>
                                index % 2 === 0
                        )
                        .map(item => (
                            <span key={item.date}>
                                {item.label}
                            </span>
                        ))}
                </div>
            </div>
        </div>
    );
};

const OrderStatusChart = () => {
    const statuses = [
        {
            label: 'Đã giao',
            value: '48 (85.7%)',
            color: '#42CE82',
        },
        {
            label: 'Đang giao',
            value: '5 (8.9%)',
            color: '#328CF6',
        },
        {
            label: 'Chờ giao',
            value: '2 (3.6%)',
            color: '#F6C72F',
        },
        {
            label: 'Đã hủy',
            value: '1 (1.8%)',
            color: '#F04438',
        },
    ];

    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">
                Tỷ lệ đơn hàng theo trạng thái
            </h3>

            <div className="mt-4 flex items-center justify-center gap-5">
                <div className="relative flex size-[145px] shrink-0 items-center justify-center rounded-full" style={{ background: 'conic-gradient(#42CE82 0deg 308deg, #328CF6 308deg 340deg, #F6C72F 340deg 353deg, #F04438 353deg 360deg)' }}>
                    <div className="flex size-[90px] flex-col items-center justify-center rounded-full bg-white">
                        <span className="text-[22px] font-bold text-[#173A69]">
                            56
                        </span>

                        <span className="text-[11px] text-[#526E8A]">
                            đơn hàng
                        </span>
                    </div>
                </div>

                <div className="space-y-3">
                    {statuses.map(status => (
                        <div key={status.label} className="flex items-center gap-2 text-xs">
                            <span className="size-2 rounded-full" style={{ backgroundColor: status.color }} />

                            <span className="min-w-[52px] text-[#526E8A]">
                                {status.label}
                            </span>

                            <span className="font-medium text-[#315A92]">
                                {status.value}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const TopProducts = () => {
    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">
                    Top 5 sản phẩm bán chạy
                </h3>

                <button type="button" className="flex h-8 items-center gap-3 rounded-md border border-[#DCE5EE] px-3 text-xs font-medium text-[#466481]">
                    Theo số lượng

                    <ArrowDown2 size={12} />
                </button>
            </div>

            <div className="mt-4 space-y-4">
                {topProducts.map(
                    (product, index) => (
                        <div key={product.name} className="grid grid-cols-[30px_95px_1fr_30px] items-center gap-2">
                            <div className="flex size-7 items-center justify-center rounded bg-[#F4F6F8]">
                                <Box
                                    size={16}
                                    color={
                                        index === 3
                                            ? '#6F5A4B'
                                            : '#806844'
                                    }
                                />
                            </div>

                            <p className="truncate text-xs text-[#315A92]">
                                {product.name}
                            </p>

                            <div className="h-3 overflow-hidden rounded-full bg-[#EDF2F7]">
                                <div className="h-full rounded-full bg-[#3D9CF5]" style={{ width: product.width }} />
                            </div>

                            <span className="text-right text-xs font-medium text-[#315A92]">
                                {product.value}
                            </span>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

const RecentOrders = () => {
    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">
                    Đơn hàng gần đây
                </h3>

                <button type="button" className="text-xs font-medium text-[#0875F5]">
                    Xem tất cả
                </button>
            </div>

            <table className="mt-3 w-full table-fixed border-collapse text-left">
                <colgroup>
                    <col className="w-[24%]" />

                    <col className="w-[18%]" />

                    <col className="w-[30%]" />

                    <col className="w-[28%]" />
                </colgroup>

                <thead>
                    <tr className="h-8 bg-[#F5F8FB] text-xs font-medium text-[#536F8E]">
                        <th className="px-3">
                            Mã đơn hàng
                        </th>

                        <th className="px-3">
                            Ngày đặt
                        </th>

                        <th className="px-3 text-right">
                            Tổng tiền (VNĐ)
                        </th>

                        <th className="px-3">
                            Trạng thái
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {recentOrders.map(order => (
                        <tr key={order.code} className="h-9 border-b border-[#EDF1F5] text-xs text-[#315A92]">
                            <td className="px-3 font-medium">
                                {order.code}
                            </td>

                            <td className="px-3">
                                {order.date}
                            </td>

                            <td className="px-3 text-right">
                                {order.total.toLocaleString(
                                    'vi-VN'
                                )}
                            </td>

                            <td className="px-3">
                                <span className="inline-flex items-center gap-1 text-[#16A34A]">
                                    <TickCircle
                                        size={12}
                                        variant="Bold"
                                    />

                                    {order.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const CarrierTable = () => {
    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">
                    Đơn vị vận chuyển
                </h3>

                <button type="button" className="text-xs font-medium text-[#0875F5]">
                    Xem tất cả
                </button>
            </div>

            <table className="mt-3 w-full text-left">
                <thead>
                    <tr className="h-8 bg-[#F5F8FB] text-xs font-medium text-[#536F8E]">
                        <th className="px-3">
                            Đơn vị vận chuyển
                        </th>

                        <th className="px-3 text-center">
                            Số đơn
                        </th>

                        <th className="px-3 text-right">
                            Tỷ lệ
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {carriers.map(carrier => (
                        <tr key={carrier.name} className="h-9 border-b border-[#EDF1F5] text-xs text-[#315A92]">
                            <td className="px-3">
                                <div className="flex items-center gap-2">
                                    <span className="min-w-[30px] font-bold text-[#0875F5]">
                                        {carrier.short}
                                    </span>

                                    <span>
                                        {carrier.name}
                                    </span>
                                </div>
                            </td>

                            <td className="px-3 text-center font-medium">
                                {carrier.orders}
                            </td>

                            <td className="px-3 text-right font-medium">
                                {carrier.rate}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const RegionTable = () => {
    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">
                    Khu vực giao hàng
                </h3>

                <button type="button" className="text-xs font-medium text-[#0875F5]">
                    Xem tất cả
                </button>
            </div>

            <table className="mt-3 w-full text-left">
                <thead>
                    <tr className="h-8 bg-[#F5F8FB] text-xs font-medium text-[#536F8E]">
                        <th className="px-3">
                            Tỉnh/Thành phố
                        </th>

                        <th className="px-3 text-center">
                            Số đơn
                        </th>

                        <th className="px-3 text-right">
                            Tỷ lệ
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {regions.map(region => (
                        <tr key={region.name} className="h-9 border-b border-[#EDF1F5] text-xs text-[#315A92]">
                            <td className="px-3 font-medium">
                                {region.name}
                            </td>

                            <td className="px-3 text-center">
                                {region.orders}
                            </td>

                            <td className="px-3 text-right">
                                {region.rate}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ReportDashboard;