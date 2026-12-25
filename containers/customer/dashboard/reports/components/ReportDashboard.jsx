import {
    Box,
    Calendar,
    Coin,
    DocumentText,
    ShoppingCart,
    TruckFast,
} from 'iconsax-react';
import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx-js-style';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import ExcelIcon from '@/components/icons/common/Excel';
import DateToDateReport from '@/components/UI/filterComponents/dateTodateReport';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import { IMAGES } from '@/constants/images';
import { ComboBarLineChart, GroupedBarChart, StackedBarChart } from './ReportCharts';
import { DeliveriesReportTable, OrdersReportTable, ProductsReportTable } from './ReportTables';

const GROUP_BY_OPTIONS = [
    { value: 'day', label: 'Theo ngày' },
    { value: 'week', label: 'Theo tuần' },
    { value: 'month', label: 'Theo tháng' },
];

const TOP_SORT_OPTIONS = [
    { value: 'quantity', label: 'Theo số lượng' },
    { value: 'amount', label: 'Theo giá trị' },
];

import Image from 'next/image';

const tabs = [
    { key: 'overview', label: 'Tổng quan' },
    { key: 'orders', label: 'Đơn hàng' },
    { key: 'products', label: 'Sản phẩm' },
    { key: 'deliveries', label: 'Giao hàng' },
];

const toDateInput = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const toNumber = value => Number(String(value ?? 0).replace(/[^\d.-]/g, '')) || 0;
const formatNumber = value => toNumber(value).toLocaleString('vi-VN');
const getMetric = (cards, key) => {
    const card = cards?.[key] ?? (Array.isArray(cards) ? cards.find(item => item.key === key || item.id === key) : null);
    return typeof card === 'object' && card !== null
        ? { value: card.formatted_value ?? card.value_formatted ?? card.value ?? card.total ?? 0, growth: card.growth_percent ?? card.growth }
        : { value: card ?? 0 };
};

const ReportDashboard = () => {
    const today = useMemo(() => new Date(), []);
    const [activeTab, setActiveTab] = useState('overview');
    const [fromDate, setFromDate] = useState(() => {
        const from = new Date(today);
        from.setDate(from.getDate() - 29);
        return toDateInput(from);
    });
    const [toDate, setToDate] = useState(() => toDateInput(today));
    const [groupBy, setGroupBy] = useState('day');
    const [topSort, setTopSort] = useState('quantity');
    const [orderStatus, setOrderStatus] = useState('all');
    const [orderSearch, setOrderSearch] = useState('');
    const [orderPage, setOrderPage] = useState(1);
    const [productCategory, setProductCategory] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [productPage, setProductPage] = useState(1);
    const [deliveryTimeliness, setDeliveryTimeliness] = useState('all');
    const [deliverySearch, setDeliverySearch] = useState('');
    const [deliveryPage, setDeliveryPage] = useState(1);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingScope, setLoadingScope] = useState('all'); // 'all' | 'chart' | 'top_products' | 'table'
    const [error, setError] = useState('');
    const [exporting, setExporting] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    const LIMIT = 10;

    useEffect(() => {
        let isCurrent = true;
        const params = { from_date: fromDate, to_date: toDate };
        const request = activeTab === 'overview'
            ? apiCustomer.apiClientReportOverview({ ...params, group_by: groupBy, top_sort: topSort })
            : activeTab === 'orders'
                ? apiCustomer.apiClientReportOrders({
                    ...params,
                    group_by: groupBy,
                    status: orderStatus,
                    search: orderSearch.trim() || undefined,
                    page: orderPage,
                    limit: LIMIT,
                })
                : activeTab === 'products'
                    ? apiCustomer.apiClientReportProducts({
                        ...params,
                        sort_by: topSort,
                        category_id: productCategory || undefined,
                        search: productSearch.trim() || undefined,
                        page: productPage,
                        limit: LIMIT,
                    })
                    : apiCustomer.apiClientReportDeliveries({
                        ...params,
                        group_by: groupBy,
                        timeliness: deliveryTimeliness,
                        search: deliverySearch.trim() || undefined,
                        page: deliveryPage,
                        limit: LIMIT,
                    });

        setLoading(true);
        setError('');
        request.then(response => {
            if (isCurrent) setReport(response?.data ?? response ?? {});
        }).catch(requestError => {
            if (isCurrent) {
                setReport(null);
                setError(requestError?.response?.data?.message || requestError?.message || 'Không thể tải dữ liệu báo cáo.');
            }
        }).finally(() => {
            if (isCurrent) {
                setLoading(false);
                setLoadingScope('all');
            }
        });

        return () => { isCurrent = false; };
    }, [
        activeTab,
        fromDate,
        toDate,
        groupBy,
        topSort,
        orderStatus,
        orderSearch,
        orderPage,
        productCategory,
        productSearch,
        productPage,
        deliveryTimeliness,
        deliverySearch,
        deliveryPage,
        reloadKey,
    ]);

    const exportReport = async () => {
        setExporting(true);
        setError('');
        try {
            const response = await apiCustomer.apiClientExportReport({ tab: activeTab, from_date: fromDate, to_date: toDate });
            const rawText = response instanceof Blob ? await response.text() : typeof response === 'string' ? response : '';
            const cleanText = rawText.replace(/^\uFEFF/, '');
            const parsedWb = XLSX.read(cleanText, { type: 'string', raw: true });
            const firstSheet = parsedWb.Sheets[parsedWb.SheetNames[0]];
            const aoaRaw = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });

            const borderStyle = {
                top: { style: 'thin', color: { rgb: 'D9D9D9' } },
                bottom: { style: 'thin', color: { rgb: 'D9D9D9' } },
                left: { style: 'thin', color: { rgb: 'D9D9D9' } },
                right: { style: 'thin', color: { rgb: 'D9D9D9' } },
            };
            const headerStyle = {
                fill: { fgColor: { rgb: 'C7DFFB' } },
                font: { bold: true, color: { rgb: '000000' } },
                alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
                border: borderStyle,
            };
            const textStyle = {
                alignment: { horizontal: 'left', vertical: 'center', wrapText: true },
                border: borderStyle,
            };
            const numberStyle = {
                alignment: { horizontal: 'right', vertical: 'center' },
                numFmt: '#,##0.##',
                border: borderStyle,
            };

            const colCount = aoaRaw.reduce((max, row) => Math.max(max, row.length), 0);
            const colWidths = Array(colCount).fill(12);

            const styledAoa = aoaRaw.map((row, rowIdx) =>
                Array.from({ length: colCount }, (_, colIdx) => {
                    const rawVal = row[colIdx] ?? '';
                    const strVal = String(rawVal);
                    if (strVal.length + 4 > colWidths[colIdx]) {
                        colWidths[colIdx] = Math.min(40, strVal.length + 4);
                    }
                    if (rowIdx === 0) {
                        return { v: strVal, t: 's', s: headerStyle };
                    }
                    const trimmed = strVal.trim();
                    const isNum = trimmed !== '' && !isNaN(Number(trimmed)) && /^-?\d+(\.\d+)?$/.test(trimmed);
                    if (isNum) {
                        return { v: Number(trimmed), t: 'n', s: numberStyle };
                    }
                    return { v: strVal, t: 's', s: textStyle };
                })
            );

            const ws = XLSX.utils.aoa_to_sheet(styledAoa);
            ws['!cols'] = colWidths.map(wch => ({ wch }));
            ws['!rows'] = styledAoa.map((_, idx) => ({ hpt: idx === 0 ? 28 : 22 }));

            const wb = XLSX.utils.book_new();
            const tabLabel = tabs.find(t => t.key === activeTab)?.label || 'Báo cáo';
            XLSX.utils.book_append_sheet(wb, ws, tabLabel.slice(0, 31));
            XLSX.writeFile(wb, `bao-cao-${activeTab}-${fromDate}-${toDate}.xlsx`);
        } catch (requestError) {
            setError(requestError?.response?.data?.message || requestError?.message || 'Không thể xuất báo cáo.');
        } finally {
            setExporting(false);
        }
    };

    const kpiCards = report?.kpi_cards || {};
    const metrics = activeTab === 'overview'
        ? [['total_orders', 'Tổng đơn hàng', <DocumentText size={25} />], ['total_quantity', 'Tổng số lượng', <ShoppingCart size={25} />], ['total_amount', 'Tổng giá trị đơn hàng', <Coin size={25} />], ['delivered_orders', 'Đã giao hàng', <TruckFast size={25} />]]
        : activeTab === 'orders'
            ? [['total_orders', 'Tổng đơn hàng', <DocumentText size={25} />], ['total_amount', 'Tổng giá trị đơn hàng', <Coin size={25} />], ['avg_order_value', 'Giá trị TB / đơn', <ShoppingCart size={25} />], ['in_progress_orders', 'Đơn đang xử lý', <TruckFast size={25} />]]
            : activeTab === 'products'
                ? [['unique_products', 'Mã sản phẩm đã mua', <Box size={25} />], ['total_quantity_ordered', 'Tổng SL đặt', <ShoppingCart size={25} />], ['total_quantity_delivered', 'Tổng SL đã nhận', <TruckFast size={25} />], ['total_amount', 'Tổng giá trị hàng hóa', <Coin size={25} />]]
                : [['total_deliveries', 'Tổng phiếu giao', <DocumentText size={25} />], ['total_quantity_delivered', 'Tổng SL đã giao', <ShoppingCart size={25} />], ['on_time_rate_percent', 'Tỷ lệ đúng hạn', <TruckFast size={25} />], ['late_deliveries', 'Phiếu giao trễ', <Calendar size={25} />]];

    const revenueChart = activeTab === 'overview' ? report?.revenue_chart : activeTab === 'orders' ? report?.orders_trend_chart : activeTab === 'deliveries' ? report?.delivery_volume_chart : report?.top_products_chart;
    const statusChart = activeTab === 'deliveries' ? report?.timeliness_chart : report?.order_status_chart;
    const productsChart = report?.top_products_chart;

    return (
        <>
            {/* HERO */}
            <section className="relative z-[999] min-h-[100px] overflow-visible border-b border-[#E4EBF3] bg-[#EFF8FF]">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute right-6 top-1/2 hidden h-[120px] w-[500px] -translate-y-1/2 xl:block">
                        <Image
                            src={IMAGES.dashboardBg}
                            alt="Viet Hung Auto"
                            fill
                            className="object-contain object-right"
                        />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-r from-[#F7FBFF] via-[#F7FBFF]/90 to-transparent" />
                </div>

                <div className="relative z-10 flex min-h-[100px] items-center justify-between px-6 py-4">
                    <div>
                        <h1 className="text-[26px] font-bold leading-tight text-[#102A56]">
                            Báo cáo
                        </h1>

                        <p className="mt-1 text-[15px] text-[#536E8D]">
                            Tổng quan tình hình mua hàng và giao hàng của bạn tại Việt Hưng Auto.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 xl:pr-[390px]">
                        <DateToDateReport
                            placeholder='dd/mm/yyyy - dd/mm/yyyy'
                            value={{
                                startDate: fromDate || undefined,
                                endDate: toDate || undefined,
                            }}
                            onChange={val => {
                                if (val?.startDate && val?.endDate) {
                                    setFromDate(val.startDate);
                                    setToDate(val.endDate);
                                }
                            }}
                            className='w-[310px] !h-10 bg-white'
                        />

                        <button
                            type="button"
                            onClick={exportReport}
                            disabled={exporting}
                            className="flex h-10 items-center space-x-2 rounded-lg border border-blue-fmrp bg-white px-4 text-blue-fmrp transition hover:bg-primary-07 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <ExcelIcon className="size-4 text-blue-fmrp" />
                            <span className="whitespace-nowrap responsive-text-sm font-medium">
                                {exporting ? 'Đang xuất…' : 'Xuất Excel'}
                            </span>
                        </button>
                    </div>
                </div>
            </section>

            <div className="p-3">
                {/* TABS */}
                <div className="mt-0 flex max-w-full overflow-x-auto">
                    {tabs.map(tab => (
                        <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)} className={`h-10 min-w-[120px] border border-[#E8EEF4] px-5 text-[12px] font-medium transition ${activeTab === tab.key ? 'border-[#0875F5] bg-[#0875F5] text-white' : 'bg-white text-[#536F8E] hover:bg-[#F7FAFD]'}`}>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {error && <div role="alert" className="mt-3 flex items-center justify-between rounded-md bg-red-50 px-4 py-3 text-sm text-red-700"><span>{error}</span><button type="button" onClick={() => setReloadKey(value => value + 1)} className="font-semibold underline">Thử tải lại</button></div>}
                {loading && loadingScope === 'all' && (
                    <div className="mt-3 rounded-lg border border-[#E3EAF2] bg-white p-8 flex items-center justify-center">
                        <Loading className="h-48" color="#0f4f9e" />
                    </div>
                )}

                {/* KPI */}
                {!(loading && loadingScope === 'all') && report && <>
                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-4">
                        {metrics.map(([key, title, icon]) => {
                            const metric = getMetric(kpiCards, key);
                            const value = typeof metric.value === 'number' ? formatNumber(metric.value) : metric.value;
                            return <KpiCard key={key} icon={icon} title={title} value={value} growth={metric.growth} note="So với kỳ trước" />;
                        })}
                    </div>

                    {/* CHARTS & TABLES BY TAB */}
                    {activeTab === 'overview' && (
                        <>
                            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.3fr_1fr_1fr]">
                                <RevenueChart
                                    chart={report?.revenue_chart}
                                    title="Doanh số theo thời gian"
                                    groupBy={groupBy}
                                    loading={loading && loadingScope === 'chart'}
                                    onGroupByChange={val => {
                                        setLoadingScope('chart');
                                        setGroupBy(val);
                                    }}
                                />

                                <OrderStatusChart chart={report?.order_status_chart} title="Tỷ lệ đơn hàng theo trạng thái" />

                                <TopProducts
                                    chart={report?.top_products_chart}
                                    sort={topSort}
                                    loading={loading && loadingScope === 'top_products'}
                                    onSortChange={val => {
                                        setLoadingScope('top_products');
                                        setTopSort(val);
                                    }}
                                />
                            </div>

                            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.4fr_1fr_1fr]">
                                <RecentOrders orders={report.recent_orders || []} />
                                <CategoryTable items={report.category_breakdown?.items || []} />
                                <PaymentSummary summary={report.payment_summary} />
                            </div>
                        </>
                    )}

                    {activeTab === 'orders' && (
                        <>
                            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.4fr_1fr_1fr]">
                                <ComboBarLineChart
                                    chart={report?.orders_trend_chart}
                                    title="Xu hướng đơn hàng"
                                    groupBy={groupBy}
                                    groupByOptions={GROUP_BY_OPTIONS}
                                    loading={loading && loadingScope === 'chart'}
                                    onGroupByChange={val => {
                                        setLoadingScope('chart');
                                        setGroupBy(val);
                                    }}
                                />
                                <OrderStatusChart chart={report?.order_status_chart} title="Trạng thái đơn hàng" />
                                <OrderStatusChart chart={report?.payment_status_chart} title="Tình trạng thanh toán" />
                            </div>

                            <div className="mt-3">
                                <OrdersReportTable
                                    tableData={report?.orders_table}
                                    loading={loading && loadingScope === 'table'}
                                    search={orderSearch}
                                    onSearchChange={val => {
                                        setLoadingScope('table');
                                        setOrderSearch(val);
                                        setOrderPage(1);
                                    }}
                                    status={orderStatus}
                                    onStatusChange={val => {
                                        setLoadingScope('table');
                                        setOrderStatus(val);
                                        setOrderPage(1);
                                    }}
                                    page={orderPage}
                                    limit={LIMIT}
                                    onPageChange={p => {
                                        setLoadingScope('table');
                                        setOrderPage(p);
                                    }}
                                />
                            </div>
                        </>
                    )}

                    {activeTab === 'products' && (
                        <>
                            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.3fr_1fr]">
                                <TopProducts
                                    chart={report?.top_products_chart}
                                    sort={topSort}
                                    loading={loading && loadingScope === 'top_products'}
                                    onSortChange={val => {
                                        setLoadingScope('top_products');
                                        setTopSort(val);
                                        setProductPage(1);
                                    }}
                                />
                                <OrderStatusChart chart={report?.category_chart} title="Tỷ trọng theo danh mục sản phẩm" />
                            </div>

                            <div className="mt-3">
                                <GroupedBarChart chart={report?.ordered_vs_delivered_chart} title="So sánh SL đặt & SL đã giao (Top 8 SP)" />
                            </div>

                            <div className="mt-3">
                                <ProductsReportTable
                                    tableData={report?.products_table}
                                    categoryOptions={(report?.category_chart?.items || []).map(c => ({
                                        value: c.category_id ?? c.id ?? '',
                                        label: c.category_name || c.label || '',
                                    })).filter(c => c.value !== '')}
                                    loading={loading && loadingScope === 'table'}
                                    search={productSearch}
                                    onSearchChange={val => {
                                        setLoadingScope('table');
                                        setProductSearch(val);
                                        setProductPage(1);
                                    }}
                                    categoryId={productCategory}
                                    onCategoryChange={val => {
                                        setLoadingScope('table');
                                        setProductCategory(val);
                                        setProductPage(1);
                                    }}
                                    sortBy={topSort}
                                    sortOptions={TOP_SORT_OPTIONS}
                                    onSortChange={val => {
                                        setLoadingScope('table');
                                        setTopSort(val);
                                        setProductPage(1);
                                    }}
                                    page={productPage}
                                    limit={LIMIT}
                                    onPageChange={p => {
                                        setLoadingScope('table');
                                        setProductPage(p);
                                    }}
                                />
                            </div>
                        </>
                    )}

                    {activeTab === 'deliveries' && (
                        <>
                            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.4fr_1fr]">
                                <StackedBarChart
                                    chart={report?.delivery_performance_chart}
                                    title="Hiệu suất giao hàng"
                                    groupBy={groupBy}
                                    groupByOptions={GROUP_BY_OPTIONS}
                                    loading={loading && loadingScope === 'chart'}
                                    onGroupByChange={val => {
                                        setLoadingScope('chart');
                                        setGroupBy(val);
                                    }}
                                />
                                <OrderStatusChart chart={report?.timeliness_chart} title="Tình trạng giao hàng" />
                            </div>

                            <div className="mt-3">
                                <RevenueChart
                                    chart={report?.delivery_volume_chart}
                                    title="Sản lượng giao hàng"
                                    mode="volume"
                                    groupBy={groupBy}
                                    loading={loading && loadingScope === 'chart'}
                                    onGroupByChange={val => {
                                        setLoadingScope('chart');
                                        setGroupBy(val);
                                    }}
                                />
                            </div>

                            <div className="mt-3">
                                <DeliveriesReportTable
                                    tableData={report?.deliveries_table}
                                    loading={loading && loadingScope === 'table'}
                                    search={deliverySearch}
                                    onSearchChange={val => {
                                        setLoadingScope('table');
                                        setDeliverySearch(val);
                                        setDeliveryPage(1);
                                    }}
                                    timeliness={deliveryTimeliness}
                                    onTimelinessChange={val => {
                                        setLoadingScope('table');
                                        setDeliveryTimeliness(val);
                                        setDeliveryPage(1);
                                    }}
                                    page={deliveryPage}
                                    limit={LIMIT}
                                    onPageChange={p => {
                                        setLoadingScope('table');
                                        setDeliveryPage(p);
                                    }}
                                />
                            </div>
                        </>
                    )}
                </>}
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

                {growth !== undefined && growth !== null && <p className="mt-1 text-[11px] font-semibold text-[#16B43B]">{Number(growth) > 0 ? '↑ ' : ''}{growth}%</p>}
                {note && <p className="mt-0.5 text-xs text-[#91A1B3]">{note}</p>}
            </div>
        </div>
    );
};

const RevenueChart = ({ chart, title, mode = 'revenue', groupBy, loading = false, onGroupByChange }) => {
    const [activeIndex, setActiveIndex] = useState(null);
    const points = Array.isArray(chart?.points) ? chart.points : [];
    const values = points.map(point =>
        mode === 'volume' ? toNumber(point.quantity) : toNumber(point.amount ?? point.quantity ?? point.order_count)
    );
    const rawMax = Math.max(0, ...values);
    const maxVal = rawMax > 0 ? rawMax : 1;

    // Chọn scale Y dễ đọc (4 khoảng = 5 mốc)
    const tickCount = 4;
    const stepRaw = maxVal / tickCount;
    const magnitude = Math.pow(10, Math.floor(Math.log10(stepRaw || 1)));
    const niceStep = Math.ceil(stepRaw / magnitude) * magnitude || 1;
    const axisMax = niceStep * tickCount;
    const yTicks = Array.from({ length: tickCount + 1 }, (_, i) => axisMax - i * niceStep);

    const chartWidth = 520;
    const chartHeight = 145;
    const plotPoints = points.map((point, index) => {
        const x = points.length <= 1 ? chartWidth / 2 : (index / (points.length - 1)) * chartWidth;
        const y = chartHeight - (values[index] / axisMax) * (chartHeight - 15);
        return {
            ...point,
            value: values[index],
            x,
            y,
            displayDate: point.full_date || point.date || point.label,
        };
    });

    const safeActiveIndex =
        activeIndex !== null && activeIndex < plotPoints.length
            ? activeIndex
            : plotPoints.length > 0
                ? plotPoints.length - 1
                : null;
    const activePoint = safeActiveIndex !== null ? plotPoints[safeActiveIndex] : null;

    const linePoints = plotPoints.map(item => `${item.x},${item.y}`).join(' ');
    const areaPath = plotPoints.length
        ? `M ${plotPoints[0].x},${plotPoints[0].y} ${plotPoints
            .slice(1)
            .map(item => `L ${item.x},${item.y}`)
            .join(' ')} L ${plotPoints[plotPoints.length - 1].x},${chartHeight} L ${plotPoints[0].x},${chartHeight} Z`
        : '';

    const tooltipLeft = activePoint
        ? Math.min(Math.max((activePoint.x / chartWidth) * 100, 12), 82)
        : 50;
    const tooltipTop = activePoint ? Math.max((activePoint.y / 150) * 100 - 26, 0) : 0;

    const formatAxisTick = val => {
        if (val >= 1000000) return `${formatNumber(+(val / 1000000).toFixed(1))}M`;
        if (val >= 1000) return `${formatNumber(+(val / 1000).toFixed(0))}k`;
        return formatNumber(val);
    };

    const xLabelStep = plotPoints.length > 10 ? Math.ceil(plotPoints.length / 8) : 1;

    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">{title}</h3>
                    <p className="mt-1 text-xs text-[#8193A7]">{mode === 'volume' ? chart?.unit || 'Số lượng' : chart?.unit || 'VND'}</p>
                </div>
                <SelectComponent
                    options={GROUP_BY_OPTIONS}
                    value={GROUP_BY_OPTIONS.find(o => o.value === groupBy) || GROUP_BY_OPTIONS[0]}
                    onChange={selected => onGroupByChange(selected?.value || 'day')}
                    isClearable={false}
                    className="!min-w-[130px]"
                    styles={{
                        control: base => ({ ...base, minHeight: 34, height: 34, borderRadius: '8px', cursor: 'pointer' }),
                        option: base => ({ ...base, cursor: 'pointer' }),
                    }}
                />
            </div>
            {loading ? (
                <div className="mt-2 flex h-[170px] items-center justify-center">
                    <Loading className="h-32" color="#0f4f9e" />
                </div>
            ) : plotPoints.length ? (
                <div className="relative mt-2 h-[170px]">
                    {/* GRID */}
                    <div className="absolute inset-x-0 top-0 flex h-[145px] flex-col justify-between">
                        {yTicks.map((tick, idx) => (
                            <div key={idx} className="flex items-center">
                                <span className="w-9 shrink-0 text-[9px] text-[#91A2B4]">
                                    {formatAxisTick(tick)}
                                </span>
                                <span className="h-px flex-1 bg-[#EDF2F7]" />
                            </div>
                        ))}
                    </div>

                    {/* CHART */}
                    <div className="absolute bottom-[22px] left-9 right-0 top-0">
                        <svg
                            viewBox={`0 0 ${chartWidth} 150`}
                            preserveAspectRatio="none"
                            className="h-full w-full overflow-visible"
                        >
                            <defs>
                                <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#1687F8" stopOpacity="0.20" />
                                    <stop offset="100%" stopColor="#1687F8" stopOpacity="0.02" />
                                </linearGradient>
                            </defs>

                            {/* AREA */}
                            {plotPoints.length > 1 && <path d={areaPath} fill="url(#revenueArea)" />}

                            {/* LINE */}
                            {plotPoints.length > 1 && (
                                <polyline
                                    points={linePoints}
                                    fill="none"
                                    stroke="#1687F8"
                                    strokeWidth="2"
                                    vectorEffect="non-scaling-stroke"
                                />
                            )}

                            {/* ACTIVE LINE */}
                            {activePoint && (
                                <line
                                    x1={activePoint.x}
                                    y1={activePoint.y}
                                    x2={activePoint.x}
                                    y2={chartHeight}
                                    stroke="#1687F8"
                                    strokeWidth="1"
                                    strokeDasharray="3 3"
                                    opacity="0.35"
                                    vectorEffect="non-scaling-stroke"
                                />
                            )}

                            {/* POINTS */}
                            {plotPoints.map((item, index) => (
                                <g key={`${item.displayDate}-${index}`}>
                                    <circle
                                        cx={item.x}
                                        cy={item.y}
                                        r="14"
                                        fill="transparent"
                                        className="cursor-pointer"
                                        onMouseEnter={() => setActiveIndex(index)}
                                    />
                                    <circle
                                        cx={item.x}
                                        cy={item.y}
                                        r={safeActiveIndex === index ? 4.5 : 3}
                                        fill="#FFFFFF"
                                        stroke="#1687F8"
                                        strokeWidth={safeActiveIndex === index ? 3 : 2}
                                        className="pointer-events-none"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                </g>
                            ))}
                        </svg>

                        {/* TOOLTIP */}
                        {activePoint && (
                            <div
                                className="pointer-events-none absolute z-20 min-w-[145px] -translate-x-1/2 rounded-md border border-[#D8E3EF] bg-white px-3 py-2 shadow-[0_4px_12px_rgba(16,42,86,0.12)] transition-all duration-150"
                                style={{ left: `${tooltipLeft}%`, top: `${tooltipTop}%` }}
                            >
                                <p className="text-[9px] text-[#63809E]">{activePoint.displayDate}</p>
                                {mode === 'volume' ? (
                                    <>
                                        <p className="mt-0.5 whitespace-nowrap text-xs font-medium text-[#264B78]">
                                            SL giao: {formatNumber(activePoint.value)}
                                        </p>
                                        {activePoint.delivery_count !== undefined && (
                                            <p className="whitespace-nowrap text-[11px] text-[#6F839A]">
                                                Số phiếu: {formatNumber(activePoint.delivery_count)}
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <p className="mt-0.5 whitespace-nowrap text-xs font-medium text-[#264B78]">
                                        Doanh số: {formatNumber(activePoint.value)}
                                        {chart?.unit?.toUpperCase().includes('VND') ? ' đ' : ''}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* X AXIS */}
                    <div className="absolute bottom-0 left-9 right-0 flex justify-between text-[9px] text-[#8295A9]">
                        {plotPoints
                            .filter((_, index) => index % xLabelStep === 0 || index === plotPoints.length - 1)
                            .map((item, index) => (
                                <span key={`${item.displayDate}-lbl-${index}`}>{item.label}</span>
                            ))}
                    </div>
                </div>
            ) : (
                <div className="flex h-[170px] items-center justify-center"><NoData type="table" classNameImage="max-w-[90px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Chưa có dữ liệu" /></div>
            )}
        </div>
    );
};

const OrderStatusChart = ({ chart, title }) => {
    const items = Array.isArray(chart?.items) ? chart.items : [];
    const colors = ['#22C55E', '#3B82F6', '#6366F1', '#F59E0B'];
    let totalPercent = 0;
    const segments = items.map((item, index) => {
        const start = totalPercent;
        totalPercent += toNumber(item.percent);
        return `${item.color || colors[index % colors.length]} ${start}% ${totalPercent}%`;
    });
    const total = chart?.total ?? items.reduce((sum, item) => sum + toNumber(item.count), 0);
    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">{title}</h3>
            {items.length ? <div className="mt-4 flex flex-wrap items-center justify-center gap-5"><div className="relative flex size-[145px] shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(${segments.join(', ')})` }}><div className="flex size-[90px] flex-col items-center justify-center rounded-full bg-white"><span className="text-[22px] font-bold text-[#173A69]">{formatNumber(total)}</span><span className="text-[11px] text-[#526E8A]">đơn hàng</span></div></div><div className="space-y-3">{items.map((item, index) => <div key={item.key || item.label || index} className="flex items-center gap-2 text-xs"><span className="size-2 rounded-full" style={{ backgroundColor: item.color || colors[index % colors.length] }} /><span className="text-[#526E8A]">{item.label}</span><span className="font-medium text-[#315A92]">{item.count ?? `${formatNumber(item.percent)}%`}</span></div>)}</div></div> : <div className="flex h-[170px] items-center justify-center"><NoData type="table" classNameImage="max-w-[90px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Chưa có dữ liệu" /></div>}
        </div>
    );
};

const TopProducts = ({ chart, sort, loading = false, onSortChange }) => {
    const products = Array.isArray(chart?.items) ? chart.items : [];
    const max = Math.max(1, ...products.map(item => toNumber(item[sort] ?? item.value)));
    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">Top sản phẩm</h3>
                <SelectComponent
                    options={TOP_SORT_OPTIONS}
                    value={TOP_SORT_OPTIONS.find(o => o.value === sort) || TOP_SORT_OPTIONS[0]}
                    onChange={selected => onSortChange(selected?.value || 'quantity')}
                    isClearable={false}
                    className="!min-w-[145px]"
                    styles={{
                        control: base => ({ ...base, minHeight: 34, height: 34, borderRadius: '8px', cursor: 'pointer' }),
                        option: base => ({ ...base, cursor: 'pointer' }),
                    }}
                />
            </div>
            {loading ? (
                <div className="flex h-[150px] items-center justify-center">
                    <Loading className="h-32" color="#0f4f9e" />
                </div>
            ) : products.length ? <div className="mt-4 space-y-4">{products.map((product, index) => { const value = toNumber(product[sort] ?? product.value); const width = toNumber(product.percent_of_max) || value / max * 100; return <div key={product.code || product.name || index} className="grid grid-cols-[30px_95px_1fr_auto] items-center gap-2"><div className="flex size-7 items-center justify-center rounded bg-[#F4F6F8]"><Box size={16} color="#806844" /></div><p title={product.name} className="truncate text-xs text-[#315A92]">{product.name || product.code}</p><div className="h-3 overflow-hidden rounded-full bg-[#EDF2F7]"><div className="h-full rounded-full bg-[#3D9CF5]" style={{ width: `${Math.min(100, width)}%` }} /></div><span className="text-right text-xs font-medium text-[#315A92]">{sort === 'amount' ? `${formatNumber(value)} đ` : formatNumber(value)}</span></div>; })}</div> : <div className="flex h-[150px] items-center justify-center"><NoData type="table" classNameImage="max-w-[90px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Chưa có dữ liệu" /></div>}
        </div>
    );
};

const RecentOrders = ({ orders }) => {
    const rows = Array.isArray(orders) ? orders.slice(0, 5) : [];
    return (
        <div className="overflow-hidden rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">Đơn hàng gần đây</h3>
            <div className="overflow-x-auto"><table className="mt-3 w-full min-w-[420px] table-fixed border-collapse text-left"><thead><tr className="h-8 bg-[#F5F8FB] text-xs font-medium text-[#536F8E]"><th className="px-3">Mã đơn hàng</th><th className="px-3">Ngày đặt</th><th className="px-3 text-right">Tổng tiền</th><th className="px-3">Trạng thái</th></tr></thead><tbody>{rows.map((order, index) => <tr key={order.id || order.reference_no || order.code || index} className="h-9 border-b border-[#EDF1F5] text-xs text-[#315A92]"><td className="px-3 font-medium">{order.reference_no || order.code || '-'}</td><td className="px-3">{order.date_formatted || order.date || '-'}</td><td className="px-3 text-right">{order.grand_total_formatted || `${formatNumber(order.grand_total ?? order.total)} đ`}</td><td className="px-3">{order.status_label || order.status ? (
                <span
                    className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                        color: order.status_color || '#3B82F6',
                        backgroundColor: `${order.status_color || '#3B82F6'}1A`,
                    }}
                >
                    {order.status_label || order.status}
                </span>
            ) : '-'}</td></tr>)}{!rows.length && <tr><td colSpan="4" className="py-4"><NoData type="table" classNameImage="max-w-[80px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Không có dữ liệu" /></td></tr>}</tbody></table></div>
        </div>
    );
};

const CategoryTable = ({ items }) => (
    <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4"><h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">Danh mục sản phẩm</h3><table className="mt-3 w-full text-left"><thead><tr className="h-8 bg-[#F5F8FB] text-xs font-medium text-[#536F8E]"><th className="px-3">Danh mục</th><th className="px-3 text-right">Số lượng</th><th className="px-3 text-right">Tỷ trọng</th></tr></thead><tbody>{items.slice(0, 5).map((item, index) => <tr key={item.category_id || item.category_name || index} className="h-9 border-b border-[#EDF1F5] text-xs text-[#315A92]"><td className="px-3">{item.category_name || item.label || '-'}</td><td className="px-3 text-right">{formatNumber(item.quantity)}</td><td className="px-3 text-right">{formatNumber(item.percent)}%</td></tr>)}{!items.length && <tr><td colSpan="3" className="py-4"><NoData type="table" classNameImage="max-w-[80px] w-full h-auto object-contain" classNameTitle="!text-xs" titleText="Không có dữ liệu" /></td></tr>}</tbody></table></div>
);

const PaymentSummary = ({ summary }) => {
    const payment = summary || {};
    const paidRate = Math.max(0, Math.min(100, toNumber(payment.paid_rate_percent)));
    const payments = Array.isArray(payment.recent_payments) ? payment.recent_payments.slice(0, 3) : [];
    return (
        <div className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <h3 className="text-[14px] font-semibold leading-tight text-[#173A69]">Thanh toán trong kỳ</h3>
            <div className="mt-4 flex justify-between text-xs text-[#536F8E]"><span>Đã thanh toán</span><strong>{formatNumber(paidRate)}%</strong></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EDF2F7]"><div className="h-full rounded-full bg-[#22C55E]" style={{ width: `${paidRate}%` }} /></div>
            <div className="mt-3 space-y-2 text-xs text-[#536F8E]">
                <p className="flex justify-between"><span>Tổng mua</span><b>{formatNumber(payment.total_order_amount)} đ</b></p>
                <p className="flex justify-between"><span>Đã thanh toán</span><b>{formatNumber(payment.total_paid_amount)} đ</b></p>
                <p className="flex justify-between"><span>Còn lại</span><b>{formatNumber(payment.remaining_amount)} đ</b></p>
            </div>
            {payments.map((item, index) => <p key={item.code || index} className="mt-2 flex justify-between gap-2 border-t border-[#EDF1F5] pt-2 text-[11px] text-[#536F8E]"><span>{item.code} · {item.date_formatted}</span><b>{item.total_formatted || `${formatNumber(item.total)} đ`}</b></p>)}
        </div>
    );
};

export default ReportDashboard;