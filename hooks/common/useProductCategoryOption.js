import apiCategory from '@/Api/apiProducts/category/apiCategory';
import { optionsQuery } from '@/configs/optionsQuery';
import { useQuery } from '@tanstack/react-query';

export const useProductCategoryOption = (params = {}) => {
  return useQuery({
    queryKey: ['api_product_category_option', { ...params }],
    queryFn: async () => {
      const response = await apiCategory.apiOptionCategory({ params });
      const raw = response?.rResult || response?.data?.rResult || response?.data || [];
      return Array.isArray(raw)
        ? raw.map(e => ({
            value: e?.id,
            label: e?.name || '',
            code: e?.code || '',
          }))
        : [];
    },
    ...optionsQuery,
  });
};

