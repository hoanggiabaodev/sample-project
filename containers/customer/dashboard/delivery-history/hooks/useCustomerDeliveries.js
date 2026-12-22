import { keepPreviousData, useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useCustomerDeliveries = params => {
  return useQuery({
    queryKey: ['api_client_deliveries', { ...params }],
    queryFn: async () => {
      const response = await apiCustomer.apiListDeliveries(params);

      return {
        list: response?.data?.deliveries ?? [],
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