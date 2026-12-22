import { _ServerInstance as axiosCustom } from '@/services/axios';

const apiStages = { 
  /**
   * Fetch stages lookup by type_product
   * @param {number|string} typeProduct - 0: Finished Products (TP), 1: Semi-Finished Products (BTP)
   * @returns {Promise} - { isSuccess, message, data: { stages: [...] } }
   */
  async apiLookupStages(typeProduct) {
    const response = await axiosCustom('GET', `/api_web/stages/lookup`, {
      params: {
        type_product: [typeProduct],
      }
    });
    return response.data;
  },

  async apiLookupAllStages(params = {}) {
    const response = await axiosCustom('GET', `/api_web/stages/lookup`, {
      params: {
        limit: 1000,
        ...params,
      },
    });
    return response.data;
  },

  /**
   * Fetch stages lookup by multiple types
   * @param {Array<number|string>} typeProducts - Array of type_product values
   * @returns {Promise} - { isSuccess, message, data: { stages: [...] } }
   */
  async apiLookupStagesByMultipleTypes(typeProducts = []) {
    const response = await axiosCustom('GET', `/api_web/stages/lookup`, {
      params: {
        type_product: typeProducts,
      }
    });
    return response.data;
  },

  /**
   * Fetch stages lookup by status ('products' | 'semi_products')
   * @param {string} status - 'products' (thành phẩm) | 'semi_products' (bán thành phẩm)
   * @returns {Promise} - { isSuccess, message, data: { stages: [...] } }
   */
  async apiLookupStagesByStatus(status) {
    const response = await axiosCustom('GET', `/api_web/stages/lookup`, {
      params: {
        status,
      }
    });
    return response.data;
  },

  /**
   * Fetch staff stage calendar / tasks with pagination
   * @param {Object} params - { stage_id, page, limit, ... }
   * @returns {Promise}
   */
  async apiGetStaffStageCalendar(params = {}) {
    const response = await axiosCustom('GET', `/api_web/manufactures/staff-stage-calendar`, {
      params,
    });
    return response.data;
  },

  /**
   * Check các ngày có nhiệm vụ trong lịch (dấu chấm trên lịch)
   * @param {Object} params - { stage_id }
   * @returns {Promise}
   */
  async apiCheckTasksByDate(params = {}) {
    const response = await axiosCustom('GET', `/api_web/api_manufactures/checkTasksByDate`, {
      params,
    });
    return response.data;
  },
};

export default apiStages;
