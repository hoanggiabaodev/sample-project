import { _ServerInstance as axiosCustom } from '@/services/axios';

const apiImportToOther = {
  async apiList(params = {}) {
    const response = await axiosCustom('GET', `/api_web/import-others`, { params });
    return response.data;
  },

  async apiCounts(params = {}) {
    const response = await axiosCustom('GET', `/api_web/import-others/counts`, { params });
    return response.data;
  },

  async apiDetail(id) {
    const response = await axiosCustom('GET', `/api_web/import-others/detail/${id}`);
    return response.data;
  },

  async apiSave(data = {}, id = null) {
    const url = id ? `/api_web/import-others/save/${id}` : `/api_web/import-others/save`;
    const response = await axiosCustom('POST', url, { data });
    return response.data;
  },

  async apiConfirmWarehouse(data = {}) {
    const response = await axiosCustom('POST', `/api_web/import-others/confirm-warehouse`, { data });
    return response.data;
  },

  async apiImportItems(formData) {
    const response = await axiosCustom('POST', `/api_web/import-others/import-items`, formData);
    return response.data;
  },
};

export default apiImportToOther;

