import { TickCircle } from 'iconsax-react';

const StepComplete = ({
  orderCode,
  orderDate,
  onCreateNew,
  onViewOrders,
}) => {
  return (
    <div className="flex min-h-[520px] items-start justify-center p-6 pt-10">
      <div
        className="w-full max-w-[520px] rounded-[12px] border border-[#E3EAF2] bg-white px-8 py-10 text-center shadow-[0_10px_35px_rgba(16,42,86,0.06)]"
      >
        {/* ICON */}

        <div className="mx-auto flex size-[72px] items-center justify-center rounded-full bg-[#D1FADF] text-[#12B76A]">
          <TickCircle
            size={42}
            variant="Bold"
          />
        </div>

        <h2 className="mt-5 text-[24px] font-bold text-[#102A56]">
          Đặt hàng thành công!
        </h2>

        <p className="mx-auto mt-3 max-w-[390px] text-[12px] leading-5 text-[#6F849C]">
          Đơn hàng của bạn đã được gửi đến
          bộ phận Kinh Doanh.
          <br />
          Chúng tôi sẽ liên hệ xác nhận
          trong thời gian sớm nhất.
        </p>

        {/* INFO */}

        <div className="mt-6 grid grid-cols-2 rounded-lg bg-[#F4F8FC] p-4">
          <div className="border-r border-[#DCE5EE]">
            <p className="text-sm text-[#8193A7]">
              Mã đơn hàng
            </p>

            <p className="mt-1 text-base font-semibold text-[#203D66]">
              {orderCode}
            </p>
          </div>

          <div>
            <p className="text-sm text-[#8193A7]">
              Ngày đặt hàng
            </p>

            <p className="mt-1 text-base font-semibold text-[#203D66]">
              {orderDate}
            </p>
          </div>
        </div>

        {/* BUTTON */}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCreateNew}
            className="
              flex h-11 items-center
              justify-center rounded-md
              border border-[#0875F5]
              text-base font-semibold
              text-[#0875F5]
              hover:bg-[#F4F9FF]
            "
          >
            Tạo đơn hàng mới
          </button>

          <button
            type="button"
            onClick={onViewOrders}
            className="
              flex h-11 items-center
              justify-center rounded-md
              bg-[#0875F5]
              text-base font-semibold
              text-white
              hover:bg-[#0069DF]
            "
          >
            Xem đơn hàng của tôi
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepComplete;