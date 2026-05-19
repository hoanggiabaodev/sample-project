import { _ServerInstance as axiosCustom } from "@/services/axios";

const apiProductionInput = {
    async apiProductionOrdersListWithDetails(page, limit, param) {
        const response = await axiosCustom('POST', `/api_web/production-orders/list-with-details?csrf_protection=true&page=${page}&limit=${limit}`, param);
        return response.data
    },

    async apiSearchStaffs(search) {
        const response = await axiosCustom('GET', `/api_web/Api_staff/searchStaffs?csrf_protection=true&search=${search}`);
        return response.data
    }
}

export default apiProductionInput;