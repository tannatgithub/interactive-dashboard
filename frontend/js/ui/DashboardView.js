export class DashboardView {
  constructor() {
    this.loginView = document.getElementById('login-view');
    this.dashboardView = document.getElementById('dashboard-view');
    this.welcomeUser = document.getElementById('welcome-user');
    this.loginError = document.getElementById('login-error');
    this.toastBanner = document.getElementById('toast-banner');
    this.loadingIndicator = document.getElementById('loading-indicator');

    this.kpiRevenue = document.getElementById('kpi-revenue');
    this.kpiOrders = document.getElementById('kpi-orders');
    this.kpiPending = document.getElementById('kpi-pending');
    this.tableBody = document.getElementById('orders-table-body');
  }

  showLogin(errorMessage = '') {
    this.dashboardView.classList.add('hidden');
    this.loginView.classList.remove('hidden');
    if (errorMessage) {
      this.loginError.textContent = errorMessage;
      this.loginError.classList.remove('hidden');
    } else {
      this.loginError.classList.add('hidden');
    }
  }

  showDashboard(username) {
    this.loginView.classList.add('hidden');
    this.dashboardView.classList.remove('hidden');
    this.welcomeUser.textContent = `Xin chào, ${username}`;
  }

  setLoading(isLoading) {
    this.loadingIndicator.classList.toggle('hidden', !isLoading);
  }

  showToast(message) {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toastBanner.classList.add('hidden');
    }, 3000);
  }

  renderKPIs(metrics) {
    this.kpiRevenue.textContent = new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(metrics.total_revenue);
    this.kpiOrders.textContent = metrics.total_orders;
    this.kpiPending.textContent = metrics.pending_orders;
  }

  renderOrdersTable(orders) {
    if (orders.length === 0) {
      this.tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center; color:#64748b;">
            Không tìm thấy đơn hàng nào phù hợp.
          </td>
        </tr>`;
      return;
    }

    this.tableBody.innerHTML = orders
      .map(
        (order) => `
        <tr>
          <td><strong>#${order.id}</strong></td>
          <td>${this.#escapeHtml(order.customer_name)}</td>
          <td>${this.#escapeHtml(order.product)}</td>
          <td>${Number(order.total_amount).toLocaleString('vi-VN')} ₫</td>
          <td>
            <span class="badge badge-${order.status.toLowerCase()}">
              ${order.status}
            </span>
          </td>
          <td>
            ${
              order.status !== 'Completed'
                ? `<button class="btn btn-sm btn-outline" data-action="complete" data-id="${order.id}">Hoàn tất</button>`
                : ''
            }
            <button class="btn btn-sm btn-danger" data-action="delete" data-id="${order.id}">Xóa</button>
          </td>
        </tr>`
      )
      .join('');
  }

  // Làm sạch dữ liệu chuỗi trước khi chèn vào innerHTML để chống XSS
  #escapeHtml(rawText) {
    const div = document.createElement('div');
    div.textContent = String(rawText);
    return div.innerHTML;
  }
}