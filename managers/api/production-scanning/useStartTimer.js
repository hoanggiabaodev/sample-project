import { useMutation } from "@tanstack/react-query";
import apiProductionScanning from "@/Api/apiManufacture/manufacture/productionScanning/apiProductionScanning";

/**
 * Hook để bắt đầu bấm giờ công đoạn sản xuất
 * @returns {Object} useMutation object with mutate function
 * @example
 * const { mutate: startTimer, isPending, error, data } = useStartTimer();
 * 
 * startTimer({
 *   stage_id: 1,
 *   staff_id: 5
 * });
 */
export const useStartTimer = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiProductionScanning.apiStartTimer(payload);
      return response;
    },
  });
};
