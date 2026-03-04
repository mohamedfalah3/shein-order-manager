import { useState, useMemo } from 'react';
import { useCustomers } from '../hooks/useCustomers';
import { useOrders } from '../hooks/useOrders';
import CustomerTable from '../components/customers/CustomerTable';
import CustomerFormModal from '../components/customers/CustomerFormModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { Plus, Users, Search } from 'lucide-react';

export default function CustomersPage() {
  const { customers, loading, createCustomer, updateCustomer, deleteCustomer } = useCustomers();
  const { orders } = useOrders();

  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [search, setSearch] = useState('');

  // Count orders per customer from the junction table
  const orderCounts = useMemo(() => {
    const counts = {};
    orders.forEach((order) => {
      (order.order_customers || []).forEach((oc) => {
        if (oc.customer_id) {
          counts[oc.customer_id] = (counts[oc.customer_id] || 0) + 1;
        }
      });
    });
    return counts;
  }, [orders]);

  // Filter by search
  const filteredCustomers = useMemo(() => {
    if (!search) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
    );
  }, [customers, search]);

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingCustomer(null);
  };

  const handleFormSubmit = async (data) => {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, data);
      } else {
        await createCustomer(data);
      }
      handleFormClose();
    } catch (err) {
      // error toast shown by hook — keep modal open
    }
  };

  const handleDelete = async (id) => {
    const count = orderCounts[id] || 0;
    const msg = count > 0
      ? `This customer has ${count} order(s). Deleting will unlink them. Continue?`
      : 'Are you sure you want to delete this customer?';
    if (window.confirm(msg)) {
      await deleteCustomer(id);
    }
  };

  if (loading) return <LoadingSpinner text="Loading customers..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Customers
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your customer database
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} />
          Add Customer
        </button>
      </div>

      {/* Search */}
      {customers.length > 0 && (
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="input pl-9"
          />
        </div>
      )}

      {/* Table or Empty */}
      {filteredCustomers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={customers.length === 0 ? 'No customers yet' : 'No matching customers'}
          description={
            customers.length === 0
              ? 'Add your first customer to get started.'
              : 'Try adjusting your search.'
          }
          action={
            customers.length === 0 && (
              <button onClick={() => setShowForm(true)} className="btn-primary">
                <Plus size={16} />
                Add First Customer
              </button>
            )
          }
        />
      ) : (
        <CustomerTable
          customers={filteredCustomers}
          onEdit={handleEdit}
          onDelete={handleDelete}
          orderCounts={orderCounts}
        />
      )}

      {/* Modal */}
      <CustomerFormModal
        isOpen={showForm}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        customer={editingCustomer}
      />
    </div>
  );
}
