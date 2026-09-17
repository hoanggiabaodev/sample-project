import {
  ArrowRight2,
  Box,
  Calendar,
  DocumentText,
  User,
} from 'iconsax-react';

const CustomerInfoItem = ({
  icon,
  text,
}) => {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="flex size-6 shrink-0 items-center justify-center">
        {icon}
      </div>

      <span className="text-base font-medium text-[#405F80]">
        {text}
      </span>
    </div>
  );
};

const StepOrderInfo = ({
  orderInfo,
  onChangeOrderInfo,
  onBack,
  onNext,
}) => {
  return (
    <div className="grid grid-cols-1 gap-3 p-3 xl:grid-cols-[1fr_420px]">
      {/* ================================================= */}
      {/* ORDER INFO */}
      {/* ================================================= */}

      <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-5">
        <h2 className="text-xl font-semibold text-[#203D66]">
          Thông tin đơn hàng
        </h2>

        <div className="mt-5 space-y-4">
          {/* CODE */}

          <div>
            <label className="mb-2 block text-base font-medium text-[#405F80]">
              Mã đơn hàng
            </label>

            <div
              className="flex h-10 items-center rounded-md border border-[#D6E1EC] bg-[#F8FAFC]"
            >
              <input
                value={
                  orderInfo.orderCode
                }
                readOnly
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-[#304E70] outline-none"
              />

              <span className="border-l border-[#E0E7EF] px-3 text-sm text-[#8394A8]">
                Tự động tạo
              </span>
            </div>
          </div>

          {/* ORDER DATE */}

          <div>
            <label className="mb-2 block text-base font-medium text-[#405F80]">
              Ngày đặt hàng

              <span className="ml-1 text-[#F04438]">
                *
              </span>
            </label>

            <div className="flex h-10 items-center rounded-md border border-[#D6E1EC] px-3">
              <input
                value={
                  orderInfo.orderDate
                }
                onChange={event =>
                  onChangeOrderInfo(
                    'orderDate',
                    event.target.value
                  )
                }
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
              />

              <Calendar
                size={16}
                color="#607C9B"
              />
            </div>
          </div>

          {/* DELIVERY */}

          <div>
            <label className="mb-2 block text-base font-medium text-[#405F80]">
              Thời gian giao hàng mong muốn

              <span className="ml-1 text-[#F04438]">
                *
              </span>
            </label>

            <div className="flex h-10 items-center rounded-md border border-[#D6E1EC] px-3">
              <input
                value={
                  orderInfo.deliveryDate
                }
                onChange={event =>
                  onChangeOrderInfo(
                    'deliveryDate',
                    event.target.value
                  )
                }
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
              />

              <Calendar
                size={16}
                color="#607C9B"
              />
            </div>
          </div>

          {/* ADDRESS */}

          <div>
            <label className="mb-2 block text-base font-medium text-[#405F80]">
              Địa chỉ giao hàng

              <span className="ml-1 text-[#F04438]">
                *
              </span>
            </label>

            <input
              value={
                orderInfo.deliveryAddress
              }
              onChange={event =>
                onChangeOrderInfo(
                  'deliveryAddress',
                  event.target.value
                )
              }
              className="
                h-10 w-full rounded-md
                border border-[#D6E1EC]
                px-3 text-sm
                text-[#304E70]
                outline-none
                focus:border-[#0875F5]
              "
            />
          </div>

          {/* NOTE */}

          <div>
            <label className="mb-2 block text-base font-medium text-[#405F80]">
              Ghi chú
            </label>

            <div className="relative">
              <textarea
                value={orderInfo.note}
                onChange={event =>
                  onChangeOrderInfo(
                    'note',
                    event.target.value
                  )
                }
                maxLength={500}
                placeholder="Nhập ghi chú cho đơn hàng (nếu có)..."
                className="
                  h-[105px] w-full
                  resize-none rounded-md
                  border border-[#D6E1EC]
                  p-3 text-sm
                  text-[#304E70]
                  outline-none
                  placeholder:text-[#A1AFBE]
                  focus:border-[#0875F5]
                "
              />

              <span className="absolute bottom-2 right-3 text-xs text-[#95A5B5]">
                {orderInfo.note.length}
                /500
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================= */}
      {/* CUSTOMER */}
      {/* ================================================= */}

      <section className="flex flex-col rounded-[10px] border border-[#E3EAF2] bg-white p-5">
        <h2 className="text-xl font-semibold text-[#203D66]">
          Thông tin người đặt hàng
        </h2>

        <div className="mt-4 divide-y divide-[#EDF2F6]">
          <CustomerInfoItem
            icon={
              <User
                size={16}
                color="#526E8E"
              />
            }
            text={
              orderInfo.customerName
            }
          />

          <CustomerInfoItem
            icon={
              <Box
                size={16}
                color="#526E8E"
              />
            }
            text={
              orderInfo.companyName
            }
          />

          <CustomerInfoItem
            icon={
              <DocumentText
                size={16}
                color="#526E8E"
              />
            }
            text={orderInfo.phone}
          />

          <CustomerInfoItem
            icon={
              <DocumentText
                size={16}
                color="#526E8E"
              />
            }
            text={orderInfo.email}
          />
        </div>

        <button
          type="button"
          className="mt-4 self-start text-base font-medium text-[#0875F5]"
        >
          Thay đổi thông tin
        </button>

        <div className="mt-auto grid grid-cols-2 gap-3 pt-8 xl:grid-cols-1">
          <button
            type="button"
            onClick={onBack}
            className="flex h-11 items-center justify-center rounded-md border border-[#0875F5] text-base font-semibold text-[#0875F5]"
          >
            Quay lại
          </button>

          <button
            type="button"
            onClick={onNext}
            className="flex h-11 items-center justify-center gap-2 rounded-md bg-[#0875F5] text-base font-semibold text-white hover:bg-[#0069DF]"
          >
            Tiếp theo

            <ArrowRight2 size={16} />
          </button>
        </div>
      </section>
    </div>
  );
};

export default StepOrderInfo;