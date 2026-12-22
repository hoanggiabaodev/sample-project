import { _ServerInstance as axiosCustom } from '@/services/axios';

const apiUnitPrice = {
  async apiList(params = {}) {
    const response = await axiosCustom('GET', `/api_web/production-output-prices`, {
      params,
    });
    return response.data;
  },

  async apiCounts(params = {}) {
    const response = await axiosCustom('GET', `/api_web/production-output-prices/counts`, {
      params,
    });
    return response.data;
  },

  async apiDetail(id) {
    const response = await axiosCustom('GET', `/api_web/production-output-prices/detail/${id}`);
    return response.data;
  },

  async apiSave(data, id = null) {
    const url = id
      ? `/api_web/production-output-prices/save/${id}`
      : `/api_web/production-output-prices/save`;
    const response = await axiosCustom('POST', url, { data });
    return response.data;
  },

  async apiDelete(id) {
    const response = await axiosCustom('DELETE', `/api_web/production-output-prices/delete/${id}`);
    return response.data;
  },

  async apiDeleteMany(ids) {
    const response = await axiosCustom('POST', `/api_web/production-output-prices/delete`, {
      data: { ids },
    });
    return response.data;
  },

  async apiImport(formData) {
    const response = await axiosCustom('POST', `/api_web/production-output-prices/import`, formData);
    return response.data;
  },

  async apiLookupProducts(params = {}) {
    const response = await axiosCustom('GET', `/api_web/products/lookup`, {
      params,
    });
    return response.data;
  },

  async apiSyncZeroSalary(data = {}) {
    const response = await axiosCustom(
      'POST',
      `/api_web/production-output-prices/sync-zero-salary`,
      { data }
    );
    return response.data;
  },
};

export default apiUnitPrice;

