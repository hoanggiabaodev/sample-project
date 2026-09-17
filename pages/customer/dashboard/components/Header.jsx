import { IMAGES } from '@/constants/images';
import { ArrowRight2, Notification, ProfileCircle } from 'iconsax-react';
import Image from 'next/image';

const Header = () => {
  return (
    <header className="sticky top-0 z-50 flex h-[80px] border-b border-[#E4EBF3] bg-white">
      <div className="flex w-[220px] shrink-0 items-center justify-center border-r border-[#DCE5EF] px-6">
        <Image
          alt="Viet Hung Auto"
          width={80}
          height={20}
          src={IMAGES.logoViethung}
          className="h-auto w-[100px] object-contain"
          priority
        />
      </div>

      <div className="flex flex-1 items-center justify-end px-4">
        <div className="flex items-center gap-5">
          <div className="relative">
            <Notification
              size={21}
              color="#315A92"
            />

            <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-[#F04438] text-[9px] font-semibold text-white">
              3
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-[#086CD9] text-white">
              <ProfileCircle
                size={23}
                color="currentColor"
              />
            </div>

            <div className="hidden text-sm leading-4 xl:block">
              <p className="font-medium text-[#344054]">
                Công ty TNHH ABC
              </p>

              <p className="text-[#102A56]">
                Nguyễn Văn An
              </p>
            </div>

            <ArrowRight2
              size={14}
              color="#173D75"
              className="rotate-90"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;