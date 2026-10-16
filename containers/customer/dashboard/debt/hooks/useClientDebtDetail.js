import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useClientDebtDetail = (open, id) => {
  return useQuery({
    queryKey: ['api_client_debts_detail', id],
    queryFn: async () => {
      const response = await apiCustomer.apiClientDebtDetail(id);

      return response?.data ?? null;
    },
    ...optionsQuery,
    enabled: open && !!id,
  });
};

export default useClientDebtDetail;
