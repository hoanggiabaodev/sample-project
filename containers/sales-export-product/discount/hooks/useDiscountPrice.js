import apiCustomerDiscountPriceList from "@/Api/apiSalesExportProduct/discount/apiCustomerDiscountPriceList";
import { useQuery } from "@tanstack/react-query";

export const useGetDiscountPriceList = (params) => {
  return useQuery({
    queryKey: ["api_get_discount_price_list", { ...params }],
    queryFn: async () => {
      const response = await apiCustomerDiscountPriceList.apiGetDiscountPriceList(params)
      return response.data
    },
  })
}