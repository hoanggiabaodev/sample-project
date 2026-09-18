import {
    Box,
    Danger,
    DiscountShape,
    DocumentText,
    Gift,
    InfoCircle,
    Setting2,
    ShoppingCart,
    TruckFast,
} from 'iconsax-react';

import { useMemo, useState } from 'react';

import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import configSelectFillter from '@/configs/configSelectFillter';

const TABS = [
    { name: 'Tất cả', count: 12 },
    { name: 'Đơn hàng', count: 5 },
    { name: 'Giao hàng', count: 3 },
    { name: 'Sản phẩm', count: 2 },
    { name: 'Khuyến mãi', count: 1 },
    { name: 'Hệ thống', count: 1 },
];

const NOTIFICATIONS = [
    {
        id: 1,
        type: 'delivery',
        category: 'Giao hàng',
        title: 'Đơn hàng DH250916001 đã giao thành công',
        description: 'Đơn hàng của bạn đã được giao thành công vào ngày 17/09/2026.',
        time: '2 phút trước',
        read: false,
        orderCode: 'DH250916001',
        orderDate: '16/09/2026',
        deliveryDate: '17/09/2026',
        carrier: 'Giao Hàng Nhanh',
        trackingCode: 'GHN12345678',
    },
    {
        id: 2,
        type: 'order',
        category: 'Đơn hàng',
        title: 'Đơn hàng DH250915030 đang vận chuyển',
        description: 'Đơn hàng đang được giao bởi Viettel Post. Dự kiến giao ngày 16/09/2026.',
        time: '1 giờ trước',
        read: false,
        orderCode: 'DH250915030',
        orderDate: '15/09/2026',
        deliveryDate: '16/09/2026',
        carrier: 'Viettel Post',
        trackingCode: 'VT12378945',
    },
    {
        id: 3,
        type: 'promotion',
        category: 'Khuyến mãi',
        title: 'Khuyến mãi tháng 9 - Giảm 10% lọc gió',
        description: 'Áp dụng cho tất cả đơn hàng đặt trong tháng 9/2026.',
        time: '3 giờ trước',
        read: false,
    },
    {
        id: 4,
        type: 'product',
        category: 'Sản phẩm',
        title: 'Sản phẩm Lọc dầu VHA3030 sắp hết hàng',
        description: 'Số lượng còn lại: 20 sản phẩm. Vui lòng đặt hàng sớm.',
        time: '5 giờ trước',
        read: false,
    },
    {
        id: 5,
        type: 'order',
        category: 'Đơn hàng',
        title: 'Đơn hàng DH250914022 đã giao thành công',
        description: 'Đơn hàng của bạn đã được giao thành công vào ngày 15/09/2026.',
        time: '1 ngày trước',
        read: true,
        orderCode: 'DH250914022',
        orderDate: '14/09/2026',
        deliveryDate: '15/09/2026',
        carrier: 'Giao Hàng Nhanh',
        trackingCode: 'GHN98765432',
    },
    {
        id: 6,
        type: 'warning',
        category: 'Hệ thống',
        title: 'Công nợ sắp đến hạn thanh toán',
        description: 'Khoản công nợ 12,500,000 đ sẽ đến hạn vào ngày 20/09/2026.',
        time: '1 ngày trước',
        read: true,
    },
    {
        id: 7,
        type: 'system',
        category: 'Hệ thống',
        title: 'Cập nhật chính sách giao hàng',
        description: 'Từ ngày 01/10/2026 áp dụng chính sách giao hàng mới.',
        time: '2 ngày trước',
        read: true,
    },
    {
        id: 8,
        type: 'gift',
        category: 'Khuyến mãi',
        title: 'Chúc mừng sinh nhật thành viên',
        description: 'Việt Hưng Auto gửi lời chúc sinh nhật đến Quý khách hàng trong tháng 9!',
        time: '3 ngày trước',
        read: true,
    },
];

const STATUS_OPTIONS = [
    { value: 'Tất cả trạng thái', label: 'Tất cả trạng thái' },
    { value: 'Chưa đọc', label: 'Chưa đọc' },
    { value: 'Đã đọc', label: 'Đã đọc' },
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
    const [activeTab, setActiveTab] = useState('Tất cả');
    const [keyword, setKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState('Tất cả trạng thái');
    const [selectedId, setSelectedId] = useState(1);

    const filteredNotifications = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return NOTIFICATIONS.filter(item => {
            const matchTab = activeTab === 'Tất cả' || item.category === activeTab;

            const matchSearch = !search || `${item.title} ${item.description}`.toLowerCase().includes(search);

            const matchStatus =
                statusFilter === 'Tất cả trạng thái' ||
                (statusFilter === 'Chưa đọc' && !item.read) ||
                (statusFilter === 'Đã đọc' && item.read);

            return matchTab && matchSearch && matchStatus;
        });
    }, [activeTab, keyword, statusFilter]);

    const selectedNotification =
        filteredNotifications.find(item => item.id === selectedId) ||
        filteredNotifications[0] ||
        null;

    const handleSelectNotification = id => {
        setSelectedId(id);
    };

    return (
        <div className="p-3">
            {/* HEADER */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-[27px] font-bold leading-tight text-[#102A56]">Thông báo</h1>

                    <p className="mt-1 text-[14px] text-[#6D82A0]">Cập nhật tin tức, trạng thái đơn hàng và các thông báo quan trọng từ Việt Hưng Auto.</p>
                </div>
            </div>

            {/* TABS */}
            <div className="mt-4 flex max-w-full overflow-x-auto">
                {TABS.map(tab => (
                    <button key={tab.name} type="button" onClick={() => setActiveTab(tab.name)} className={`h-10 min-w-[125px] border border-[#E8EEF4] px-5 text-[12px] font-medium transition ${activeTab === tab.name ? 'border-[#0875F5] bg-[#0875F5] text-white' : 'bg-white text-[#536F8E] hover:bg-[#F7FAFD]'}`}>
                        {tab.name} ({tab.count})
                    </button>
                ))}
            </div>

            {/* CONTENT */}
            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.05fr_0.85fr]">
                {/* LEFT */}
                <section className="flex min-h-[600px] min-w-0 flex-col rounded-[10px] border border-[#E3EAF2] bg-white p-3">
                    {/* FILTER */}
                    <div className="flex shrink-0 items-center gap-2">
                        <SearchComponent placeholder="Tìm trong thông báo ..." value={keyword} onChange={event => setKeyword(event.target.value)} classInput="!text-[14px]" openWidth={420} />
                        <SelectComponent options={STATUS_OPTIONS} value={{ value: statusFilter, label: statusFilter }} onChange={selected => setStatusFilter(selected?.value || 'Tất cả trạng thái')} placeholder="Trạng thái" isClearable={false} className="!min-w-[180px]" styles={selectStyles} />
                    </div>

                    {/* LIST */}
                    <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
                        {filteredNotifications.length > 0 ? (
                            <div className="space-y-1">
                                {filteredNotifications.map(item => {
                                    const active = selectedNotification?.id === item.id;

                                    return <NotificationItem key={item.id} item={item} active={active} onClick={() => handleSelectNotification(item.id)} />;
                                })}
                            </div>
                        ) : (
                            <div className="flex min-h-[400px] items-center justify-center text-[13px] text-[#8193A7]">Không có thông báo phù hợp</div>
                        )}
                    </div>
                </section>

                {/* RIGHT */}
                <section className="min-h-[600px] min-w-0 rounded-[10px] border border-[#E3EAF2] bg-white p-5">
                    {selectedNotification ? <NotificationDetail notification={selectedNotification} /> : <div className="flex h-full items-center justify-center text-[13px] text-[#8193A7]">Chọn một thông báo để xem chi tiết</div>}
                </section>
            </div>
        </div>
    );
};

const NotificationItem = ({ item, active, onClick }) => {
    const config = getNotificationConfig(item.type);

    return (
        <button type="button" onClick={onClick} className={`flex w-full items-center gap-3 rounded-[8px] border px-3 py-3 text-left transition ${active ? 'border-[#8EC5FF] bg-[#F0F7FF]' : 'border-transparent bg-white hover:bg-[#F8FBFE]'}`}>
            <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${config.wrapper}`}>
                {config.icon}
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-[#203D66]">{item.title}</p>

                <p className="mt-1 truncate text-[12px] text-[#758AA2]">{item.description}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <span className="text-[12px] text-[#71869D]">{item.time}</span>

                {!item.read && <span className="size-2 rounded-full bg-[#0875F5]" />}
            </div>
        </button>
    );
};

const NotificationDetail = ({ notification }) => {
    const config = getNotificationConfig(notification.type);

    return (
        <div className="flex h-full flex-col">
            {/* TITLE */}
            <div className="flex items-start gap-4">
                <div className={`flex size-12 shrink-0 items-center justify-center rounded-full ${config.wrapper}`}>
                    {config.largeIcon}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                        <h2 className="text-[16px] font-semibold text-[#102A56]">{notification.title}</h2>

                        <span className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium ${notification.read ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#EAF4FF] text-[#0875F5]'}`}>{notification.read ? 'Đã đọc' : 'Chưa đọc'}</span>
                    </div>

                    <p className="mt-1 text-[12px] text-[#758AA2]">{notification.time}</p>
                </div>
            </div>

            {/* CONTENT */}
            <div className="mt-6 text-[14px] leading-6 text-[#405F80]">
                <p>Xin chào Quý khách,</p>

                <p className="mt-3">{notification.description}</p>

                {notification.orderCode && (
                    <div className="mt-4 rounded-[8px] bg-[#F4F8FC] p-4">
                        <InfoRow label="Mã đơn hàng" value={notification.orderCode} />
                        <InfoRow label="Ngày đặt hàng" value={notification.orderDate} />
                        <InfoRow label="Ngày giao hàng" value={notification.deliveryDate} />
                        <InfoRow label="Đơn vị vận chuyển" value={notification.carrier} />
                        <InfoRow label="Mã vận đơn" value={notification.trackingCode} />
                    </div>
                )}

                <p className="mt-4">Cảm ơn Quý khách đã tin tưởng và đồng hành cùng Việt Hưng Auto!</p>

                <p className="mt-3">
                    Trân trọng,
                    <br />
                    Việt Hưng Auto
                </p>
            </div>

            {/* ACTIONS */}
            <div className="mt-auto border-t border-[#E6EDF4] pt-4">
                {notification.orderCode ? (
                    <div className="grid grid-cols-2 gap-3">
                        <button type="button" className="flex h-10 items-center justify-center gap-2 rounded-md border border-[#0875F5] bg-white text-[12px] font-medium text-[#0875F5] hover:bg-[#F4F9FF]">
                            <ShoppingCart size={16} />
                            Xem chi tiết đơn hàng
                        </button>

                        <button type="button" className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#0875F5] text-[12px] font-medium text-white hover:bg-[#0069DF]">
                            <Box size={16} />
                            Mua lại sản phẩm
                        </button>
                    </div>
                ) : (
                    <button type="button" className="flex h-10 w-full items-center justify-center rounded-md bg-[#0875F5] text-[12px] font-medium text-white hover:bg-[#0069DF]">Đã hiểu</button>
                )}
            </div>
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

    if (type === 'promotion') {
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