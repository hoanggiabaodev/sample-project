import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import { optionsQuery } from "@/configs/optionsQuery";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useMaterialRequestList = (params) => {
    return useQuery({
        queryKey: ['api_material_request', { ...params }],
        queryFn: async () => {
            const response = await apiMaterialRequest.apiListMaterialRequest({ params: params, });
            const { aaData, iTotalDisplayRecords, iTotalRecords } = response?.data?.output || {};
            return { 
                rResult: aaData || [], 
                output: { iTotalDisplayRecords, iTotalRecords },
                rTotal: { total_quantity: 0 }
            }
        },
        placeholderData: keepPreviousData,
        ...optionsQuery
    })
}