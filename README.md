# Dự án demo bán thuốc - mô hình Nhà Thuốc Long Châu

Đây là dự án front-end thuần (HTML/CSS/JavaScript) mô phỏng quy trình bán thuốc tại quầy:

- Tìm kiếm thuốc theo tên hoặc hoạt chất.
- Lọc theo danh mục và yêu cầu kê đơn.
- Quản lý giỏ hàng theo số lượng tồn kho.
- Tính tạm tính, VAT 5% và tổng thanh toán.
- Kiểm tra điều kiện xuất bán thuốc kê đơn khi thanh toán.

## Chạy dự án

Có thể mở trực tiếp file `index.html` hoặc chạy web server tĩnh:

```bash
python3 -m http.server 8000
```

Sau đó truy cập:

```text
http://localhost:8000
```

## Cấu trúc

- `index.html`: giao diện chính.
- `styles.css`: thiết kế UI.
- `app.js`: dữ liệu mẫu + logic nghiệp vụ bán hàng.
