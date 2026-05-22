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
};

export default apiStages;
