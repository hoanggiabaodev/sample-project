import apiOrderBom from '@/Api/apiSalesExportProduct/orderBom/apiOrderBom';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export const useOrderBomOrderItems = ({ selectedOrderIds, search }) => {
  const { data: orderItemsRes, ...rest } = useQuery({
    queryKey: ['api_order_bom_order_items', selectedOrderIds, search],
    queryFn: async () => {
      return await apiOrderBom.apiOrderItems({
        order_ids: selectedOrderIds,
        search: search || undefined,
      });
    },
    enabled: selectedOrderIds.length > 0,
  });

  const options = useMemo(() => {
    const list = orderItemsRes?.data?.items || orderItemsRes?.items || [];
    if (!Array.isArray(list)) return [];
    return list.map(it => {
      const variation =
        it?.item_variation && it.item_variation !== '(None)' ? ` (${it.item_variation})` : '';
      return {
        value: it?.item_key || `${it?.item_id}__${it?.item_variation_id || 0}`,
        label: it?.item_code
          ? `${it?.item_code} - ${it?.item_name}${variation}`
          : `${it?.item_name || it?.label || ''}${variation}`,
        raw: it,
      };
    });
  }, [orderItemsRes]);

  return { ...rest, options };
};
