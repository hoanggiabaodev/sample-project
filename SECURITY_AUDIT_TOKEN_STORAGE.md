# Báo cáo rà soát bảo mật: Cơ chế lưu trữ Token & Session (FE)

**Dự án:** `viethung-mrp`  
**Ngày rà soát:** 21/12/2026  
**Phạm vi:** Cơ chế lưu trữ token đăng nhập, `localStorage` / `sessionStorage`, cookie, và các điểm render HTML có nguy cơ XSS.

---

## 1. Tóm tắt nhanh (Executive Summary)

- **Có lưu token trong `localStorage` không?** → **Không.** `localStorage` hiện chỉ lưu UI state, ngôn ngữ, thông tin ghi nhớ username/code và profile cơ bản.
- **Token đang được lưu ở đâu?** → **Cookie phía client** (`js-cookie` / `CookieCore`).
- **Đánh giá mức độ an toàn hiện tại:** **Trung bình – Thấp.** Dù không dùng `localStorage`, các cookie token chính **chưa có cờ `HttpOnly` và `Secure`**, nên nếu ứng dụng dính XSS thì kẻ tấn công vẫn có thể đọc token qua `document.cookie` (rủi ro gần tương đương `localStorage`).

---

## 2. Hiện trạng lưu trữ Token

| Luồng | Key Cookie | Nơi set | Cờ bảo mật hiện tại |
| --- | --- | --- | --- |
| **Admin (Login/Register)** | `tokenFMRP`, `databaseappFMRP` | `pages/auth/login/index.jsx` (L54–L60)<br>`components/UI/login/login.jsx` (L185–L191)<br>`pages/auth/register/index.jsx` (L216–L222) | `expires: 365 ngày`<br>**Thiếu `HttpOnly`**, **thiếu `Secure`**<br>`sameSite: true` (chỉ có trên `tokenFMRP`) |
| **Cổng khách hàng (Customer)** | `customerTokenFMRP`, `customerApiKeyFMRP`, `customerFMRP` | `containers/customer/login/index.jsx` (L330–L348) | `expires: 7 hoặc 30 ngày`<br>**Thiếu `HttpOnly`**, **thiếu `Secure`**<br>`sameSite: 'lax'` |
| **Mobile / WebView** | `tokenFMRP`, `databaseappFMRP` | `middleware.js` (L29–L45) | **`httpOnly: true`**, `secure` (khi production), `sameSite: 'lax'` |

**Nơi đọc token để gắn header `Authorization: Bearer ...`:**
- `services/axios.js` (L43–L82): đọc từ `Cookies.get(...)`, riêng luồng webview admin có đọc thêm fallback từ URL query (`?token=` / `?tokenFMRP=` / `?x_api_key=`).

**Dữ liệu trong `localStorage` / `sessionStorage`:**
- `localStorage`: chỉ lưu UI state (`progressPathCollapsed`, kho đã chọn, thứ tự công đoạn, chi nhánh), `LanguagesFMRP`, `usernameFMRP`, `usercodeFMRP`, `remembermeFMRP`, `customer_profile_fmrp`. **Không chứa token.**
- `sessionStorage`: có lưu `key_change_password` tại `pages/auth/forgot-password/partials/OtpVerifyForm.jsx` (L23) trong luồng quên mật khẩu.

---

## 3. Các rủi ro bảo mật phát hiện

### 3.1. Cookie token web & customer thiếu `HttpOnly` và `Secure` *(Mức độ: Cao)*
- Do FE tự gọi `Cookies.set(...)` bằng JS nên không thể đặt cờ `HttpOnly`.
- Bất kỳ script nào chạy trên trang (nếu dính XSS) đều đọc được `document.cookie`.
- Thời hạn cookie admin là **365 ngày**, làm tăng thời gian bị lợi dụng nếu token bị lộ.

### 3.2. Nhiều vị trí dùng `dangerouslySetInnerHTML` chưa sanitize *(Mức độ: Cao)*
Vì token đọc được bằng JS, các điểm render HTML trực tiếp từ dữ liệu API/người dùng là đường tấn công XSS trực tiếp nhất:
- `containers/manufacture/productions-orders/components/ui/comment/CommentItem.jsx` (L302) — `item?.content`
- `components/UI/notificationDropdown.jsx` (L166) — `ce.content`
- `containers/report-statistical/business-results/components/CogsDetailModal.jsx` (L65)
- `containers/report-statistical/business-results/components/IndicatorDetailModal.jsx` (L42)
- `containers/dashboard/components/PopupGuide.jsx` (L117)

### 3.3. Truyền token & API key qua URL query *(Mức độ: Trung bình)*
- `middleware.js` (L14–L15) và `services/axios.js` (L43–L47) chấp nhận token/API key từ query string (`?token=...&x_api_key=...`).
- Giá trị trên URL dễ bị ghi lại trong browser history, server/proxy access logs, hoặc header `Referer`.

### 3.4. Chưa cấu hình Security Headers / CSP *(Mức độ: Trung bình)*
- `next.config.js` hiện chưa thiết lập `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` để giảm thiểu rủi ro XSS và clickjacking.

### 3.5. `key_change_password` lưu trong `sessionStorage` *(Mức độ: Thấp – Trung bình)*
- Tồn tại trong phạm vi tab hiện tại ở luồng quên mật khẩu; vẫn có thể bị đọc nếu trang dính XSS.

---

## 4. Đề xuất phương án khắc phục (theo thứ tự ưu tiên)

1. **Chuyển sang cookie `HttpOnly; Secure; SameSite=Lax` (Ưu tiên 1 — cần phối hợp BE):**
   - BE (hoặc Next.js API Route làm proxy/BFF) trực tiếp set cookie `HttpOnly` khi login/register và tự động đọc cookie cho các API request.
   - Rút ngắn thời hạn access token (kết hợp cơ chế refresh token).
2. **Sanitize toàn bộ dữ liệu HTML trước khi render (Ưu tiên 1 — FE làm được ngay):**
   - Áp dụng thư viện sanitize (như `DOMPurify`) cho tất cả chỗ dùng `dangerouslySetInnerHTML`, ưu tiên bình luận (`CommentItem.jsx`) và thông báo (`notificationDropdown.jsx`).
3. **Bổ sung Security Headers trong `next.config.js` (Ưu tiên 2 — FE làm được ngay):**
   - Tối thiểu thêm `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN` và từng bước áp dụng `Content-Security-Policy`.
4. **Hạn chế truyền token trực tiếp qua URL ở luồng WebView (Ưu tiên 2 — cần phối hợp BE/Mobile):**
   - Cân nhắc đổi sang mã dùng 1 lần (one-time code) để đổi lấy session cookie `HttpOnly`, hoặc xóa query param khỏi URL ngay sau khi xử lý.

