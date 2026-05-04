import { _ServerInstance as axiosCustom } from "@/services/axios";

const apiMaterialRequest = {
    async apiListMaterialRequest(param) {
        const response = await axiosCustom('GET', `/api_web/material-requests/?csrf_protection=true`, param);
        return response.data
    },
    async apiMaterialRequestCounts(param) {
        const response = await axiosCustom('GET', `/api_web/material-requests/counts/?csrf_protection=true`, param);
        return response.data
    },
    async apiMaterialRequestCombobox(method, params) {
        const response = await axiosCustom(method, `/api_web/Api_material_request/materialRequestCombobox/?csrf_protection=true`, params);
        return response.data
    },

    async apiWarehouseCombobox() {
        const response = await axiosCustom('GET', `/api_web/Api_warehouse/warehouseCombobox/?csrf_protection=true`);
        return response.data
    },
    async apiHandingStatusMaterialRequest(data) {
        const response = await axiosCustom('POST', `/api_web/Api_material_request/confirmWarehouse/?csrf_protection=true`, data);
        return response.data
    },
    async apiDetailMaterialRequest(id) {
        const response = await axiosCustom('GET', `/api_web/material-requests/detail/${id}?csrf_protection=true`);
        return response.data
    },
    async apiMaterialRequestApproveDetail(id) {
        const response = await axiosCustom('GET', `/api_web/material-requests/approve-detail/${id}?csrf_protection=true`);
        return response.data
    },
    async apiDetailPageMaterialRequest(id) {
        const response = await axiosCustom('GET', `/api_web/Api_material_request/getMaterialRequestDetail/${id}?csrf_protection=true`);
        return response.data
    },
    async apiItemsMaterialRequest(method, data) {
        const response = await axiosCustom(method, `/api_web/Api_material_request/itemCombobox/?csrf_protection=true`, data);
        return response.data
    },

    async apiWarehouseLocationCombobox(param) {
        const response = await axiosCustom('GET', `/api_web/Api_warehouse/warehouseLocationCombobox/?csrf_protection=true`, param);
        return response.data
    },
    async apiHandingMaterialRequest(id, data) {
        const response = await axiosCustom('POST', id ? `/api_web/Api_material_request/materialRequest/${id}?csrf_protection=true` : `/api_web/Api_material_request/materialRequest/?csrf_protection=true`, data);
        return response.data
    },
    async approveMaterialRequest(data) {
        const payload = { data };
        const response = await axiosCustom('POST', `/api_web/material-requests/approve-save?csrf_protection=true`, payload);
        return response.data
    },
    async unapproveMaterialRequest(data) {
        const payload = { data };
        const response = await axiosCustom('POST', `/api_web/material-requests/unapprove?csrf_protection=true`, payload);
        return response.data
    }
}
export default apiMaterialRequest