import { useMutation } from "@tanstack/react-query";
import apiProductionScanning from "@/Api/apiManufacture/manufacture/productionScanning/apiProductionScanning";

/**
 * Hook để kết thúc bấm giờ công đoạn sản xuất
 * @returns {Object} useMutation object with mutate function
 * @example
 * const { mutate: endTimer, isPending, error, data } = useEndTimer();
 * 
 * endTimer({
 *   id: 1,
 *   staff_id: 5,
 *   note: "Hoàn thành công đoạn"
 * });
 */
export const useEndTimer = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiProductionScanning.apiEndTimer(payload);
      return response;
    },
  });
};
