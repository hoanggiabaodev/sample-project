import { _ServerInstance as axiosCustom } from "@/services/axios";

// =============================================================
// API dành cho Cổng dịch vụ khách hàng (Customer Portal)
// Giai đoạn hiện tại: chỉ khai báo tên endpoint mẫu — chưa gắn backend.
// Sau khi backend sẵn sàng, điền đúng URL + payload rồi bỏ phần mock.
// =============================================================

const apiCustomer = { 
    async apiLogin(data) {
        // TODO: thay bằng call backend thật khi có API login khách hàng,
        // VD: axiosCustom('POST', `/api_web/Api_Customer_Login/login?csrf_protection=true`, data);
        const response = await axiosCustom("POST", `/api_web/Api_Customer_Login/login?csrf_protection=true`, data);
        return response.data;
    },

    async apiGetDashboard(params) {
        // TODO: gắn backend khi có.
        // const response = await axiosCustom('GET', `/api_web/Api_Customer/dashboard?csrf_protection=true`, params);
        // return response.data;
        return null;
    },

    async apiGetOrders(params) {
        // TODO: gắn backend khi có.
        // const response = await axiosCustom('GET', `/api_web/Api_Customer/orders?csrf_protection=true`, params);
        // return response.data;
        return null;
    },
};

export default apiCustomer;