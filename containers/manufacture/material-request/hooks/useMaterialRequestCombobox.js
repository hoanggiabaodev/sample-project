import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import { useQuery } from "@tanstack/react-query";

export const useMaterialRequestCombobox = (search) => {
    return useQuery({
        queryKey: ["api_material_request_combobox", search],
        queryFn: async () => {
            const { result } = await apiMaterialRequest.apiMaterialRequestCombobox(search ? "POST" : "GET", { data: { term: search } });
            return result?.map((e) => ({ label: e.code, value: e.id })) || [];
        }
    })
}