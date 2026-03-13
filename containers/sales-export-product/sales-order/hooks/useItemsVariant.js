import apiSalesOrder from "@/Api/apiSalesExportProduct/salesOrder/apiSalesOrder";
import { optionsQuery } from "@/configs/optionsQuery";
import { useQuery } from "@tanstack/react-query";

export const useItemsVariant = (open, data) => {
    const fetchData = async () => {
        const db = await apiSalesOrder.apiItems({ data });
        return db.data
    }
    return useQuery({
        queryKey: ['api_items_variant', data],
        queryFn: fetchData,
        enabled: !!open,
        ...optionsQuery
    })
}
