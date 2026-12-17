import { _ServerInstance as axiosCustom } from '@/services/axios';

const apiAccounting = {
  // 1. Báo cáo Kết quả Hoạt động Kinh doanh (19 chỉ tiêu)
  async apiGetBusinessResults(params = {}) {
    const queryParams = params?.params ? params.params : params;
    const response = await axiosCustom('GET', `/api_web/Api_accounting/business_results?csrf_protection=true`, {
      params: queryParams,
    });
    return response.data; 
  },

  // 2. Tổng quan KPI Kế toán
  async apiGetAccountingSummary(params = {}) {
    const queryParams = params?.params ? params.params : params;
    const response = await axiosCustom('GET', `/api_web/Api_accounting/summary?csrf_protection=true`, {
      params: queryParams,
    });
    return response.data;
  },

  // 3. Danh mục hệ thống tài khoản
  async apiGetAccounts(params = {}) {
    const queryParams = params?.params ? params.params : params;
    const response = await axiosCustom('GET', `/api_web/Api_accounting/accounts?csrf_protection=true`, {
      params: queryParams,
    });
    return response.data;
  },

  // 4. Quy tắc Luồng đi Hạch toán
  async apiGetFlowRules(params = {}) {
    const queryParams = params?.params ? params.params : params;
    const response = await axiosCustom('GET', `/api_web/Api_accounting/flow_rules?csrf_protection=true`, {
      params: queryParams,
    });
    return response.data;
  },

  // 5. Cấu hình Form Thu/Chi
  async apiGetVoucherConfigs(params = {}) {
    const queryParams = params?.params ? params.params : params;
    const response = await axiosCustom('GET', `/api_web/Api_accounting/voucher_configs?csrf_protection=true`, {
      params: queryParams,
    });
    return response.data;
  },
};

export default apiAccounting;

