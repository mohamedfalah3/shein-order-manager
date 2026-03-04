import { useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { useCustomers } from '../hooks/useCustomers';
import OrderTable from '../components/orders/OrderTable';
import OrderFilters from '../components/orders/OrderFilters';
import OrderFormModal from '../components/orders/OrderFormModal';
import OrderCustomersModal from '../components/orders/OrderCustomersModal';
import OrderDetailModal from '../components/orders/OrderDetailModal';
import BatchUpdateModal from '../components/orders/BatchUpdateModal';
import StatusChangeModal from '../components/orders/StatusChangeModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { Plus, ShoppingBag, Layers } from 'lucide-react';

export default function OrdersPage() {
  const {
    orders,
    loading,
    createOrder,
    updateOrder,
    deleteOrder,
    updateStatus,
    batchUpdate,
    addCustomerToOrder,
    updateOrderCustomer,
    removeCustomerFromOrder,
  } = useOrders();
  const { customers } = useCustomers();

  const [showForm, setShowForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [showBatch, setShowBatch] = useState(false);
  const [showStatusChange, setShowStatusChange] = useState(null);
  const [managingOrder, setManagingOrder] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Apply filters
  const filteredOrders = orders.filter((order) => {
    // Search by customer names/phones in this order
    if (search) {
      const q = search.toLowerCase();
      const customerNames = (order.order_customers || [])
        .map((oc) => `${oc.customers?.name || ''} ${oc.customers?.phone || ''}`)
        .join(' ')
        .toLowerCase();
      const orderNotes = (order.notes || '').toLowerCase();
      if (!customerNames.includes(q) && !orderNotes.includes(q)) return false;
    }
    // Status
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    // Date range
    if (dateFrom) {
      const orderDate = new Date(order.created_at).toISOString().split('T')[0];
      if (orderDate < dateFrom) return false;
    }
    if (dateTo) {
      const orderDate = new Date(order.created_at).toISOString().split('T')[0];
      if (orderDate > dateTo) return false;
    }
    return true;
  });

  const handleEdit = (order) => {
    setEditingOrder(order);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingOrder(null);
  };

  const handleFormSubmit = async (data) => {
    try {
      if (editingOrder) {
        await updateOrder(editingOrder.id, data);
      } else {
        await createOrder(data);
      }
      handleFormClose();
    } catch (err) {
      // error toast shown by hook
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      await deleteOrder(id);
    }
  };

  const handleStatusChange = (order) => {
    setShowStatusChange(order);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    await updateStatus(id, newStatus);
    setShowStatusChange(null);
  };

  const handleMarkReceived = async (id) => {
    await updateStatus(id, 'delivered');
  };

  const handleManageCustomers = (order) => {
    setManagingOrder(order);
  };

  const handleViewOrder = (order) => {
    setViewingOrder(order);
  };

  // Keep managingOrder in sync with latest order data
  const currentManagingOrder = managingOrder
    ? orders.find((o) => o.id === managingOrder.id) || managingOrder
    : null;

  const currentViewingOrder = viewingOrder
    ? orders.find((o) => o.id === viewingOrder.id) || viewingOrder
    : null;

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredOrders.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOrders.map((o) => o.id));
    }
  };

  const handleBatchSubmit = async (updates) => {
    await batchUpdate(selectedIds, updates);
    setSelectedIds([]);
    setShowBatch(false);
  };

  if (loading) return <LoadingSpinner text="Loading orders..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Orders
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage all your Shein orders
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              onClick={() => setShowBatch(true)}
              className="btn-secondary"
            >
              <Layers size={16} />
              Batch Update ({selectedIds.length})
            </button>
          )}
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={16} />
            Add Order
          </button>
        </div>
      </div>

      {/* Filters */}
      <OrderFilters
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
      />

      {/* Table or Empty State */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={orders.length === 0 ? 'No orders yet' : 'No matching orders'}
          description={
            orders.length === 0
              ? 'Create your first order to get started.'
              : 'Try adjusting your filters.'
          }
          action={
            orders.length === 0 && (
              <button onClick={() => setShowForm(true)} className="btn-primary">
                <Plus size={16} />
                Add First Order
              </button>
            )
          }
        />
      ) : (
        <OrderTable
          orders={filteredOrders}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
          onMarkReceived={handleMarkReceived}
          onManageCustomers={handleManageCustomers}
          onViewOrder={handleViewOrder}
        />
      )}

      {/* Order Form Modal */}
      <OrderFormModal
        isOpen={showForm}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        order={editingOrder}
      />

      {/* Order Detail Modal */}
      <OrderDetailModal
        isOpen={!!viewingOrder}
        onClose={() => setViewingOrder(null)}
        order={currentViewingOrder}
      />

      {/* Manage Order Customers Modal */}
      <OrderCustomersModal
        isOpen={!!managingOrder}
        onClose={() => setManagingOrder(null)}
        order={currentManagingOrder}
        customers={customers}
        onAddCustomer={addCustomerToOrder}
        onUpdateCustomer={updateOrderCustomer}
        onRemoveCustomer={removeCustomerFromOrder}
      />

      {showStatusChange && (
        <StatusChangeModal
          isOpen={!!showStatusChange}
          onClose={() => setShowStatusChange(null)}
          order={showStatusChange}
          onUpdate={handleStatusUpdate}
        />
      )}

      <BatchUpdateModal
        isOpen={showBatch}
        onClose={() => setShowBatch(false)}
        onSubmit={handleBatchSubmit}
        count={selectedIds.length}
      />
    </div>
  );
}
