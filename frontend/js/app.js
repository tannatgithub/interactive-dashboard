import { HttpClient } from './api/httpClient.js';
import { OrderModel } from './models/OrderModel.js';
import { DashboardView } from './ui/DashboardView.js';

const API_URL = 'http://127.0.0.1:8000/api';

const api = new HttpClient(API_URL);
const model = new OrderModel();
const view = new DashboardView();

// Hàm Debounce tối ưu tìm kiếm realtime (chờ người dùng ngừng gõ 250ms mới lọc)
function debounce(fn, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Tải song song KPI và danh sách đơn hàng bằng Promise.all
async function loadDashboardData() {
  view.setLoading(true);
  try {
    const [metrics, orders] = await Promise.all([
      api.get('/metrics/'),
      api.get('/orders/'),
    ]);

    model.setOrders(orders);
    view.renderKPIs(metrics);
    view.renderOrdersTable(model.getFilteredOrders());
  } catch (err) {
    view.showToast(`Lỗi tải dữ liệu: ${err.message}`);
  } finally {
    view.setLoading(false);
  }
}

async function refreshKPIsOnly() {
  const metrics = await api.get('/metrics/');
  view.renderKPIs(metrics);
}

// --- KHỞI TẠO & GẮN CÁC SỰ KIỆN ---
document.addEventListener('DOMContentLoaded', () => {
  // 1. Kiểm tra trạng thái đăng nhập ban đầu
  if (api.getToken()) {
    view.showDashboard(localStorage.getItem('current_user') || 'Admin');
    loadDashboardData();
  } else {
    view.showLogin();
  }

  // 2. Sự kiện hết hạn JWT từ HttpClient
  window.addEventListener('auth:expired', () => {
    view.showLogin('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  });

  // 3. Form Đăng nhập
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
      const res = await api.post('/login/', { username, password }, false);
      api.setSession(res.access, res.user);
      view.showDashboard(res.user);
      await loadDashboardData();
    } catch (err) {
      view.showLogin(err.message);
    }
  });

  // 4. Nút Đăng xuất
  document.getElementById('btn-logout').addEventListener('click', () => {
    api.clearSession();
    view.showLogin();
  });

  // 5. Form Tạo đơn hàng mới (không reload trang)
  document.getElementById('create-order-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      customer_name: document.getElementById('new-customer').value,
      product: document.getElementById('new-product').value,
      total_amount: Number(document.getElementById('new-amount').value),
      status: document.getElementById('new-status').value,
    };

    try {
      const created = await api.post('/orders/', payload);
      model.addOrder(created);
      view.renderOrdersTable(model.getFilteredOrders());
      await refreshKPIsOnly();
      e.target.reset();
      view.showToast(`Đã thêm đơn hàng #${created.id}`);
    } catch (err) {
      view.showToast(err.message);
    }
  });

  // 6. Lọc Realtime (Search + Dropdown Status)
  const handleSearch = debounce((e) => {
    model.setFilters({ searchQuery: e.target.value });
    view.renderOrdersTable(model.getFilteredOrders());
  }, 250);

  document.getElementById('search-input').addEventListener('input', handleSearch);

  document.getElementById('status-filter').addEventListener('change', (e) => {
    model.setFilters({ statusFilter: e.target.value });
    view.renderOrdersTable(model.getFilteredOrders());
  });

  // 7. Event Delegation trên bảng đơn hàng (Hoàn tất / Xóa đơn)
  document.getElementById('orders-table-body').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    const orderId = Number(btn.dataset.id);

    try {
      if (action === 'complete') {
        const updated = await api.patch(`/orders/${orderId}/`, { status: 'Completed' });
        model.updateOrder(updated);
        view.renderOrdersTable(model.getFilteredOrders());
        await refreshKPIsOnly();
        view.showToast(`Đơn hàng #${orderId} đã hoàn tất.`);
      } else if (action === 'delete') {
        await api.delete(`/orders/${orderId}/`);
        model.removeOrder(orderId);
        view.renderOrdersTable(model.getFilteredOrders());
        await refreshKPIsOnly();
        view.showToast(`Đã xóa đơn hàng #${orderId}.`);
      }
    } catch (err) {
      view.showToast(err.message);
    }
  });
});