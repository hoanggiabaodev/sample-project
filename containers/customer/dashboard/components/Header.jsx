import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown2, LogoutCurve, User } from 'iconsax-react';

import AvatarText from '@/components/UI/common/user/AvatarText';
import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import useToast from '@/hooks/useToast';

const readProfile = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('customer_profile_fmrp');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const Header = () => {
  const router = useRouter();
  const showToast = useToast();
  const [profile, setProfile] = useState(null);
  const [openUser, setOpenUser] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const syncProfile = () => setProfile(readProfile());
    syncProfile();

    apiCustomer
      .apiClientProfile()
      .then(res => {
        const p = res?.data?.profile;
        if (!p) return;
        const prev = readProfile() || {};
        const next = {
          ...prev,
          name: p.company_name || p.full_name || p.name || prev.name || '',
          email: p.email || prev.email || '',
          avatar: p.image || prev.avatar || '',
          image: p.image || prev.image || '',
        };
        localStorage.setItem('customer_profile_fmrp', JSON.stringify(next));
        setProfile(next);
      })
      .catch(() => {});

    window.addEventListener('customer_profile_updated', syncProfile);
    window.addEventListener('storage', syncProfile);
    return () => {
      window.removeEventListener('customer_profile_updated', syncProfile);
      window.removeEventListener('storage', syncProfile);
    };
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
      const response = await apiCustomer.apiLogout();
      showToast('success', response?.message || 'Đăng xuất thành công');
    } catch (error) {
      // ignore server failure; still clear local session
    } finally {
      Cookies.remove('customerFMRP', { path: '/' });
      Cookies.remove('customerTokenFMRP', { path: '/' });
      Cookies.remove('customerApiKeyFMRP', { path: '/' });
      localStorage.removeItem('customer_profile_fmrp');
      router.replace('/customer/login');
    }
  };

  const displayName = profile?.name || '';
  const displayEmail = profile?.email || '';
  const avatarUrl = profile?.avatar || profile?.image || '';

  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 border-b border-[#E4EBF3] bg-white">
      <div className="flex flex-1 items-center justify-end px-6">
        <div className="flex items-center gap-5">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpenUser(prev => !prev)}
              className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-[#F5F8FC]"
            >
              <span className="relative h-fit w-fit rounded-full border border-[#1FC583]">
                {avatarUrl ? (
                  <img
                    alt=""
                    src={avatarUrl}
                    className="h-9 max-h-9 min-h-9 min-w-9 max-w-9 w-9 flex-shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <AvatarText fullName={displayName} className="!min-h-9 !max-h-9 !h-9 !min-w-9 !max-w-9 !w-9" />
                )}
              </span>

              {(displayName || displayEmail) && (
                <span className="hidden min-w-0 flex-col text-left md:flex">
                  {displayName && (
                    <span className="truncate text-sm font-semibold text-[#141522]">
                      {displayName}
                    </span>
                  )}

                  {displayEmail && (
                    <span className="truncate text-xs font-normal text-[#9295A4]">
                      {displayEmail}
                    </span>
                  )}
                </span>
              )}

              <ArrowDown2
                size={14}
                color="#173D75"
                className={`transition-transform ${openUser ? 'rotate-180' : ''}`}
              />
            </button>

            {openUser && (
              <div className="absolute right-0 top-full mt-2 w-[300px] rounded-lg border border-[#F2F4F7] bg-white shadow-[0px_4px_40px_0px_#2F416E1F]">
                <div className="flex space-x-3 border-b border-[#F2F4F7] p-4">
                  <div className="relative h-fit w-fit rounded-full border border-[#1FC583]">
                    {avatarUrl ? (
                      <img
                        alt=""
                        src={avatarUrl}
                        className="h-10 max-h-10 min-h-10 min-w-10 max-w-10 w-10 flex-shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <AvatarText fullName={displayName} className="!min-h-10 !max-h-10 !h-10 !min-w-10 !max-w-10 !w-10" />
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <h5 className="text-sm font-semibold text-[#141522]">{displayName}</h5>
                    <h6 className="text-sm font-normal text-[#9295A4]">{displayEmail}</h6>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => router.push('/customer/dashboard/account')}
                    className="group flex w-full items-center space-x-2 px-4 py-2.5 text-left outline-none hover:bg-[#F7F8F9]"
                  >
                    <User size={16} className="text-neutral-03 group-hover:text-neutral-07" />
                    <span className="text-base font-normal text-neutral-03 group-hover:text-neutral-07">Thông tin tài khoản</span>
                  </button>
                </div>

                <div className="border-t border-[#F2F4F7]" />

                <div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="group flex w-full items-center space-x-2 rounded-b-lg px-4 py-2.5 text-left outline-none hover:bg-[#F7F8F9]"
                  >
                    <LogoutCurve size={16} className="text-neutral-03 group-hover:text-neutral-07" />
                    <span className="text-base font-normal text-neutral-03 group-hover:text-neutral-07">Đăng xuất</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;