import {
  ArrowLeft2,
  ArrowRight2,
  Box,
  Calendar,
  DocumentText,
  ShoppingCart,
  Trash,
  User,
} from 'iconsax-react';
import { useMemo, useState } from 'react';

import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import configSelectFillter from '@/configs/configSelectFillter';
import { PRODUCTS } from './data';

const StepSelectProduct = ({
  selectedProducts,
  onSelectProduct,
  onRemoveProduct,
  onChangeProduct,
  onClearAll,
  orderType,
  onChangeOrderType,
  orderInfo,
  onChangeOrderInfo,
  onNext,
}) => {
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tất cả');

  const categories = useMemo(
    () => ['Tất cả', ...new Set(PRODUCTS.map(item => item.category))],
    []
  );

  const categoryOptions = useMemo(
    () => categories.map(category => ({ value: category, label: category })),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const search = keyword
      .trim()
      .toLowerCase();

    return PRODUCTS.filter(item => {
      const matchSearch =
        !search ||
        `
        ${item.code}
        ${item.name}
        ${item.category}
      `
          .toLowerCase()
          .includes(search);
      const matchCategory = categoryFilter === 'Tất cả' || item.category === categoryFilter;

      return matchSearch && matchCategory;
    });
  }, [keyword, categoryFilter]);

  return (
    <div className="grid grid-cols-1 gap-3 p-3 2xl:grid-cols-[1.08fr_0.92fr]">
      {/* ================================================= */}
      {/* LEFT */}

      <section className="min-w-0 rounded-[10px] border border-[#E3EAF2] bg-white p-4">
        <h2 className="text-[17px] font-semibold text-[#203D66]">
          Chọn sản phẩm
        </h2>

        <div className="mt-3 h-px bg-[#EDF1F5]" />

        {/* SEARCH */}

        <div className="mt-3 flex gap-2">
          <SearchComponent
            placeholder="Tìm sản phẩm, mã hàng, tên sản phẩm ..."
            value={keyword}
            onChange={event =>
              setKeyword(event.target.value)
            }
            classInput="!text-[16px]"
            openWidth={340}
          />

          {/* FILTER */}

          <SelectComponent
            options={categoryOptions}
            value={
              categoryFilter
                ? { value: categoryFilter, label: categoryFilter }
                : null
            }
            onChange={selected =>
              setCategoryFilter(selected?.value || 'Tất cả')
            }
            placeholder="Danh mục"
            isClearable
            className="!min-w-[140px]"
            styles={{
              ...configSelectFillter.styles,
              control: (base, state) => ({
                ...configSelectFillter.styles.control(base, state),
                height: 42,
                minHeight: 42,
              }),
            }}
          />
        </div>

        {/* ================================================= */}
        {/* PRODUCT TABLE */}
        {/* ================================================= */}

        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="bg-[#F5F8FB] text-left text-sm font-medium text-[#4F6986]">
                <th className="w-10 px-2 py-2 text-center">
                  <input
                    type="checkbox"
                    className="size-3.5"
                  />
                </th>

                <th className="px-2 py-2">
                  Mã hàng
                </th>

                <th className="px-2 py-2">
                  Tên sản phẩm
                </th>

                <th className="px-2 py-2">
                  Danh mục
                </th>

                <th className="px-2 py-2">
                  Đơn vị tính
                </th>

                <th className="px-2 py-2 text-right">
                  Tồn kho
                </th>

                <th className="px-2 py-2 text-center">
                  Thao tác
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map(
                product => {
                  const selected =
                    selectedProducts.some(
                      item =>
                        item.id ===
                        product.id
                    );

                  return (
                    <tr
                      key={product.id}
                      className="
                        border-b
                        border-[#EDF1F5]
                        text-[12px]
                        text-[#365575]
                        hover:bg-[#FAFCFE]
                      "
                    >
                      <td className="px-2 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => {
                            if (selected) {
                              onRemoveProduct(
                                product.id
                              );
                            } else {
                              onSelectProduct(
                                product
                              );
                            }
                          }}
                          className="size-3.5 accent-[#0875F5]"
                        />
                      </td>

                      <td className="px-2 py-2">
                        <div className="flex items-center gap-2">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#F4F6F8]">
                            <Box
                              size={18}
                              color="#52687E"
                            />
                          </div>

                          <span className="font-semibold">
                            {product.code}
                          </span>
                        </div>
                      </td>

                      <td className="px-2 py-2">
                        {product.name}
                      </td>

                      <td className="px-2 py-2">
                        {product.category}
                      </td>

                      <td className="px-2 py-2">
                        {product.unit}
                      </td>

                      <td className="px-2 py-2 text-right font-semibold">
                        {product.stock.toLocaleString(
                          'vi-VN'
                        )}
                      </td>

                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          disabled={
                            selected
                          }
                          onClick={() =>
                            onSelectProduct(
                              product
                            )
                          }
                          className={`
                            rounded-md border
                            px-4 py-1.5
                            text-[12px]
                            font-medium
                            ${selected
                              ? 'cursor-not-allowed border-[#DCE5EE] bg-[#F5F7F9] text-[#9BA9B8]'
                              : 'border-[#A8D2FC] bg-[#F0F7FF] text-[#0875F5] hover:bg-[#E2F0FF]'
                            }
                          `}
                        >
                          {selected
                            ? 'Đã chọn'
                            : 'Chọn'}
                        </button>
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>

        {/* ================================================= */}
        {/* PAGINATION */}
        {/* ================================================= */}

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-[12px] text-[#7389A3]">
            Hiển thị 8 / 120 sản phẩm
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-md border border-[#DCE5EE] text-[#526D8B]"
            >
              <ArrowLeft2 size={13} />
            </button>

            {[1, 2, 3, 4, 5].map(
              page => (
                <button
                  key={page}
                  type="button"
                  className={`
                    flex size-8
                    items-center
                    justify-center
                    rounded-md border
                    text-[12px]
                    ${page === 1
                      ? 'border-[#0875F5] bg-[#0875F5] text-white'
                      : 'border-[#DCE5EE] bg-white text-[#526D8B]'
                    }
                  `}
                >
                  {page}
                </button>
              )
            )}

            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-md border border-[#DCE5EE] text-[12px] text-[#526D8B]"
            >
              ...
            </button>

            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-md border border-[#DCE5EE] text-[12px] text-[#526D8B]"
            >
              15
            </button>

            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-md border border-[#DCE5EE] text-[#526D8B]"
            >
              <ArrowRight2 size={13} />
            </button>
          </div>

          <button
            type="button"
            className="
              flex h-8 min-w-[90px]
              items-center justify-between
              rounded-md border
              border-[#DCE5EE]
              px-3 text-[12px]
              text-[#4E6987]
            "
          >
            8 / trang

            <ArrowRight2
              size={11}
              className="rotate-90"
            />
          </button>
        </div>
      </section>

      {/* ================================================= */}
      {/* RIGHT */}
      {/* ================================================= */}

      <div className="min-w-0 space-y-3">
        {/* ================================================= */}
        {/* SELECTED PRODUCT */}
        {/* ================================================= */}

        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#203D66]">
              Danh sách sản phẩm đã chọn (
              {selectedProducts.length})
            </h2>

            <button
              type="button"
              onClick={onClearAll}
              className="
                flex items-center
                gap-1.5 text-[12px]
                font-medium text-[#0875F5]
              "
            >
              <Trash size={14} />

              Xóa tất cả
            </button>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse">
              <thead>
                <tr className="bg-[#F5F8FB] text-left text-sm font-medium text-[#536F8E]">
                  <th className="px-2 py-2">
                    STT
                  </th>

                  <th className="px-2 py-2">
                    Mã hàng
                  </th>

                  <th className="px-2 py-2">
                    Tên sản phẩm
                  </th>

                  <th className="px-2 py-2">
                    Đơn vị tính
                  </th>

                  <th className="px-2 py-2">
                    Số lượng
                  </th>

                  <th className="px-2 py-2">
                    Ngày giao (dự kiến)
                  </th>

                  <th className="px-2 py-2 text-center">
                    Thao tác
                  </th>
                </tr>
              </thead>

              <tbody>
                {selectedProducts.map(
                  (item, index) => (
                    <tr
                      key={item.id}
                      className="
                        border-b
                        border-[#EDF1F5]
                        text-[11px]
                        text-[#365575]
                      "
                    >
                      <td className="px-2 py-2">
                        {index + 1}
                      </td>

                      <td className="px-2 py-2 font-semibold">
                        {item.code}
                      </td>

                      <td className="px-2 py-2">
                        {item.name}
                      </td>

                      <td className="px-2 py-2">
                        {item.unit}
                      </td>

                      <td className="px-2 py-2">
                        <input
                          type="number"
                          min={1}
                          value={
                            item.quantity
                          }
                          onChange={event =>
                            onChangeProduct(
                              item.id,
                              'quantity',
                              event.target
                                .value
                            )
                          }
                          className="
                            h-8 w-[85px]
                            rounded-md border
                            border-[#D5E0EB]
                            px-2 text-[12px]
                            outline-none
                            focus:border-[#0875F5]
                          "
                        />
                      </td>

                      <td className="px-2 py-2">
                        <div
                          className="
                            flex h-8
                            min-w-[145px]
                            items-center gap-2
                            rounded-md border
                            border-[#D5E0EB]
                            px-2
                          "
                        >
                          <input
                            value={
                              item.deliveryDate
                            }
                            onChange={event =>
                              onChangeProduct(
                                item.id,
                                'deliveryDate',
                                event
                                  .target
                                  .value
                              )
                            }
                            placeholder="dd/mm/yyyy"
                            className="
                              min-w-0 flex-1
                              bg-transparent
                              text-[12px]
                              outline-none
                            "
                          />

                          <Calendar
                            size={14}
                            color="#607C9B"
                          />
                        </div>
                      </td>

                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveProduct(
                              item.id
                            )
                          }
                          className="text-[#F04438]"
                        >
                          <Trash size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>

            {selectedProducts.length ===
              0 && (
                <div className="flex min-h-[100px] items-center justify-center text-sm text-[#8295A9]">
                  Chưa chọn sản phẩm nào
                </div>
              )}
          </div>
        </section>

        {/* ================================================= */}
        {/* ORDER METHOD */}
        {/* ================================================= */}

        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
          <h2 className="text-[17px] font-semibold text-[#203D66]">
            Phương thức tạo đơn
          </h2>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* MANUAL */}

            <button
              type="button"
              onClick={() =>
                onChangeOrderType('manual')
              }
              className={`
                flex min-h-[86px]
                items-center justify-center
                gap-3 rounded-md
                border p-3
                ${orderType === 'manual'
                  ? 'border-[#0875F5] bg-[#F5FAFF]'
                  : 'border-[#DCE5EE] bg-white'
                }
              `}
            >
              <div
                className="
                  flex size-10
                  items-center
                  justify-center
                  rounded-full
                  bg-[#DCEEFF]
                  text-[#0875F5]
                "
              >
                <ShoppingCart
                  size={22}
                  variant="Bold"
                />
              </div>

              <div className="text-left">
                <p className="text-[13px] font-semibold text-[#0875F5]">
                  Chọn sản phẩm thủ công
                </p>

                <p className="mt-1 text-[11px] text-[#758AA2]">
                  Chọn từng sản phẩm
                </p>
              </div>
            </button>

            {/* IMPORT */}

            <button
              type="button"
              onClick={() =>
                onChangeOrderType('import')
              }
              className={`
                flex min-h-[86px]
                items-center justify-center
                gap-3 rounded-md
                border p-3
                ${orderType === 'import'
                  ? 'border-[#0875F5] bg-[#F5FAFF]'
                  : 'border-[#DCE5EE] bg-white'
                }
              `}
            >
              <div
                className="
                  flex size-10
                  items-center
                  justify-center
                  rounded-full
                  bg-[#F4F6F8]
                  text-[#365575]
                "
              >
                <DocumentText size={22} />
              </div>

              <div className="text-left">
                <p className="text-sm font-semibold text-[#203D66]">
                  Import file mẫu
                </p>

                <div className="mt-1 flex items-center gap-3 text-[11px]">
                  <span className="text-[#758AA2]">
                    Tải lên file Excel
                  </span>

                  <span className="font-medium text-[#0875F5]">
                    Tải file mẫu ↓
                  </span>
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* ================================================= */}
        {/* CUSTOMER INFO */}
        {/* ================================================= */}

        <section className="rounded-[10px] border border-[#E3EAF2] bg-white p-4">
          <h2 className="text-[17px] font-semibold text-[#203D66]">
            Thông tin đơn hàng
          </h2>

          <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
            {/* NAME */}

            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-[#405F80]">
                Người đặt hàng

                <span className="ml-1 text-[#F04438]">
                  *
                </span>
              </label>

              <div
                className="
                  flex h-9 items-center
                  gap-2 rounded-md
                  border border-[#D6E1EC]
                  px-3
                "
              >
                <User
                  size={15}
                  color="#5A7695"
                />

                <input
                  value={
                    orderInfo.customerName
                  }
                  onChange={event =>
                    onChangeOrderInfo(
                      'customerName',
                      event.target.value
                    )
                  }
                  className="
                    h-full min-w-0
                    flex-1 bg-transparent
                    text-[12px]
                    text-[#304E70]
                    outline-none
                  "
                />
              </div>
            </div>

            {/* PHONE */}

            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-[#405F80]">
                Số điện thoại
              </label>

              <input
                value={orderInfo.phone}
                onChange={event =>
                  onChangeOrderInfo(
                    'phone',
                    event.target.value
                  )
                }
                className="
                  h-9 w-full
                  rounded-md border
                  border-[#D6E1EC]
                  px-3 text-[12px]
                  text-[#304E70]
                  outline-none
                  focus:border-[#0875F5]
                "
              />
            </div>

            {/* EMAIL */}

            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-[#405F80]">
                Email
              </label>

              <input
                value={orderInfo.email}
                onChange={event =>
                  onChangeOrderInfo(
                    'email',
                    event.target.value
                  )
                }
                className="
                  h-9 w-full rounded-md
                  border border-[#D6E1EC]
                  px-3 text-[12px]
                  text-[#304E70]
                  outline-none
                  focus:border-[#0875F5]
                "
              />
            </div>

            {/* NOTE */}

            <div className="row-span-2">
              <label className="mb-1.5 block text-[11px] font-medium text-[#405F80]">
                Ghi chú (nếu có)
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
                  placeholder="Nhập ghi chú..."
                  className="
                    h-[76px] w-full
                    resize-none rounded-md
                    border border-[#D6E1EC]
                    p-3 text-[12px]
                    text-[#304E70]
                    outline-none
                    placeholder:text-[#9AABBC]
                    focus:border-[#0875F5]
                  "
                />

                <span className="absolute bottom-2 right-2 text-[10px] text-[#91A2B4]">
                  {orderInfo.note.length}
                  /500
                </span>
              </div>
            </div>
          </div>

          {/* ACTIONS */}

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              className="
                flex h-10 items-center
                justify-center gap-2
                rounded-md border
                border-[#0875F5]
                bg-white
                text-[13px]
                font-medium
                text-[#0875F5]
                hover:bg-[#F3F8FF]
              "
            >
              <DocumentText size={17} />

              Lưu nháp
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={
                !selectedProducts.length
              }
              className={`
                flex h-10 items-center
                justify-center gap-3
                rounded-md text-[13px]
                font-semibold
                ${selectedProducts.length
                  ? 'bg-[#0875F5] text-white hover:bg-[#0069DF]'
                  : 'cursor-not-allowed bg-[#DCE5EE] text-[#91A1B3]'
                }
              `}
            >
              Tiếp tục

              <ArrowRight2 size={17} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default StepSelectProduct;