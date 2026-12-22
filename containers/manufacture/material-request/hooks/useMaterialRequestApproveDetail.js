import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import { optionsQuery } from "@/configs/optionsQuery";
import { useQuery } from "@tanstack/react-query";

export const useMaterialRequestApproveDetail = (open, id) => {
   return useQuery({
        queryKey: ["api_approve_detail_material_request", id],
        queryFn: async () => {
            const data = await apiMaterialRequest.apiMaterialRequestApproveDetail(id)
            return data
        },
        enabled: open && !!id,
        ...optionsQuery
    })
}