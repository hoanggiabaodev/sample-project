import { Eye, Filter } from 'iconsax-react';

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

import DateToDateComponent from '@/components/UI/filterComponents/dateTodateComponent';

import DropdowLimit from '@/components/UI/dropdowLimit/dropdowLimit';

import NoData from '@/components/UI/noData/nodata';

import configSelectFillter from '@/configs/configSelectFillter';

import { DELIVERY_HISTORY } from './data';

const DEFAULT_LIMIT = 10;

const STATUS_OPTIONS = [
    {
        value: 'Đã giao',
        label: 'Đã giao',
    },
    {
        value: 'Đang giao',
        label: 'Đang giao',
    },
    {
        value: 'Chờ giao',
        label: 'Chờ giao',
    },
];

const CARRIER_OPTIONS = [
    {
        value: 'Giao Hàng Nhanh',
        label: 'Giao Hàng Nhanh',
    },
    {
        value: 'Viettel Post',
        label: 'Viettel Post',
    },
    {
        value: 'Nhất Tín Express',
        label: 'Nhất Tín Express',
    },
    {
        value: 'J&T Express',
        label: 'J&T Express',
    },
];

const selectStyles = {
    ...configSelectFillter.styles,

    control: (base, state) => ({
        ...configSelectFillter.styles.control(base, state),

        height: 42,
        minHeight: 42,
    }),
};

const DeliveryHistoryTable = () => {
    const [keyword, setKeyword] = useState('');

    const [valueDate, setValueDate] = useState({
        startDate: null,
        endDate: null,
    });

    const [statusFilter, setStatusFilter] =
        useState(null);

    const [carrierFilter, setCarrierFilter] =
        useState(null);

    const [currentPage, setCurrentPage] =
        useState(1);

    const [limit, setLimit] =
        useState(DEFAULT_LIMIT);

    const filteredData = useMemo(() => {
        const search = keyword
            .trim()
            .toLowerCase();

        return DELIVERY_HISTORY.filter(item => {
            const matchSearch =
                !search ||
                `
          ${item.orderCode}
          ${item.trackingCode}
          ${item.carrier}
        `
                    .toLowerCase()
                    .includes(search);

            const matchStatus =
                !statusFilter ||
                item.status === statusFilter;

            const matchCarrier =
                !carrierFilter ||
                item.carrier === carrierFilter;

            const itemDate =
                item.deliveryDateValue ||
                item.orderDateValue;

            const matchFromDate =
                !valueDate?.startDate ||
                !itemDate ||
                itemDate >= valueDate.startDate;

            const matchToDate =
                !valueDate?.endDate ||
                !itemDate ||
                itemDate <= valueDate.endDate;

            return (
                matchSearch &&
                matchStatus &&
                matchCarrier &&
                matchFromDate &&
                matchToDate
            );
        });
    }, [
        keyword,
        statusFilter,
        carrierFilter,
        valueDate,
    ]);

    const paginatedData = useMemo(() => {
        const start =
            (currentPage - 1) * limit;

        return filteredData.slice(
            start,
            start + limit
        );
    }, [
        filteredData,
        currentPage,
        limit,
    ]);

    useEffect(() => {
        setCurrentPage(1);
    }, [
        keyword,
        statusFilter,
        carrierFilter,
        valueDate,
        limit,
    ]);

    const resetFilter = () => {
        setKeyword('');
        setValueDate({
            startDate: null,
            endDate: null,
        });
        setStatusFilter(null);
        setCarrierFilter(null);
    };

    return (
        <section
            className="rounded-[10px] border border-[#E3EAF2] bg-white p-4"
        >
            {/* ============================================ */}
            {/* FILTER */}
            {/* ============================================ */}

            <div className="flex flex-wrap items-end gap-2">
                {/* SEARCH */}
                <SearchComponent
                    placeholder="Tìm theo mã đơn hàng, tên sản phẩm, mã vận đơn ..."
                    value={keyword}
                    onChange={event =>
                        setKeyword(
                            event.target.value
                        )
                    }
                    classInput="!text-[14px]"
                    openWidth={440}
                />

                {/* DATE RANGE */}

                <DateToDateComponent
                    value={valueDate}
                    onChange={setValueDate}
                    className="h-[42px]"
                />

                {/* STATUS */}

                <div className="min-w-[150px]">
                    <SelectComponent
                        options={
                            STATUS_OPTIONS
                        }
                        value={
                            statusFilter
                                ? {
                                      value: statusFilter,
                                      label: statusFilter,
                                  }
                                : null
                        }
                        onChange={selected =>
                            setStatusFilter(
                                selected?.value || null
                            )
                        }
                        placeholder="Trạng thái"
                        isClearable
                        className="!min-w-[150px]"
                        styles={selectStyles}
                    />
                </div>

                {/* CARRIER */}

                <div className="min-w-[170px]">

                    <SelectComponent
                        options={
                            CARRIER_OPTIONS
                        }
                        value={
                            carrierFilter
                                ? {
                                      value: carrierFilter,
                                      label: carrierFilter,
                                  }
                                : null
                        }
                        onChange={selected =>
                            setCarrierFilter(
                                selected?.value || null
                            )
                        }
                        placeholder="Đơn vị vận chuyển"
                        isClearable
                        className="!min-w-[170px]"
                        styles={selectStyles}
                    />
                </div>

                {/* RESET/FILTER */}

                <button
                    type="button"
                    onClick={resetFilter}
                    className="flex h-[42px] items-center justify-center gap-2 rounded-md border border-[#D6E1EC] bg-white px-4 text-[12px] font-medium text-[#294767] transition hover:bg-[#F6F9FC]"
                >
                    <Filter size={17} />

                    Bộ lọc
                </button>
            </div>

            {/* ============================================ */}
            {/* TABLE */}
            {/* ============================================ */}

            <Customscrollbar
                className="mt-3 h-[600px] overflow-auto"
            >
                <div className="w-full min-w-[1180px]">
                    <HeaderTable gridCols={14.5}>
                        <ColumnTable
                            colSpan={0.5}
                            textAlign="center"
                        >
                            STT
                        </ColumnTable>

                        <ColumnTable
                            colSpan={1.5}
                            textAlign="left"
                        >
                            Mã đơn hàng
                        </ColumnTable>

                        <ColumnTable
                            colSpan={2}
                            textAlign="left"
                        >
                            Ngày đặt hàng
                        </ColumnTable>

                        <ColumnTable
                            colSpan={2}
                            textAlign="left"
                        >
                            Ngày giao hàng
                        </ColumnTable>

                        <ColumnTable
                            colSpan={2}
                            textAlign="left"
                        >
                            Đơn vị vận chuyển
                        </ColumnTable>

                        <ColumnTable
                            colSpan={1.5}
                            textAlign="left"
                        >
                            Mã vận đơn
                        </ColumnTable>

                        <ColumnTable
                            colSpan={1}
                            textAlign="center"
                        >
                            Số lượng
                        </ColumnTable>

                        <ColumnTable
                            colSpan={1.5}
                            textAlign="right"
                        >
                            Giá trị (VNĐ)
                        </ColumnTable>

                        <ColumnTable
                            colSpan={1.5}
                            textAlign="center"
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

                    {paginatedData.length >
                        0 ? (
                        <div className="divide-y divide-[#E8EEF4]">
                            {paginatedData.map(
                                (item, index) => (
                                    <RowTable
                                        key={
                                            item.id
                                        }
                                        gridCols={14.5}
                                    >
                                        {/* STT */}

                                        <RowItemTable
                                            colSpan={0.5}
                                            textAlign="center"
                                        >
                                            {(currentPage -
                                                1) *
                                                limit +
                                                index +
                                                1}
                                        </RowItemTable>

                                        {/* ORDER */}

                                        <RowItemTable
                                            colSpan={1.5}
                                            textAlign="left"
                                            className="whitespace-nowrap font-semibold text-[#174F93]"
                                        >
                                            {
                                                item.orderCode
                                            }
                                        </RowItemTable>

                                        {/* ORDER DATE */}

                                        <RowItemTable
                                            colSpan={2}
                                            textAlign="left"
                                            className="whitespace-nowrap"
                                        >
                                            {
                                                item.orderDate
                                            }
                                        </RowItemTable>

                                        {/* DELIVERY DATE */}

                                        <RowItemTable
                                            colSpan={2}
                                            textAlign="left"
                                            className="whitespace-nowrap"
                                        >
                                            {item.deliveryDate ||
                                                '-'}
                                        </RowItemTable>

                                        {/* CARRIER */}

                                        <RowItemTable
                                            colSpan={2}
                                            textAlign="left"
                                        >
                                            <Carrier
                                                code={
                                                    item.carrierCode
                                                }
                                                name={
                                                    item.carrier
                                                }
                                            />
                                        </RowItemTable>

                                        {/* TRACKING */}

                                        <RowItemTable
                                            colSpan={1.5}
                                            textAlign="left"
                                            className="whitespace-nowrap font-medium text-[#315A92]"
                                        >
                                            {
                                                item.trackingCode
                                            }
                                        </RowItemTable>

                                        {/* QUANTITY */}

                                        <RowItemTable
                                            colSpan={1}
                                            textAlign="center"
                                        >
                                            {
                                                item.quantity
                                            }
                                        </RowItemTable>

                                        {/* VALUE */}

                                        <RowItemTable
                                            colSpan={1.5}
                                            textAlign="right"
                                            className="whitespace-nowrap font-semibold"
                                        >
                                            {item.total.toLocaleString(
                                                'vi-VN'
                                            )}
                                        </RowItemTable>

                                        {/* STATUS */}

                                        <RowItemTable
                                            colSpan={1.5}
                                            textAlign="center"
                                        >
                                            <StatusBadge
                                                status={
                                                    item.status
                                                }
                                            />
                                        </RowItemTable>

                                        {/* ACTION */}

                                        <RowItemTable
                                            colSpan={1}
                                            textAlign="center"
                                        >
                                            <button
                                                type="button"
                                                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-[#0875F5] hover:underline"
                                            >
                                                <Eye
                                                    size={16}
                                                />

                                                Xem chi tiết
                                            </button>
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

            {/* ============================================ */}
            {/* PAGINATION */}
            {/* ============================================ */}

            <div
                className="mt-4 flex items-center justify-between gap-3 border-t border-[#EDF1F5] pt-4"
            >

                {filteredData.length >
                    0 && (
                        <ContainerPagination>
                            <Pagination
                                postsPerPage={
                                    limit
                                }
                                totalPosts={
                                    filteredData.length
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
                        display:
                            'Hiển thị',
                    }}
                />
            </div>
        </section>
    );
};

const Carrier = ({
    code,
    name,
}) => {
    const styles = {
        GHN: {
            bg: '#FFF4E5',
            color: '#F07A00',
        },

        VTP: {
            bg: '#FFF1F1',
            color: '#E5232F',
        },

        NTX: {
            bg: '#FFF7C7',
            color: '#D79900',
        },

        JT: {
            bg: '#FFF0F0',
            color: '#E3262E',
        },
    };

    const style =
        styles[code] ||
        styles.GHN;

    return (
        <div className="flex min-w-0 items-center gap-2">
            <span
                className="flex h-6 min-w-[34px] shrink-0 items-center justify-center rounded px-1 text-[9px] font-bold"
                style={{
                    background:
                        style.bg,

                    color:
                        style.color,
                }}
            >
                {code}
            </span>

            <span
                className="truncate text-[12px] text-[#304E70]"
            >
                {name}
            </span>
        </div>
    );
};

const StatusBadge = ({
    status,
}) => {
    const configs = {
        'Đã giao': {
            background:
                '#DCF8E7',

            color:
                '#12A150',

            icon:
                '✓',
        },

        'Đang giao': {
            background:
                '#E5F2FF',

            color:
                '#0875F5',

            icon:
                '▣',
        },

        'Chờ giao': {
            background:
                '#FFF4D6',

            color:
                '#E8A000',

            icon:
                '●',
        },
    };

    const config =
        configs[status] ||
        configs['Chờ giao'];

    return (
        <span
            className="inline-flex min-w-[92px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] font-medium"
            style={{
                background:
                    config.background,

                color:
                    config.color,
            }}
        >
            <span
                className="flex size-4 items-center justify-center rounded-full"
            >
                {config.icon}
            </span>

            {status}
        </span>
    );
};

export default DeliveryHistoryTable;