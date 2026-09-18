import { ArrowLeft2, ArrowRight2, Calendar, SearchNormal1 } from 'iconsax-react';
import { DEBT_LIST, STATUS_STYLE } from './data';

const DebtList = () => {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E5EBF2] bg-white">
      <div className="px-3 pt-3">
        <h2 className="text-[15px] font-semibold text-[#203D66]">
          Danh sách công nợ
        </h2>

        <div className="mt-3 flex flex-wrap gap-2">
          <div className="flex h-8 min-w-[250px] flex-1 items-center gap-2 rounded-md border border-[#D9E3ED] px-2">
            <SearchNormal1
              size={14}
              color="#6483A7"
            />

            <input
              placeholder="Tìm theo mã hóa đơn, đơn hàng..."
              className="w-full bg-transparent text-[12px] outline-none placeholder:text-[#8EA0B3]"
            />
          </div>

          <button
            type="button"
            className="flex h-8 items-center gap-2 rounded-md border border-[#D9E3ED] px-3 text-[12px] text-[#486685]"
          >
            Từ ngày
            <span className="font-medium">
              01/08/2026
            </span>

            <ArrowRight2 size={12} />

            <span>
              30/09/2026
            </span>

            <Calendar size={14} />
          </button>

          <button
            type="button"
            className="flex h-8 min-w-[160px] items-center justify-between rounded-md border border-[#D9E3ED] px-3 text-[12px] text-[#486685]"
          >
            Tất cả trạng thái

            <ArrowRight2
              size={12}
              className="rotate-90"
            />
          </button>

          <button
            type="button"
            className="flex h-8 items-center gap-2 rounded-md bg-[#0875F5] px-4 text-[12px] font-medium text-white"
          >
            ↓
            Tải sao kê
          </button>
        </div>
      </div>

      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr className="bg-[#EEF5FC] text-left text-[11px] font-medium text-[#476484]">
              <th className="px-3 py-2">
                Mã hóa đơn
              </th>
              <th className="px-3 py-2">
                Đơn hàng
              </th>
              <th className="px-3 py-2">
                Ngày phát sinh
              </th>
              <th className="px-3 py-2">
                Hạn thanh toán
              </th>
              <th className="px-3 py-2 text-right">
                Số tiền
              </th>
              <th className="px-3 py-2 text-right">
                Đã thanh toán
              </th>
              <th className="px-3 py-2 text-right">
                Còn lại
              </th>
              <th className="px-3 py-2">
                Trạng thái
              </th>
              <th className="px-3 py-2 text-center">
                Thao tác
              </th>
            </tr>
          </thead>

          <tbody>
            {DEBT_LIST.map(item => (
              <tr
                key={item.invoice}
                className="border-t border-[#EEF2F6] text-[11px] text-[#3E5C7D] hover:bg-[#FAFCFE]"
              >
                <td className="px-3 py-1.5 font-medium text-[#0875F5] underline">
                  {item.invoice}
                </td>

                <td className="px-3 py-1.5">
                  {item.order}
                </td>

                <td className="px-3 py-1.5">
                  {item.date}
                </td>

                <td className="px-3 py-1.5">
                  {item.due}
                </td>

                <td className="px-3 py-1.5 text-right font-medium">
                  {item.amount}
                </td>

                <td className="px-3 py-1.5 text-right">
                  {item.paid}
                </td>

                <td className="px-3 py-1.5 text-right font-medium">
                  {item.remain}
                </td>

                <td className="px-3 py-1.5">
                  <span
                    className={`
                      inline-flex whitespace-nowrap rounded-full px-2 py-1
                      ${STATUS_STYLE[item.status]}
                    `}
                  >
                    {item.status}
                  </span>
                </td>

                <td className="px-3 py-1.5 text-center">
                  <button
                    type="button"
                    className="min-w-[60px] rounded border border-[#CFE0F0] px-2 py-1 text-[#315C8C]"
                  >
                    {item.status ===
                      'Quá hạn' ||
                      item.status ===
                      'Đã thanh toán một phần'
                      ? 'Chi tiết'
                      : 'Xem'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[#EDF1F5] px-3 py-2">
        <span className="text-[11px] text-[#6D8299]">
          Hiển thị 1 - 8 của 8 hóa đơn
        </span>

        <div className="flex items-center gap-1">
          <button className="flex size-7 items-center justify-center rounded border border-[#DCE5EE]">
            <ArrowLeft2 size={12} />
          </button>

          <button className="flex size-7 items-center justify-center rounded bg-[#0875F5] text-[12px] text-white">
            1
          </button>

          <button className="flex size-7 items-center justify-center rounded border border-[#DCE5EE]">
            <ArrowRight2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DebtList;