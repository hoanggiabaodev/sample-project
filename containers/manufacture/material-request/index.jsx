import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import { BtnAction } from "@/components/UI/BtnAction";
import TabFilter from "@/components/UI/TabFilter";
import Breadcrumb from "@/components/UI/breadcrumb/BreadcrumbCustom";
import OnResetData from "@/components/UI/btnResetData/btnReset";
import ButtonWarehouse from "@/components/UI/btnWarehouse/btnWarehouse";
import ContainerPagination from "@/components/UI/common/ContainerPagination/ContainerPagination";
import { Customscrollbar } from "@/components/UI/common/Customscrollbar";
import { EmptyExprired } from "@/components/UI/common/EmptyExprired";
import { ColumnTable, HeaderTable, RowItemTable, RowTable } from "@/components/UI/common/Table";
import { TagColorLime, TagColorSky } from "@/components/UI/common/Tag/TagStatus";
import { ContainerTotal, LayOutTableDynamic } from "@/components/UI/common/layout";
import DropdowLimit from "@/components/UI/dropdowLimit/dropdowLimit";
import DateToDateComponent from "@/components/UI/filterComponents/dateTodateComponent";
import SearchComponent from "@/components/UI/filterComponents/searchComponent";
import Loading from "@/components/UI/loading/loading";
import NoData from "@/components/UI/noData/nodata";
import Pagination from "@/components/UI/pagination";
import PopupCustom from "@/components/UI/popup";
import PopupConfim from "@/components/UI/popupConfim/popupConfim";
import { CONFIRMATION_OF_CHANGES, TITLE_STATUS } from "@/constants/changeStatus/changeStatus";
import { FORMAT_MOMENT } from "@/constants/formatDate/formatDate";
import { WARNING_STATUS_ROLE } from "@/constants/warningStatus/warningStatus";
import useFeature from "@/hooks/useConfigFeature";
import useSetingServer from "@/hooks/useConfigNumber";
import { useLimitAndTotalItems } from "@/hooks/useLimitAndTotalItems";
import usePagination from "@/hooks/usePagination";
import useActionRole from "@/hooks/useRole";
import useStatusExprired from "@/hooks/useStatusExprired";
import useTab from "@/hooks/useTab";
import useToast from "@/hooks/useToast";
import { useToggle } from "@/hooks/useToggle";
import { formatMoment } from "@/utils/helpers/formatMoment";
import formatNumberConfig from "@/utils/helpers/formatnumber";
import { debounce } from "lodash";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect, useMemo, useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useSelector } from "react-redux";
import ResponsibleAvatar from "../productions-orders/components/popup/ResponsibleAvatar";
import PopupExportMaterials from "./components/PopupExportMaterials";
import PopupDetail from "./components/pupup";
import { useMaterialRequestDetail } from "./hooks/useMaterialRequestDetail";
import { useMaterialRequestCounts } from "./hooks/useMaterialRequestFillterbar";
import { useMaterialRequestList } from "./hooks/useMaterialRequestList";
import { useMaterialRequestsUnapprove } from "./hooks/useMaterialRequestsUnapprove";
import { printMaterialRequestPDF } from "./utils/printMaterialRequestPDF";
const initialState = {
    onSending: false,
    keySearch: "",
    keySearchCode: "",
    idCode: null,
    idWarehouse: null,
    idBranch: null,
    valueDate: { startDate: null, endDate: null },
    dataExport: [],
    refreshing: false,
};
const MaterialRequest = (props) => {
    const dataLang = props.dataLang;
    const router = useRouter();
    const isShow = useToast();
    const { paginate } = usePagination();
    const dataSeting = useSetingServer();
    const statusExprired = useStatusExprired();
    const { handleTab: _HandleSelectTab } = useTab("all")
    const { isOpen, isKeyState, handleQueryId } = useToggle();
    const [isState, sIsState] = useState(initialState);
    const [openPrintPdf, setOpenPrintPdf] = useState(false);
    const [selectedPrintId, setSelectedPrintId] = useState(null);
    const [openExportPopup, setOpenExportPopup] = useState(false);
    const [selectedExportId, setSelectedExportId] = useState(null);
    const [unapproveConfirm, setUnapproveConfirm] = useState({ open: false, id: null });
    const queryState = (key) => sIsState((prev) => ({ ...prev, ...key }));
    const { is_admin: role, permissions_current: auth } = useSelector((state) => state.auth);
    const { checkExport, checkBrowser } = useActionRole(auth, "material_request");
    const { limit, updateLimit: sLimit } = useLimitAndTotalItems();
    const { dataMaterialExpiry, dataProductSerial } = useFeature();
    const { data: printData, isFetching: isFetchingPrint } = useMaterialRequestDetail(openPrintPdf, selectedPrintId);
    const params = {
        search: isState.keySearch,
        limit: limit,
        page: router.query?.page || 1,
        status: router.query?.tab ?? null,
        // "filter[id]": isState.idCode != null ? isState.idCode?.value : null,
        // "filter[branch_id]": isState.idBranch != null ? isState.idBranch.value : null,
        start_date: isState.valueDate?.startDate != null ? formatMoment(isState.valueDate?.startDate, FORMAT_MOMENT.DATE_SLASH_LONG) : null,
        end_date: isState.valueDate?.endDate != null ? formatMoment(isState.valueDate?.endDate, FORMAT_MOMENT.DATE_SLASH_LONG) : null,
        // "filter[warehouse_id]": isState.idWarehouse != null ? isState.idWarehouse?.value : null,
    }
    // const { data: listBranch = [] } = useBranchList()
    const { data, isFetching, refetch } = useMaterialRequestList(params)
    // const { data: listCode = [] } = useMaterialRequestCombobox(isState.keySearchCode)
    // const { data: dataWarehouse = [] } = useWarehouseComboboxByManufacture()
    const { data: dataFilterbar, refetch: refetchFilterbar } = useMaterialRequestCounts({ ...params, limit: 0, page: undefined, status: undefined });
    const { onUnapprove } = useMaterialRequestsUnapprove();
    const totalQuantity = useMemo(() => {
        if (!data?.rResult) return 0;
        return data.rResult.reduce((sum, item) => sum + (Number(item?.total_quantity) || 0), 0);
    }, [data?.rResult]);
    const totalQuantityConfirm = useMemo(() => {
        if (!data?.rResult) return 0;
        return data.rResult.reduce((sum, item) => sum + (Number(item?.total_quantity_confirm) || 0), 0);
    }, [data?.rResult]);
    const _HandleSeachApi = debounce(async (inputValue) => {
        queryState({ keySearchCode: inputValue });
    }, 500);
    const formatNumber = (number) => {
        return formatNumberConfig(+number, dataSeting);
    };
    const _HandleOnChangeKeySearch = debounce(({ target: { value } }) => {
        queryState({ keySearch: value });
        router.replace({
            pathname: router.route,
            query: {
                tab: router.query?.tab,
            },
        });
    }, 500);
    useEffect(() => {
        if (openPrintPdf && selectedPrintId && printData && !isFetchingPrint) {
            (async () => {
                await printMaterialRequestPDF({
                    data: printData,
                    dataLang: dataLang,
                    dataSeting: dataSeting,
                });
            })();
            setOpenPrintPdf(false);
            setSelectedPrintId(null);
        }
    }, [printData, openPrintPdf, selectedPrintId, isFetchingPrint, dataLang, dataSeting]);
    const multiDataSet = [
        {
            columns: [
                {
                    title: "ID",
                    width: { wch: 4 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: `${dataLang?.import_day_vouchers || "import_day_vouchers"}`,
                    width: { wpx: 100 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: `${dataLang?.import_code_vouchers || "import_code_vouchers"}`,
                    width: { wch: 40 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: "Số LSX",
                    width: { wch: 40 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: `${dataLang?.productsWarehouse_warehouseImport || "productsWarehouse_warehouseImport"}`,
                    width: { wch: 40 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: `${dataLang?.recall_totalQty || "recall_totalQty"}`,
                    width: { wch: 40 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: `${dataLang?.import_from_note || "import_from_note"}`,
                    width: { wch: 40 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: `${dataLang?.production_warehouse_creator || "production_warehouse_creator"}`,
                    width: { wch: 40 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
                {
                    title: `${dataLang?.import_branch || "import_branch"}`,
                    width: { wch: 40 },
                    style: {
                        fill: { fgColor: { rgb: "C7DFFB" } },
                        font: { bold: true },
                    },
                },
            ],
            data: data?.aaData?.map((e) => [
                { value: `${e?.id ? e.id : ""}`, style: { numFmt: "0" } },
                { value: `${e?.date ? e?.date : ""}` },
                { value: `${e?.code ? e?.code : ""}` },
                { value: `${e?.reference_no_detail || ""}` },
                { value: `${e?.warehouse_name ? e?.warehouse_name : ""}` },
                { value: `${e?.total_quantity ? formatNumber(e?.total_quantity) : ""}` },
                { value: `${e?.note ? e?.note : ""}` },
                { value: `${e?.staff_create?.full_name ? e?.staff_create?.full_name : ""}` },
                { value: `${e?.branch_name ? e?.branch_name : ""}` },
            ]),
        },
    ];
    const breadcrumbItems = [
        {
            label: `${dataLang?.Warehouse_title || "Warehouse_title"}`,
        },
        {
            label: `${dataLang?.material_request_title || "Yêu cầu cấp nguyên vật liệu"}`,
        },
    ];
    const selectedExportRequest = useMemo(() => {
        if (!selectedExportId || !Array.isArray(data?.rResult)) return null;
        return data.rResult.find((item) => String(item?.id) === String(selectedExportId)) || null;
    }, [data?.rResult, selectedExportId]);
    const _HandleChangeInput = async (id, checkedUn, type, value) => {
        if (value.target.value === "1") {
            try {
                const res = await apiMaterialRequest.apiMaterialRequestApproveDetail(id);
                if (res?.isSuccess) {
                    setSelectedExportId(id);
                    setOpenExportPopup(true);
                } else {
                    isShow('error', res?.message || 'Phiếu đã được duyệt hoặc từ chối');
                }
            } catch (error) {
                isShow('error', error?.message || 'Có lỗi xảy ra');
            }
        }
    };
    const _HandleUnapprove = (id) => {
        setUnapproveConfirm({ open: true, id });
    };
    const _ConfirmUnapprove = async () => {
        try {
            const res = await onUnapprove({ id: unapproveConfirm.id });
            if (res?.isSuccess) {
                refetch();
                refetchFilterbar();
            } else {
                isShow("error", res?.message);
            }
        } catch (error) {
            console.error("Lỗi bỏ duyệt:", error);
            isShow("error", "Có lỗi xảy ra");
        } finally {
            setUnapproveConfirm({ open: false, id: null });
        }
    };
    const getReceiveConfirmationStatus = (item) => {
        const statusId = Number(item?.status?.id);

        // Chưa cấp: không có trạng thái xác nhận nhận hàng
        if (statusId !== 1) {
            return { confirmed: false, label: null };
        }

        const isConfirmed = item?.is_confirmed === true || Number(item?.is_confirmed) === 1;
        const confirmationStatus = String(item?.confirmation_status || item?.confirm_status || "").toLowerCase();

        if (isConfirmed || confirmationStatus === "confirmed" || confirmationStatus === "confirmed_export") {
            return { confirmed: true, label: "Đã xác nhận" };
        }

        return { confirmed: false, label: "Chưa xác nhận" };
    };
    return (
        <React.Fragment>
            <LayOutTableDynamic
                head={
                    <Head>
                        <title>{dataLang?.material_request_title || "Yêu cầu cấp nguyên vật liệu"}</title>
                    </Head>
                }
                breadcrumb={
                    <>
                        {statusExprired ? (
                            <EmptyExprired />
                        ) : (
                            <Breadcrumb
                                items={breadcrumbItems}
                                className="3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]"
                            />
                        )}
                    </>
                }
                titleButton={
                    <>
                        <h2 className="text-title-section text-[#52575E] capitalize font-medium">
                            {dataLang?.material_request_title || "Yêu cầu cấp nguyên vật liệu"}
                        </h2>
                    </>
                }
                fillterTab={
                    <>
                        {dataFilterbar && dataFilterbar?.data?.map((e) => {
                            return (
                                <TabFilter
                                    dataLang={dataLang}
                                    key={e.id}
                                    onClick={_HandleSelectTab.bind(this, `${e.id}`)}
                                    total={e.count}
                                    active={e.id}
                                >
                                    {dataLang[e?.name] || e?.name}
                                </TabFilter>
                            );
                        })}
                    </>
                }
                table={
                    <div className="flex flex-col h-full">
                        <div className="w-full items-center flex justify-between gap-2">
                            <div className="flex gap-3 items-center w-full">
                                <SearchComponent
                                    colSpan={1}
                                    dataLang={dataLang}
                                    placeholder={dataLang?.branch_search}
                                    onChange={_HandleOnChangeKeySearch.bind(this)}
                                    alwaysOpen
                                />
                                <DateToDateComponent
                                    colSpan={1}
                                    value={isState.valueDate}
                                    onChange={(e) => queryState({ valueDate: e })}
                                />
                                {/* <SelectComponent
                                   options={[
                                       {
                                           value: "",
                                           label: dataLang?.purchase_order_table_branch || "purchase_order_table_branch",
                                           isDisabled: true,
                                       },
                                       ...listBranch,
                                   ]}
                                   onChange={(e) => queryState({ idBranch: e })}
                                   value={isState.idBranch}
                                   placeholder={dataLang?.purchase_order_table_branch || "purchase_order_table_branch"}
                                   isClearable={true}
                                   colSpan={1}
                               />
                               <SelectComponent
                                   onInputChange={(event) => {
                                       _HandleSeachApi(event);
                                   }}
                                   options={[
                                       {
                                           value: "",
                                           label: dataLang?.purchase_order_table_code || "purchase_order_table_code",
                                           isDisabled: true,
                                       },
                                       ...listCode,
                                   ]}
                                   onChange={(e) => queryState({ idCode: e })}
                                   value={isState.idCode}
                                   placeholder={
                                       dataLang?.purchase_order_table_code || "purchase_order_table_code"
                                   }
                                   isClearable={true}
                                   colSpan={1}
                               />
                               <SelectComponent
                                   options={[
                                       {
                                           value: "",
                                           label: dataLang?.productsWarehouse_warehouseImport || "productsWarehouse_warehouseImport",
                                           isDisabled: true,
                                       },
                                       ...dataWarehouse,
                                   ]}
                                   onChange={(e) => queryState({ idWarehouse: e })}
                                   value={isState.idWarehouse}
                                   placeholder={dataLang?.productsWarehouse_warehouseImport || "productsWarehouse_warehouseImport"}
                                   isClearable={true}
                                   colSpan={1}
                               /> */}
                            </div>
                            <div className="col-span-1 xl:col-span-2 lg:col-span-2">
                                <div className="flex items-center justify-end gap-2">
                                    <OnResetData sOnFetching={(e) => { }} onClick={refetch.bind(this)} />
                                    {/* {role == true || checkExport ? (
                                       <div className={``}>
                                           {data?.rResult?.length > 0 && (
                                               <ExcelFileComponent
                                                   dataLang={dataLang}
                                                   filename={"Danh sách yêu cầu cấp nguyên vật liệu"}
                                                   title="DSYCCNVL"
                                                   multiDataSet={multiDataSet}
                                               />
                                           )}
                                       </div>
                                   ) : (
                                       <button
                                           onClick={() => isShow("error", WARNING_STATUS_ROLE)}
                                           className={`3xl:py-3 3xl:px-4 py-2 px-3 flex items-center space-x-2 bg-white hover:bg-primary-07 rounded-lg border border-blue-fmrp transition`}
                                       >
                                           <ExcelIcon className='3xl:size-5 size-4 text-blue-fmrp' />
                                           <span className='text-blue-fmrp responsive-text-sm font-medium whitespace-nowrap'>
                                               {dataLang?.client_list_exportexcel}
                                           </span>
                                       </button>
                                   )} */}
                                </div>
                            </div>
                        </div>
                        <Customscrollbar className='h-full overflow-y-auto'>
                            <div className="w-full">
                                <HeaderTable gridCols={15.5}>
                                    <ColumnTable colSpan={0.5} textAlign={"center"}>
                                        {dataLang?.stt || "stt"}
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"left"}>
                                        {dataLang?.import_day_vouchers || "import_day_vouchers"}
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"left"}>
                                        {dataLang?.import_code_vouchers || "import_code_vouchers"}
                                    </ColumnTable>
                                    <ColumnTable colSpan={2} textAlign={"left"}>
                                        {dataLang?.production_warehouse_LSX || "LSX"}
                                    </ColumnTable>
                                    <ColumnTable colSpan={2} textAlign={"left"}>
                                        Thời gian yêu cầu cấp NVL
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"center"}>
                                        SL yêu cầu
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"center"}>
                                        SL cấp
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"left"}>
                                        Trạng thái
                                    </ColumnTable>
                                    <ColumnTable colSpan={1.5} textAlign={"center"}>
                                        Trạng thái nhận
                                    </ColumnTable>
                                    <ColumnTable colSpan={1.5} textAlign={"left"}>
                                        Người tạo
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"left"}>
                                        Chi nhánh
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"left"}>
                                        Ghi chú
                                    </ColumnTable>
                                    <ColumnTable colSpan={1} textAlign={"center"}>
                                        {dataLang?.import_action || "import_action"}
                                    </ColumnTable>
                                </HeaderTable>
                                {(isFetching && !isState.refreshing) ? (
                                    <Loading className="h-full" color="#0f4f9e" />
                                ) : data?.rResult?.length > 0 ? (
                                    <>
                                        <div className="h-full divide-y divide-slate-200">
                                            {data?.rResult?.map((e, index) => (
                                                <RowTable gridCols={15.5} key={e.id.toString()}>
                                                    <RowItemTable colSpan={0.5} textAlign={"center"}>
                                                        {index + 1}
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1} textAlign={"left"}>
                                                        {e?.date != null ? formatMoment(e?.date, FORMAT_MOMENT.DATE_SLASH_LONG) : ""}
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1} textAlign={"left"}>
                                                        <PopupDetail
                                                            dataLang={dataLang}
                                                            className="responsive-text-sm font-medium text-center text-[#0F4F9E] hover:text-[#5599EC] transition-all ease-linear cursor-pointer "
                                                            name={e?.reference_no}
                                                            id={e?.id}
                                                        />
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={2} textAlign={"left"}>
                                                        {e?.production_orders?.map((item) => item?.reference_no)?.join(", ")}
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={2} textAlign={"left"}>
                                                        <div className="flex flex-col gap-0.5">
                                                            {e?.start_date && (
                                                                <div className="flex items-center gap-1">
                                                                    <span className="text-[#667085]">Từ</span>
                                                                    <span className="text-sm-default font-semibold text-[#141522]">
                                                                        {formatMoment(e.start_date, FORMAT_MOMENT.DATE_SLASH_LONG)}
                                                                        {" "}
                                                                        {formatMoment(e.start_date, FORMAT_MOMENT.TIME_LONG)}
                                                                    </span>
                                                                </div>
                                                            )}

                                                            {e?.end_date && (
                                                                <div className="flex items-center gap-1">
                                                                    <span className="text-[#667085]">Đến</span>
                                                                    <span className="text-sm-default font-semibold text-[#141522]">
                                                                        {formatMoment(e.end_date, FORMAT_MOMENT.DATE_SLASH_LONG)}
                                                                        {" "}
                                                                        {formatMoment(e.end_date, FORMAT_MOMENT.TIME_LONG)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1} textAlign={"center"}>
                                                        {formatNumber(e?.total_quantity) != 0 ? formatNumber(e?.total_quantity) : "-"}
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1} textAlign={"center"}>
                                                        {formatNumber(e?.total_quantity_confirm) != 0 ? formatNumber(e?.total_quantity_confirm) : "-"}
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1} textAlign={"center"}>
                                                        {/* {e?.status?.name} */}
                                                        <ButtonWarehouse
                                                            warehouseman_id={Number(e?.status?.id) === 1 ? '1' : '0'}
                                                            _HandleChangeInput={_HandleChangeInput}
                                                            _HandleUnapprove={_HandleUnapprove}
                                                            id={e?.id}
                                                            canBrowser={role || checkBrowser}
                                                            onDenied={() => isShow("error", WARNING_STATUS_ROLE)}
                                                            unapprovedLabel="Chưa cấp"
                                                            approvedLabel="Đã cấp"
                                                        />
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1.5} textAlign={"center"} className="flex justify-center items-center">
                                                        {getReceiveConfirmationStatus(e)?.label
                                                            ? getReceiveConfirmationStatus(e)?.confirmed
                                                                ? <TagColorLime className="mx-auto whitespace-nowrap" name={getReceiveConfirmationStatus(e).label} />
                                                                : <TagColorSky className="mx-auto whitespace-nowrap" name={getReceiveConfirmationStatus(e).label} />
                                                            : "-"}
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1.5} textAlign={"center"} className='flex-1 flex items-center gap-3'>
                                                        <ResponsibleAvatar avatarUrl={e?.created_by?.profile_image} fullName={e?.created_by?.name} size={40} />
                                                        <span className='text-sm font-medium text-[#101828]'>{e?.created_by?.name}</span>
                                                    </RowItemTable>
                                                    <RowItemTable
                                                        colSpan={1}
                                                        className="flex items-center space-x-1"
                                                    >
                                                        {e?.branch?.name}
                                                    </RowItemTable>
                                                    <RowItemTable colSpan={1}>
                                                        {e?.note}
                                                    </RowItemTable>
                                                    <RowItemTable
                                                        colSpan={1}
                                                        className="flex items-center justify-center gap-1"
                                                    >
                                                        {/* <button
                                                           onClick={() => handlePrintClick(e?.id)}
                                                           title="In PDF"
                                                           className="group transition-all duration-200 ease-in-out flex items-center gap-2 2xl:text-sm xl:text-sm text-[8px] text-left cursor-pointer rounded-lg p-1 border border-transparent hover:border-[#003DA0] hover:bg-primary-05 text-neutral-03 hover:text-neutral-07 font-normal whitespace-nowrap"
                                                       >
                                                           <PrinterIcon className="size-5 text-[#003DA0]" />
                                                       </button> */}
                                                        <BtnAction
                                                            onRefresh={refetch.bind(this)}
                                                            onRefreshGroup={refetchFilterbar.bind(this)}
                                                            dataLang={dataLang}
                                                            id={e?.id}
                                                            type="material_request"
                                                            className="bg-slate-100 xl:px-4 px-2 xl:py-1.5 py-1 rounded 2xl:text-base xl:text-xs text-[9px]"
                                                        />
                                                    </RowItemTable>
                                                </RowTable>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <NoData />
                                )}
                            </div>
                        </Customscrollbar>
                    </div>
                }
                showTotal={true}
                total={
                    <ContainerTotal className="!block !p-0">
                        <RowTable gridCols={15.5} className="items-center">
                            <RowItemTable colSpan={5.5} textAlign={"center"} className="p-2" />
                            <RowItemTable colSpan={1} textAlign={"right"} className="p-2 whitespace-nowrap">
                                {dataLang?.productsWarehouse_total || "productsWarehouse_total"}
                            </RowItemTable>
                            <RowItemTable colSpan={1} textAlign={"center"} className="p-2 font-bold">
                                {formatNumber(totalQuantity) != 0 ? formatNumber(totalQuantity) : "-"}
                            </RowItemTable>
                            <RowItemTable colSpan={1} textAlign={"center"} className="p-2 font-bold">
                                {formatNumber(totalQuantityConfirm) != 0 ? formatNumber(totalQuantityConfirm) : "-"}
                            </RowItemTable>
                            <RowItemTable colSpan={7} textAlign={"center"} className="p-2" />
                        </RowTable>
                    </ContainerTotal>
                }
                pagination={
                    <div className="flex items-center justify-between gap-2">
                        {data?.rResult?.length != 0 && (
                            <ContainerPagination>
                                <Pagination
                                    postsPerPage={limit}
                                    totalPosts={Number(data?.output?.iTotalDisplayRecords)}
                                    paginate={paginate}
                                    currentPage={router.query?.page || 1}
                                />
                            </ContainerPagination>
                        )}
                        <DropdowLimit sLimit={sLimit} limit={limit} dataLang={dataLang} />
                    </div>
                }
            />
            <PopupConfim
                dataLang={dataLang}
                type="warning"
                nameModel={"material_request"}
                title={TITLE_STATUS}
                subtitle={CONFIRMATION_OF_CHANGES}
                isOpen={isOpen}
                save={() => { }}
                cancel={() => handleQueryId({ status: false })}
            />
            <PopupConfim
                dataLang={dataLang}
                type="warning"
                nameModel={"material_request"}
                title="Bỏ duyệt yêu cầu cấp vật liệu"
                subtitle="Bạn có chắc chắn muốn bỏ duyệt phiếu này?"
                isOpen={unapproveConfirm.open}
                save={_ConfirmUnapprove}
                cancel={() => setUnapproveConfirm({ open: false, id: null })}
            />
            <PopupCustom
                open={openExportPopup}
                onClose={() => {
                    setOpenExportPopup(false);
                    setSelectedExportId(null);
                    refetch();
                    refetchFilterbar();
                }}
                type="export"
                classNameBtn="hidden"
                classNameModeltime="!p-0 !bg-transparent !shadow-none !rounded-none"
                className="!p-0 !bg-transparent !border-none"
                closeOnDocumentClick={false}
                lockScroll={true}
            >
                <PopupExportMaterials
                    id={selectedExportId}
                    code={selectedExportRequest?.reference_no || selectedExportRequest?.code || ""}
                    branchId={selectedExportRequest?.branch?.id || selectedExportRequest?.branch_id || null}
                    onClose={() => {
                        setOpenExportPopup(false);
                        setSelectedExportId(null);
                        refetch();
                        refetchFilterbar();
                    }}
                />
            </PopupCustom>
        </React.Fragment>
    );
};
export default MaterialRequest;