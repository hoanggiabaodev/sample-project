import {
  Box,
  Category,
  DocumentText,
  Heart,
  ShoppingCart,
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

import {
  CATEGORIES,
  PRODUCTS,
  PRODUCT_STATUS,
  SORT_OPTIONS,
} from './data';

const DEFAULT_LIMIT = 10;

const selectStyles = {
  ...configSelectFillter.styles,

  control: (base, state) => ({
    ...configSelectFillter.styles.control(base, state),

    height: 42,
    minHeight: 42,
  }),
};

const ProductTable = () => {
  const [viewMode, setViewMode] = useState('grid');

  const [keyword, setKeyword] = useState('');

  const [categoryFilter, setCategoryFilter] =
    useState('Tất cả');

  const [statusFilter, setStatusFilter] =
    useState('Tất cả');

  const [sortOrder, setSortOrder] =
    useState('Mới nhất');

  const [currentPage, setCurrentPage] =
    useState(1);

  const [limit, setLimit] =
    useState(DEFAULT_LIMIT);

  const categoryOptions = useMemo(
    () =>
      CATEGORIES.map(category => ({
        value: category.name,
        label: category.name,
      })),
    []
  );

  const statusOptions = useMemo(
    () => [
      {
        value: 'Tất cả',
        label: 'Tất cả',
      },

      ...[
        ...new Set(
          PRODUCTS.map(item => item.status)
        ),
      ].map(status => ({
        value: status,
        label: status,
      })),
    ],
    []
  );

  const sortOptions = useMemo(
    () =>
      SORT_OPTIONS.map(option => ({
        value: option,
        label: option,
      })),
    []
  );

  const filteredProducts = useMemo(() => {
    const search = keyword
      .trim()
      .toLowerCase();

    const list = PRODUCTS.filter(item => {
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

      const matchStatus =
        statusFilter === 'Tất cả' ||
        item.status === statusFilter;

      return (
        matchSearch &&
        matchCategory &&
        matchStatus
      );
    });

    if (sortOrder === 'Giá tăng dần') {
      return [...list].sort(
        (a, b) => a.price - b.price
      );
    }

    if (sortOrder === 'Giá giảm dần') {
      return [...list].sort(
        (a, b) => b.price - a.price
      );
    }

    if (sortOrder === 'Tên A-Z') {
      return [...list].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    return list;
  }, [
    keyword,
    categoryFilter,
    statusFilter,
    sortOrder,
  ]);

  const paginatedProducts = useMemo(() => {
    const start =
      (currentPage - 1) * limit;

    return filteredProducts.slice(
      start,
      start + limit
    );
  }, [
    filteredProducts,
    currentPage,
    limit,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    keyword,
    categoryFilter,
    statusFilter,
    sortOrder,
    limit,
  ]);

  return (
    <>
      {/* ============================================= */}
      {/* CATEGORY */}
      {/* ============================================= */}

      <div
        className="
          grid grid-cols-2 gap-2
          md:grid-cols-4
          xl:grid-cols-7
        "
      >
        {CATEGORIES.map(
          (category, index) => {
            const active =
              categoryFilter ===
              category.name;

            return (
              <button
                key={category.name}
                type="button"
                onClick={() =>
                  setCategoryFilter(
                    category.name
                  )
                }
                className={`
                  flex h-[62px]
                  min-w-0
                  items-center
                  gap-3
                  rounded-[8px]
                  border
                  px-4
                  text-left
                  transition

                  ${active
                    ? `
                        border-[#0875F5]
                        bg-[#F0F7FF]
                      `
                    : `
                        border-[#E3EAF2]
                        bg-white
                        hover:bg-[#F8FBFF]
                      `
                  }
                `}
              >
                <div
                  className={`
                    flex size-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-md

                    ${active
                      ? `
                          bg-[#DCEEFF]
                          text-[#0875F5]
                        `
                      : `
                          bg-[#F4F6F8]
                          text-[#6B8198]
                        `
                    }
                  `}
                >
                  {index === 0 ? (
                    <Category size={19} />
                  ) : (
                    <Box size={19} />
                  )}
                </div>

                <div className="min-w-0">
                  <p
                    className={`
                      truncate
                      text-[12px]
                      font-semibold

                      ${active
                        ? 'text-[#0875F5]'
                        : 'text-[#203D66]'
                      }
                    `}
                  >
                    {category.name}
                  </p>

                  <p className="mt-0.5 text-[11px] text-[#71869D]">
                    {category.count}
                  </p>
                </div>
              </button>
            );
          }
        )}
      </div>

      {/* ============================================= */}
      {/* FILTER */}
      {/* ============================================= */}

      <div
        className="
          mt-3 flex
          flex-wrap
          items-center
          gap-2
        "
      >
        <SearchComponent
          placeholder="Tìm sản phẩm, mã hàng, tên sản phẩm..."
          value={keyword}
          onChange={event =>
            setKeyword(
              event.target.value
            )
          }
          classInput="!text-[14px]"
          openWidth={420}
        />

        <SelectComponent
          options={categoryOptions}
          value={
            categoryFilter
              ? {
                value:
                  categoryFilter,
                label:
                  categoryFilter,
              }
              : null
          }
          onChange={selected =>
            setCategoryFilter(
              selected?.value ||
              'Tất cả'
            )
          }
          placeholder="Danh mục"
          isClearable
          className="!min-w-[150px]"
          styles={selectStyles}
        />

        <SelectComponent
          options={statusOptions}
          value={
            statusFilter
              ? {
                value:
                  statusFilter,
                label:
                  statusFilter,
              }
              : null
          }
          onChange={selected =>
            setStatusFilter(
              selected?.value ||
              'Tất cả'
            )
          }
          placeholder="Tình trạng"
          isClearable
          className="!min-w-[150px]"
          styles={selectStyles}
        />

        <SelectComponent
          options={sortOptions}
          value={
            sortOrder
              ? {
                value: sortOrder,
                label: sortOrder,
              }
              : null
          }
          onChange={selected =>
            setSortOrder(
              selected?.value ||
              'Mới nhất'
            )
          }
          placeholder="Sắp xếp"
          isClearable={false}
          className="!min-w-[170px]"
          styles={selectStyles}
        />

        {/* VIEW MODE */}

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setViewMode('grid')
            }
            className={`
              flex size-[42px]
              items-center
              justify-center
              rounded-md
              border

              ${viewMode === 'grid'
                ? `
                    border-[#0875F5]
                    bg-[#0875F5]
                    text-white
                  `
                : `
                    border-[#DCE5EE]
                    bg-white
                    text-[#536F8E]
                  `
              }
            `}
          >
            <Category size={18} />
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode('list')
            }
            className={`
              flex size-[42px]
              items-center
              justify-center
              rounded-md
              border

              ${viewMode === 'list'
                ? `
                    border-[#0875F5]
                    bg-[#0875F5]
                    text-white
                  `
                : `
                    border-[#DCE5EE]
                    bg-white
                    text-[#536F8E]
                  `
              }
            `}
          >
            <DocumentText size={18} />
          </button>
        </div>
      </div>

      {/* ============================================= */}
      {/* GRID VIEW */}
      {/* ============================================= */}

      {viewMode === 'grid' && (
        <div
          className="
            mt-3 grid
            grid-cols-1
            gap-2
            sm:grid-cols-2
            lg:grid-cols-3
            xl:grid-cols-4
            2xl:grid-cols-5
          "
        >
          {paginatedProducts.length >
            0 ? (
            paginatedProducts.map(
              product => (
                <div
                  key={product.id}
                  className="
                    overflow-hidden
                    rounded-[8px]
                    border
                    border-[#E3EAF2]
                    bg-white
                    transition
                    hover:border-[#B7D7FB]
                    hover:shadow-sm
                  "
                >
                  {/* IMAGE */}

                  <div
                    className="
                      relative flex
                      h-[145px]
                      items-center
                      justify-center
                      bg-[#FCFDFE]
                    "
                  >
                    <div
                      className="
                        flex size-[85px]
                        items-center
                        justify-center
                        rounded-xl
                        bg-[#F4F6F8]
                      "
                    >
                      <Box
                        size={45}
                        color="#637B94"
                      />
                    </div>

                    <button
                      type="button"
                      className="
                        absolute
                        right-3 top-3
                        text-[#587493]
                      "
                    >
                      <Heart size={18} />
                    </button>
                  </div>

                  {/* INFO */}

                  <div className="px-4 pb-3">
                    <p
                      className="
                        text-[10px]
                        text-[#768CA3]
                      "
                    >
                      {product.code}
                    </p>

                    <p
                      className="
                        mt-0.5 truncate
                        text-[13px]
                        font-semibold
                        text-[#203D66]
                      "
                    >
                      {product.name}
                    </p>

                    <div className="mt-2 flex items-end gap-2">
                      <span
                        className="
                          text-[17px]
                          font-bold
                          text-[#163D72]
                        "
                      >
                        {product.price.toLocaleString(
                          'vi-VN'
                        )}
                        đ
                      </span>

                      <span
                        className="
                          pb-0.5
                          text-[10px]
                          text-[#7A8FA4]
                        "
                      >
                        / {product.unit}
                      </span>
                    </div>

                    <div
                      className="
                        mt-1 flex
                        items-center
                        gap-1.5
                        text-[10px]
                      "
                    >
                      <span
                        className={`
                          size-2
                          rounded-full

                          ${product.status ===
                            'Sắp hết hàng'
                            ? 'bg-[#F5A800]'
                            : 'bg-[#12B76A]'
                          }
                        `}
                      />

                      <span className="text-[#536F8E]">
                        {product.status}
                      </span>

                      <span className="text-[#8192A5]">
                        (
                        {product.stock.toLocaleString(
                          'vi-VN'
                        )}
                        )
                      </span>
                    </div>

                    <button
                      type="button"
                      className="
                        mt-2 flex
                        h-8 w-full
                        items-center
                        justify-center
                        gap-2
                        rounded-md
                        border
                        border-[#0875F5]
                        text-[11px]
                        font-medium
                        text-[#0875F5]
                        hover:bg-[#F0F7FF]
                      "
                    >
                      <ShoppingCart
                        size={14}
                      />

                      Thêm vào đơn
                    </button>
                  </div>
                </div>
              )
            )
          ) : (
            <div className="col-span-full">
              <NoData />
            </div>
          )}
        </div>
      )}

      {/* ============================================= */}
      {/* LIST VIEW */}
      {/* ============================================= */}

      {viewMode === 'list' && (
        <section
          className="
            mt-3
            overflow-hidden
            rounded-[10px]
            border
            border-[#E3EAF2]
            bg-white
          "
        >
          <Customscrollbar className="max-h-[560px] overflow-auto">
            <div className="w-full min-w-[1050px]">
              <HeaderTable
                gridCols={12}
                className="py-1.5"
              >
                <ColumnTable
                  colSpan={3}
                  textAlign="left"
                >
                  Sản phẩm
                </ColumnTable>

                <ColumnTable
                  colSpan={1.5}
                  textAlign="left"
                >
                  Mã hàng
                </ColumnTable>

                <ColumnTable
                  colSpan={1.5}
                  textAlign="left"
                >
                  Danh mục
                </ColumnTable>

                <ColumnTable
                  textAlign="left"
                >
                  Đơn vị tính
                </ColumnTable>

                <ColumnTable
                  textAlign="right"
                >
                  Tồn kho
                </ColumnTable>

                <ColumnTable
                  colSpan={1.5}
                  textAlign="right"
                >
                  Giá bán
                </ColumnTable>

                <ColumnTable
                  colSpan={1.5}
                  textAlign="left"
                >
                  Trạng thái
                </ColumnTable>

                <ColumnTable
                  colSpan={1}
                  textAlign="center"
                >
                  Thao tác
                </ColumnTable>
              </HeaderTable>

              {paginatedProducts.length >
                0 ? (
                <div className="divide-y divide-slate-200">
                  {paginatedProducts.map(
                    product => (
                      <RowTable
                        key={
                          product.id
                        }
                        gridCols={12}
                      >
                        {/* PRODUCT */}

                        <RowItemTable
                          colSpan={3}
                          textAlign="left"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className="
                                flex size-9
                                shrink-0
                                items-center
                                justify-center
                                rounded-md
                                bg-[#F4F6F8]
                              "
                            >
                              <Box
                                size={20}
                                color="#637B94"
                              />
                            </div>

                            <div className="min-w-0">
                              <p
                                className="
                                  truncate
                                  font-semibold
                                  text-[#203D66]
                                "
                              >
                                {
                                  product.name
                                }
                              </p>

                              {product.description && (
                                <p
                                  className="
                                    mt-0.5
                                    truncate
                                    text-[10px]
                                    text-[#8193A6]
                                  "
                                >
                                  {
                                    product.description
                                  }
                                </p>
                              )}
                            </div>
                          </div>
                        </RowItemTable>

                        {/* CODE */}

                        <RowItemTable
                          colSpan={1.5}
                          textAlign="left"
                          className="
                            whitespace-nowrap
                            font-medium
                          "
                        >
                          {product.code}
                        </RowItemTable>

                        {/* CATEGORY */}

                        <RowItemTable
                          colSpan={1.5}
                          textAlign="left"
                        >
                          {
                            product.category
                          }
                        </RowItemTable>

                        {/* UNIT */}

                        <RowItemTable textAlign="left">
                          {product.unit}
                        </RowItemTable>

                        {/* STOCK */}

                        <RowItemTable
                          textAlign="right"
                          className="font-semibold"
                        >
                          {product.stock.toLocaleString(
                            'vi-VN'
                          )}
                        </RowItemTable>

                        {/* PRICE */}

                        <RowItemTable
                          colSpan={1.5}
                          textAlign="right"
                          className="
                            whitespace-nowrap
                            font-semibold
                          "
                        >
                          {product.price.toLocaleString(
                            'vi-VN'
                          )}
                        </RowItemTable>

                        {/* STATUS */}

                        <RowItemTable
                          colSpan={1.5}
                          textAlign="left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`
                                size-2
                                rounded-full

                                ${product.status ===
                                  'Sắp hết hàng'
                                  ? 'bg-[#F5A800]'
                                  : 'bg-[#12B76A]'
                                }
                              `}
                            />

                            <span className="whitespace-nowrap">
                              {
                                product.status
                              }
                            </span>
                          </div>
                        </RowItemTable>

                        {/* ACTION */}

                        <RowItemTable
                          colSpan={1}
                          textAlign="center"
                        >
                          <div className="flex items-center justify-center gap-3">
                            <button
                              type="button"
                              className="
                                flex h-8
                                items-center
                                justify-center
                                gap-1.5
                                whitespace-nowrap
                                rounded-md
                                border
                                border-[#0875F5]
                                px-3
                                text-[11px]
                                font-medium
                                text-[#0875F5]
                              "
                            >
                              <ShoppingCart
                                size={14}
                              />

                              Thêm
                            </button>

                            <Heart
                              size={17}
                              color="#5D7895"
                            />
                          </div>
                        </RowItemTable>
                      </RowTable>
                    )
                  )}
                </div>
              ) : (
                <NoData />
              )}
            </div>
          </Customscrollbar>
        </section>
      )}

      {/* ============================================= */}
      {/* PAGINATION */}
      {/* ============================================= */}

      <div
        className="
          mt-3 flex
          items-center
          justify-between
          gap-2
        "
      >
        {filteredProducts.length >
          0 && (
            <ContainerPagination>
              <Pagination
                postsPerPage={limit}
                totalPosts={
                  filteredProducts.length
                }
                paginate={
                  setCurrentPage
                }
                currentPage={
                  currentPage
                }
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
    </>
  );
};

export default ProductTable;