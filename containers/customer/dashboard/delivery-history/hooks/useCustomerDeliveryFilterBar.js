import { keepPreviousData, useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

export const useCustomerDeliveryFilterBar = params => {
  return useQuery({
    queryKey: ['api_client_deliveries_filter_bar', { ...params }],
    queryFn: async () => {
      const response = await apiCustomer.apiListDeliveryFilterBar(params);

      const payload = response?.data ?? response ?? {};
      const filterBar =
        payload?.filter_bar ??
        payload?.status ??
        payload?.data?.filter_bar ??
        payload?.data?.status ??
        [];

      return Array.isArray(filterBar) ? filterBar : [];
    },
    placeholderData: keepPreviousData,
    ...optionsQuery,
  });
};

export default useCustomerDeliveryFilterBar;
