import { useMutation } from "@tanstack/react-query";
import apiProductionScanning from "@/Api/apiManufacture/manufacture/productionScanning/apiProductionScanning";

/**
 * Hook để lấy danh sách công đoạn đang hoạt động cho một đơn hàng sản xuất
 * @returns {Object} useMutation object with mutate function
 * @example
 * const { mutate: activeStages, isPending, error, data } = useActiveStages();
 * 
 * activeStages({
 *   po_id: 123
 * });
 */
export const useActiveStages = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiProductionScanning.apiActiveStages(payload);
      return response;
    },
  });
}