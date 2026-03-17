import apiCustomerDiscountPriceList from "@/Api/apiSalesExportProduct/discount/apiCustomerDiscountPriceList";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useSaveCustomerDiscountPriceList = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiCustomerDiscountPriceList.apiSaveDiscountPriceList(payload)
      return response
    },
  })
}

export const useGetDiscountPriceList = (params) => {
  return useQuery({
    queryKey: ["api_get_discount_price_list", { ...params }],
    queryFn: async () => {
      const response = await apiCustomerDiscountPriceList.apiGetDiscountPriceList(params)
      return response.data
    },
  })
}

export const useGetDiscountPriceDetail = (id) => {
  return useQuery({
    queryKey: ["api_get_discount_price_detail", id],
    enabled: !!id,
    queryFn: async () => {
      const response = await apiCustomerDiscountPriceList.apiGetDiscountPriceDetail(id)
      return response.data
    },
  })
}

export const useImportCustomerDiscountPriceList = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const response = await apiCustomerDiscountPriceList.apiImportDiscountPriceListExcel(payload)
      return response
    },
  })
}

export const useChangeStatusDiscountPriceList = () => {
  return useMutation({
    mutationFn: async (id) => {
      const response = await apiCustomerDiscountPriceList.apiChangeStatusDiscountPriceList(id)
      return response
    },
  })
}

export const useDeleteDiscountPriceList = () => {
  return useMutation({
    mutationFn: async (id) => {
      const response = await apiCustomerDiscountPriceList.apiDeleteDiscountPriceList(id)
      return response
    },
  })
}

export const useGetValidPriceLists = (customer_id) => {
  return useQuery({
    queryKey: ["api_get_valid_price_lists", customer_id],
    queryFn: async () => {
      const response = await apiCustomerDiscountPriceList.apiGetValidPriceLists(customer_id)
      return response.data?.map(item => ({
        label: item?.price_list_name || item?.price_list_code,
        value: item?.id,
        subtitle: item?.price_list_code && item?.price_list_name ? item?.price_list_code : null,
      }))
    },
    enabled: !!customer_id,
  })
}

export const useCalculateItemPrice = () => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await apiCustomerDiscountPriceList.apiCalculateItemPrice({data: data})
      return response
    },
  })
}
