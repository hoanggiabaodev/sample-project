import { _ServerInstance as axiosCustom } from "@/services/axios";

// =============================================================
// API dành cho Cổng dịch vụ khách hàng (Customer Portal)
// Giai đoạn hiện tại: chỉ khai báo tên endpoint mẫu — chưa gắn backend.
// Sau khi backend sẵn sàng, điền đúng URL + payload rồi bỏ phần mock.
// =============================================================

const apiCustomer = { 
    async apiLogin(data) {
        const response = await axiosCustom("POST", `/api_web/Api_client_login/login?csrf_protection=true`, { data });
        return response.data;
    },

    async apiChangePassword(data) {
        const response = await axiosCustom("POST", `/api_web/Api_client_login/change_password?csrf_protection=true`, { data });
        return response.data;
    },

    async apiGetProfile() {
        const response = await axiosCustom("GET", `/api_web/Api_client_login/profile?csrf_protection=true`);
        return response.data;
    },

    async apiLogout(data = {}) {
        const response = await axiosCustom("POST", `/api_web/Api_client_login/logout?csrf_protection=true`, { data });
        return response.data;
    },
};

export default apiCustomer;