import apiProductionInput from "@/Api/apiManufacture/manufacture/productInput/apiProductionInput";
import { optionsQuery } from "@/configs/optionsQuery";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
export const useProductInput = (page, limit, param) => {
    return useQuery({
        queryKey: ['api_production_orders_list_with_details', page, limit, param],
        queryFn: async () => {
            const data = await apiProductionInput.apiProductionOrdersListWithDetails(page, limit, param);
            return data
        },
        placeholderData: keepPreviousData,
        ...optionsQuery
    })
}

// /api_web/Api_staff/searchStaffs

export const useSearchStaffs = (search) => {
    return useQuery({
        queryKey: ['api_staff_searchStaffs', search],
        queryFn: async () => {
            const data = await apiProductionInput.apiSearchStaffs(search);
            return data
        },
        placeholderData: keepPreviousData,
        ...optionsQuery
    })
}