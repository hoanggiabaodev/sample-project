import { useMutation, useQueryClient } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';

export const useUpdateCustomerOrder = ({ onSuccess, ...rest } = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => apiCustomer.apiUpdateOrder(id, data),
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['api_client_orders'] });
      queryClient.invalidateQueries({ queryKey: ['api_client_orders_filter_bar'] });
      if (variables?.id) {
        queryClient.invalidateQueries({ queryKey: ['api_client_order_detail', String(variables.id)] });
      }
      onSuccess?.(response, variables, context);
    },
    ...rest,
  });
};

export default useUpdateCustomerOrder;

