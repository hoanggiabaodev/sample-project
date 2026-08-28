import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import { optionsQuery } from "@/configs/optionsQuery";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useMaterialRequestCounts = (params) => {
    return useQuery({
        queryKey: ['material-request-counts', { ...params }],
        queryFn: async () => {
            const data = await apiMaterialRequest.apiMaterialRequestCounts({ params: params, });
            return data
        },
        placeholderData: keepPreviousData,
        ...optionsQuery
    })
}