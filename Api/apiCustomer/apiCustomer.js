import { _ServerInstance as axiosCustom } from "@/services/axios";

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