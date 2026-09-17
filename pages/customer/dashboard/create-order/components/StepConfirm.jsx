import {
  ArrowRight2,
  Edit2,
  InfoCircle,
} from 'iconsax-react';

const SummaryRow = ({
  label,
  value,
  last = false,
}) => {
  return (
    <div
      className={`grid grid-cols-[145px_1fr] gap-4 px-3 py-3 text-[15px] ${last ? '' : 'border-b border-[#EDF2F6]'}`}
    >
      <span className="font-medium text-[#526D8B]">
        {label}
      </span>

      <span className="font-medium text-[#203D66]">
        {value}
      </span>
    </div>
  );
};

const StepConfirm = ({
  orderInfo,
  selectedProducts,
  onEditStep,
  onBack,
  onSubmit,
}) => {
  return (
    <div className="p-3">
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {/* ================================================= */}
        {/* SUMMARY ORDER */}
        {/* ================================================= */}

        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#203D66]">
              Thông tin đơn hàng
            </h2>

            <button
              type="button"
              onClick={() =>
                onEditStep(2)
              }
              className="flex items-center gap-1 text-sm font-medium text-[#0875F5]"
            >
              <Edit2 size={14} />

              Chỉnh sửa
            </button>
          </div>

          <div className="mt-4">
            <SummaryRow
              label="Mã đơn hàng"
              value={
                orderInfo.orderCode
              }
            />

            <SummaryRow
              label="Ngày đặt hàng"
              value={
                orderInfo.orderDate
              }
            />

            <SummaryRow
              label="Thời gian giao hàng"
              value={
                orderInfo.deliveryDate
              }
            />

            <SummaryRow
              label="Địa chỉ giao hàng"
              value={
                orderInfo.deliveryAddress
              }
            />

            <SummaryRow
              label="Người đặt hàng"
              value={
                orderInfo.customerName
              }
            />

            <SummaryRow
              label="Số điện thoại"
              value={
                orderInfo.phone
              }
            />

            <SummaryRow
              label="Email"
              value={
                orderInfo.email
              }
            />

            <SummaryRow
              label="Ghi chú"
              value={
                orderInfo.note ||
                'Không có'
              }
              last
            />
          </div>
        </section>

        {/* ================================================= */}
        {/* PRODUCT SUMMARY */}
        {/* ================================================= */}

        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#203D66]">
              Danh sách sản phẩm (
              {selectedProducts.length})
            </h2>

            <button
              type="button"
              onClick={() =>
                onEditStep(1)
              }
              className="flex items-center gap-1 text-sm font-medium text-[#0875F5]"
            >
              <Edit2 size={14} />

              Chỉnh sửa
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse">
              <thead>
                <tr className="bg-[#F5F8FB] text-left text-[15px] text-[#526D8B]">
                  <th className="px-3 py-2">
                    STT
                  </th>

                  <th className="px-3 py-2">
                    Mã hàng
                  </th>

                  <th className="px-3 py-2">
                    Tên sản phẩm
                  </th>

                  <th className="px-3 py-2 text-right">
                    Số lượng
                  </th>

                  <th className="px-3 py-2">
                    Đơn vị tính
                  </th>
                </tr>
              </thead>

              <tbody>
                {selectedProducts.map(
                  (item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF2F6] text-[15px] text-[#365575]"
                    >
                      <td className="px-3 py-3">
                        {index + 1}
                      </td>

                      <td className="px-3 py-3 font-medium">
                        {item.code}
                      </td>

                      <td className="px-3 py-3">
                        {item.name}
                      </td>

                      <td className="px-3 py-3 text-right font-semibold">
                        {Number(
                          item.quantity
                        ).toLocaleString(
                          'vi-VN'
                        )}
                      </td>

                      <td className="px-3 py-3">
                        {item.unit}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          {/* INFO */}

          <div className="mt-5 flex gap-3 rounded-md bg-[#EAF5FF] p-4">
            <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#0875F5] text-white">
              <InfoCircle
                size={15}
                variant="Bold"
              />
            </div>

            <p className="text-sm leading-5 text-[#456684]">
              Sau khi xác nhận, đơn hàng
              sẽ được chuyển đến bộ phận
              Kinh Doanh để kiểm tra và xác
              nhận.
              <br />
              Bạn có thể theo dõi trạng thái
              đơn hàng tại mục “Đơn hàng của
              tôi”.
            </p>
          </div>
        </section>
      </div>

      {/* ACTIONS */}

      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onBack}
          className="
            flex h-11 items-center
            justify-center rounded-md
            border border-[#0875F5]
            bg-white text-base
            font-semibold
            text-[#0875F5]
          "
        >
          Quay lại
        </button>

        <button
          type="button"
          onClick={onSubmit}
          className="
            flex h-11 items-center
            justify-center gap-2
            rounded-md bg-[#0875F5]
            text-base font-semibold
            text-white
            hover:bg-[#0069DF]
          "
        >
          Gửi đơn hàng

          <ArrowRight2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default StepConfirm;