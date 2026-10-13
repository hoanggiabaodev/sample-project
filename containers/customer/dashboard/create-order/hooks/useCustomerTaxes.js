import { useQuery } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';
import { optionsQuery } from '@/configs/optionsQuery';

const normalizeTax = tax => ({
  label: tax?.name ?? tax?.label ?? tax?.tax_name ?? '',
  value: String(tax?.id ?? tax?.value ?? tax?.tax_id ?? ''),
  tax_rate: String(tax?.rate ?? tax?.tax_rate ?? tax?.percent ?? 0),
});

export const useCustomerTaxes = () => {
  return useQuery({
    queryKey: ['api_client_taxes'],
    queryFn: async () => {
      const response = await apiCustomer.apiCustomerTaxes();
      const payload = response?.data ?? response;
      const list = Array.isArray(payload) ? payload : payload?.items ?? payload?.data ?? [];

      return (Array.isArray(list) ? list : []).map(normalizeTax);
    },
    ...optionsQuery,
  });
};

export default useCustomerTaxes;
