import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useCustomerOrderDetail = (open, id) => {
  return useQuery({
    queryKey: ['api_client_order_detail', id],
    queryFn: async () => {
      const response = await apiCustomer.apiOrderDetail(id);

      return response?.data ?? null;
    },
    ...optionsQuery,
    enabled: open && !!id,
  });
};