import { _ServerInstance as axiosCustom } from '@/services/axios';

const apiOrderBom = {
  async apiUnapprovedOrders(params = {}) {
    const response = await axiosCustom('GET', `/api_web/order-bom/unapproved-orders`, {
      params,
    });
    return response.data;
  },

  async apiCalculate(data = {}) {
    const response = await axiosCustom('POST', `/api_web/order-bom/calculate`, {
      data,
    });
    return response.data;
  },

  async apiOrderItems(data = {}) {
    const response = await axiosCustom('POST', `/api_web/order-bom/order-items`, {
      data,
    });
    return response.data;
  },

  async apiExportExcel(data = {}) {
    const response = await axiosCustom('POST', `/api_web/order-bom/export-excel`, {
      data,
    });
    return response.data;
  },
};

export default apiOrderBom;
