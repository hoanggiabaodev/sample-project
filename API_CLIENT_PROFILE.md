# Tài Liệu API Trang Tài Khoản Khách Hàng (Client Portal)

Tất cả endpoint đều kế thừa `Client_Api_Controller` và yêu cầu header:
```
Authorization: Bearer <client_token>
```

---

## 1. Lấy thông tin khách hàng & danh sách địa chỉ
- **URL:** `GET /api_web/client_api/profile` *(hoặc `/api_client/account`)*
- **Response:**
  - `data.profile`: `id`, `code`, `name`, `company_name`, `representative`, `full_name`, `email`, `phone_number`, `tax_code`, `position`, `industry`, `website`, `address`, `note`, `image`, `date_create`, `date_create_formatted`, `groups[]`.
  - `data.addresses`: Danh sách địa chỉ giao hàng (địa chỉ mặc định lên đầu).

## 2. Cập nhật thông tin khách hàng
- **URL:** `POST /api_web/client_api/profile/update` *(hoặc `/api_client/account/update`)*
- **Body JSON / Form-data:**
  ```json
  {
      "full_name": "Nguyễn Văn An",
      "company_name": "Công ty TNHH ABC",
      "email": "an@abc.com.vn",
      "phone_number": "0901234567",
      "tax_code": "0301234567",
      "note": "Khách hàng VIP"
  }
  ```

## 3. Danh sách địa chỉ giao hàng
- **URL:** `GET /api_web/client_api/profile/addresses` *(hoặc `/api_client/account/addresses`)*

## 4. Thêm địa chỉ giao hàng
- **URL:** `POST /api_web/client_api/profile/addresses/create` *(hoặc `/api_client/account/addresses/create`)*
- **Body JSON:**
  ```json
  {
      "fullname": "Nguyễn Văn An",
      "phone": "0901234567",
      "address": "123 Nguyễn Văn Linh, Phường Tân Phong, Quận 7, TP. Hồ Chí Minh",
      "is_primary": 1
  }
  ```

## 5. Sửa địa chỉ giao hàng
- **URL:** `POST|PUT /api_web/client_api/profile/addresses/update/{id}` *(hoặc `/api_client/account/addresses/update/{id}`)*
- **Body JSON:** Tương tự mục 4 (chỉ gửi các trường cần sửa).

## 6. Đặt địa chỉ mặc định
- **URL:** `POST|PUT /api_web/client_api/profile/addresses/set-default/{id}` *(hoặc `/api_client/account/addresses/set-default/{id}`)*

## 7. Xóa địa chỉ giao hàng
- **URL:** `POST|DELETE /api_web/client_api/profile/addresses/delete/{id}` *(hoặc `/api_client/account/addresses/delete/{id}`)*
- Nếu xóa địa chỉ đang là mặc định (`is_primary = 1`), hệ thống tự động gán địa chỉ mới nhất còn lại làm mặc định.

## 8. Đổi mật khẩu khách hàng
- **URL:** `POST /api_web/client_api/profile/change-password` *(hoặc `/api_client/account/change-password`)*
- **Body JSON:**
  ```json
  {
      "current_password": "mat_khau_cu",
      "new_password": "mat_khau_moi_123",
      "confirm_password": "mat_khau_moi_123"
  }
  ```
