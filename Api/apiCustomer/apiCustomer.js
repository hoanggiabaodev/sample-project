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

    // Màn hình "Đơn hàng của tôi" — danh sách phiếu đặt hàng của khách đang đăng nhập.
    // params: { page, limit, search, status, status_payment, branch_id, start_date, end_date }
    async apiListOrders(params) {
        const response = await axiosCustom("GET", `/api_web/api_client/orders?csrf_protection=true`, { params });
        return response.data;
    },

    async apiOrderDetail(id) {
        const response = await axiosCustom("GET", `/api_web/api_client/orders/detail/${id}?csrf_protection=true`);
        return response.data;
    },

    async apiListOrderFilterBar(params) {
        const response = await axiosCustom("GET", `/api_web/api_client/orders/filter-bar?csrf_protection=true`, { params });
        return response.data;
    },

    // Màn hình "Lịch sử giao hàng" — danh sách phiếu giao của khách đang đăng nhập.
    // params: { page, limit, search, status, start_date, end_date }
    async apiListDeliveries(params) {
        const response = await axiosCustom("GET", `/api_web/api_client/deliveries?csrf_protection=true`, { params });
        return response.data;
    },

    async apiDeliveryDetail(id) {
        const response = await axiosCustom("GET", `/api_web/api_client/deliveries/detail/${id}?csrf_protection=true`);
        return response.data;
    },

    async apiListDeliveryFilterBar(params) {
        const response = await axiosCustom("GET", `/api_web/api_client/deliveries/filter-bar?csrf_protection=true`, { params });
        return response.data;
    },
};

export default apiCustomer;