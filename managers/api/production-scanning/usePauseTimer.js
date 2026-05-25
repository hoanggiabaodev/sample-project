import { useMutation } from "@tanstack/react-query";
import apiProductionScanning from "@/Api/apiManufacture/manufacture/productionScanning/apiProductionScanning";

/**
 * Hook để tạm dừng bấm giờ công đoạn sản xuất
 * @returns {Object} useMutation object with mutate function
 * @example
 * const { mutate: pauseTimer, isPending, error, data } = usePauseTimer();
 * 
 * pauseTimer({
 *   id: 1,
 *   staff_id: 5
 * });
 */
export const usePauseTimer = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiProductionScanning.apiPauseTimer(payload);
      return response;
    },
  });
};
