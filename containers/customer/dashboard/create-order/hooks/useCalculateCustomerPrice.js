import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const getItemKey = e =>
  `${e?.id ?? e?.item_id ?? 0}__${e?.item_variation_id ?? e?.variation_id ?? 0}__${e?.type_item ?? 'product'}`;

export const useCalculateCustomerPrice = ({ price_list_id, items }) => {
  const payloadItems = (items ?? [])
    .filter(item => item?.item?.e)
    .map(item => ({
      item: item.item.e.item_key ?? getItemKey(item.item.e),
      quantity: Number(item.quantity) || 0,
    }));

  return useQuery({
    queryKey: ['api_client_calculate_price', {
      price_list_id: price_list_id ?? 0,
      items: payloadItems,
    }],
    queryFn: async () => {
      const response = await apiCustomer.apiCustomerCalculatePrice({
        price_list_id: price_list_id || 0,
        items: payloadItems,
      });

      return response?.data ?? null;
    },
    enabled: payloadItems.length > 0,
    ...optionsQuery,
  });
};

export default useCalculateCustomerPrice;
