import apiCustomerDiscountPriceList from "@/Api/apiSalesExportProduct/discount/apiCustomerDiscountPriceList";
import { useMutation } from "@tanstack/react-query";

export const useSaveCustomerDiscountPriceList = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiCustomerDiscountPriceList.apiSaveDiscountPriceList(payload)
      return response
    },
  })
}
