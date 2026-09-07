// Api_Production_orders/deleteStage
import apiProductionsOrders from "@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders";
import { optionsQuery } from "@/configs/optionsQuery";
import { useQuery } from "@tanstack/react-query";

export const useDeleteStage = (params) => {
    return useQuery({
        queryKey: ["api_delete_stage", { ...params }],
        queryFn: async () => {
            const data = await apiProductionsOrders.apiDeleteStage({ po_id: params.po_id, stage_id: params.stage_id });
            return data;
        },
        enabled: !!params.po_id && !!params.stage_id && params.open,
        ...optionsQuery
    })
}