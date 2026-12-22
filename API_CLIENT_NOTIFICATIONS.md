# Tài Liệu API Thông Báo Khách Hàng (Client Portal Notifications)

Tất cả endpoint kế thừa `Client_Api_Controller`, yêu cầu Header:
```
Authorization: Bearer <client_token>
```

---

## 1. Danh sách thông báo (kèm số lượng từng tab & số chưa đọc)
- **URL:** `GET /api_web/client_api/notifications` *(hoặc `/api_client/notifications`)*
- **Query Params:**
  - `category`: `all` | `order` | `delivery` | `payment` | `product` | `system` *(mặc định `all`)*
  - `status`: `all` | `unread` | `read` *(mặc định `all`)*
  - `search`: Từ khóa tìm kiếm theo tiêu đề / tóm tắt
  - `page`, `limit`: Phân trang (mặc định `page=1`, `limit=20`)
- **Response:**
  - `unread_count`: Tổng số thông báo chưa đọc (dùng cho chấm đỏ chuông trên header).
  - `tabs[]`: 6 tab danh mục (`Tất cả`, `Đơn hàng`, `Giao hàng`, `Thanh toán`, `Sản phẩm`, `Hệ thống`) kèm `count`.
  - `data[]`: Danh sách thông báo (`id`, `category`, `event_type`, `title`, `summary`, `is_read`, `status_label`, `reference_type`, `reference_id`, `created_at_formatted`, `time_ago`).

## 2. Chi tiết thông báo
- **URL:** `GET /api_web/client_api/notifications/detail/{id}` *(thêm `?auto_read=1` để tự đánh dấu đã đọc khi mở)*
- **Response `data`:**
  - `greeting`: `"Xin chào Quý khách,"`
  - `content`: Nội dung chi tiết thông báo
  - `info_rows[]`: Mảng `[{ "label": "Mã đơn hàng", "value": "..." }, ...]` dùng render khung xám chi tiết
  - `footer_note`, `signature`
  - `actions[]`: Danh sách nút thao tác tương ứng (`Xem chi tiết đơn hàng`, `Mua lại sản phẩm`, `Xem chi tiết công nợ`)

## 3. Đánh dấu đã đọc
- **1 thông báo:** `POST /api_web/client_api/notifications/mark-read/{id}`
- **Tất cả (hoặc theo 1 tab `category`):** `POST /api_web/client_api/notifications/mark-all-read`

## 4. Đếm nhanh số chưa đọc (Header badge)
- **URL:** `GET /api_web/client_api/notifications/unread-count`
