import { keepPreviousData, useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useCustomerOrderFilterBar = params => {
  return useQuery({
    queryKey: ['api_client_orders_filter_bar', { ...params }],
    queryFn: async () => {
      const response = await apiCustomer.apiListOrderFilterBar(params);

      const payload = response?.data ?? response ?? {};
      const filterBar = Array.isArray(payload)
        ? payload
        : payload?.filter_bar ??
          payload?.status_tabs ??
          payload?.status ??
          payload?.data?.filter_bar ??
          payload?.data?.status_tabs ??
          payload?.data?.status ??
          [];

      return Array.isArray(filterBar) ? filterBar : [];
    },
    placeholderData: keepPreviousData,
    ...optionsQuery,
  });
};

export default useCustomerOrderFilterBar;