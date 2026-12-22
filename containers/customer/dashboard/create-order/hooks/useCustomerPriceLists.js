import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

const APPLY_TYPE_PRIORITY = {
  2: 0,
  3: 1,
  1: 2,
};

export const pickBestPriceList = payload => {
  if (!payload) return null;

  const list = Array.isArray(payload) ? payload : [payload];
  if (list.length === 0) return null;

  return [...list].sort((a, b) => {
    const priorityA = APPLY_TYPE_PRIORITY[Number(a?.apply_type)] ?? 99;
    const priorityB = APPLY_TYPE_PRIORITY[Number(b?.apply_type)] ?? 99;
    if (priorityA !== priorityB) return priorityA - priorityB;

    const dateA = a?.start_date ? Date.parse(a.start_date) : 0;
    const dateB = b?.start_date ? Date.parse(b.start_date) : 0;
    if (dateB !== dateA) return (dateB || 0) - (dateA || 0);

    return Number(b?.id ?? 0) - Number(a?.id ?? 0);
  })[0];
};

export const useCustomerPriceLists = () => {
  return useQuery({
    queryKey: ['api_client_price_lists'],
    queryFn: async () => {
      const response = await apiCustomer.apiCustomerPriceLists();
      const payload = response?.data ?? response;

      return pickBestPriceList(payload);
    },
    ...optionsQuery,
  });
};

export default useCustomerPriceLists;
