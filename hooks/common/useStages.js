import apiStages from "@/Api/apiManufacture/manufacture/stages/apiStages";
import apiProducts from "@/Api/apiProducts/products/apiProducts";
import { optionsQuery } from "@/configs/optionsQuery";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";

export const useStageList = (dataLang) => {
    const dispatch = useDispatch()
    return useQuery({
        queryKey: ["api_stage_list"],
        queryFn: async () => {

            const { rResult: stage } = await apiProducts.apiStageProducts();
            dispatch({
                type: "stage_finishedProduct/update",
                payload: stage?.map((e) => ({
                    label: e.name,
                    value: e.id,
                    price_default: e.price_default,
                    type_product: e?.type_product,
                })),
            });

            return stage;
        }
    })
}

/**
 * Hook lấy danh sách công đoạn theo status ('products' | 'semi_products')
 * @param {string} status - 'products' (thành phẩm) | 'semi_products' (bán thành phẩm)
 * @param {Object} options - react-query options
 */
export const useLookupStagesByStatus = (status, options = {}) => {
    return useQuery({
        queryKey: ["api_stages_lookup_by_status", status],
        queryFn: async () => {
            const response = await apiStages.apiLookupStagesByStatus(status);
            return response;
        },
        enabled: !!status,
        staleTime: 5 * 60 * 1000,
        ...optionsQuery,
        ...options,
    });
};

/**
 * Hook lấy lịch công việc / nhiệm vụ theo công đoạn (chuẩn useQuery theo params)
 * @param {Object} params - { stage_id, date, page, limit }
 * @param {Object} options - react-query options
 */
export const useStaffStageCalendar = (params = {}, options = {}) => {
    return useQuery({
        queryKey: ["api_staff_stage_calendar", { ...params }],
        queryFn: async () => {
            const response = await apiStages.apiGetStaffStageCalendar(params);
            return response;
        },
        enabled: !!params?.stage_id,
        ...optionsQuery,
        ...options,
    });
};

/**
 * Hook kiểm tra các ngày có nhiệm vụ trong lịch (dấu chấm trên lịch)
 * @param {Object} params - { stage_id }
 * @param {Object} options - react-query options
 */
export const useCheckTasksByDate = (params = {}, options = {}) => {
    return useQuery({
        queryKey: ["api_check_tasks_by_date", { ...params }],
        queryFn: async () => {
            const response = await apiStages.apiCheckTasksByDate(params);
            return response;
        },
        enabled: !!params?.stage_id,
        ...optionsQuery,
        ...options,
    });
};

/**
 * Hook cuộn trang phân trang (infinite query) lịch công việc / nhiệm vụ theo công đoạn
 * @param {Object} baseParams - { stage_id, date, limit }
 * @param {Object} options - react-query options
 */
export const useInfiniteStaffStageCalendar = (baseParams = {}, options = {}) => {
    return useInfiniteQuery({
        queryKey: ["api_infinite_staff_stage_calendar", { ...baseParams }],
        queryFn: async ({ pageParam = 1 }) => {
            const response = await apiStages.apiGetStaffStageCalendar({
                ...baseParams,
                page: pageParam,
            });
            return response;
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            const pagination = lastPage?.data?.pagination;
            if (!pagination) return undefined;
            return Number(pagination.page) < Number(pagination.total_pages)
                ? Number(pagination.page) + 1
                : undefined;
        },
        enabled: !!baseParams?.stage_id,
        ...optionsQuery,
        ...options,
    });
};

export const useStageLookup = (params = {}) => {
    return useQuery({
        queryKey: ["api_stages_lookup_all", { ...params }],
        queryFn: async () => {
            const response = await apiStages.apiLookupAllStages(params);
            const raw = response?.data?.stages || response?.data || response?.rResult || [];
            return Array.isArray(raw)
                ? raw.map(e => ({ label: e?.name || e?.label || "", value: e?.id ?? e?.value }))
                : [];
        },
        ...optionsQuery,
    });
};
