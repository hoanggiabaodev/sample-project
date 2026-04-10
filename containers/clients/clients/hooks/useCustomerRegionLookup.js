import apiArea from "@/Api/apiClients/area/apiArea"
import { useQuery } from "@tanstack/react-query"

export const useCustomerRegionLookup = (params, enabled = true) => {
    return useQuery({
        queryKey: ["api_customer_region_lookup", { ...params }],
        queryFn: async () => {
            const data = await apiArea.apiCustomerRegionLookup({ params: params })
            return data?.data?.regions?.map((e) => ({
                label: e.region_name,
                value: e.id,
            })) || []
        },
        enabled: !!enabled
    })
}
