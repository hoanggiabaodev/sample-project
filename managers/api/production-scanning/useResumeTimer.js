import { useMutation } from "@tanstack/react-query";
import apiProductionScanning from "@/Api/apiManufacture/manufacture/productionScanning/apiProductionScanning";

/**
 * Hook để tiếp tục bấm giờ công đoạn sản xuất
 * @returns {Object} useMutation object with mutate function
 * @example
 * const { mutate: resumeTimer, isPending, error, data } = useResumeTimer();
 * 
 * resumeTimer({
 *   id: 1,
 *   staff_id: 5
 * });
 */
export const useResumeTimer = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiProductionScanning.apiResumeTimer(payload);
      return response;
    },
  });
};
