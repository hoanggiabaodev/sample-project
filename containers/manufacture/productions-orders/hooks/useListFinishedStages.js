import apiProductionsOrders from "@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders";
import { optionsQuery } from "@/configs/optionsQuery";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
export const useListFinishedStages = (params) => {
    const { id, open, ...extraParams } = params || {};
    return useQuery({
        queryKey: ['apiFinishedStages', { ...params }],
        queryFn: async () => {
            const { data } = await apiProductionsOrders.apiFinishedStages(id, extraParams);
            return {
                ...data,
                warehouses: data?.warehouses?.map(e => ({ ...e, label: e?.name, value: e?.id }))
            }
        },
        placeholderData: keepPreviousData,
        enabled: !!id && open,
        ...optionsQuery
    })
}