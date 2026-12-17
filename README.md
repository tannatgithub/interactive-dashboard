# Interactive Sales & Inventory Dashboard

Dự án thực hành Single Page Application (SPA) xây dựng bằng **Vanilla JavaScript (ES6 Modules)** kết hợp với RESTful API sử dụng **Flask + JWT Authentication**.

## ✨ Tính năng & Kỹ thuật nổi bật

- **Frontend (Vanilla ES6 JavaScript - Kiến trúc MVC):**
  - Tách biệt rõ ràng 3 tầng: `HttpClient` (giao tiếp API & quản lý JWT), `OrderModel` (quản lý state & bộ lọc cục bộ), và `DashboardView` (cập nhật DOM).
  - Xác thực JWT lưu trên `localStorage`, tự động phát sự kiện `auth:expired` và chuyển về màn hình đăng nhập khi token hết hạn (`401 Unauthorized`).
  - Gọi song song nhiều endpoint bằng `Promise.all` (`/api/metrics/` và `/api/orders/`).
  - Tìm kiếm đơn hàng theo thời gian thực tối ưu với kỹ thuật **Debounce (`250ms`)** và **Event Delegation** cho các thao tác Hoàn tất / Xóa đơn hàng.
- **Backend (Python Flask REST API):**
  - Xác thực người dùng và cấp phát JWT Access Token (`Flask-JWT-Extended`).
  - Hỗ trợ CORS cho Frontend chạy độc lập (`Flask-CORS`).
  - Đầy đủ các API thống kê KPI và CRUD đơn hàng (`GET`, `POST`, `PATCH`, `DELETE`).

---

## 📂 Cấu trúc thư mục

```text
interactive-dashboard/
├── backend/
│   ├── app.py               # Flask REST API + JWT Auth (Port 8000)
│   └── requirements.txt     # Các thư viện Python cần thiết
├── frontend/
│   ├── index.html           # Giao diện SPA (Login & Dashboard)
│   ├── css/
│   │   └── styles.css       # Giao diện CSS
│   └── js/
│       ├── app.js           # Controller chính điều phối sự kiện
│       ├── api/
│       │   └── httpClient.js # Wrapper cho Fetch API & JWT Header
│       ├── models/
│       │   └── OrderModel.js # Quản lý dữ liệu & lọc đơn hàng
│       └── ui/
│           └── DashboardView.js # Render KPI, bảng đơn hàng & Toast
├── .gitignore
└── README.md
```

---

## 🚀 Hướng dẫn cài đặt và chạy dự án

Dự án gồm 2 phần chạy song song trên 2 cửa sổ Terminal: **Backend (cổng `8000`)** và **Frontend (cổng `5500` hoặc bất kỳ HTTP server tĩnh nào)**.

### 1. Chạy Backend (Flask API)

```bash
cd backend

# Tạo và kích hoạt môi trường ảo (khuyên dùng)
python3 -m venv venv
source venv/bin/activate   # Trên Windows: venv\Scripts\activate

# Cài đặt thư viện
pip install -r requirements.txt

# Khởi chạy API Server tại http://127.0.0.1:8000
python app.py
```

### 2. Chạy Frontend (Vanilla JS ES6 Modules)

> **Lưu ý:** Vì Frontend sử dụng `<script type="module">`, bạn cần mở qua một HTTP Server (như `python3 -m http.server` hoặc tiện ích **Live Server** trên VS Code) thay vì mở trực tiếp file `index.html` bằng giao thức `file://`.

Mở một cửa sổ Terminal thứ hai:

```bash
cd frontend

# Chạy HTTP server tĩnh tại cổng 5500
python3 -m http.server 5500
```

Sau đó mở trình duyệt truy cập: **http://127.0.0.1:5500**

---

## 🔐 Tài khoản đăng nhập Demo

| Tên đăng nhập | Mật khẩu |
| :--- | :--- |
| `admin` | `123456` |
| `tuan` | `python2026` |

---

## 🔌 Danh sách API Endpoints

| Phương thức | Endpoint | Yêu cầu JWT | Mô tả |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/login/` | Không | Đăng nhập & nhận `access` token |
| `GET` | `/api/metrics/` | Có | Lấy tổng doanh thu hợp lệ, tổng số đơn, số đơn `Pending` |
| `GET` | `/api/orders/` | Có | Lấy danh sách toàn bộ đơn hàng |
| `POST` | `/api/orders/` | Có | Tạo đơn hàng mới |
| `PATCH` | `/api/orders/<id>/` | Có | Cập nhật trạng thái đơn hàng (`Completed`, `Pending`, `Cancelled`) |
| `DELETE` | `/api/orders/<id>/` | Có | Xóa đơn hàng theo mã ID |
