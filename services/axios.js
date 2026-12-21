import axios from 'axios';
import useToast from '@/hooks/useToast';
import Cookies from 'js-cookie';
axios.defaults.baseURL = `${process.env.NEXT_PUBLIC_URL_API}`;

axios.defaults.withCredentials = false;

axios.defaults.include = true;

axios.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    return Promise.reject(error);
  }
);

// Bật/tắt csrf_protection tập trung cho toàn bộ request qua axios để dễ test:
// - 'keep': giữ nguyên URL như code hiện tại
// - 'on': luôn gắn ?csrf_protection=true cho mọi API
// - 'off': luôn gỡ csrf_protection khỏi URL & params
const CSRF_PROTECTION_MODE = 'off'; // 'keep' | 'on' | 'off'

axios.interceptors.request.use(
  config => {
    if (CSRF_PROTECTION_MODE === 'off') {
      if (config.params && 'csrf_protection' in config.params) {
        const nextParams = { ...config.params };
        delete nextParams.csrf_protection;
        config.params = nextParams;
      }
      if (typeof config.url === 'string' && config.url.includes('csrf_protection=')) {
        config.url = config.url
          .replace(/([?&])csrf_protection=[^&]*&?/g, '$1')
          .replace(/[?&]$/, '');
      }
    } else if (CSRF_PROTECTION_MODE === 'on') {
      const hasInUrl =
        typeof config.url === 'string' && config.url.includes('csrf_protection=');
      const hasInParams =
        config.params && Object.prototype.hasOwnProperty.call(config.params, 'csrf_protection');
      if (!hasInUrl && !hasInParams) {
        config.params = { ...config.params, csrf_protection: 'true' };
      }
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Cổng khách hàng chạy chung source với hệ thống admin, phải phân biệt để
// không đá người dùng sang trang login admin khi session cổng KH hết hạn.
const isCustomerPortal = () =>
  typeof window !== 'undefined' &&
  (window.location.pathname === '/customer' ||
    window.location.pathname.startsWith('/customer/'));

const _ServerInstance = async (method, url, dataObject = {}, callback) => {
  const showToat = useToast();

  const urlParams = new URLSearchParams(window.location.search);

  // Mobile/WebView truyền theo dạng: ?token=...&x_api_key=...
  // Giữ tương thích ngược với key cũ: tokenFMRP/databaseappFMRP
  const tokenFromUrl = urlParams.get('token') || urlParams.get('tokenFMRP');
  const apiKeyFromUrl =
    urlParams.get('x_api_key') ||
    urlParams.get('api_key') ||
    urlParams.get('databaseappFMRP');

  let token = null;
  let databaseApp = null;

  if (isCustomerPortal()) {
    // Cổng khách hàng chỉ dùng token của khách, không bao giờ rơi về token admin
    // (`tokenFMRP`) và không nhận token từ query của webview admin.
    try {
      token = Cookies.get('customerTokenFMRP') ?? '';
      databaseApp = Cookies.get('customerApiKeyFMRP') ?? '';
    } catch (err) {
      token = '';
      databaseApp = '';
    }
  } else {
    try {
      // Nếu middleware set cookie httpOnly thì js-cookie sẽ không đọc được,
      // nên ưu tiên token từ URL query (webview) trước.
      token = tokenFromUrl ?? Cookies.get('tokenFMRP') ?? '';
    } catch (err) {
      token = tokenFromUrl ?? '';
    }

    try {
      databaseApp = apiKeyFromUrl ?? Cookies.get('databaseappFMRP') ?? '';
    } catch (err) {
      databaseApp = apiKeyFromUrl ?? '';
    }
  }

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    'x-api-key': databaseApp,
    ...dataObject.headers,
  };

  if (dataObject instanceof FormData) {
    headers['Content-Type'] = 'multipart/form-data';
  } else if (dataObject.headers?.['Content-Type']) {
    headers['Content-Type'] = dataObject.headers['Content-Type'] ? dataObject.headers['Content-Type'] : 'application/json';
  }

  return axios({
    method: method,
    url: url,
    withCredentials: false,
    ...(dataObject && dataObject instanceof FormData ? { data: dataObject } : dataObject),
    headers,
    // timeout: 10000
  })
    .then(async response => {
      if (callback) {
        callback(null, response);
      }

      return await response;
    })
    .catch(error => {
      if (callback) {
        callback(error, null);
      }
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || 'An error occurred';
        const isCustomer = isCustomerPortal();
        // Endpoint đăng nhập: sai tài khoản/mật khẩu trả 401 nhưng không có session
        // nào cần xóa và không được chuyển hướng.
        // Chỉ khớp `/login?` (KH) và `/loginMain` (admin), không khớp
        // `Api_client_login/logout` hay `Api_client_login/change_password`.
        // `change_password` khi sai mật khẩu hiện tại cũng trả 401 — được đối xử
        // như request đăng nhập, tránh đá user khỏi session.
        const isLoginRequest = /\/login(\?|&|$|Main)|\/change_password/.test(url);

        if (status === 500) {
          // window.location.href = '/error/500';
        } else if (status === 403) {
          showToat('error', message);
          // Cổng KH không có trang 403 riêng, chỉ cảnh báo để tránh vòng lặp
          // chuyển hướng với middleware.
          if (!isLoginRequest && !isCustomer) {
            setTimeout(() => (window.location.href = '/error/403'), 1500);
          }
        } else if (status === 401) {
          showToat('error', message || 'Phiên đăng nhập đã hết hạn');

          if (!isLoginRequest) {
            if (isCustomer) {
              Cookies.remove('customerFMRP');
              Cookies.remove('customerTokenFMRP');
              Cookies.remove('customerApiKeyFMRP');
              localStorage.removeItem('customer_profile_fmrp');
              localStorage.removeItem('customer_account_fmrp');
              localStorage.removeItem('customer_remember_fmrp');
              setTimeout(
                () => (window.location.href = '/customer/login'),
                1500
              );
            } else {
              Cookies.remove('tokenFMRP');
              Cookies.remove('databaseappFMRP');
              sessionStorage.clear();
              localStorage.clear();
              setTimeout(
                () => (window.location.href = '/auth/login'),
                1500
              );
            }
          }
        } else if (status === 404) {
          showToat('error', message);
          window.location.href = '/error/404';
        }
      } else {
        console.log('error', error);
      }
      throw error;
    });
};

export { _ServerInstance, _ServerInstance as axiosCustom, axios };
