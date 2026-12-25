import apiProductionPlan from '@/Api/apiManufacture/manufacture/productionPlan/apiProductionPlan';
import { useMutation } from '@tanstack/react-query';

export const useImportProductionPlanSession = () => {
  return useMutation({
    mutationFn: async () => {
      return await apiProductionPlan.apiCreateImportSession();
    },
  });
};
