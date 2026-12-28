import {
    Add,
    Camera,
    Edit2,
    Eye,
    EyeSlash,
    Location,
    Lock,
    Notification,
    ProfileCircle,
    Setting2,
    Trash,
    User,
} from 'iconsax-react';

import { useCallback, useEffect, useRef, useState } from 'react';

import { IMAGES } from '@/constants/images';

import Loading from '@/components/UI/loading/loading';
import NoData from '@/components/UI/noData/nodata';
import PopupCustom from '@/components/UI/popup';
import PopupConfim from '@/components/UI/popupConfim/popupConfim';
import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import useToast from '@/hooks/useToast';
import useUploadCustomerAvatar from '../hooks/useUploadCustomerAvatar';

import Image from 'next/image';

const emptyProfile = {
    id: '',
    code: '',
    name: '',
    company_name: '',
    full_name: '',
    email: '',
    phone_number: '',
    tax_code: '',
    position: '',
    industry: '',
    note: '',
    image: '',
    date_create_formatted: '',
    groups: [],
};

const normalizeAddress = item => ({
    id: item?.id,
    fullname: item?.fullname || item?.contactName || '',
    phone: item?.phone || '',
    address: item?.address || '',
    is_primary: Number(item?.is_primary ?? (item?.isDefault ? 1 : 0)) === 1,
});

const getInitials = name => {
    if (!name) return 'KH';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
};

const AccountManagement = () => {
    const showToast = useToast();
    const { uploadAvatar, isUploadingAvatar } = useUploadCustomerAvatar();
    const [activeTab, setActiveTab] = useState('profile');
    const [profile, setProfile] = useState(emptyProfile);
    const [draftProfile, setDraftProfile] = useState(emptyProfile);
    const [addresses, setAddresses] = useState([]);
    const [editProfile, setEditProfile] = useState(false);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [avatar, setAvatar] = useState(null);
    const fileInputRef = useRef(null);

    // State modal thêm/sửa địa chỉ
    const [addressModalOpen, setAddressModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [savingAddress, setSavingAddress] = useState(false);
    const [deletingAddress, setDeletingAddress] = useState(null);
    const [isDeletingAddress, setIsDeletingAddress] = useState(false);

    const fetchProfileData = useCallback(async ({ silent = false } = {}) => {
        if (!silent) setLoadingProfile(true);
        try {
            const res = await apiCustomer.apiClientProfile();
            const payload = res?.data || {};
            const p = payload?.profile || {};
            const mapped = {
                ...emptyProfile,
                ...p,
                full_name: p.full_name || p.name || '',
                company_name: p.company_name || '',
                email: p.email || '',
                phone_number: p.phone_number || '',
                tax_code: p.tax_code || '',
                position: p.position || '',
                industry: p.industry || '',
                note: p.note || '',
                code: p.code || '',
                image: p.image || '',
                date_create_formatted: p.date_create_formatted || p.date_create || '',
                groups: Array.isArray(p.groups) ? p.groups : [],
            };
            setProfile(mapped);
            setDraftProfile(mapped);
            if (mapped.image) setAvatar(mapped.image);
            if (typeof window !== 'undefined') {
                try {
                    const prevRaw = localStorage.getItem('customer_profile_fmrp');
                    const prevProfile = prevRaw ? JSON.parse(prevRaw) : {};
                    localStorage.setItem(
                        'customer_profile_fmrp',
                        JSON.stringify({
                            ...prevProfile,
                            name: mapped.company_name || mapped.full_name || prevProfile.name || '',
                            email: mapped.email || prevProfile.email || '',
                            avatar: mapped.image || prevProfile.avatar || '',
                            image: mapped.image || prevProfile.image || '',
                        })
                    );
                    window.dispatchEvent(new Event('customer_profile_updated'));
                } catch {
                    // ignore localStorage errors
                }
            }
            setAddresses(Array.isArray(payload?.addresses) ? payload.addresses.map(normalizeAddress) : []);
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Không tải được thông tin tài khoản');
        } finally {
            if (!silent) setLoadingProfile(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchAddresses = useCallback(async () => {
        try {
            const res = await apiCustomer.apiClientAddresses();
            const list = res?.data?.addresses || res?.data || [];
            setAddresses(Array.isArray(list) ? list.map(normalizeAddress) : []);
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Không tải được danh sách địa chỉ');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        fetchProfileData();
    }, [fetchProfileData]);

    const handleUploadAvatar = async event => {
        const file = event.target.files?.[0];
        if (!file) return;

        const previousAvatar = avatar || profile.image || null;
        const reader = new FileReader();
        reader.onload = () => setAvatar(reader.result);
        reader.readAsDataURL(file);

        try {
            const response = await uploadAvatar(file);
            showToast('success', response?.message || 'Cập nhật ảnh đại diện thành công');
            fetchProfileData({ silent: true });
        } catch (error) {
            setAvatar(previousAvatar);
            showToast('error', error?.response?.data?.message || error?.message || 'Cập nhật ảnh đại diện thất bại');
        } finally {
            event.target.value = '';
        }
    };

    const handleChangeProfile = (key, value) => {
        setDraftProfile(prev => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleToggleEditProfile = async () => {
        if (!editProfile) {
            setDraftProfile(profile);
            setEditProfile(true);
            return;
        }

        if (draftProfile.phone_number && !/^\d{9,15}$/.test(draftProfile.phone_number)) {
            showToast('error', 'Số điện thoại không hợp lệ (chỉ nhập 9–15 chữ số)');
            return;
        }

        if (draftProfile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draftProfile.email)) {
            showToast('error', 'Email không hợp lệ');
            return;
        }

        setSavingProfile(true);
        try {
            const res = await apiCustomer.apiClientUpdateProfile({
                full_name: draftProfile.full_name,
                company_name: draftProfile.company_name,
                email: draftProfile.email,
                phone_number: draftProfile.phone_number,
                tax_code: draftProfile.tax_code,
                position: draftProfile.position,
                industry: draftProfile.industry,
                note: draftProfile.note,
            });
            if (res?.isSuccess !== false) {
                showToast('success', res?.message || 'Cập nhật thông tin thành công');
                setProfile(draftProfile);
                setEditProfile(false);
                fetchProfileData({ silent: true });
            } else {
                showToast('error', res?.message || 'Cập nhật thông tin thất bại');
            }
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Có lỗi xảy ra khi cập nhật thông tin');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleCancelEditProfile = () => {
        setDraftProfile(profile);
        setEditProfile(false);
    };

    const handleDefaultAddress = async id => {
        try {
            const res = await apiCustomer.apiClientSetDefaultAddress(id);
            if (res?.isSuccess !== false) {
                showToast('success', res?.message || 'Đã đặt địa chỉ mặc định');
                fetchAddresses();
            } else {
                showToast('error', res?.message || 'Không thể đặt địa chỉ mặc định');
            }
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    const handleDeleteAddress = item => {
        setDeletingAddress(item);
    };

    const handleConfirmDeleteAddress = async () => {
        if (!deletingAddress?.id) return;
        setIsDeletingAddress(true);
        try {
            const res = await apiCustomer.apiClientDeleteAddress(deletingAddress.id);
            if (res?.isSuccess !== false) {
                showToast('success', res?.message || 'Đã xóa địa chỉ');
                setDeletingAddress(null);
                fetchAddresses();
            } else {
                showToast('error', res?.message || 'Xóa địa chỉ thất bại');
            }
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Có lỗi xảy ra khi xóa địa chỉ');
        } finally {
            setIsDeletingAddress(false);
        }
    };

    const handleOpenAddAddress = () => {
        setEditingAddress(null);
        setAddressModalOpen(true);
    };

    const handleOpenEditAddress = item => {
        setEditingAddress(item);
        setAddressModalOpen(true);
    };

    const handleSaveAddress = async form => {
        if (!form.fullname || !form.phone || !form.address) {
            showToast('error', 'Vui lòng nhập đầy đủ người nhận, số điện thoại và địa chỉ');
            return;
        }
        if (!/^\d{9,15}$/.test(form.phone)) {
            showToast('error', 'Số điện thoại không hợp lệ (chỉ nhập 9–15 chữ số)');
            return;
        }
        setSavingAddress(true);
        try {
            const payload = {
                fullname: form.fullname,
                phone: form.phone,
                address: form.address,
                is_primary: form.is_primary ? 1 : 0,
            };
            const res = editingAddress
                ? await apiCustomer.apiClientUpdateAddress(editingAddress.id, payload)
                : await apiCustomer.apiClientCreateAddress(payload);
            if (res?.isSuccess !== false) {
                showToast(
                    'success',
                    res?.message || (editingAddress ? 'Cập nhật địa chỉ thành công' : 'Thêm địa chỉ thành công')
                );
                setAddressModalOpen(false);
                setEditingAddress(null);
                fetchAddresses();
            } else {
                showToast('error', res?.message || 'Lưu địa chỉ thất bại');
            }
        } catch (error) {
            showToast('error', error?.response?.data?.message || 'Có lỗi xảy ra khi lưu địa chỉ');
        } finally {
            setSavingAddress(false);
        }
    };

    const displayName = profile.full_name || profile.company_name || 'Khách hàng';
    const primaryGroup = profile.groups?.[0]?.name || profile.groups?.[0] || '';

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
                        <h1 className="text-[26px] font-bold leading-tight text-[#102A56]">Tài khoản của tôi</h1>

                        <p className="mt-1 text-[15px] text-[#536E8D]">Quản lý thông tin cá nhân, địa chỉ giao hàng và bảo mật tài khoản.</p>
                    </div>

                    <div className="hidden pr-[430px] text-right xl:block">
                        <p className="text-[17px] font-medium text-[#0875F5]">“Chất lượng tạo niềm tin</p>

                        <p className="mt-1 text-[17px] font-medium text-[#0875F5]">Hợp tác cùng phát triển”</p>
                    </div>
                </div>
            </section>

            <div className="p-3">
                {/* PROFILE SUMMARY */}
                <section className="flex flex-col gap-4 rounded-[10px] border border-[#E3EAF2] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-5">
                        <div className="relative shrink-0">
                            {avatar ? (
                                <img src={avatar} alt="avatar" className="size-[82px] rounded-full border border-[#D6E1EC] object-cover" />
                            ) : (
                                <div className="flex size-[82px] items-center justify-center rounded-full bg-[#DDEBFF] text-[28px] font-bold text-[#123F82]">
                                    {getInitials(displayName)}
                                </div>
                            )}

                            <button type="button" disabled={isUploadingAvatar} onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full border-2 border-white bg-[#0875F5] text-white hover:bg-[#0069DF] disabled:cursor-not-allowed disabled:opacity-60">
                                <Camera size={15} />
                            </button>

                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUploadAvatar} disabled={isUploadingAvatar} className="hidden" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h2 className="text-[20px] font-bold text-[#102A56]">
                                    {loadingProfile ? 'Đang tải...' : displayName}
                                </h2>

                                {primaryGroup && (
                                    <span className="rounded-full bg-[#EAF4FF] px-3 py-1 text-[12px] font-medium text-[#0875F5]">
                                        {primaryGroup}
                                    </span>
                                )}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-[#637B98]">
                                {profile.email && <span>{profile.email}</span>}
                                {profile.email && profile.phone_number && <span className="h-3 w-px bg-[#C7D2DF]" />}
                                {profile.phone_number && <span>{profile.phone_number}</span>}
                            </div>

                            {profile.company_name && (
                                <p className="mt-1 text-[12px] text-[#637B98]">{profile.company_name}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid min-w-[360px] grid-cols-2 rounded-[8px] bg-[#F5F8FC] px-5 py-4">
                        <div className="border-r border-[#E0E7EF] pr-5">
                            <p className="text-[14px] text-[#71869D]">Mã khách hàng</p>
                            <p className="mt-2 text-[15px] font-bold text-[#102A56]">{profile.code || '-'}</p>
                        </div>

                        <div className="pl-5">
                            <p className="text-[14px] text-[#71869D]">Ngày tham gia</p>
                            <p className="mt-2 text-[15px] font-bold text-[#102A56]">{profile.date_create_formatted || '-'}</p>
                        </div>
                    </div>
                </section>

                {/* MAIN CONTENT */}
                {loadingProfile ? (
                    <div className="mt-3 flex min-h-[320px] items-center justify-center rounded-[10px] border border-[#E3EAF2] bg-white">
                        <Loading className="h-40" color="#0f4f9e" />
                    </div>
                ) : activeTab === 'profile' && (
                    <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1fr_1fr]">
                        {/* PERSONAL INFO */}
                        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <ProfileCircle size={20} color="#0875F5" variant="Bold" />
                                    <h3 className="text-[15px] font-semibold leading-tight text-[#173A69]">Thông tin cá nhân</h3>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDraftProfile(profile);
                                            setEditProfile(true);
                                        }}
                                        disabled={loadingProfile}
                                        className="flex h-8 items-center gap-2 rounded-md border border-[#D6E1EC] px-3 text-[12px] font-medium text-[#0875F5] hover:bg-[#F4F9FF] disabled:opacity-60"
                                    >
                                        <Edit2 size={15} />
                                        Chỉnh sửa
                                    </button>
                                </div>
                            </div>

                            <div className="mt-3 divide-y divide-[#EDF1F5]">
                                <ProfileRow label="Họ và tên" value={profile.full_name} edit={false} />
                                <ProfileRow label="Email" value={profile.email} edit={false} />
                                <ProfileRow label="Số điện thoại" value={profile.phone_number} edit={false} />
                                <ProfileRow label="Tên công ty" value={profile.company_name} edit={false} />
                                <ProfileRow label="Mã số thuế" value={profile.tax_code} edit={false} />
                                {profile.position && (
                                    <ProfileRow label="Chức vụ" value={profile.position} edit={false} />
                                )}
                                {profile.industry && (
                                    <ProfileRow label="Ngành nghề" value={profile.industry} edit={false} />
                                )}
                                <ProfileRow label="Ghi chú" value={profile.note} edit={false} />
                            </div>
                        </section>

                        {/* RIGHT */}
                        <div className="flex flex-col gap-3">
                            {/* ADDRESS */}
                            <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Location size={20} color="#0875F5" variant="Bold" />
                                        <h3 className="text-[15px] font-semibold leading-tight text-[#173A69]">Địa chỉ giao hàng</h3>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleOpenAddAddress}
                                        className="flex h-8 items-center gap-2 rounded-md bg-[#0875F5] px-4 text-[12px] font-medium text-white hover:bg-[#0069DF]"
                                    >
                                        <Add size={16} />
                                        Thêm địa chỉ
                                    </button>
                                </div>

                                <div className="mt-3 space-y-2">
                                    {addresses.length === 0 ? (
                                        <NoData type="table" titleText="Chưa có địa chỉ giao hàng nào" />
                                    ) : (
                                        addresses.map(item => (
                                            <AddressItem
                                                key={item.id}
                                                item={item}
                                                onSelect={() => handleDefaultAddress(item.id)}
                                                onEdit={() => handleOpenEditAddress(item)}
                                                onDelete={() => handleDeleteAddress(item)}
                                            />
                                        ))
                                    )}
                                </div>
                            </section>

                            {/* PASSWORD */}
                            <PasswordSection />
                        </div>
                    </div>
                )}

                {activeTab === 'address' && (
                    <section className="mt-3 rounded-[10px] border border-[#E3EAF2] bg-white p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Location size={20} color="#0875F5" variant="Bold" />
                                <h3 className="text-[15px] font-semibold leading-tight text-[#173A69]">Địa chỉ giao hàng</h3>
                            </div>

                            <button
                                type="button"
                                onClick={handleOpenAddAddress}
                                className="flex h-9 items-center gap-2 rounded-md bg-[#0875F5] px-4 text-[12px] font-medium text-white"
                            >
                                <Add size={16} />
                                Thêm địa chỉ
                            </button>
                        </div>

                        {addresses.length === 0 ? (
                            <div className="mt-4">
                                <NoData type="table" titleText="Chưa có địa chỉ giao hàng nào" />
                            </div>
                        ) : (
                            <div className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
                                {addresses.map(item => (
                                    <AddressItem
                                        key={item.id}
                                        item={item}
                                        onSelect={() => handleDefaultAddress(item.id)}
                                        onEdit={() => handleOpenEditAddress(item)}
                                        onDelete={() => handleDeleteAddress(item)}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeTab === 'security' && (
                    <section className="mt-3 max-w-[760px] rounded-[10px] border border-[#E3EAF2] bg-white p-4">
                        <PasswordSection />
                    </section>
                )}

                {activeTab === 'notification' && (
                    <EmptyTab title="Cài đặt thông báo" description="Quản lý các loại thông báo bạn muốn nhận." icon={<Notification size={28} />} />
                )}

                {activeTab === 'setting' && (
                    <EmptyTab title="Cài đặt khác" description="Quản lý các tùy chọn khác của tài khoản." icon={<Setting2 size={28} />} />
                )}
            </div>

            {editProfile && (
                <PopupCustom
                    open={true}
                    onClose={handleCancelEditProfile}
                    title="Cập nhật thông tin cá nhân"
                    classNameBtn="hidden"
                    classNameModeltime="w-[92vw] sm:w-[560px] max-w-[560px] p-5"
                    classNameIconClose="shrink-0"
                    lockScroll={true}
                >
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-[13px] font-medium text-[#365575]">Họ và tên</label>
                            <input
                                value={draftProfile.full_name}
                                onChange={e => handleChangeProfile('full_name', e.target.value)}
                                placeholder="Nhập họ và tên"
                                className="h-9 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[13px] font-medium text-[#365575]">Email</label>
                            <input
                                value={draftProfile.email}
                                onChange={e => handleChangeProfile('email', e.target.value)}
                                placeholder="Nhập email"
                                className="h-9 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[13px] font-medium text-[#365575]">Số điện thoại</label>
                            <input
                                value={draftProfile.phone_number}
                                inputMode="numeric"
                                maxLength={15}
                                onChange={e => handleChangeProfile('phone_number', e.target.value.replace(/\D/g, ''))}
                                placeholder="Nhập số điện thoại"
                                className="h-9 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[13px] font-medium text-[#365575]">Tên công ty</label>
                            <input
                                value={draftProfile.company_name}
                                onChange={e => handleChangeProfile('company_name', e.target.value)}
                                placeholder="Nhập tên công ty"
                                className="h-9 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[13px] font-medium text-[#365575]">Mã số thuế</label>
                            <input
                                value={draftProfile.tax_code}
                                onChange={e => handleChangeProfile('tax_code', e.target.value)}
                                placeholder="Nhập mã số thuế"
                                className="h-9 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-[13px] font-medium text-[#365575]">Ghi chú</label>
                            <textarea
                                rows={3}
                                value={draftProfile.note}
                                onChange={e => handleChangeProfile('note', e.target.value)}
                                placeholder="Nhập ghi chú"
                                className="w-full rounded-md border border-[#D6E1EC] px-3 py-2 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                            />
                        </div>
                    </div>

                    <div className="mt-5 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={handleCancelEditProfile}
                            disabled={savingProfile}
                            className="h-9 rounded-md border border-[#D6E1EC] px-4 text-[13px] font-medium text-[#637B98] hover:bg-[#F5F8FC]"
                        >
                            Hủy
                        </button>
                        <button
                            type="button"
                            disabled={savingProfile}
                            onClick={handleToggleEditProfile}
                            className="h-9 rounded-md bg-[#0875F5] px-4 text-[13px] font-medium text-white hover:bg-[#0069DF] disabled:opacity-60"
                        >
                            {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                    </div>
                </PopupCustom>
            )}

            {addressModalOpen && (
                <AddressModal
                    initialData={editingAddress}
                    saving={savingAddress}
                    onClose={() => {
                        setAddressModalOpen(false);
                        setEditingAddress(null);
                    }}
                    onSave={handleSaveAddress}
                />
            )}

            <PopupConfim
                type="warning"
                isOpen={Boolean(deletingAddress)}
                forceConfirm
                title="Xác nhận xóa địa chỉ"
                subtitle={
                    deletingAddress
                        ? `Bạn có chắc chắn muốn xóa địa chỉ ${deletingAddress.fullname || ''}${deletingAddress.address ? ` (${deletingAddress.address})` : ''}?`
                        : ''
                }
                cancel={() => setDeletingAddress(null)}
                save={handleConfirmDeleteAddress}
                onClose={() => setDeletingAddress(null)}
            />
        </>
    );
};

const ProfileRow = ({ label, value, edit, onChange, inputMode, maxLength }) => {
    return (
        <div className="grid min-h-[48px] grid-cols-[160px_1fr] items-center gap-4">
            <span className="text-[14px] text-[#637B98]">{label}</span>

            {edit ? (
                <input
                    value={value || ''}
                    inputMode={inputMode}
                    maxLength={maxLength}
                    onChange={event => onChange?.(event.target.value)}
                    className="h-8 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] font-medium text-[#203D66] outline-none focus:border-[#0875F5]"
                />
            ) : (
                <span className="text-[14px] font-semibold text-[#203D66]">{value || '-'}</span>
            )}
        </div>
    );
};

const AddressItem = ({ item, onSelect, onEdit, onDelete }) => {
    return (
        <div
            onClick={() => {
                if (!item.is_primary) onSelect?.();
            }}
            className={`flex w-full cursor-pointer items-start gap-3 rounded-[8px] border p-3 text-left transition ${item.is_primary ? 'border-[#87BEFF] bg-[#F3F9FF]' : 'border-[#DCE5EE] bg-white hover:bg-[#FAFCFE]'}`}
        >
            <div className="mt-1 flex size-5 shrink-0 items-center justify-center">
                <span className={`flex size-4 items-center justify-center rounded-full border ${item.is_primary ? 'border-[#0875F5] bg-[#0875F5]' : 'border-[#8AA0B7] bg-white'}`}>
                    {item.is_primary && <span className="size-1.5 rounded-full bg-white" />}
                </span>
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-semibold text-[#203D66]">{item.fullname || 'Người nhận'}</p>

                    {item.is_primary && (
                        <span className="rounded-full bg-[#E5F1FF] px-2 py-0.5 text-[12px] font-medium text-[#0875F5]">
                            Mặc định
                        </span>
                    )}
                </div>

                <p className="mt-1 text-[14px] leading-5 text-[#607996]">{item.address}</p>

                <div className="mt-1 flex items-center gap-2 text-[12px] text-[#637B98]">
                    <span>{item.phone}</span>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 pt-1">
                <button
                    type="button"
                    title="Sửa địa chỉ"
                    onClick={e => {
                        e.stopPropagation();
                        onEdit?.();
                    }}
                    className="rounded p-1 text-[#315A92] hover:bg-[#EAF4FF]"
                >
                    <Edit2 size={15} />
                </button>
                <button
                    type="button"
                    title="Xóa địa chỉ"
                    onClick={e => {
                        e.stopPropagation();
                        onDelete?.();
                    }}
                    className="rounded p-1 text-[#E53935] hover:bg-[#FEECEC]"
                >
                    <Trash size={15} />
                </button>
            </div>
        </div>
    );
};

const AddressModal = ({ initialData, saving, onClose, onSave }) => {
    const [fullname, setFullname] = useState(initialData?.fullname || '');
    const [phone, setPhone] = useState(initialData?.phone || '');
    const [address, setAddress] = useState(initialData?.address || '');
    const [isPrimary, setIsPrimary] = useState(Boolean(initialData?.is_primary));

    return (
        <PopupCustom
            open={true}
            onClose={onClose}
            title={initialData ? 'Cập nhật địa chỉ giao hàng' : 'Thêm địa chỉ giao hàng'}
            classNameBtn="hidden"
            classNameModeltime="w-[92vw] sm:w-[500px] max-w-[500px] p-5"
            classNameIconClose="shrink-0"
            lockScroll={true}
        >
            <div className="mt-4 space-y-3">
                <div>
                    <label className="mb-1 block text-[13px] font-medium text-[#365575]">Người nhận</label>
                    <input
                        value={fullname}
                        onChange={e => setFullname(e.target.value)}
                        placeholder="Nhập họ tên người nhận"
                        className="h-9 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-[13px] font-medium text-[#365575]">Số điện thoại</label>
                    <input
                        value={phone}
                        inputMode="numeric"
                        maxLength={15}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="Nhập số điện thoại"
                        className="h-9 w-full rounded-md border border-[#D6E1EC] px-3 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-[13px] font-medium text-[#365575]">Địa chỉ</label>
                    <textarea
                        rows={3}
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        placeholder="Nhập địa chỉ giao hàng chi tiết"
                        className="w-full rounded-md border border-[#D6E1EC] px-3 py-2 text-[13px] text-[#203D66] outline-none focus:border-[#0875F5]"
                    />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#365575]">
                    <input
                        type="checkbox"
                        checked={isPrimary}
                        onChange={e => setIsPrimary(e.target.checked)}
                        className="size-4 accent-[#0875F5]"
                    />
                    Đặt làm địa chỉ mặc định
                </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={saving}
                    className="h-9 rounded-md border border-[#D6E1EC] px-4 text-[13px] font-medium text-[#637B98] hover:bg-[#F5F8FC]"
                >
                    Hủy
                </button>
                <button
                    type="button"
                    disabled={saving}
                    onClick={() => onSave({ fullname, phone, address, is_primary: isPrimary })}
                    className="h-9 rounded-md bg-[#0875F5] px-4 text-[13px] font-medium text-white hover:bg-[#0069DF] disabled:opacity-60"
                >
                    {saving ? 'Đang lưu...' : 'Lưu địa chỉ'}
                </button>
            </div>
        </PopupCustom>
    );
};

const PasswordSection = () => {
    const showToast = useToast();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword) {
            showToast('error', 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới');
            return;
        }

        if (!confirmPassword) {
            showToast('error', 'Vui lòng nhập lại mật khẩu mới');
            return;
        }

        if (newPassword !== confirmPassword) {
            showToast('error', 'Mật khẩu mới không khớp');
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await apiCustomer.apiClientChangePassword({
                current_password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword,
            });

            if (res?.isSuccess !== false) {
                showToast('success', res?.message || 'Đổi mật khẩu thành công');
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                showToast('error', res?.message || 'Đổi mật khẩu thất bại');
            }
        } catch (error) {
            showToast(
                'error',
                error?.response?.data?.message || 'Có lỗi xảy ra khi đổi mật khẩu'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
            <div className="flex items-center gap-2">
                <Lock size={20} color="#0875F5" variant="Bold" />
                <h3 className="text-[15px] font-semibold leading-tight text-[#173A69]">Đổi mật khẩu</h3>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                <PasswordInput placeholder="Mật khẩu hiện tại" value={currentPassword} onChange={setCurrentPassword} show={showCurrent} onToggle={() => setShowCurrent(prev => !prev)} />
                <PasswordInput placeholder="Nhập lại mật khẩu mới" value={confirmPassword} onChange={setConfirmPassword} show={showConfirm} onToggle={() => setShowConfirm(prev => !prev)} />
                <PasswordInput placeholder="Mật khẩu mới" value={newPassword} onChange={setNewPassword} show={showNew} onToggle={() => setShowNew(prev => !prev)} />
                <button type="button" onClick={handleChangePassword} disabled={isSubmitting} className="flex h-10 items-center justify-center rounded-md bg-[#0875F5] text-[14px] font-medium text-white hover:bg-[#0069DF] disabled:cursor-not-allowed disabled:opacity-60">
                    {isSubmitting ? 'Đang xử lý...' : 'Đổi mật khẩu'}
                </button>
            </div>
        </section>
    );
};

const PasswordInput = ({ placeholder, value, onChange, show, onToggle }) => {
    return (
        <div className="flex h-10 items-center gap-2 rounded-md border border-[#D6E1EC] px-3 focus-within:border-[#0875F5]">
            <Lock size={16} color="#7890AA" />
            <input type={show ? 'text' : 'password'} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-[14px] text-[#304E70] outline-none placeholder:text-[#8CA0B5]" />
            <button type="button" onClick={onToggle} className="text-[#6F87A1]">
                {show ? <EyeSlash size={16} /> : <Eye size={16} />}
            </button>
        </div>
    );
};

const EmptyTab = ({ title, description, icon }) => {
    return (
        <section className="mt-3 flex min-h-[320px] flex-col items-center justify-center rounded-[10px] border border-[#E3EAF2] bg-white">
            <div className="flex size-14 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0875F5]">{icon}</div>
            <h3 className="mt-4 text-[15px] font-semibold leading-tight text-[#173A69]">{title}</h3>
            <p className="mt-1 text-[12px] text-[#71869D]">{description}</p>
        </section>
    );
};

export default AccountManagement;
