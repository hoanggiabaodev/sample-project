import apiMaterialRequest from "@/Api/apiManufacture/warehouse/materialRequest/apiMaterialRequest";
import { optionsQuery } from "@/configs/optionsQuery";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useMaterialRequestItems = (search, idWarehouse) => {
    return useQuery({
        queryKey: ["api_material_request_items", search, idWarehouse],
        queryFn: async () => {
            if (!idWarehouse) return [];
            const { result } = await apiMaterialRequest.apiItemsMaterialRequest("POST", {
                data: { term: search, warehouse_id: idWarehouse?.value }
            });
            return result?.map((e) => ({ label: e.name, value: e.id, ...e })) || [];
        },
        placeholderData: keepPreviousData,
        enabled: !!idWarehouse,
        ...optionsQuery
    })
}