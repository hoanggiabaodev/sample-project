import { _ServerInstance as axiosCustom } from "@/services/axios";

const apiProductionInput = {
    // /api_web/production-orders/list-with-details
    async apiProductionOrdersListWithDetails(page, limit, param) {
        const response = await axiosCustom('POST', `/api_web/production-orders/list-with-details?csrf_protection=true&page=${page}&limit=${limit}`, param);
        return response.data
    }
}

export default apiProductionInput;