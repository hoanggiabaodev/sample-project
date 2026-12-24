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

    // Màn hình "Tạo đơn hàng" — bảng giá, sản phẩm, thuế, chi nhánh, người liên hệ.
    // Base theo tài liệu DOC_CLIENT_SALE_ORDER_API.md (controller Orders).
    // Lưu ý: tài liệu đang mâu thuẫn giữa `/api_web/client_api/Orders/` (mục 3)
    // và `/api_web/client_api/Sale_orders/` (ví dụ mục 4). Tạm theo mục 3.
    async apiCustomerPriceLists(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/Orders/price_lists?csrf_protection=true`, { params });
        return response.data;
    },

    async apiCustomerCalculatePrice(data) {
        const response = await axiosCustom("POST", `/api_web/client_api/Orders/calculate_price?csrf_protection=true`, { data });
        return response.data;
    },

    async apiCustomerSearchProducts(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/Orders/products?csrf_protection=true`, { params });
        return response.data;
    },

    async apiCustomerBranches(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/Orders/branches?csrf_protection=true`, { params });
        return response.data;
    },

    async apiCustomerContacts(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/Orders/contacts?csrf_protection=true`, { params });
        return response.data;
    },

    async apiCustomerTaxes(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/Orders/taxes?csrf_protection=true`, { params });
        return response.data;
    },

    async apiCreateOrder(data) {
        const response = await axiosCustom("POST", `/api_web/client_api/Orders/saleOrder?csrf_protection=true`, { data });
        return response.data;
    },

    async apiUpdateOrder(id, data) {
        const response = await axiosCustom("POST", `/api_web/client_api/Orders/saleOrder/${id}?csrf_protection=true`, { data });
        return response.data;
    },

    async apiDeleteOrder(id) {
        const response = await axiosCustom("DELETE", `/api_web/client_api/Orders/saleOrder/${id}?csrf_protection=true`);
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

    async apiClientDebtDashboard(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/debts?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientDebtSummary(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/debts/summary?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientDebtAging(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/debts/aging?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientDebtInvoices(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/debts/invoices?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientDebtRecentPayments(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/debts/recent-payments?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientDebtDetail(id) {
        const response = await axiosCustom("GET", `/api_web/client_api/debts/detail/${id}?csrf_protection=true`);
        return response.data;
    },

    async apiClientDebtStatement(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/debts/statement?csrf_protection=true`, { params });
        return response.data;
    },

    // Báo cáo khách hàng
    async apiClientReportOverview(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/reports/overview?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientReportOrders(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/reports/orders?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientReportProducts(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/reports/products?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientReportDeliveries(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/reports/deliveries?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientExportReport(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/reports/export?csrf_protection=true`, {
            params,
            responseType: 'blob',
        });
        return response.data;
    },

    // Quản lý tài khoản khách hàng (Client Portal)
    async apiClientProfile() {
        const response = await axiosCustom("GET", `/api_web/client_api/profile?csrf_protection=true`);
        return response.data;
    },

    async apiClientUpdateProfile(data) {
        const requestData = data instanceof FormData ? data : { data };
        const response = await axiosCustom("POST", `/api_web/client_api/profile/update?csrf_protection=true`, requestData);
        return response.data;
    },

    async apiClientAddresses() {
        const response = await axiosCustom("GET", `/api_web/client_api/profile/addresses?csrf_protection=true`);
        return response.data;
    },

    async apiClientCreateAddress(data) {
        const response = await axiosCustom("POST", `/api_web/client_api/profile/addresses/create?csrf_protection=true`, { data });
        return response.data;
    },

    async apiClientUpdateAddress(id, data) {
        const response = await axiosCustom("POST", `/api_web/client_api/profile/addresses/update/${id}?csrf_protection=true`, { data });
        return response.data;
    },

    async apiClientSetDefaultAddress(id) {
        const response = await axiosCustom("POST", `/api_web/client_api/profile/addresses/set-default/${id}?csrf_protection=true`);
        return response.data;
    },

    async apiClientDeleteAddress(id) {
        const response = await axiosCustom("POST", `/api_web/client_api/profile/addresses/delete/${id}?csrf_protection=true`);
        return response.data;
    },

    async apiClientChangePassword(data) {
        const response = await axiosCustom("POST", `/api_web/client_api/profile/change-password?csrf_protection=true`, { data });
        return response.data;
    },

    async apiClientUploadAvatar(formData) {
        const response = await axiosCustom("POST", `/api_web/client_api/upload-avatar?csrf_protection=true`, formData);
        return response.data;
    },

    // Thông tin công ty hiển thị trên cổng khách hàng (khối "Cần hỗ trợ")
    async apiClientCompanyInfo() {
        const response = await axiosCustom("GET", `/api_web/client_api/Profile/company_info?csrf_protection=true`);
        return response.data;
    },

    // Thông báo khách hàng (Client Portal Notifications)
    async apiClientNotifications(params) {
        const response = await axiosCustom("GET", `/api_web/client_api/notifications?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientNotificationDetail(id, params = { auto_read: 1 }) {
        const response = await axiosCustom("GET", `/api_web/client_api/notifications/detail/${id}?csrf_protection=true`, { params });
        return response.data;
    },

    async apiClientMarkNotificationRead(id) {
        const response = await axiosCustom("POST", `/api_web/client_api/notifications/mark-read/${id}?csrf_protection=true`);
        return response.data;
    },

    async apiClientMarkAllNotificationsRead(data = {}) {
        const response = await axiosCustom("POST", `/api_web/client_api/notifications/mark-all-read?csrf_protection=true`, { data });
        return response.data;
    },

    async apiClientUnreadNotificationCount() {
        const response = await axiosCustom("GET", `/api_web/client_api/notifications/unread-count?csrf_protection=true`);
        return response.data;
    },
};

export default apiCustomer;