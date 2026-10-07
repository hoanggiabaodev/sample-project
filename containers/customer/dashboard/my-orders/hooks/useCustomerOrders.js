import { keepPreviousData, useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useCustomerOrders = params => {
  return useQuery({
    queryKey: ['api_client_orders', { ...params }],
    queryFn: async () => {
      const response = await apiCustomer.apiListOrders(params);

      return {
        list: response?.data?.orders ?? [],
        total: Number(response?.data?.total ?? 0),
        page: Number(response?.data?.page ?? 1),
        limit: Number(response?.data?.limit ?? params?.limit ?? 15),
        totalPages: Number(response?.data?.total_pages ?? 0),
        summary: response?.data?.summary ?? null,
      };
    },
    placeholderData: keepPreviousData,
    ...optionsQuery,
  });
};