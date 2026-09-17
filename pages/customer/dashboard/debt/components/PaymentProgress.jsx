const PaymentProgress = () => {
  return (
    <div className="rounded-lg border border-[#E5EBF2] bg-white p-3">
      <h2 className="text-[15px] font-semibold text-[#203D66]">
        Tiến độ thanh toán tháng này
      </h2>

      <div className="mt-5 flex items-center gap-3">
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#EAF2FA]">
          <div className="h-full w-[62%] rounded-full bg-[#2E90FA]" />
        </div>

        <span className="text-[17px] font-bold text-[#0875F5]">
          62%
        </span>
      </div>

      <div className="mt-4 space-y-3 text-[12px]">
        <div className="flex justify-between">
          <span className="text-[#5E7693]">
            Đã thanh toán
          </span>

          <span className="font-semibold text-[#12B76A]">
            78,500,000 đ
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-[#5E7693]">
            Còn phải thanh toán
          </span>

          <span className="font-semibold text-[#F04438]">
            47,600,000 đ
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-[#5E7693]">
            Tổng công nợ
          </span>

          <span className="font-semibold text-[#102A56]">
            125,400,000 đ
          </span>
        </div>
      </div>
    </div>
  );
};

export default PaymentProgress;