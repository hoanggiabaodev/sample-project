import { _ServerInstance as axiosCustom } from "@/services/axios";

const apiCustomerDiscountPriceList = {
  async apiSaveDiscountPriceList(data) {
    const response = await axiosCustom('POST', '/api_web/customer-discount-price-list/save', { data })
    return response.data
  },

  async apiGetDiscountPriceList(params) {
    const response = await axiosCustom('GET', '/api_web/customer-discount-price-list', { params })
    return response.data
  },
}

export default apiCustomerDiscountPriceList
