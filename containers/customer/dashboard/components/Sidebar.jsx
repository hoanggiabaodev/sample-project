import Link from 'next/link';
import { useRouter } from 'next/router';
import { Call, MessageText1 } from 'iconsax-react';
import { MENU } from './data';
import Image from 'next/image';
import { IMAGES } from '@/constants/images';

const isActivePath = (pathname, path) => {
  if (pathname === path) return true;
  if (path === '/customer/dashboard') return false;
  return pathname.startsWith(`${path}/`);
};

const Sidebar = () => {
  const router = useRouter();

  return (
    <aside className="hidden h-full w-[220px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[#E4EBF3] bg-white lg:flex">
      <div>
        <Link
          href="/customer/dashboard"
          className="flex h-[120px] shrink-0 cursor-pointer items-center justify-center px-6"
        >
          <Image
            alt="Viet Hung Auto"
            width={80}
            height={20}
            src={IMAGES.logoViethung}
            className="h-auto w-[120px] object-contain"
            priority
          />
        </Link>

        <nav className="space-y-1 px-3 py-3">
          {MENU.map(item => {
            const Icon = item.icon;
            const isActive = isActivePath(router.pathname, item.path);

            return (
              <Link
                key={item.label}
                href={item.path}
                className={`
                flex h-10 w-full items-center gap-3 rounded-md
                px-3 text-left text-[13px]
                transition-colors
                ${isActive
                    ? 'bg-[#DCEEFF] font-medium text-[#0875F5]'
                    : 'text-[#365983] hover:bg-[#F5F8FC]'
                  }
              `}
              >
                <Icon
                  size={18}
                  color="currentColor"
                  variant={
                    isActive
                      ? 'Bold'
                      : 'Linear'
                  }
                />

                <span className="flex-1">
                  {item.label}
                </span>

                {item.badge && (
                  <span className="flex size-4 items-center justify-center rounded-full bg-[#F04438] text-[9px] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="px-3 pb-3">
        <div className="rounded-lg border border-[#DDE7F0] bg-[#F7FBFF] p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-white text-[#0875F5] shadow-sm">
              <Call
                size={21}
                variant="Bold"
              />
            </div>

            <p className="text-[14px] font-semibold text-[#203D66]">
              Cần hỗ trợ?
            </p>
          </div>

          <p className="mt-3 text-xs leading-4 text-[#5B7593]">
            Liên hệ bộ phận
            <br />
            Kinh Doanh
          </p>

          <a
            href="tel:02812345678"
            className="mt-2 flex items-center gap-2 text-xs text-[#0875F5]"
          >
            <Call size={14} />
            028 1234 5678
          </a>

          <a
            href="mailto:support@viethungauto.vn"
            className="mt-1 flex items-center gap-2 text-xs text-[#0875F5]"
          >
            <MessageText1 size={14} />
            support@viethungauto.vn
          </a>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;