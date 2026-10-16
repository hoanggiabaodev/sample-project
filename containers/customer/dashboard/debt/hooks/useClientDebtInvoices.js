import { keepPreviousData, useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useClientDebtInvoices = (params, options = {}) => {
  return useQuery({
    queryKey: ['api_client_debts_invoices', { ...params }],
    queryFn: async () => {
      const response = await apiCustomer.apiClientDebtInvoices(params);

      return {
        list: response?.data?.invoices ?? [],
        total: Number(response?.data?.total ?? 0),
        page: Number(response?.data?.page ?? 1),
        limit: Number(response?.data?.limit ?? params?.limit ?? 15),
        totalPages: Number(response?.data?.total_pages ?? 0),
        summary: response?.data?.summary ?? null,
      };
    },
    placeholderData: keepPreviousData,
    ...optionsQuery,
    ...options,
  });
};

export default useClientDebtInvoices;
