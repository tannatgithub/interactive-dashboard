from datetime import timedelta
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    get_jwt_identity,
    jwt_required,
)

app = Flask(__name__)

# Cấu hình JWT & CORS cho phép Frontend (Live Server / Python http.server) truy cập
app.config["JWT_SECRET_KEY"] = "super-secret-dashboard-key-2026"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=2)

CORS(app, resources={r"/api/*": {"origins": "*"}})
jwt = JWTManager(app)

# Dữ liệu mẫu trong bộ nhớ (In-memory store phục vụ giảng dạy/demo)
USERS = {
    "admin": "123456",
    "tuan": "python2026",
}

ORDERS = [
    {"id": 1001, "customer_name": "Nguyễn Văn An", "product": "Laptop Dell XPS 15", "total_amount": 35500000, "status": "Completed"},
    {"id": 1002, "customer_name": "Trần Thị Bình", "product": "Bàn phím cơ Keychron K8", "total_amount": 2150000, "status": "Pending"},
    {"id": 1003, "customer_name": "Lê Hoàng Cường", "product": "Màn hình LG UltraWide 29\"", "total_amount": 6400000, "status": "Completed"},
    {"id": 1004, "customer_name": "Phạm Minh Dung", "product": "Chuột Logitech MX Master 3S", "total_amount": 2490000, "status": "Cancelled"},
    {"id": 1005, "customer_name": "Vũ Quốc Anh", "product": "Tai nghe Sony WH-1000XM5", "total_amount": 7990000, "status": "Pending"},
]


# --- 1. ENDPOINT XÁC THỰC (LOGIN) ---
@app.route("/api/login/", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if USERS.get(username) != password:
        return jsonify({"detail": "Sai tên đăng nhập hoặc mật khẩu!"}), 401

    access_token = create_access_token(identity=username)
    return jsonify({
        "access": access_token,
        "user": username,
    }), 200


# --- 2. ENDPOINT CHỈ SỐ KPI TỔNG HỢP ---
@app.route("/api/metrics/", methods=["GET"])
@jwt_required()
def get_metrics():
    valid_orders = [o for o in ORDERS if o["status"] != "Cancelled"]
    total_revenue = sum(o["total_amount"] for o in valid_orders)
    pending_count = sum(1 for o in ORDERS if o["status"] == "Pending")

    return jsonify({
        "current_user": get_jwt_identity(),
        "total_revenue": total_revenue,
        "total_orders": len(ORDERS),
        "pending_orders": pending_count,
    }), 200


# --- 3. ENDPOINTS QUẢN LÝ ĐƠN HÀNG (CRUD) ---
@app.route("/api/orders/", methods=["GET"])
@jwt_required()
def list_orders():
    return jsonify(ORDERS), 200


@app.route("/api/orders/", methods=["POST"])
@jwt_required()
def create_order():
    data = request.get_json(silent=True) or {}
    customer_name = data.get("customer_name", "").strip()
    product = data.get("product", "").strip()
    total_amount = data.get("total_amount", 0)
    status = data.get("status", "Pending")

    if not customer_name or not product or int(total_amount) <= 0:
        return jsonify({"detail": "Vui lòng nhập đầy đủ thông tin đơn hàng hợp lệ."}), 400

    next_id = max((o["id"] for o in ORDERS), default=1000) + 1
    new_order = {
        "id": next_id,
        "customer_name": customer_name,
        "product": product,
        "total_amount": int(total_amount),
        "status": status if status in {"Completed", "Pending", "Cancelled"} else "Pending",
    }
    ORDERS.insert(0, new_order)
    return jsonify(new_order), 201


@app.route("/api/orders/<int:order_id>/", methods=["PATCH"])
@jwt_required()
def toggle_order_status(order_id):
    order = next((o for o in ORDERS if o["id"] == order_id), None)
    if not order:
        return jsonify({"detail": "Không tìm thấy đơn hàng."}), 404

    data = request.get_json(silent=True) or {}
    new_status = data.get("status")
    if new_status not in {"Completed", "Pending", "Cancelled"}:
        return jsonify({"detail": "Trạng thái không hợp lệ."}), 400

    order["status"] = new_status
    return jsonify(order), 200


@app.route("/api/orders/<int:order_id>/", methods=["DELETE"])
@jwt_required()
def delete_order(order_id):
    global ORDERS
    initial_len = len(ORDERS)
    ORDERS = [o for o in ORDERS if o["id"] != order_id]

    if len(ORDERS) == initial_len:
        return jsonify({"detail": "Không tìm thấy đơn hàng."}), 404

    return "", 204


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=True)