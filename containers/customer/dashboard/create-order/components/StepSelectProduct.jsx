import {
  ArrowRight2,
  Box,
  Calendar,
  DocumentText,
  ShoppingCart,
  Trash,
  User,
} from 'iconsax-react';

import { useEffect, useMemo, useState } from 'react';

import Pagination from '@/components/UI/pagination';
import ContainerPagination from '@/components/UI/common/ContainerPagination/ContainerPagination';
import { Customscrollbar } from '@/components/UI/common/Customscrollbar';

import {
  ColumnTable,
  HeaderTable,
  RowItemTable,
  RowTable,
} from '@/components/UI/common/Table';

import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import SearchComponent from '@/components/UI/filterComponents/searchComponent';
import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';
import NoData from '@/components/UI/noData/nodata';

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
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(15);

  const categories = useMemo(
    () => ['Tất cả', ...new Set(PRODUCTS.map(item => item.category))],
    []
  );

  const categoryOptions = useMemo(
    () =>
      categories.map(category => ({
        value: category,
        label: category,
      })),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const search = keyword.trim().toLowerCase();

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

      const matchCategory =
        categoryFilter === 'Tất cả' ||
        item.category === categoryFilter;

      return matchSearch && matchCategory;
    });
  }, [keyword, categoryFilter]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * limit;

    return filteredProducts.slice(start, start + limit);
  }, [filteredProducts, currentPage, limit]);

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, categoryFilter, limit]);

  const allPageSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every(product =>
      selectedProducts.some(item => item.id === product.id)
    );

  const somePageSelected = paginatedProducts.some(product =>
    selectedProducts.some(item => item.id === product.id)
  );

  const toggleAllPage = () => {
    if (allPageSelected) {
      paginatedProducts.forEach(product =>
        onRemoveProduct(product.id)
      );

      return;
    }

    paginatedProducts.forEach(product => {
      if (
        !selectedProducts.some(
          item => item.id === product.id
        )
      ) {
        onSelectProduct(product);
      }
    });
  };

  return (
    <div
      className="
        grid min-h-0 grid-cols-1 gap-3 p-3
        2xl:h-[calc(100dvh-215px)]
        2xl:min-h-[570px]
        2xl:max-h-[720px]
        3xl:max-h-[740px]
        2xl:grid-cols-[1.08fr_0.92fr]
      "
    >
      {/* ================================================= */}
      {/* LEFT */}
      {/* ================================================= */}

      <section
        className="
          flex min-h-0 min-w-0 flex-col
          overflow-hidden rounded-[10px]
          border border-[#E3EAF2]
          bg-white p-4
        "
      >
        {/* HEADER */}
        <div className="shrink-0">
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

            <SelectComponent
              options={categoryOptions}
              value={
                categoryFilter
                  ? {
                    value: categoryFilter,
                    label: categoryFilter,
                  }
                  : null
              }
              onChange={selected =>
                setCategoryFilter(
                  selected?.value || 'Tất cả'
                )
              }
              placeholder="Danh mục"
              isClearable
              className="!min-w-[140px]"
              styles={{
                ...configSelectFillter.styles,

                control: (base, state) => ({
                  ...configSelectFillter.styles.control(
                    base,
                    state
                  ),

                  height: 42,
                  minHeight: 42,
                }),
              }}
            />
          </div>
        </div>

        {/* ================================================= */}
        {/* PRODUCT TABLE */}
        {/* ================================================= */}

        <div className="mt-2 min-h-0 flex-1 overflow-hidden">
          <Customscrollbar className="h-full overflow-auto">
            <div className="w-full min-w-[760px]">
              <HeaderTable gridCols={9}>
                <ColumnTable
                  colSpan={0.5}
                  textAlign="center"
                >
                  <input
                    type="checkbox"
                    className="size-3.5 accent-[#0875F5]"
                    checked={allPageSelected}
                    ref={element => {
                      if (element) {
                        element.indeterminate =
                          !allPageSelected &&
                          somePageSelected;
                      }
                    }}
                    onChange={toggleAllPage}
                  />
                </ColumnTable>

                <ColumnTable
                  colSpan={1.5}
                  textAlign="left"
                >
                  Mã hàng
                </ColumnTable>

                <ColumnTable
                  colSpan={2}
                  textAlign="left"
                >
                  Tên sản phẩm
                </ColumnTable>

                <ColumnTable
                  colSpan={1.5}
                  textAlign="left"
                >
                  Danh mục
                </ColumnTable>

                <ColumnTable textAlign="left">
                  Đơn vị tính
                </ColumnTable>

                <ColumnTable textAlign="right">
                  Tồn kho
                </ColumnTable>

                <ColumnTable
                  colSpan={1.5}
                  textAlign="center"
                >
                  Thao tác
                </ColumnTable>
              </HeaderTable>

              {filteredProducts.length > 0 ? (
                <div className="divide-y divide-slate-200">
                  {paginatedProducts.map(product => {
                    const selected =
                      selectedProducts.some(
                        item =>
                          item.id === product.id
                      );

                    return (
                      <RowTable
                        key={product.id}
                        gridCols={9}
                      >
                        <RowItemTable
                          colSpan={0.5}
                          textAlign="center"
                        >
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
                        </RowItemTable>

                        <RowItemTable
                          colSpan={1.5}
                          textAlign="left"
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className="
                                flex size-8 shrink-0
                                items-center justify-center
                                rounded-md bg-[#F4F6F8]
                              "
                            >
                              <Box
                                size={18}
                                color="#52687E"
                              />
                            </div>

                            <span className="font-semibold">
                              {product.code}
                            </span>
                          </div>
                        </RowItemTable>

                        <RowItemTable
                          colSpan={2}
                          textAlign="left"
                        >
                          {product.name}
                        </RowItemTable>

                        <RowItemTable
                          colSpan={1.5}
                          textAlign="left"
                        >
                          {product.category}
                        </RowItemTable>

                        <RowItemTable textAlign="left">
                          {product.unit}
                        </RowItemTable>

                        <RowItemTable
                          textAlign="right"
                          className="font-semibold"
                        >
                          {product.stock.toLocaleString(
                            'vi-VN'
                          )}
                        </RowItemTable>

                        <RowItemTable
                          colSpan={1.5}
                          textAlign="center"
                        >
                          <button
                            type="button"
                            disabled={selected}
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
                                ? `
                                    cursor-not-allowed
                                    border-[#DCE5EE]
                                    bg-[#F5F7F9]
                                    text-[#9BA9B8]
                                  `
                                : `
                                    border-[#A8D2FC]
                                    bg-[#F0F7FF]
                                    text-[#0875F5]
                                    hover:bg-[#E2F0FF]
                                  `
                              }
                            `}
                          >
                            {selected
                              ? 'Đã chọn'
                              : 'Chọn'}
                          </button>
                        </RowItemTable>
                      </RowTable>
                    );
                  })}
                </div>
              ) : (
                <NoData />
              )}
            </div>
          </Customscrollbar>
        </div>

        {/* ================================================= */}
        {/* PAGINATION */}
        {/* ================================================= */}

        <div
          className="
            mt-3 flex shrink-0
            items-center justify-between gap-2
            border-t border-[#EDF1F5]
            pt-3
          "
        >
          {filteredProducts.length > 0 && (
            <ContainerPagination>
              <Pagination
                postsPerPage={limit}
                totalPosts={
                  filteredProducts.length
                }
                paginate={setCurrentPage}
                currentPage={currentPage}
              />
            </ContainerPagination>
          )}

          <DropdowLimit
            sLimit={setLimit}
            limit={limit}
            dataLang={{
              display: 'Hiển thị',
            }}
          />
        </div>
      </section>

      {/* ================================================= */}
      {/* RIGHT */}
      {/* ================================================= */}

      <div
        className="
          flex min-h-0 min-w-0
          flex-col gap-3
          overflow-hidden
        "
      >
        {/* ================================================= */}
        {/* SELECTED PRODUCTS */}
        {/* ================================================= */}

        <section
          className="
            flex h-[290px]
            min-h-0 shrink-0
            flex-col overflow-hidden
            rounded-[10px]
            border border-[#E3EAF2]
            bg-white p-4
          "
        >
          <div className="flex shrink-0 items-center justify-between">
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

          <div className="mt-3 min-h-0 flex-1 overflow-hidden">
            <Customscrollbar className="h-full overflow-auto">
              <table className="w-full min-w-[700px] border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr
                    className="
                      bg-[#F5F8FB]
                      text-left text-[12px]
                      font-medium text-[#536F8E]
                    "
                  >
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
                                event.target.value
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
                                  event.target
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
                  <div
                    className="
                    flex min-h-[100px]
                    items-center justify-center
                    text-sm text-[#8295A9]
                  "
                  >
                    Chưa chọn sản phẩm nào
                  </div>
                )}
            </Customscrollbar>
          </div>
        </section>

        {/* ================================================= */}
        {/* ORDER METHOD */}
        {/* ================================================= */}

        <section
          className="
            shrink-0
            rounded-[10px]
            border border-[#E3EAF2]
            bg-white p-4
          "
        >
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
                flex min-h-[74px]
                items-center justify-center
                gap-3 rounded-md
                border px-3 py-2
                ${orderType === 'manual'
                  ? `
                      border-[#0875F5]
                      bg-[#F5FAFF]
                    `
                  : `
                      border-[#DCE5EE]
                      bg-white
                    `
                }
              `}
            >
              <div
                className="
                  flex size-10
                  shrink-0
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
                flex min-h-[74px]
                items-center justify-center
                gap-3 rounded-md
                border px-3 py-2
                ${orderType === 'import'
                  ? `
                      border-[#0875F5]
                      bg-[#F5FAFF]
                    `
                  : `
                      border-[#DCE5EE]
                      bg-white
                    `
                }
              `}
            >
              <div
                className="
                  flex size-10
                  shrink-0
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
                <p className="text-[13px] font-semibold text-[#203D66]">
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
        {/* ORDER INFORMATION */}
        {/* ================================================= */}

        <section
          className="
            flex min-h-0 flex-1
            flex-col overflow-hidden
            rounded-[10px]
            border border-[#E3EAF2]
            bg-white p-3
          "
        >
          <h2 className="shrink-0 text-[17px] font-semibold text-[#203D66]">
            Thông tin đơn hàng
          </h2>

          {/* FORM */}
          <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-x-4 gap-y-2 md:grid-cols-2">
              {/* NAME */}

              <div>
                <label
                  className="
                    mb-1 block
                    text-[11px]
                    font-medium text-[#405F80]
                  "
                >
                  Người đặt hàng

                  <span className="ml-1 text-[#F04438]">
                    *
                  </span>
                </label>

                <div
                  className="
                    flex h-8 items-center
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
                <label
                  className="
                    mb-1 block
                    text-[11px]
                    font-medium text-[#405F80]
                  "
                >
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
                    h-8 w-full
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
                <label
                  className="
                    mb-1 block
                    text-[11px]
                    font-medium text-[#405F80]
                  "
                >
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
                    h-8 w-full
                    rounded-md border
                    border-[#D6E1EC]
                    px-3 text-[12px]
                    text-[#304E70]
                    outline-none
                    focus:border-[#0875F5]
                  "
                />
              </div>

              {/* NOTE */}

              <div>
                <label
                  className="
                    mb-1 block
                    text-[11px]
                    font-medium text-[#405F80]
                  "
                >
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
                      h-[50px] w-full
                      resize-none rounded-md
                      border border-[#D6E1EC]
                      px-3 py-2
                      text-[12px]
                      text-[#304E70]
                      outline-none
                      placeholder:text-[#9AABBC]
                      focus:border-[#0875F5]
                    "
                  />

                  <span
                    className="
                      absolute bottom-1.5 right-2
                      text-[10px]
                      text-[#91A2B4]
                    "
                  >
                    {orderInfo.note.length}
                    /500
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ACTIONS */}

          <div
            className="
              mt-2 grid shrink-0
              grid-cols-2 gap-3
              border-t border-[#EDF1F5]
              pt-2
            "
          >
            <button
              type="button"
              className="
                flex h-9 items-center
                justify-center gap-2
                rounded-md border
                border-[#0875F5]
                bg-white
                text-[12px]
                font-medium
                text-[#0875F5]
                hover:bg-[#F3F8FF]
              "
            >
              <DocumentText size={16} />

              Lưu nháp
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={
                !selectedProducts.length
              }
              className={`
                flex h-9 items-center
                justify-center gap-3
                rounded-md
                text-[12px]
                font-semibold
                ${selectedProducts.length
                  ? `
                      bg-[#0875F5]
                      text-white
                      hover:bg-[#0069DF]
                    `
                  : `
                      cursor-not-allowed
                      bg-[#DCE5EE]
                      text-[#91A1B3]
                    `
                }
              `}
            >
              Tiếp tục

              <ArrowRight2 size={16} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default StepSelectProduct;