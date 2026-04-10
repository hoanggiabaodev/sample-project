import { _ServerInstance as axiosCustom } from "@/services/axios";
const apiArea = {
    async apiSaveCustomerRegion(params) {
        const response = await axiosCustom('POST', `/api_web/customer-region/save`, params);
        return response.data
    },
    async apiListCustomerRegion(params) {
        const response = await axiosCustom('GET', `/api_web/customer-region`, params);
        return response.data
    },
    async apiDetailCustomerRegion(id) {
        const response = await axiosCustom('GET', `/api_web/customer-region/detail/${id}`);
        return response.data
    },
    async apiDeleteCustomerRegion(id) {
        const response = await axiosCustom('DELETE', `/api_web/customer-region/delete/${id}`);
        return response.data
    },
    async apiBatchAssignManager(data) {
        const response = await axiosCustom('POST', `/api_web/customer-region-manager/batch-assign`, data);
        return response.data
    },
    async apiGetManagersByRegion(regionId) {
        const response = await axiosCustom('GET', `/api_web/customer-region-manager/by-region/${regionId}`);
        return response.data
    },
    async apiCustomerRegionLookup(params) {
        const response = await axiosCustom('GET', `/api_web/customer-region/lookup`, params);
        return response.data
    },
}
export default apiArea