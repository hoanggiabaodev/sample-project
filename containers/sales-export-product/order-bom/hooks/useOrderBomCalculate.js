import apiOrderBom from '@/Api/apiSalesExportProduct/orderBom/apiOrderBom';
import { useQuery } from '@tanstack/react-query';

export const useOrderBomCalculate = ({ selectedOrderIds, selectedOrderItems }) => {
  return useQuery({
    queryKey: ['api_order_bom_calculate', selectedOrderIds, selectedOrderItems],
    queryFn: async () => {
      const payload = {
        order_ids: selectedOrderIds,
        type: 'all',
      };
      if (selectedOrderItems?.length > 0) {
        payload.items = selectedOrderItems.map(opt => ({
          item_id: opt?.raw?.item_id ?? opt?.value,
          item_variation_id:
            opt?.raw?.item_variation_id ?? opt?.raw?.item_variation_option_value_id ?? 0,
        }));
      }
      return await apiOrderBom.apiCalculate(payload);
    },
    enabled: selectedOrderIds.length > 0,
  });
};
