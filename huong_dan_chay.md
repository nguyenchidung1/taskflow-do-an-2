# HƯỚNG DẪN CHẠY WEB ĐỒ ÁN 2 - TASKFLOW KANBAN (`D:\Do_An_02`)

## 1. Cách khởi chạy nhanh nhất
- **Cách 1**: Nhấp đúp vào tệp `D:\Do_An_02\khoi_chay_web.bat`.
- **Cách 2**: Mở Terminal tại `D:\Do_An_02` và chạy lệnh:
  ```powershell
  cd D:\Do_An_02
  npm start
  ```
- Mở trình duyệt truy cập: `http://localhost:3000`

## 2. Kết nối Cơ sở dữ liệu MySQL (XAMPP)
1. Mở `D:\xampp\xampp-control.exe`.
2. Nhấn **Start** ở dòng **MySQL** (và **Apache** nếu muốn mở phpMyAdmin xem bảng).
3. Khởi chạy lại `npm start` -> Hệ thống tự động tạo database `taskflow_csdl`, tự tạo đủ 6 bảng tiếng Việt (`nguoi_dung`, `du_an`, `thanh_vien_du_an`, `cong_viec`, `tep_dinh_kem`, `binh_luan`) và nạp sẵn dữ liệu mẫu.
4. Truy cập `http://localhost/phpmyadmin` để kiểm tra dữ liệu trực tiếp trong MySQL.

*(Lưu ý: Nếu chưa bật MySQL trên XAMPP, web vẫn tự động chạy ở chế độ dự phòng bằng tệp JSON cục bộ mà không bị lỗi.)*

## 3. Tài khoản Demo dựng sẵn
| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| Nhóm trưởng (Quản lý dự án) | `dung@taskflow.vn` | `123456` |
| Lập trình Frontend | `anh@taskflow.vn` | `123456` |
| Lập trình Backend | `nam@taskflow.vn` | `123456` |
| Kiểm thử QA | `vy@taskflow.vn` | `123456` |
