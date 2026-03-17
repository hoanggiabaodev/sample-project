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

  async apiGetDiscountPriceDetail(id) {
    const response = await axiosCustom('GET', `/api_web/customer-discount-price-list/detail/${id}`)
    return response.data
  },

  async apiImportDiscountPriceListExcel(payload) {
    const response = await axiosCustom('POST', '/api_web/customer-discount-price-list/import-excel', payload)
    return response.data
  },

  async apiChangeStatusDiscountPriceList(id) {
    const response = await axiosCustom('POST', `/api_web/customer-discount-price-list/change-status/${id}`)
    return response.data
  },

  async apiDeleteDiscountPriceList(id) {
    const response = await axiosCustom('DELETE', `/api_web/customer-discount-price-list/delete/${id}`)
    return response.data
  },
  
  async apiGetValidPriceLists(customer_id) {
    const response = await axiosCustom('GET', `/api_web/customer-discount-price-list/get-valid-price-lists?customer_id=${customer_id}`)
    return response.data
  },

  async apiCalculateItemPrice(data) {
    const response = await axiosCustom('POST', `/api_web/customer-discount-price-list/calculate-item-price`, data)
    return response.data
  },
}

export default apiCustomerDiscountPriceList
