import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { IMAGES } from '@/constants/images';
import Cookies from 'js-cookie';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { LogoutCurve, User, ArrowDown2 } from 'iconsax-react';

const MENU = [
  { label: 'Tổng quan', href: '/customer/dashboard' },
];

const readProfile = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('customer_profile_fmrp');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const CustomerLayout = ({ children }) => {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [openUser, setOpenUser] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setProfile(readProfile());
  }, []);

  useEffect(() => {
    const onClickOutside = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenUser(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await apiCustomer.apiLogout();
    } catch (error) {
      // ignore server failure; still clear local session
    } finally {
      Cookies.remove('customerFMRP', { path: '/' });
      Cookies.remove('customerTokenFMRP', { path: '/' });
      Cookies.remove('customerApiKeyFMRP', { path: '/' });
      localStorage.removeItem('customer_profile_fmrp');
      localStorage.removeItem('customer_account_fmrp');
      localStorage.removeItem('customer_remember_fmrp');
      router.replace('/customer/login');
    }
  };

  const displayName = profile?.name || 'Khách hàng';

  return (
    <div className="flex h-dvh flex-col bg-[#F5F8FC]">
      {/* <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-[#E4E7EC] bg-white px-4 md:px-8">
        <Link href="/customer/dashboard" className="flex items-center gap-3">
          <Image alt="logo" width={160} height={36} src={IMAGES.logoViethung} className="object-contain" />
          <span className="hidden text-[#11315B] font-medium md:block">Cổng dịch vụ khách hàng</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {MENU.map(item => {
            const active = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`responsive-text-sm transition-colors ${active ? 'text-[#0F4F9E] font-medium' : 'text-[#475467] hover:text-[#0F4F9E]'}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setOpenUser(prev => !prev)}
            className="flex items-center gap-2 rounded-full border border-[#E4E7EC] py-1.5 pl-1.5 pr-3 hover:bg-[#F5F8FC]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7F2FB] text-[#0F4F9E]">
              <User size={18} variant="Bold" />
            </span>
            <span className="hidden max-w-[140px] truncate responsive-text-sm text-[#344054] md:block">{displayName}</span>
            <ArrowDown2 size={14} className="text-[#667085]" />
          </button>

          {openUser && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl border border-[#E4E7EC] bg-white p-2 shadow-lg">
              <div className="border-b border-[#F2F4F7] px-3 py-2">
                <p className="responsive-text-sm font-medium text-[#101828]">{displayName}</p>
                <p className="responsive-text-xs text-[#667085]">{profile?.company || 'Công ty TNHH Viet Hung Auto'}</p>
                <p className="responsive-text-xs text-[#667085]">{profile?.phone || ''}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left responsive-text-sm text-[#D92D20] hover:bg-[#FEF3F2]"
              >
                <LogoutCurve size={18} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </header> */}

      <main className="min-h-0 flex-1">{children}</main>

      {/* <footer className="border-t border-[#E4E7EC] bg-white px-4 py-4 text-center md:px-8">
        <p className="responsive-text-xs text-[#98A2B3]">
          © {new Date().getFullYear()} Viet Hung Auto — Cổng dịch vụ khách hàng
        </p>
      </footer> */}
    </div>
  );
};

export default CustomerLayout;