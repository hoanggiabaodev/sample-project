import { useQuery } from "@tanstack/react-query";
import apiStages from "@/Api/apiManufacture/manufacture/stages/apiStages";

export const useGetStages = (typeProduct) => {
  return useQuery({
    queryKey: ["stages_lookup", typeProduct],
    queryFn: async () => {
      const response = await apiStages.apiLookupStages(typeProduct);
            // Map response to match UI shape
            // Response structure: { isSuccess, data: { stages: [...] } }
            return response?.data?.stages?.map((stage) => ({
                id: stage.id,
                name: stage.name,
                code: stage.code,
            })) || [];
        },
        enabled: typeProduct !== null && typeProduct !== undefined,
    });
};
