import {
    Add,
    Camera,
    Edit2,
    Eye,
    EyeSlash,
    Location,
    Lock,
    More,
    Notification,
    ProfileCircle,
    Setting2,
    User,
} from 'iconsax-react';

import { useRef, useState } from 'react';

import { IMAGES } from '@/constants/images';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import useToast from '@/hooks/useToast';

import Image from 'next/image';

const TABS = [
    {
        key: 'profile',
        label: 'Thông tin cá nhân',
        icon: User,
    },
    {
        key: 'address',
        label: 'Địa chỉ giao hàng',
        icon: Location,
    },
    {
        key: 'security',
        label: 'Bảo mật',
        icon: Lock,
    },
    {
        key: 'notification',
        label: 'Thông báo',
        icon: Notification,
    },
    {
        key: 'setting',
        label: 'Cài đặt khác',
        icon: Setting2,
    },
];

const initialProfile = {
    name: 'Nguyễn Văn An',
    email: 'an@abc.com.vn',
    phone: '0901 234 567',
    company: 'Công ty TNHH ABC',
    taxCode: '0301234567',
    position: 'Giám đốc',
    industry: 'Sửa chữa ô tô',
    note: 'Khách hàng VIP',
};

const initialAddresses = [
    {
        id: 1,
        name: 'Trụ sở chính',
        address: '123 Nguyễn Văn Linh, Phường Tân Phong, Quận 7, TP. Hồ Chí Minh',
        contactName: 'Nguyễn Văn An',
        phone: '0901 234 567',
        isDefault: true,
    },
    {
        id: 2,
        name: 'Chi nhánh Hà Nội',
        address: 'Số 68 Trần Duy Hưng, Phường Trung Hòa, Quận Cầu Giấy, Hà Nội',
        contactName: 'Nguyễn Văn An',
        phone: '0901 234 567',
        isDefault: false,
    },
];

const AccountManagement = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [profile, setProfile] = useState(initialProfile);
    const [addresses, setAddresses] = useState(initialAddresses);
    const [editProfile, setEditProfile] = useState(false);
    const [avatar, setAvatar] = useState(null);
    const fileInputRef = useRef(null);

    const handleUploadAvatar = event => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => setAvatar(reader.result);
        reader.readAsDataURL(file);
        event.target.value = '';
    };

    const handleChangeProfile = (key, value) => {
        setProfile(prev => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleDefaultAddress = id => {
        setAddresses(prev =>
            prev.map(item => ({
                ...item,
                isDefault: item.id === id,
            }))
        );
    };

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
                        <div className="relative">
                            {avatar ? (
                                <img src={avatar} alt="avatar" className="size-[82px] rounded-full border border-[#D6E1EC] object-cover" />
                            ) : (
                                <div className="flex size-[82px] items-center justify-center rounded-full bg-[#DDEBFF] text-[28px] font-bold text-[#123F82]">NA</div>
                            )}

                            <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full border-2 border-white bg-[#0875F5] text-white hover:bg-[#0069DF]">
                                <Camera size={15} />
                            </button>

                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUploadAvatar} className="hidden" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h2 className="text-[20px] font-bold text-[#102A56]">Nguyễn Văn An</h2>

                                <span className="rounded-full bg-[#EAF4FF] px-3 py-1 text-[12px] font-medium text-[#0875F5]">Khách hàng thân thiết</span>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-[#637B98]">
                                <span>an@abc.com.vn</span>

                                <span className="h-3 w-px bg-[#C7D2DF]" />

                                <span>0901 234 567</span>
                            </div>

                            <p className="mt-1 text-[12px] text-[#637B98]">Công ty TNHH ABC</p>
                        </div>
                    </div>

                    <div className="grid min-w-[360px] grid-cols-2 rounded-[8px] bg-[#F5F8FC] px-5 py-4">
                        <div className="border-r border-[#E0E7EF] pr-5">
                            <p className="text-[14px] text-[#71869D]">Mã khách hàng</p>

                            <p className="mt-2 text-[15px] font-bold text-[#102A56]">KH001234</p>
                        </div>

                        <div className="pl-5">
                            <p className="text-[14px] text-[#71869D]">Ngày tham gia</p>

                            <p className="mt-2 text-[15px] font-bold text-[#102A56]">15/01/2024</p>
                        </div>
                    </div>
                </section>

                {/* TABS */}
                {/* <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-[8px] border border-[#E3EAF2] bg-white md:grid-cols-3 xl:grid-cols-5">
                {TABS.map(tab => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.key;

                    return (
                        <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)} className={`flex h-11 items-center justify-center gap-2 border-r border-[#E8EEF4] text-[15px] font-medium transition ${active ? 'bg-[#0875F5] text-white' : 'bg-white text-[#365575] hover:bg-[#F7FAFD]'}`}>
                            <Icon size={17} color="currentColor" />

                            {tab.label}
                        </button>
                    );
                })}
            </div> */}

                {/* MAIN CONTENT */}
                {activeTab === 'profile' && (
                    <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1fr_1fr]">
                        {/* PERSONAL INFO */}
                        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <ProfileCircle size={20} color="#0875F5" variant="Bold" />

                                    <h3 className="text-[15px] font-semibold leading-tight text-[#173A69]">Thông tin cá nhân</h3>
                                </div>

                                <button type="button" onClick={() => setEditProfile(prev => !prev)} className="flex h-8 items-center gap-2 rounded-md border border-[#D6E1EC] px-3 text-[12px] font-medium text-[#0875F5] hover:bg-[#F4F9FF]">
                                    <Edit2 size={15} />

                                    {editProfile ? 'Hoàn tất' : 'Chỉnh sửa'}
                                </button>
                            </div>

                            <div className="mt-3 divide-y divide-[#EDF1F5]">
                                <ProfileRow label="Họ và tên" value={profile.name} edit={editProfile} onChange={value => handleChangeProfile('name', value)} />

                                <ProfileRow label="Email" value={profile.email} edit={editProfile} onChange={value => handleChangeProfile('email', value)} />

                                <ProfileRow label="Số điện thoại" value={profile.phone} edit={editProfile} onChange={value => handleChangeProfile('phone', value)} />

                                <ProfileRow label="Tên công ty" value={profile.company} edit={editProfile} onChange={value => handleChangeProfile('company', value)} />

                                <ProfileRow label="Mã số thuế" value={profile.taxCode} edit={editProfile} onChange={value => handleChangeProfile('taxCode', value)} />

                                <ProfileRow label="Chức vụ" value={profile.position} edit={editProfile} onChange={value => handleChangeProfile('position', value)} />

                                <ProfileRow label="Ngành nghề" value={profile.industry} edit={editProfile} onChange={value => handleChangeProfile('industry', value)} />

                                <ProfileRow label="Ghi chú" value={profile.note} edit={editProfile} onChange={value => handleChangeProfile('note', value)} />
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

                                    <button type="button" className="flex h-8 items-center gap-2 rounded-md bg-[#0875F5] px-4 text-[12px] font-medium text-white hover:bg-[#0069DF]">
                                        <Add size={16} />

                                        Thêm địa chỉ
                                    </button>
                                </div>

                                <div className="mt-3 space-y-2">
                                    {addresses.map(item => (
                                        <AddressItem key={item.id} item={item} onSelect={() => handleDefaultAddress(item.id)} />
                                    ))}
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

                            <button type="button" className="flex h-9 items-center gap-2 rounded-md bg-[#0875F5] px-4 text-[12px] font-medium text-white">
                                <Add size={16} />

                                Thêm địa chỉ
                            </button>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
                            {addresses.map(item => (
                                <AddressItem key={item.id} item={item} onSelect={() => handleDefaultAddress(item.id)} />
                            ))}
                        </div>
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
        </>
    );
};

const ProfileRow = ({ label, value, edit, onChange }) => {
    return (
        <div className="grid min-h-[48px] grid-cols-[160px_1fr] items-center gap-4">
            <span className="text-[14px] text-[#637B98]">{label}</span>

            {edit ? (
                <input value={value} onChange={event => onChange(event.target.value)} className="h-8 w-full rounded-md border border-[#D6E1EC] px-3 text-[12px] font-medium text-[#203D66] outline-none focus:border-[#0875F5]" />
            ) : (
                <span className="text-[14px] font-semibold text-[#203D66]">{value}</span>
            )}
        </div>
    );
};

const AddressItem = ({ item, onSelect }) => {
    return (
        <button type="button" onClick={onSelect} className={`flex w-full items-start gap-3 rounded-[8px] border p-3 text-left transition ${item.isDefault ? 'border-[#87BEFF] bg-[#F3F9FF]' : 'border-[#DCE5EE] bg-white hover:bg-[#FAFCFE]'}`}>
            <div className="mt-1 flex size-5 shrink-0 items-center justify-center">
                <span className={`flex size-4 items-center justify-center rounded-full border ${item.isDefault ? 'border-[#0875F5] bg-[#0875F5]' : 'border-[#8AA0B7] bg-white'}`}>
                    {item.isDefault && <span className="size-1.5 rounded-full bg-white" />}
                </span>
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-semibold text-[#203D66]">{item.name}</p>

                    {item.isDefault && <span className="rounded-full bg-[#E5F1FF] px-2 py-0.5 text-[12px] font-medium text-[#0875F5]">Mặc định</span>}
                </div>

                <p className="mt-1 text-[14px] leading-5 text-[#607996]">{item.address}</p>

                <div className="mt-1 flex items-center gap-2 text-[12px] text-[#637B98]">
                    <span>{item.contactName}</span>

                    <span className="h-3 w-px bg-[#D7E0E9]" />

                    <span>{item.phone}</span>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-4 pt-2">
                <Edit2 size={15} color="#315A92" />

                <More size={17} color="#315A92" className="rotate-90" />
            </div>
        </button>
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
            const res = await apiCustomer.apiChangePassword({
                old_password: currentPassword,
                new_password: newPassword,
                confirm_password: newPassword,
            });

            if (res?.isSuccess) {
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