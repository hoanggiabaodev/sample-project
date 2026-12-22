import { useMutation, useQueryClient } from '@tanstack/react-query';

import apiCustomer from '@/Api/apiCustomer/apiCustomer';

export const useCreateCustomerOrder = ({ onSuccess, ...rest } = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: data => apiCustomer.apiCreateOrder(data),
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['api_client_orders'] });
      queryClient.invalidateQueries({ queryKey: ['api_client_orders_filter_bar'] });
      onSuccess?.(response, variables, context);
    },
    ...rest,
  });
};

export default useCreateCustomerOrder;
