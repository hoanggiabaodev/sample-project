import { keepPreviousData, useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useClientDebtRecentPayments = (params, options = {}) => {
  return useQuery({
    queryKey: ['api_client_debts_recent_payments', { ...params }],
    queryFn: async () => {
      const response = await apiCustomer.apiClientDebtRecentPayments(params);

      return {
        list: response?.data?.payments ?? [],
        total: Number(response?.data?.total ?? 0),
        page: Number(response?.data?.page ?? 1),
        limit: Number(response?.data?.limit ?? params?.limit ?? 10),
        totalPages: Number(response?.data?.total_pages ?? 0),
      };
    },
    placeholderData: keepPreviousData,
    ...optionsQuery,
    ...options,
  });
};

export default useClientDebtRecentPayments;
