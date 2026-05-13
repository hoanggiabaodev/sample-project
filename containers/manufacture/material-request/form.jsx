import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import Breadcrumb from "@/components/UI/breadcrumb/BreadcrumbCustom";
import ButtonBack from "@/components/UI/button/buttonBack";
import ButtonSubmit from "@/components/UI/button/buttonSubmit";
import { Customscrollbar } from "@/components/UI/common/Customscrollbar";
import { EmptyExprired } from "@/components/UI/common/EmptyExprired";
import { Container } from "@/components/UI/common/layout";
import SelectComponent from "@/components/UI/filterComponents/selectComponent";
import InPutNumericFormat from "@/components/UI/inputNumericFormat/inputNumericFormat";
import Loading from "@/components/UI/loading/loading";
import PopupConfim from "@/components/UI/popupConfim/popupConfim";
import { optionsQuery } from "@/configs/optionsQuery";
import { FORMAT_MOMENT } from "@/constants/formatDate/formatDate";
import { useBranchList } from "@/hooks/common/useBranch";
import { useWarehouseComboboxByManufactureByBranch } from "@/hooks/common/useWarehouses";
import useSetingServer from "@/hooks/useConfigNumber";
import useStatusExprired from "@/hooks/useStatusExprired";
import useToast from "@/hooks/useToast";
import { useToggle } from "@/hooks/useToggle";
import { routerMaterialRequest } from "@/routers/manufacture";
import { formatMoment } from "@/utils/helpers/formatMoment";
import formatNumberConfig from "@/utils/helpers/formatnumber";
import { Add, Trash as IconDelete, Minus } from "iconsax-react";
import moment from "moment/moment";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import { BsCalendarEvent } from "react-icons/bs";
import { MdClear } from "react-icons/md";
import { NumericFormat } from "react-number-format";
import { v4 as uuidv4 } from "uuid";

const MaterialRequestForm = (props) => {
    const router = useRouter();

    const id = router.query?.id;

    const dataLang = props?.dataLang;

    const isShow = useToast();

    const dataSeting = useSetingServer();

    const { isOpen, isKeyState, handleQueryId } = useToggle();

    const [onLoadingChild, sOnLoadingChild] = useState(false);

    const [onSending, sOnSending] = useState(false);

    const [code, sCode] = useState("");

    const [searchItems, sSearchItems] = useState("");

    const [startDate, sStartDate] = useState(new Date());

    const [note, sNote] = useState("");

    const [date, sDate] = useState(moment().format(FORMAT_MOMENT.DATE_TIME_LONG));

    const statusExprired = useStatusExprired();

    const [listData, sListData] = useState([]);

    const [idBranch, sIdBranch] = useState(null);

    const [idWarehouse, sIdWarehouse] = useState(null);

    const [errDate, sErrDate] = useState(false);

    const [errBranch, sErrBranch] = useState(false);

    const [errWarehouse, sErrWarehouse] = useState(false);

    const [errQty, sErrQty] = useState(false);

    const { data: dataBranch = [] } = useBranchList()

    const { data: dataWarehouse = [] } = useWarehouseComboboxByManufactureByBranch(idBranch)

    const formatNumber = (number) => {
        return formatNumberConfig(+number, dataSeting);
    };

    useEffect(() => {
        if (id) {
            const fetchDetail = async () => {
                const response = await apiMaterialRequest.apiDetailPageMaterialRequest(id);
                if (response?.rResult) {
                    const data = response.rResult;
                    sCode(data.code || "");
                    sStartDate(new Date(data.date));
                    sNote(data.note || "");
                    sListData(data.items?.map(item => ({
                        ...item,
                        id: item.id || uuidv4(),
                    })) || []);
                    if (data.branch_id) {
                        const branch = dataBranch.find(b => b.value === data.branch_id);
                        if (branch) sIdBranch(branch);
                    }
                    if (data.warehouse_id) {
                        const warehouse = dataWarehouse.find(w => w.value === data.warehouse_id);
                        if (warehouse) sIdWarehouse(warehouse);
                    }
                }
            };
            fetchDetail();
        }
    }, [id]);

    const handleAddRow = () => {
        sListData([...listData, {
            id: uuidv4(),
            item: null,
            quantity: 0,
            note: "",
        }]);
    };

    const handleRemoveRow = (index) => {
        const newList = [...listData];
        newList.splice(index, 1);
        sListData(newList);
    };

    const handleUpdateRow = (index, field, value) => {
        const newList = [...listData];
        newList[index][field] = value;
        sListData(newList);
    };

    const handleSave = async () => {
        let hasError = false;

        if (!idBranch) {
            sErrBranch(true);
            hasError = true;
        }
        if (!idWarehouse) {
            sErrWarehouse(true);
            hasError = true;
        }
        if (listData.length === 0) {
            isShow("error", "Vui lòng thêm ít nhất một nguyên vật liệu");
            hasError = true;
        }
        const hasInvalidQty = listData.some(item => !item.item || !item.quantity || item.quantity <= 0);
        if (hasInvalidQty) {
            sErrQty(true);
            hasError = true;
        }

        if (hasError) return;

        sOnSending(true);

        try {
            const formData = new FormData();
            if (id) {
                formData.append("id", id);
            }
            formData.append("date", moment(startDate).format(FORMAT_MOMENT.DATE_TIME_LONG));
            formData.append("branch_id", idBranch?.value);
            formData.append("warehouse_id", idWarehouse?.value);
            formData.append("note", note);
            formData.append("items", JSON.stringify(listData.map(item => ({
                item_id: item.item?.value,
                quantity: item.quantity,
                note: item.note,
            }))));

            const response = await apiMaterialRequest.apiHandingMaterialRequest(id || null, formData);

            if (response?.isSuccess) {
                isShow("success", dataLang[response?.message] || response?.message);
                router.push(routerMaterialRequest.home);
            } else {
                isShow("error", dataLang[response?.message] || response?.message);
            }
        } catch (error) {
            isShow("error", "Có lỗi xảy ra");
        } finally {
            sOnSending(false);
        }
    };

    const breadcrumbItems = [
        {
            label: `${dataLang?.Warehouse_title || "Warehouse_title"}`,
        },
        {
            label: `${dataLang?.material_request_title || "Yêu cầu cấp nguyên vật liệu"}`,
            link: routerMaterialRequest.home,
        },
        {
            label: id ? `${dataLang?.edit || "Sửa"}` : `${dataLang?.create || "Tạo mới"}`,
        },
    ];

    return (
        <Container>
            <Head>
                <title>{id ? `${dataLang?.edit || "Sửa"}` : `${dataLang?.create || "Tạo mới"}`} {dataLang?.material_request_title || "Yêu cầu cấp nguyên vật liệu"}</title>
            </Head>
            {statusExprired ? (
                <EmptyExprired />
            ) : (
                <>
                    <div className="flex flex-col space-y-2">
                        <Breadcrumb items={breadcrumbItems} />
                        <div className="flex items-center gap-2">
                            <ButtonBack onClick={() => router.push(routerMaterialRequest.home)} />
                            <h2 className="text-lg font-medium text-[#52575E]">
                                {id ? `${dataLang?.edit || "Sửa"}` : `${dataLang?.create || "Tạo mới"}`} {dataLang?.material_request_title || "Yêu cầu cấp nguyên vật liệu"}
                            </h2>
                        </div>
                    </div>

                    <div className="mt-4 p-4 bg-white rounded-lg shadow">
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {dataLang?.import_day_vouchers || "Ngày"} <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <DatePicker
                                        selected={startDate}
                                        onChange={(date) => sStartDate(date)}
                                        showTimeSelect
                                        dateFormat="dd/MM/yyyy HH:mm"
                                        className={`w-full px-3 py-2 border rounded ${errDate ? 'border-red-500' : 'border-gray-300'}`}
                                    />
                                    <BsCalendarEvent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {dataLang?.import_branch || "Chi nhánh"} <span className="text-red-500">*</span>
                                </label>
                                <SelectComponent
                                    options={dataBranch}
                                    onChange={(e) => {
                                        sIdBranch(e);
                                        sErrBranch(false);
                                        sIdWarehouse(null);
                                    }}
                                    value={idBranch}
                                    placeholder={dataLang?.import_branch || "Chọn chi nhánh"}
                                    isClearable={true}
                                />
                                {errBranch && <p className="text-red-500 text-xs mt-1">Vui lòng chọn chi nhánh</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {dataLang?.productsWarehouse_warehouseImport || "Kho"} <span className="text-red-500">*</span>
                                </label>
                                <SelectComponent
                                    options={dataWarehouse}
                                    onChange={(e) => {
                                        sIdWarehouse(e);
                                        sErrWarehouse(false);
                                    }}
                                    value={idWarehouse}
                                    placeholder={dataLang?.productsWarehouse_warehouseImport || "Chọn kho"}
                                    isClearable={true}
                                    isDisabled={!idBranch}
                                />
                                {errWarehouse && <p className="text-red-500 text-xs mt-1">Vui lòng chọn kho</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {dataLang?.purchase_order_note || "Ghi chú"}
                                </label>
                                <textarea
                                    className="w-full px-3 py-2 border border-gray-300 rounded"
                                    rows={2}
                                    value={note}
                                    onChange={(e) => sNote(e.target.value)}
                                    placeholder={dataLang?.purchase_order_note || "Ghi chú"}
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-sm font-medium">Danh sách nguyên vật liệu</h3>
                                <button
                                    onClick={handleAddRow}
                                    className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600"
                                >
                                    <Add size={16} />
                                    <span>Thêm dòng</span>
                                </button>
                            </div>
                            {errQty && listData.some(item => !item.item || !item.quantity || item.quantity <= 0) && (
                                <p className="text-red-500 text-xs mb-2">Vui lòng nhập đầy đủ thông tin nguyên vật liệu và số lượng</p>
                            )}
                            <div className="border rounded-lg overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">STT</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nguyên vật liệu</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Số lượng</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Ghi chú</th>
                                            <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {listData.map((row, index) => (
                                            <tr key={row.id}>
                                                <td className="px-3 py-2 text-center">{index + 1}</td>
                                                <td className="px-3 py-2">
                                                    <SelectComponent
                                                        options={[]}
                                                        onChange={(e) => handleUpdateRow(index, 'item', e)}
                                                        value={row.item}
                                                        placeholder="Chọn nguyên vật liệu"
                                                        isClearable={true}
                                                        isDisabled={!idWarehouse}
                                                    />
                                                </td>
                                                <td className="px-3 py-2">
                                                    <input
                                                        type="number"
                                                        className="w-full px-2 py-1 border rounded"
                                                        value={row.quantity || ''}
                                                        onChange={(e) => handleUpdateRow(index, 'quantity', parseFloat(e.target.value) || 0)}
                                                        min="0"
                                                    />
                                                </td>
                                                <td className="px-3 py-2">
                                                    <input
                                                        type="text"
                                                        className="w-full px-2 py-1 border rounded"
                                                        value={row.note || ''}
                                                        onChange={(e) => handleUpdateRow(index, 'note', e.target.value)}
                                                    />
                                                </td>
                                                <td className="px-3 py-2 text-center">
                                                    <button
                                                        onClick={() => handleRemoveRow(index)}
                                                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                                                    >
                                                        <IconDelete size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {listData.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="px-3 py-8 text-center text-gray-500">
                                                    Chưa có dữ liệu. Click "Thêm dòng" để thêm nguyên vật liệu
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 mt-4">
                            <ButtonSubmit
                                onClick={handleSave}
                                loading={onSending}
                                label={dataLang?.save || "Lưu"}
                            />
                        </div>
                    </div>
                </>
            )}
        </Container>
    );
};

export default MaterialRequestForm;