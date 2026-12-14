# Hướng dẫn chuyển đổi sang React Admin

## Cấu hình cần thiết

### 1. Tạo file .env

Tạo file `.env` trong thư mục gốc với nội dung:

```
REACT_APP_API_URL=http://localhost:8000/api
```

### 2. Cài đặt dependencies

Tất cả dependencies đã được cài đặt:

- react-admin
- @mui/material
- @emotion/react
- @emotion/styled
- @mui/icons-material
- ra-input-rich-text
- query-string

## Cấu trúc mới

### Files đã tạo:

- `src/AdminApp.js` - Component chính của React Admin
- `src/dataProvider.js` - Data provider tùy chỉnh cho API
- `src/authProvider.js` - Authentication provider
- `src/resources/Users.js` - Resource cho quản lý users
- `src/resources/Posts.js` - Resource cho quản lý posts
- `src/components/MyLoginPage.js` - Trang đăng nhập tùy chỉnh
- `src/components/DashboardNew.js` - Dashboard mới

### Files đã cập nhật:

- `src/App.js` - Đã được đơn giản hóa để sử dụng AdminApp

## Tính năng

### Quản lý Users:

- Danh sách users với tìm kiếm
- Xem chi tiết user
- Tạo user mới
- Chỉnh sửa user
- Xóa user (đơn lẻ và hàng loạt)

### Quản lý Posts:

- Danh sách posts với tìm kiếm
- Xem chi tiết post
- Tạo post mới với rich text editor
- Chỉnh sửa post
- Xóa post (đơn lẻ và hàng loạt)
- Upload hình ảnh

### Authentication:

- Đăng nhập với email/password
- Tự động refresh token
- Logout

### Dashboard:

- Hiển thị thống kê tổng số users và posts

## Chạy ứng dụng

```bash
npm start
```

Ứng dụng sẽ chạy tại http://localhost:3000

## Lưu ý

- Đảm bảo API backend đang chạy tại URL được cấu hình trong .env
- API cần hỗ trợ các endpoint theo chuẩn REST
- Cần có authentication endpoint `/auth/login`
- Cần có refresh token endpoint `/auth/refresh-token`

