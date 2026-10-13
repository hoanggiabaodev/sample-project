import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

const normalizeList = payload => {
  if (!payload) return [];

  if (Array.isArray(payload)) return payload;

  const list = payload?.items ?? payload?.data ?? payload?.list;

  return Array.isArray(list) ? list : [];
};

export const useCustomerContacts = () => {
  return useQuery({
    queryKey: ['api_client_contacts'],
    queryFn: async () => {
      const response = await apiCustomer.apiCustomerContacts();

      return normalizeList(response?.data ?? response);
    },
    ...optionsQuery,
  });
};

export default useCustomerContacts;
