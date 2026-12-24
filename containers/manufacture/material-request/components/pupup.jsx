import { Customscrollbar } from "@/components/UI/common/Customscrollbar";
import { ColumnTablePopup, GeneralInformation, HeaderTablePopup } from "@/components/UI/common/TablePopup";
import CustomAvatar from "@/components/UI/common/user/CustomAvatar";
import ExpandableContent from "@/components/UI/more";
import NoData from "@/components/UI/noData/nodata";
import PopupCustom from "@/components/UI/popup";
import { FORMAT_MOMENT } from "@/constants/formatDate/formatDate";
import useSetingServer from "@/hooks/useConfigNumber";
import { formatMoment } from "@/utils/helpers/formatMoment";
import formatNumberConfig from "@/utils/helpers/formatnumber";
import Loading from "@/components/UI/loading/loading";
import { useState, useMemo } from "react";
import "react-datepicker/dist/react-datepicker.css";
import ModalImage from "react-modal-image";
import { useMaterialRequestDetail } from "../hooks/useMaterialRequestDetail";
import TagBranch from "@/components/UI/common/Tag/TagBranch";
import { TagColorLime, TagColorSky } from "@/components/UI/common/Tag/TagStatus";

const PopupDetail = (props) => {
    const [open, sOpen] = useState(false);

    const _ToggleModal = (e) => sOpen(e);

    const dataSeting = useSetingServer();

    const formatNumber = (number) => {
        return formatNumberConfig(+number, dataSeting);
    };
    const { data, isFetching } = useMaterialRequestDetail(open, props?.id);

    const totalQuantity = useMemo(() => {
        if (!data?.data?.items) return 0;
        return data.data.items.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);
    }, [data?.data?.items]);

    const totalQuantityConfirm = useMemo(() => {
        if (!data?.data?.items) return 0;
        return data.data.items.reduce((sum, item) => sum + (Number(item?.quantity_confirm) || 0), 0);
    }, [data?.data?.items]);

    const receiveConfirmationStatus = useMemo(() => {
        const request = data?.data?.request;
        if (Number(request?.status?.id) !== 1) return null;

        const isConfirmed = request?.is_confirmed === true || Number(request?.is_confirmed) === 1;

        if (isConfirmed) return { confirmed: true, label: "Đã xác nhận" };
        if (request?.is_confirmed !== null && request?.is_confirmed !== undefined) {
            return { confirmed: false, label: "Chưa xác nhận" };
        }

        return null;
    }, [data?.data?.request]);

    return (
        <>
            <PopupCustom
                title={props.dataLang?.material_request_title_detail || "Chi tiết yêu cầu cấp nguyên vật liệu"}
                button={props?.name}
                onClickOpen={_ToggleModal.bind(this, true)}
                open={open}
                onClose={_ToggleModal.bind(this, false)}
                classNameBtn={props?.className}
            >
                <div className="flex items-center space-x-4 my-2 border-[#E7EAEE] border-opacity-70 border-b-[1px]"></div>
                <div className=" space-x-5 3xl:w-[1200px] 2xl:w-[1150px] w-[1100px] 3xl:h-auto  2xl:h-auto xl:h-[540px] h-[500px] ">
                    <div>
                        <div className="3xl:w-[1200px] 2xl:w-[1150px] w-[1100px]">
                            <div className="min:h-[170px] h-[72%] max:h-[100px]  customsroll overflow-auto pb-1 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                                <GeneralInformation {...props} />
                                <div className="grid grid-cols-9  min-h-[100px] px-2 items-start bg-zinc-50">
                                    <div className="col-span-3">
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className=" text-[13px] ">
                                                {props.dataLang?.import_day_vouchers || "import_day_vouchers"}
                                            </h3>
                                            <h3 className=" text-[13px]  font-medium">
                                                {data?.data?.request?.date !== null ? formatMoment(data?.data?.request?.date, FORMAT_MOMENT.DATE_SLASH_LONG) : ""}
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className=" text-[13px] ">
                                                {props.dataLang?.import_code_vouchers || "import_code_vouchers"}
                                            </h3>
                                            <h3 className=" text-[13px]  font-medium text-blue-600 capitalize">
                                                {data?.data?.request?.reference_no}
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className=" text-[13px] ">
                                                {props.dataLang?.import_branch || "import_branch"}
                                            </h3>
                                            <TagBranch className="w-fit">{data?.data?.request?.branch?.name}</TagBranch>
                                        </div>
                                    </div>
                                    <div className="col-span-3">
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className=" text-[13px] ">
                                                {props?.dataLang?.production_warehouse_LSX || "production_warehouse_LSX"}
                                            </h3>
                                            <h3 className=" text-[13px]  font-medium text-black capitalize">
                                                {data?.data?.production_orders?.map((e) => e?.po_reference_no)?.join(", ") || "-"}
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className="text-[13px]">
                                                Trạng thái
                                            </h3>
                                            <h3 className={`text-[13px] font-medium capitalize px-2 py-1 rounded w-fit ${data?.data?.request?.status?.id === 1
                                                ? 'text-[#1A7526] bg-[#35BD4B33]'
                                                : 'text-red-01 bg-[#fee2e2] '
                                                }`}>
                                                {data?.data?.request?.status?.name}
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className="text-[13px] font-medium">
                                                Thời gian yêu cầu cấp NVL
                                            </h3>
                                            <div className="flex flex-col gap-0.5">
                                                {data?.data?.request?.start_date && (
                                                    <div className="flex items-center gap-1 whitespace-nowrap">
                                                        <span className="text-[13px] text-[#667085] shrink-0">Từ</span>
                                                        <span className="text-[13px] font-semibold text-[#141522]">
                                                            {formatMoment(data?.data?.request?.start_date, FORMAT_MOMENT.DATE_SLASH_LONG)}
                                                            {" "}
                                                            {formatMoment(data?.data?.request?.start_date, FORMAT_MOMENT.TIME_LONG)}
                                                        </span>
                                                    </div>
                                                )}
                                                {data?.data?.request?.end_date && (
                                                    <div className="flex items-center gap-1 whitespace-nowrap">
                                                        <span className="text-[13px] text-[#667085] shrink-0">Đến</span>
                                                        <span className="text-[13px] font-semibold text-[#141522]">
                                                            {formatMoment(data?.data?.request?.end_date, FORMAT_MOMENT.DATE_SLASH_LONG)}
                                                            {" "}
                                                            {formatMoment(data?.data?.request?.end_date, FORMAT_MOMENT.TIME_LONG)}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-span-3 ">
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className="text-[13px]">
                                                {props?.dataLang?.production_warehouse_creator || "production_warehouse_creator"}
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <CustomAvatar
                                                    data={data}
                                                    fullName={data?.data?.request?.created_by?.name}
                                                    profileImage={data?.data?.request?.created_by?.profile_image}
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 items-center min-h-[32px] my-2 font-medium">
                                            <h3 className="text-[13px]">
                                                Trạng thái nhận
                                            </h3>
                                            {receiveConfirmationStatus ? (
                                                receiveConfirmationStatus.confirmed
                                                    ? <TagColorLime name={receiveConfirmationStatus.label} />
                                                    : <TagColorSky name={receiveConfirmationStatus.label} />
                                            ) : (
                                                <span className="text-[13px] font-medium">-</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className=" w-[100%]">
                                    <HeaderTablePopup gridCols={7}>
                                        <ColumnTablePopup colSpan={3} textAlign="left">
                                            {props.dataLang?.import_detail_items || "import_detail_items"}
                                        </ColumnTablePopup>
                                        <ColumnTablePopup colSpan={1}>
                                            {"ĐVT"}
                                        </ColumnTablePopup>
                                        <ColumnTablePopup colSpan={1}>
                                            SL yêu cầu
                                        </ColumnTablePopup>
                                        <ColumnTablePopup colSpan={1}>
                                            SL cấp
                                        </ColumnTablePopup>
                                        {/* <ColumnTablePopup colSpan={2} textAlign="left">
                                            {props.dataLang?.import_from_note || "import_from_note"}
                                        </ColumnTablePopup> */}
                                    </HeaderTablePopup>
                                    {isFetching ? (
                                        <Loading className="max-h-28" color="#0f4f9e" />
                                    ) : data?.data?.items?.length > 0 ? (
                                        <>
                                            <Customscrollbar className="min-h-[90px] max-h-[170px] 2xl:max-h-[250px]">
                                                <div className="divide-y divide-slate-200 min:h-[170px]  max:h-[170px]">
                                                    {data?.data?.items?.map((e) => (
                                                        <div
                                                            className="grid items-center grid-cols-7 hover:bg-slate-50"
                                                            key={e.id?.toString()}
                                                        >
                                                            <h6 className="text-[13px]  px-2 py-2 col-span-3 text-left ">
                                                                <div className="flex items-center gap-2">
                                                                    <div>
                                                                        {e?.image != null ? (
                                                                            <ModalImage
                                                                                small={e?.image}
                                                                                large={e?.image}
                                                                                alt="Product Image"
                                                                                className="custom-modal-image object-cover rounded w-[50px] h-[60px] mx-auto"
                                                                            />
                                                                        ) : (
                                                                            <div className="w-[50px] h-[60px] object-cover  mx-auto">
                                                                                <ModalImage
                                                                                    small="/icon/noimagelogo.png"
                                                                                    large="/icon/noimagelogo.png"
                                                                                    className="object-contain w-full h-full p-1 rounded"
                                                                                >
                                                                                    {" "}
                                                                                </ModalImage>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div>
                                                                        <h6 className="text-[13px] text-left text-[#374151] font-medium capitalize">
                                                                            {e?.item_name}
                                                                        </h6>
                                                                        {/* item_code */}
                                                                        <h6 className="text-[13px]  text-left text-blue-fmrp font-medium capitalize">
                                                                            {e?.item_code}
                                                                        </h6>
                                                                        <h6 className="text-[13px] text-left text-[#374151] font-medium capitalize">
                                                                            {e?.variant_name}
                                                                        </h6>
                                                                    </div>
                                                                </div>
                                                            </h6>
                                                            <h6 className="text-[13px] py-2 col-span-1 font-medium text-center break-words">
                                                                {e?.unit_name_primary || "-"}
                                                            </h6>
                                                            <h6 className="text-[13px] py-2 col-span-1 font-medium text-center">
                                                                {formatNumber(e?.quantity)}
                                                            </h6>
                                                            <h6 className="text-[13px] py-2 col-span-1 font-medium text-center">
                                                                {Number(data?.data?.request?.status?.id) === 1
                                                                    ? (formatNumber(e?.quantity_confirm) != 0 ? formatNumber(e?.quantity_confirm) : "-")
                                                                    : "-"}
                                                            </h6>
                                                            {/* <h6 className="text-[13px] py-2 col-span-2 font-medium text-left px-2">
                                                                {e?.note || "-"}
                                                            </h6> */}
                                                        </div>
                                                    ))}
                                                </div>
                                            </Customscrollbar>
                                        </>
                                    ) : (
                                        <NoData />
                                    )}
                                </div>
                                <h2 className="font-medium py-2 text-[13px] border-[#E7EAEE] border-opacity-70 border-y-[1px] z-10 grid grid-cols-7">
                                    <span className="col-span-3">
                                        {props.dataLang?.purchase_total || "Tổng cộng"}
                                    </span>
                                    <span className="col-span-1 text-center"></span>
                                    <span className="col-span-1 text-center">
                                        {formatNumber(totalQuantity)}
                                    </span>
                                    <span className="col-span-1 text-center">
                                        {Number(data?.data?.request?.status?.id) === 1
                                            ? (formatNumber(totalQuantityConfirm) != 0 ? formatNumber(totalQuantityConfirm) : "-")
                                            : "-"}
                                    </span>
                                    <span className="col-span-1"></span>
                                </h2>
                                <div className="sticky bottom-0 z-10 grid flex-col justify-between grid-cols-12 mt-2 ">
                                    <div className="col-span-7">
                                        <h3 className="text-[13px] p-1">
                                            {props.dataLang?.returns_reason || "returns_reason"}
                                        </h3>
                                        <textarea
                                            className="resize-none text-[13px] scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100 placeholder:text-slate-300 w-[90%] min-h-[90px] max-h-[90px] bg-[#ffffff] rounded-[5.5px] text-[#52575E] font-normal p-1 outline-none "
                                            disabled
                                            value={data?.note}
                                        />
                                    </div>
                                    <div className="col-span-2 space-y-1 text-right">
                                        <div className="font-medium text-left text-[13px]">
                                            <h3>
                                                {props?.dataLang?.production_warehouse_totalItem ||
                                                    "Số mặt hàng"}
                                            </h3>
                                        </div>
                                        <div className="font-medium text-left text-[13px]">
                                            <h3>SL yêu cầu</h3>
                                        </div>
                                    </div>
                                    <div className="col-span-3 space-y-1 text-right">
                                        <div className="font-medium mr-2.5">
                                            <h3 className="text-right text-blue-600 text-[13px]">
                                                {formatNumber(data?.data?.items?.length)}
                                            </h3>
                                        </div>
                                        <div className="font-medium mr-2.5">
                                            <h3 className="text-right text-blue-600 text-[13px]">
                                                {formatNumber(totalQuantity)}
                                            </h3>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </PopupCustom>
        </>
    );
};
export default PopupDetail;