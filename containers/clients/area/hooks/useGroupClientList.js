import apiArea from "@/Api/apiClients/area/apiArea";
import { optionsQuery } from "@/configs/optionsQuery";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useAreaClientList = (params) => {
    return useQuery({
        queryKey: ["api_area_client_list", { ...params }],
        queryFn: async () => {
            const data = await apiArea.apiListCustomerRegion({ params: params })
            return data.data.output
        },
        placeholderData: keepPreviousData,
        ...optionsQuery
    })
}

export const useAreaClientDetail = (id) => {
    return useQuery({
        queryKey: ["api_area_client_detail", id],
        queryFn: async () => {
            const data = await apiArea.apiDetailCustomerRegion(id)
            return data?.data?.region
        },
        enabled: !!id,
    })
}

export const useManagersByRegion = (regionId, enabled = true) => {
    return useQuery({
        queryKey: ["api_managers_by_region", regionId],
        queryFn: async () => {
            const data = await apiArea.apiGetManagersByRegion(regionId)
            return data?.data?.managers || []
        },
        enabled: !!regionId && enabled,
    })
}