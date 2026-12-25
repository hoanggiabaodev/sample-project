import {
    Box,
    Danger,
    DiscountShape,
    DocumentText,
    Gift,
    InfoCircle,
    ShoppingCart,
    TickCircle,
    TruckFast,
} from 'iconsax-react';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import configSelectFillter from '@/configs/configSelectFillter';
import useToast from '@/hooks/useToast';

const DEFAULT_TABS = [
    { key: 'all', name: 'Tất cả', count: 0 },
    { key: 'order', name: 'Đơn hàng', count: 0 },
    { key: 'delivery', name: 'Giao hàng', count: 0 },
    { key: 'payment', name: 'Thanh toán', count: 0 },
    { key: 'product', name: 'Sản phẩm', count: 0 },
    { key: 'system', name: 'Hệ thống', count: 0 },
];

const STATUS_OPTIONS = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'unread', label: 'Chưa đọc' },
    { value: 'read', label: 'Đã đọc' },
];

const selectStyles = {
    ...configSelectFillter.styles,
    control: (base, state) => ({
        ...configSelectFillter.styles.control(base, state),
        height: 42,
        minHeight: 42,
    }),
};

const NotificationCenter = () => {
    const queryClient = useQueryClient();
    const showToast = useToast();
    const [activeTab, setActiveTab] = useState('all');
    const [keyword, setKeyword] = useState('');
    const [debouncedKeyword, setDebouncedKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [tabs, setTabs] = useState(DEFAULT_TABS);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [loadingList, setLoadingList] = useState(false);

    const [selectedId, setSelectedId] = useState(null);
    const [detail, setDetail] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [markingAll, setMarkingAll] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedKeyword(keyword.trim()), 350);
        return () => clearTimeout(timer);
    }, [keyword]);

    const fetchNotifications = useCallback(async () => {
        setLoadingList(true);
        try {
            const res = await apiCustomer.apiClientNotifications({
                category: activeTab,
                status: statusFilter,
                search: debouncedKeyword || undefined,
                page: 1,
                limit: 20,
            });
            const list = Array.isArray(res?.data) ? res.data : [];
            setNotifications(list);
            if (typeof res?.unread_count === 'number') {
                setUnreadCount(res.unread_count);
            }
            if (Array.isArray(res?.tabs) && res.tabs.length > 0) {
                setTabs(
                    res.tabs.map(t => ({
                        key: t.key || t.category || t.id || 'all',
                        name: t.label || t.name || '',
                        count: Number(t.count) || 0,
                    }))
                );
            }
            if (list.length > 0 && !selectedId) {
                setSelectedId(list[0].id);
            } else if (list.length === 0) {
                setSelectedId(null);
                setDetail(null);
            }
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Không tải được danh sách thông báo');
        } finally {
            setLoadingList(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, statusFilter, debouncedKeyword]);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const fetchDetail = useCallback(async id => {
        if (!id) {
            setDetail(null);
            return;
        }
        setLoadingDetail(true);
        try {
            const res = await apiCustomer.apiClientNotificationDetail(id, { auto_read: 1 });
            const d = res?.data || null;
            setDetail(d);

            // Cập nhật trạng thái đã đọc ở danh sách & badge local
            setNotifications(prev =>
                prev.map(item => {
                    if (item.id === id && !Number(item.is_read)) {
                        setUnreadCount(c => Math.max(0, c - 1));
                        queryClient.invalidateQueries({ queryKey: ['customer_unread_notification_count'] });
                        return { ...item, is_read: 1, status_label: 'Đã đọc' };
                    }
                    return item;
                })
            );
        } catch (error) {
            setDetail(null);
        } finally {
            setLoadingDetail(false);
        }
    }, []);

    useEffect(() => {
        if (selectedId) {
            fetchDetail(selectedId);
        }
    }, [selectedId, fetchDetail]);

    const handleMarkAllRead = async () => {
        setMarkingAll(true);
        try {
            const res = await apiCustomer.apiClientMarkAllNotificationsRead(
                activeTab !== 'all' ? { category: activeTab } : {}
            );
            if (res?.isSuccess !== false) {
                showToast('success', res?.message || 'Đã đánh dấu tất cả đã đọc');
                fetchNotifications();
                queryClient.invalidateQueries({ queryKey: ['customer_unread_notification_count'] });
                if (detail) {
                    setDetail(prev => (prev ? { ...prev, is_read: 1, status_label: 'Đã đọc' } : prev));
                }
            } else {
                showToast('error', res?.message || 'Thao tác thất bại');
            }
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Có lỗi xảy ra');
        } finally {
            setMarkingAll(false);
        }
    };

    const selectedSummary = notifications.find(item => item.id === selectedId) || null;
    const selectedStatusOption = STATUS_OPTIONS.find(o => o.value === statusFilter) || STATUS_OPTIONS[0];

    return (
        <div className="p-3 xl:h-[calc(100vh-64px)] flex flex-col xl:overflow-hidden">
            {/* HEADER */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-[27px] font-bold leading-tight text-[#102A56]">Thông báo</h1>
                    <p className="mt-1 text-[14px] text-[#6D82A0]">
                        Cập nhật tin tức, trạng thái đơn hàng và các thông báo quan trọng từ Việt Hưng Auto.
                    </p>
                </div>

                {unreadCount > 0 && (
                    <button
                        type="button"
                        onClick={handleMarkAllRead}
                        disabled={markingAll}
                        className="flex h-9 items-center gap-2 rounded-md border border-[#D6E1EC] bg-white px-4 text-[13px] font-medium text-[#0875F5] hover:bg-[#F4F9FF] disabled:opacity-60"
                    >
                        <TickCircle size={16} />
                        {markingAll ? 'Đang xử lý...' : 'Đánh dấu tất cả đã đọc'}
                    </button>
                )}
            </div>

            {/* TABS */}
            <div className="mt-4 flex max-w-full overflow-x-auto">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                            setActiveTab(tab.key);
                            setSelectedId(null);
                        }}
                        className={`h-10 min-w-[125px] border border-[#E8EEF4] px-5 text-[12px] font-medium transition ${activeTab === tab.key
                                ? 'border-[#0875F5] bg-[#0875F5] text-white'
                                : 'bg-white text-[#536F8E] hover:bg-[#F7FAFD]'
                            }`}
                    >
                        {tab.name} ({tab.count})
                    </button>
                ))}
            </div>

            {/* CONTENT */}
            <div className="mt-3 grid grid-cols-1 gap-3 flex-1 min-h-0 xl:grid-cols-[1.05fr_0.85fr]">
                {/* LEFT */}
                <section className="flex h-full min-h-0 min-w-0 flex-col rounded-[10px] border border-[#E3EAF2] bg-white p-3">
                    {/* FILTER */}
                    <div className="flex shrink-0 items-center gap-2">
                        <SearchComponent
                            placeholder="Tìm trong thông báo ..."
                            value={keyword}
                            onChange={event => setKeyword(event.target.value)}
                            classInput="!text-[14px]"
                            openWidth={420}
                            alwaysOpen
                        />
                        <SelectComponent
                            options={STATUS_OPTIONS}
                            value={selectedStatusOption}
                            onChange={selected => setStatusFilter(selected?.value || 'all')}
                            placeholder="Trạng thái"
                            isClearable={false}
                            className="!min-w-[180px]"
                            styles={selectStyles}
                        />
                    </div>

                    {/* LIST */}
                    <Customscrollbar className="mt-3 min-h-0 flex-1 pr-1">
                        {loadingList ? (
                            <div className="flex min-h-[400px] items-center justify-center">
                                <Loading className="h-60" color="#0f4f9e" />
                            </div>
                        ) : notifications.length > 0 ? (
                            <div className="space-y-1">
                                {notifications.map(item => (
                                    <NotificationItem
                                        key={item.id}
                                        item={item}
                                        active={selectedId === item.id}
                                        onClick={() => setSelectedId(item.id)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="flex min-h-[400px] items-center justify-center">
                                <NoData titleText="Không có thông báo phù hợp" />
                            </div>
                        )}
                    </Customscrollbar>
                </section>

                {/* RIGHT */}
                <section className="h-full min-h-0 min-w-0 rounded-[10px] border border-[#E3EAF2] bg-white p-5 flex flex-col overflow-y-auto">
                    {loadingDetail ? (
                        <div className="flex h-full items-center justify-center">
                            <Loading className="h-60" color="#0f4f9e" />
                        </div>
                    ) : selectedSummary || detail ? (
                        <NotificationDetail
                            summary={selectedSummary}
                            detail={detail}
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <NoData titleText="Chọn một thông báo để xem chi tiết" />
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

const NotificationItem = ({ item, active, onClick }) => {
    const config = getNotificationConfig(item?.category || item?.event_type);
    const isRead = Number(item?.is_read) === 1;

    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex w-full items-center gap-3 rounded-[8px] border px-3 py-3 text-left transition ${active ? 'border-[#8EC5FF] bg-[#F0F7FF]' : 'border-transparent bg-white hover:bg-[#F8FBFE]'
                }`}
        >
            <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${config.wrapper}`}>
                {config.icon}
            </div>

            <div className="min-w-0 flex-1">
                <p className={`truncate text-[14px] ${isRead ? 'font-medium' : 'font-semibold'} text-[#203D66]`}>
                    {item?.title}
                </p>
                <p className="mt-1 truncate text-[12px] text-[#758AA2]">
                    {item?.summary || item?.description || ''}
                </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <span className="whitespace-nowrap text-[12px] text-[#71869D]">
                    {item?.time_ago || item?.created_at_formatted || ''}
                </span>
                {!isRead && <span className="size-2 rounded-full bg-[#0875F5]" />}
            </div>
        </button>
    );
};

const normalizeText = value =>
    String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();

const getReferenceId = (action, data) =>
    action?.order_id ??
    action?.reference_id ??
    action?.target_id ??
    data?.reference_id ??
    data?.order_id ??
    null;

const resolveNotificationAction = (action, data) => {
    const rawExplicitUrl =
        typeof action === 'object' && action !== null
            ? action.url || action.href || action.link || action.path || action.route
            : null;
    const explicitUrl = typeof rawExplicitUrl === 'string' ? rawExplicitUrl.trim() : '';

    if (
        explicitUrl &&
        explicitUrl !== '#' &&
        (/^https?:\/\//i.test(explicitUrl) || explicitUrl.startsWith('/customer/dashboard'))
    ) {
        return explicitUrl;
    }

    const label =
        typeof action === 'string'
            ? action
            : action?.label || action?.name || action?.text || action?.title || '';
    const actionKey =
        typeof action === 'object' && action !== null
            ? action.type || action.key || action.action || action.code || ''
            : '';
    const category = data?.reference_type || data?.category || data?.event_type || '';
    const text = normalizeText(`${label} ${actionKey}`);
    const orderId = getReferenceId(action, data);

    if (/(mua lai|repurchase|buy_again|reorder|mua hang)/.test(text)) {
        return orderId
            ? `/customer/dashboard/create-order?order_id=${encodeURIComponent(orderId)}`
            : '/customer/dashboard/create-order';
    }

    if (/(cong no|debt)/.test(text)) {
        return '/customer/dashboard/debt';
    }

    if (/(giao hang|delivery|van chuyen|tracking)/.test(text)) {
        return '/customer/dashboard/delivery-history';
    }

    if (/(don hang|order|chi tiet don)/.test(text)) {
        return orderId
            ? `/customer/dashboard/my-orders?order_id=${encodeURIComponent(orderId)}`
            : '/customer/dashboard/my-orders';
    }

    if (/(san pham|product)/.test(text)) {
        return '/customer/dashboard/create-order';
    }

    const categoryKey = normalizeText(category);

    if (categoryKey === 'order') return '/customer/dashboard/my-orders';
    if (categoryKey === 'delivery') return '/customer/dashboard/delivery-history';
    if (categoryKey === 'payment' || categoryKey === 'debt') return '/customer/dashboard/debt';
    if (categoryKey === 'product') return '/customer/dashboard/create-order';

    return null;
};

const NotificationDetail = ({ summary, detail }) => {
    const router = useRouter();
    const data = detail || summary || {};
    const config = getNotificationConfig(data?.category || data?.event_type);
    const isRead = Number(data?.is_read ?? summary?.is_read) === 1;
    const infoRows = Array.isArray(detail?.info_rows) ? detail.info_rows : [];
    const actions = Array.isArray(detail?.actions) ? detail.actions : [];

    const handleActionClick = action => {
        const target = resolveNotificationAction(action, {
            ...(summary || {}),
            ...(detail || {}),
        });

        if (!target) return;

        if (/^https?:\/\//i.test(target)) {
            window.open(target, '_blank', 'noopener,noreferrer');
            return;
        }

        router.push(target);
    };

    return (
        <div className="flex h-full flex-col">
            {/* TITLE */}
            <div className="flex items-start gap-4">
                <div className={`flex size-12 shrink-0 items-center justify-center rounded-full ${config.wrapper}`}>
                    {config.largeIcon}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                        <h2 className="text-[16px] font-semibold text-[#102A56]">{data?.title}</h2>
                        <span
                            className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium ${isRead ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#EAF4FF] text-[#0875F5]'
                                }`}
                        >
                            {data?.status_label || (isRead ? 'Đã đọc' : 'Chưa đọc')}
                        </span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#758AA2]">
                        {data?.created_at_formatted || data?.time_ago || ''}
                    </p>
                </div>
            </div>

            {/* CONTENT */}
            <div className="mt-6 text-[14px] leading-6 text-[#405F80]">
                <p>{detail?.greeting || 'Xin chào Quý khách,'}</p>

                <p className="mt-3">{detail?.content || summary?.summary || ''}</p>

                {infoRows.length > 0 && (
                    <div className="mt-4 rounded-[8px] bg-[#F4F8FC] p-4">
                        {infoRows.map((row, idx) => (
                            <InfoRow key={idx} label={row.label} value={row.value} />
                        ))}
                    </div>
                )}

                {detail?.footer_note && <p className="mt-4">{detail.footer_note}</p>}

                {detail?.signature && (
                    <p className="mt-3 whitespace-pre-line">{detail.signature}</p>
                )}
            </div>

            {/* ACTIONS */}
            {actions.length > 0 && (
                <div className="mt-auto border-t border-[#E6EDF4] pt-4">
                    <div className={`grid gap-3 ${actions.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {actions.map((action, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => handleActionClick(action)}
                                className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md text-[12px] font-medium ${idx === 0 && actions.length > 1
                                        ? 'border border-[#0875F5] bg-white text-[#0875F5] hover:bg-[#F4F9FF]'
                                        : 'bg-[#0875F5] text-white hover:bg-[#0069DF]'
                                    }`}
                            >
                                {idx === 0 ? <ShoppingCart size={16} /> : <Box size={16} />}
                                {action?.label || action?.name || action?.text || action?.title || action}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const InfoRow = ({ label, value }) => {
    return (
        <div className="grid grid-cols-[180px_1fr] py-1.5">
            <span className="text-[#647B95]">{label}</span>
            <span className="font-semibold text-[#203D66]">{value}</span>
        </div>
    );
};

const getNotificationConfig = type => {
    if (type === 'delivery') {
        return {
            wrapper: 'bg-[#E7F3FF] text-[#0875F5]',
            icon: <TruckFast size={19} />,
            largeIcon: <TruckFast size={24} />,
        };
    }

    if (type === 'order') {
        return {
            wrapper: 'bg-[#EEF4FF] text-[#0875F5]',
            icon: <DocumentText size={19} />,
            largeIcon: <DocumentText size={24} />,
        };
    }

    if (type === 'payment') {
        return {
            wrapper: 'bg-[#FFF0EA] text-[#FF6B35]',
            icon: <DiscountShape size={19} />,
            largeIcon: <DiscountShape size={24} />,
        };
    }

    if (type === 'product') {
        return {
            wrapper: 'bg-[#FFF8E7] text-[#7A5A20]',
            icon: <Box size={19} />,
            largeIcon: <Box size={24} />,
        };
    }

    if (type === 'warning') {
        return {
            wrapper: 'bg-[#FFEDED] text-[#F04438]',
            icon: <Danger size={19} />,
            largeIcon: <Danger size={24} />,
        };
    }

    if (type === 'gift') {
        return {
            wrapper: 'bg-[#E9FBEF] text-[#16B43B]',
            icon: <Gift size={19} />,
            largeIcon: <Gift size={24} />,
        };
    }

    return {
        wrapper: 'bg-[#EEF5FF] text-[#0875F5]',
        icon: <InfoCircle size={19} />,
        largeIcon: <InfoCircle size={24} />,
    };
};

export default NotificationCenter;
