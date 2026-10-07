import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useCustomerDeliveryDetail = (open, id) => {
  return useQuery({
    queryKey: ['api_client_delivery_detail', id],
    queryFn: async () => {
      const response = await apiCustomer.apiDeliveryDetail(id);

      return response?.data ?? null;
    },
    ...optionsQuery,
    enabled: open && !!id,
  });
};