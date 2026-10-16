import { useDebt } from '../context/DebtContext';

const PaymentProgress = () => {
  const { debt } = useDebt();

  const progress = debt?.monthly_progress ?? {};

  const progressPercent = Math.min(
    Math.max(Number(progress.progress_percent) || 0, 0),
    100
  );

  return (
    <div className="rounded-lg border border-[#E5EBF2] bg-white p-3">
      <h2 className="text-[14px] font-semibold leading-tight text-[#203D66]">
        {progress.title ?? 'Tiến độ thanh toán tháng này'}
      </h2>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#EAF2FA]">
          <div
            className="h-full rounded-full bg-[#2E90FA]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <span className="text-[17px] font-bold text-[#0875F5]">
          {progressPercent}%
        </span>
      </div>

      <div className="mt-4 space-y-3 text-[12px]">
        <div className="flex justify-between">
          <span className="text-[#5E7693]">
            Đã thanh toán
          </span>

          <span className="font-semibold text-[#12B76A]">
            {progress.paid_amount_formatted ?? '0 đ'}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-[#5E7693]">
            Còn phải thanh toán
          </span>

          <span className="font-semibold text-[#F04438]">
            {progress.remaining_amount_formatted ?? '0 đ'}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-[#5E7693]">
            Tổng công nợ
          </span>

          <span className="font-semibold text-[#102A56]">
            {progress.total_debt_formatted ?? '0 đ'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PaymentProgress;
