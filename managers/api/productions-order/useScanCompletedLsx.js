import { useMutation } from "@tanstack/react-query";
import apiProductionsOrders from "@/Api/apiManufacture/manufacture/productionsOrders/apiProductionsOrders";

/**
 * Hook để gọi API quét đơn hàng trong công đoạn sản xuất
 * @returns {Object} useMutation object with mutate function
 * @example
 * const { mutate: scanOrder, isLoading, error } = useScanCompletedLsx();
 * 
 * scanOrder({
 *   pancake_order_id: "barcode_value",
 *   stage_id: 1,
 *   staff_id: 1,
 *   is_product: "1"
 * });
 */
export const useScanCompletedLsx = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiProductionsOrders.apiScanCompletedLsx(payload);
      return response;
    },
  });
};
