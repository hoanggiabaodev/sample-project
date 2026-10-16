import { keepPreviousData, useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useClientDebts = (params = {}) => {
  return useQuery({
    queryKey: ['api_client_debts', { ...params }],
    queryFn: async () => {
      const response = await apiCustomer.apiClientDebtDashboard(params);

      return response?.data ?? null;
    },
    placeholderData: keepPreviousData,
    ...optionsQuery,
  });
};

export default useClientDebts;
