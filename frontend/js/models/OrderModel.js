export class OrderModel {
  #orders = [];
  #searchQuery = '';
  #statusFilter = 'ALL';

  setOrders(orders) {
    this.#orders = Array.isArray(orders) ? orders : [];
  }

  addOrder(newOrder) {
    this.#orders.unshift(newOrder);
  }

  updateOrder(updatedOrder) {
    const index = this.#orders.findIndex((o) => o.id === updatedOrder.id);
    if (index !== -1) {
      this.#orders[index] = updatedOrder;
    }
  }

  removeOrder(orderId) {
    this.#orders = this.#orders.filter((o) => o.id !== orderId);
  }

  setFilters({ searchQuery, statusFilter }) {
    if (searchQuery !== undefined) this.#searchQuery = searchQuery.trim().toLowerCase();
    if (statusFilter !== undefined) this.#statusFilter = statusFilter;
  }

  getFilteredOrders() {
    return this.#orders.filter((order) => {
      const matchesStatus =
        this.#statusFilter === 'ALL' || order.status === this.#statusFilter;
      const matchesQuery =
        !this.#searchQuery ||
        order.customer_name.toLowerCase().includes(this.#searchQuery) ||
        order.product.toLowerCase().includes(this.#searchQuery) ||
        String(order.id).includes(this.#searchQuery);

      return matchesStatus && matchesQuery;
    });
  }
}