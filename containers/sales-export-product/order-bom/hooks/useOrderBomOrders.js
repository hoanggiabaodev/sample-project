import apiOrderBom from '@/Api/apiSalesExportProduct/orderBom/apiOrderBom';
import { useQuery } from '@tanstack/react-query';

export const useOrderBomOrders = ({ limit, search, customerId }) => {
  return useQuery({
    queryKey: ['api_order_bom_unapproved_orders', limit, search, customerId],
    queryFn: async () => {
      return await apiOrderBom.apiUnapprovedOrders({
        page: 1,
        limit,
        search: search || undefined,
        customer_id: customerId || undefined,
      });
    },
    keepPreviousData: true,
  });
};
