import { DocumentDownload } from 'iconsax-react';

import { IMAGES } from '@/constants/images';

import Image from 'next/image';

const Hero = () => {
  return (
    <section className="relative min-h-[130px] overflow-hidden border-b border-[#E4EBF3] bg-[#EFF8FF]">
      <div className="absolute right-6 top-1/2 hidden h-[148px] w-[500px] -translate-y-1/2 xl:block">
        <Image
          src={IMAGES.dashboardBg}
          alt="Viet Hung Auto"
          fill
          className="object-contain object-right"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-[#F7FBFF] via-[#F7FBFF]/90 to-transparent" />

      <div className="relative z-10 flex min-h-[130px] items-center justify-between px-6 py-4">
        <div>
          <h1 className="text-[30px] font-bold leading-tight text-[#102A56]">
            Lịch sử giao hàng
          </h1>

          <p className="mt-2 text-[17px] text-[#536E8D]">
            Theo dõi chi tiết tình trạng giao hàng của các đơn hàng đã đặt.
          </p>
        </div>

        {/* <div className="hidden pr-[430px] xl:block">
          <button
            type="button"
            className="flex h-10 items-center justify-center gap-2 rounded-md border border-[#0875F5] bg-white px-5 text-[12px] font-medium text-[#0875F5] transition hover:bg-[#F0F7FF]"
          >
            <DocumentDownload size={17} />

            Xuất file
          </button>
        </div> */}
      </div>
    </section>
  );
};

export default Hero;