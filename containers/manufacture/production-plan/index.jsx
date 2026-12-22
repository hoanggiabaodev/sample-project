import apiProductionPlan from "@/Api/apiManufacture/manufacture/productionPlan/apiProductionPlan";
import { EmptyExprired } from "@/components/UI/common/EmptyExprired";
import { Container } from "@/components/UI/common/layout";
import DateToDateComponent from "@/components/UI/filterComponents/dateTodateComponent";
import SelectComponent from '@/components/UI/filterComponents/selectComponent';
import MultiValue from "@/components/UI/mutiValue/multiValue";
import PopupConfim from "@/components/UI/popupConfim/popupConfim";
import SelectOptionLever from "@/components/UI/selectOptionLever/selectOptionLever";
import { optionsQuery } from "@/configs/optionsQuery";
import {
    CONFIRMATION_OF_CHANGES,
    TITLE_DELETE_ITEMS,
} from "@/constants/delete/deleteItems";
import { FORMAT_MOMENT } from "@/constants/formatDate/formatDate";
import { useCategoryOptions } from "@/containers/products/hooks/product/useCategoryOptions";
import { useBranchList } from "@/hooks/common/useBranch";
import { useClientComboboxNoSearchToParams } from "@/hooks/common/useClients";
import { useProductsVariantByBranchSearch } from "@/hooks/common/useProductTypeProducts";
import { useChangeValue } from "@/hooks/useChangeValue";
import { useSetData } from "@/hooks/useSetData";
import useStatusExprired from "@/hooks/useStatusExprired";
import useTab from "@/hooks/useTab";
import { useToggle } from "@/hooks/useToggle";
import { formatMoment } from "@/utils/helpers/formatMoment";
import { FnlocalStorage } from "@/utils/helpers/localStorage";
import {
    useInfiniteQuery
} from "@tanstack/react-query";
import { debounce } from "lodash";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { ProductionsOrdersProvider } from "../productions-orders/context/productionsOrders";
import GanttChart from "./components/gantt/ganttFinal";
import Header from "./components/header";

const initialData = {
    timeLine: [],
    listOrder: [],
    planStatus: [
        { id: "-1", value: "-1", label: "Tất cả" },
        // { id: uuid(), value: "outDate", label: "Đã quá hạn" },
        { id: "0", value: "0", label: "Chưa thực hiện" },
        { id: "1", value: "1", label: "Đang thực hiện" },
        { id: "2", value: "2", label: "Hoàn thành" },
        // 0: chưa thuc hien, 1 đang thic hien, 2 hoàn thành
    ],
    keySearchProducts: "",
    dataBackend: null,
};

const initialValues = {
    // startDate: null,
    // endDate: null,
    idClient: null,
    idProductGroup: null,
    idProduct: null,
    valueBr: null,
    planStatus: null,
    valueDate: { startDate: null, endDate: null },
};

const ProductionPlan = (props) => {
    const dataLang = props.dataLang;
    const router = useRouter();
    const tabParam = Array.isArray(router.query?.tab) ? router.query.tab[0] : router.query?.tab;
    const isTabEnabled = tabParam === undefined || tabParam === "order" || tabParam === "plan";
    const statusExprired = useStatusExprired();
    const { handleTab } = useTab("order");
    const [isSort, sIsSort] = useState("");
    const [arrIdChecked, sArrIdChecked] = useState([]);
    const [checkedItems, setCheckedItems] = useState([]);
    
    const { setItem, removeItem, getItem } = FnlocalStorage();
    const { isData, updateData } = useSetData(initialData);
    const { isOpen, isKeyState, handleQueryId } = useToggle();
    const { isValue, onChangeValue } = useChangeValue(initialValues);
    const { data: listBranch = [] } = useBranchList();
    const { data: listCategory = [] } = useCategoryOptions({});
    const { data: listClient = [] } = useClientComboboxNoSearchToParams({});
    const { data: listProduct = [] } = useProductsVariantByBranchSearch(
        { value: 0 },
        isData.keySearchProducts
    );

    const params = {
        page: router.query?.page || 1,
        limit: 15,
        sort: isSort,
        status: isValue?.planStatus?.map((e) => e?.value),
        date_start:
            isValue.valueDate?.startDate != null
                ? formatMoment(isValue.valueDate?.startDate, FORMAT_MOMENT.DATE_SLASH_LONG)
                : null,
        date_end:
            isValue.valueDate?.endDate != null ? formatMoment(isValue.valueDate?.endDate, FORMAT_MOMENT.DATE_SLASH_LONG) : null,
        customer_id: isValue.idClient?.value ? isValue.idClient?.value : "",
        category_id: isValue.idProductGroup?.value
            ? isValue.idProductGroup?.value
            : "",
        branch_id: isValue.valueBr?.value ? isValue.valueBr?.value : "",
        product_id:
            isValue.idProduct?.length > 0
                ? isValue.idProduct.map((e) => e?.value)
                : null,
    };


    const _ServerFetching = async (req) => {
        const url =
            router.query?.tab == "plan"
                ? "/api_web/api_manufactures/getByInternalPlan?csrf_protection=true"
                : "/api_web/api_manufactures/getProductionPlan?csrf_protection=true";
        try {
            const { data } = await apiProductionPlan.apiListOrderPlan(url, {
                params: req,
            });
            const res = data?.rResult?.map((i) => {
                return {
                    ...i,
                    id: i?.id,
                    nameOrder: i?.nameOrder,
                    status: i?.status,
                    process: i?.process,
                    processDefault: i?.processDefault,
                    listProducts: i?.listProducts.map((s) => {
                        const check = arrIdChecked.includes(s?.id);
                        return {
                            ...s,
                            id: s?.id,
                            name: s?.name,
                            images: s?.images,
                            desription: s?.desription,
                            status: s?.status,
                            quantity: +s?.quantity,
                            quantityRemaining: +s?.quantity_rest,
                            quantityPlan: +s?.quantity_plan,
                            actions: s?.actions,
                            processArr: s?.processArr,
                            unitName: s?.unit_name,
                            checked: check,
                            productVariation: s?.product_variation,
                        };
                    }),
                };
            });
            return {
                ...data,
                rResult: res,
            };
        } catch (error) {
            throw error;
        }
    };

    const { isLoading, data, hasNextPage, fetchNextPage } =
        useInfiniteQuery({
            queryKey: [
                "api_production_internal_plan",
                { ...params },
                tabParam,
            ],
            queryFn: async ({ pageParam = 1 }) => {
                const data = await _ServerFetching({
                    ...params,
                    page: pageParam,
                });

                return data;
            },
            getNextPageParam: (lastPage, pages) => {
                return lastPage?.output?.next == 1 ? pages?.length + 1 : null;
            },
            retry: 5,
            retryDelay: 5000,
            initialPageParam: 1,
            enabled: router.isReady && isTabEnabled,
            ...optionsQuery,
        });

    const convertData = data
        ? data?.pages?.map((item) => item?.rResult).flat()
        : [];

    useEffect(() => {
        updateData({ listOrder: convertData });
    }, [data]);

    const _HandleSeachApi = debounce(async (inputValue) => {
        try {
            updateData({ keySearchProducts: inputValue });
        } catch (error) {
            throw error;
        }
    }, 500);

    const handleCheked = (order, product) => {
        setCheckedItems((prev) => {
            const index = prev.findIndex((item) => item?.id === product?.id);

            if (index !== -1) {
                // Nếu sản phẩm đã có trong danh sách, bỏ chọn (xoá khỏi danh sách)
                return prev.filter((item) => item?.id !== product?.id);
            } else {
                // Nếu chưa có, thêm nguyên phần tử vào danh sách
                return [
                    ...prev,
                    { ...product, idParent: order?.id, nameOrder: order?.nameOrder },
                ];
            }
        });
    };

    const handleChekedAll = () => {
        setCheckedItems((prev) => {
            if (
                prev.length ===
                isData.listOrder?.flatMap((order) => order?.listProducts)?.length
            ) {
                // Nếu tất cả đã được chọn, thì bỏ chọn hết
                return [];
            } else {
                // Nếu chưa chọn hết, chọn tất cả và push nguyên phần tử
                return isData.listOrder?.flatMap((order) =>
                    order.listProducts?.map((product) => ({
                        ...product,
                    }))
                );
            }
        });
    };

    const handleSort = () =>
        sIsSort(isSort == "reference_no" ? "-reference_no" : "reference_no");

    useEffect(() => {
        removeItem("arrData");
    }, []);

    useEffect(() => {
        setItem("arrData", JSON.stringify(checkedItems));
        setItem("tab", router.query?.tab);
    }, [checkedItems]);

    const handleConfimTab = () => {
        checkedItems?.length > 0 && setCheckedItems([]);
        removeItem("arrData");
        handleTab(isKeyState);
        handleQueryId({ status: false });
    };

    const shareProps = {
        dataLang,
        isData: {
            ...isData,
            productGroup: listCategory,
            client: listClient,
            listBr: listBranch,
        },
        data: [],
        isValue,
        isFetching: isLoading,
        options: listProduct,
        _HandleSeachApi,
        handleQueryId,
        handleTab,
        arrIdChecked,
        handleChekedAll,
        checkedItems,
        router: router.query?.tab,
        page: router.query?.page,
        hasNextPage,
        fetchNextPage,
    };

    useEffect(() => {
        const dataFilter = getItem("planProductionStatusFilter") || "[]";
        if (JSON.parse(dataFilter).length > 0) {
            onChangeValue("planStatus")(JSON.parse(dataFilter));
            return;
        }
        const all = [{ id: "-1", value: "-1", label: "Tất cả" }];
        onChangeValue("planStatus")(all);
        setItem(JSON.stringify(all));
    }, []);

    return (
        <>
            <Head>
                <title>
                    {dataLang?.production_plan_title || "production_plan_title"}
                </title>
            </Head>
            <Container className="flex flex-col gap-1 pb-4">
                {props.type == "mobile" ? null : statusExprired ? (
                    <EmptyExprired />
                ) : (
                    <Header {...shareProps} onChangeValue={onChangeValue} />
                )}
                <div className="flex gap-2 w-fit">
                    <SelectComponent
                        isClearable={true}
                        value={isValue.idClient}
                        onChange={onChangeValue("idClient")}
                        options={[...listClient]}
                        filterOption={(candidate, input) => {
                            const q = (input || "").toLowerCase();
                            return (
                                (candidate?.label ?? "").toLowerCase().includes(q) ||
                                (candidate?.data?.code ?? "").toLowerCase().includes(q)
                            );
                        }}
                        placeholder={
                            dataLang?.production_plan_form_materials_client ||
                            "production_plan_form_materials_client"
                        }
                        menuPortalTarget={document.body}
                    />
                    <SelectComponent
                        value={isValue.idProductGroup}
                        isClearable={true}
                        options={[...listCategory]}
                        formatOptionLabel={SelectOptionLever}
                        onChange={onChangeValue("idProductGroup")}
                        placeholder={
                            dataLang?.production_plan_form_materials_finished_product_group ||
                            "production_plan_form_materials_finished_product_group"
                        }
                        menuPortalTarget={document.body}
                    />
                    <SelectComponent
                        isClearable={true}
                        value={isValue.planStatus}
                        onChange={(e) => {
                            onChangeValue("planStatus")(e);
                            setItem("planProductionStatusFilter", JSON.stringify(e));
                        }}
                        options={[...isData?.planStatus]}
                        isMulti={true}
                        maxShowMuti={1}
                        components={{ MultiValue }}
                        className={
                            "[&>div>div]:flex-nowrap [&>div>div>div:nth-of-type(2)]:whitespace-nowrap z-20"
                        }
                        placeholder={
                            dataLang?.production_plan_form_materials_status_plan ||
                            "production_plan_form_materials_status_plan"
                        }
                        menuPortalTarget={document.body}
                    />
                    <SelectComponent
                        isClearable={true}
                        value={isValue.idProduct}
                        onChange={onChangeValue("idProduct")}
                        onInputChange={(event) => {
                            _HandleSeachApi(event);
                        }}
                        maxShowMuti={1}
                        components={{ MultiValue }}
                        isMulti={true}
                        options={[...listProduct]}
                        closeMenuOnSelect={false}
                        className="[&>div>div]:flex-nowrap [&>div>div>div:nth-of-type(2)]:whitespace-nowrap z-20 min-w-[200px]"
                        placeholder="Thành phẩm"
                        formatOptionLabel={(option, { context }) => {
                            if (context === "value") {
                                return (
                                    <div className="flex items-center gap-1">
                                        <h3 className="font-medium responsive-text-sm">
                                            {option.e?.item_name}
                                        </h3>
                                    </div>
                                );
                            }
                            return (
                                <div className="">
                                    {option?.isDisabled ? (
                                        <div className="custom-text">
                                            <h3 className="text-base font-medium">
                                                {option.label}
                                            </h3>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1">
                                            <div className="custom-none max-w-[30px] w-[30px] h-[30px] max-h-[30px]">
                                                {option.e?.images != null ? (
                                                    <img
                                                        src={option.e?.images}
                                                        alt="Product Image"
                                                        className="max-max-w-[30px] w-[30px] h-[30px] max-h-[30px] text-[8px] object-cover rounded"
                                                    />
                                                ) : (
                                                    <div className=" max-w-[30px] w-[30px] h-[30px] max-h-[30px] object-cover  flex items-center justify-center rounded">
                                                        <img
                                                            src="/icon/noimagelogo.png"
                                                            alt="Product Image"
                                                            className="max-w-[30px] w-[30px] h-[30px] max-h-[30px] object-cover rounded"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <h3 className="font-medium responsive-text-sm">
                                                    {option.e?.item_name}
                                                </h3>
                                                <h5 className="font-normal text-neutral-02 responsive-text-xxs">
                                                    {option.e?.product_variation}
                                                </h5>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        }}
                    />
                    <DateToDateComponent
                        colSpan={1}
                        value={isValue.valueDate}
                        onChange={onChangeValue("valueDate")}
                        className="h-full 2xl:min-w-[250px]"
                    />
                </div>
                <ProductionsOrdersProvider>
                    <div className="w-full flex-1 min-h-0">
                        <GanttChart
                            {...shareProps}
                            handleSort={handleSort}
                            data={[]}
                            timeLine={isData.timeLine}
                            isSort={isSort == "reference_no" ? false : true}
                            handleCheked={handleCheked}
                            dataOrder={isData.listOrder}
                        />
                    </div>
                </ProductionsOrdersProvider>
            </Container>
            <PopupConfim
                dataLang={dataLang}
                type="warning"
                title={TITLE_DELETE_ITEMS}
                subtitle={CONFIRMATION_OF_CHANGES}
                isOpen={isOpen}
                save={handleConfimTab}
                cancel={() => handleQueryId({ status: false })}
            />
        </>
    );
};
export default ProductionPlan;
