import apiAccounting from '@/Api/apiAccountant/apiAccounting';
import { useQuery } from '@tanstack/react-query';

export const useGetBusinessResults = params => {
  return useQuery({
    queryKey: ['api_get_business_results', params],
    queryFn: async () => {
      const response = await apiAccounting.apiGetBusinessResults(params);
      return response;
    },
    keepPreviousData: true,
    staleTime: 60000,
  });
};

