import { useQuery } from "@tanstack/react-query";
import apiProductionsOrders from "@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders";

/**
 * Hook để đếm số đơn quét của nhân viên
 * @param {Object} [options] - Hook options
 * @param {Object} [options.payload] - Payload chứa stage_id, staff_id, etc.
 * @param {boolean} [options.enabled] - Enable/disable query
 * @returns {Object} useQuery object with data, isLoading, error, refetch
 * @example
 * const { data, isLoading, refetch } = useScanCompletedLsxCountHistory({
 *   payload: { stage_id: 1, staff_id: 2 },
 *   enabled: true
 * });
 */
export const useScanCompletedLsxCountHistory = (options = {}) => {
  const { payload = {}, enabled = true } = options;

  return useQuery({
    queryKey: ["scan_completed_lsx_count", payload],
    queryFn: async () => {
      const response = await apiProductionsOrders.apiScanCompletedLsxCountHistory(payload);
      return response;
    },
    enabled: !!(enabled && (payload.stage_id || payload.staff_id)),
  });
};
