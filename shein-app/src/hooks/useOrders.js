import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { usdToIqd } from '../lib/constants';
import toast from 'react-hot-toast';

export function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    arrived: 0,
    delivered: 0,
    totalRevenue: 0,
    totalRevenueIQD: 0,
    totalProfit: 0,
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch orders with their linked customers via the junction table
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_customers(id, sell_price_usd, notes, customer_id, customers(id, name, phone, address))')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Compute totals per order — total sell = sum of customer sell prices
      const enriched = (data || []).map((order) => {
        const oc = order.order_customers || [];
        const totalSellUsd = oc.reduce((sum, c) => sum + Number(c.sell_price_usd || 0), 0);
        const costUsd = Number(order.cost_price_usd || 0);
        const shippingUsd = Number(order.shipping_fee_usd || 0);
        const profitUsd = totalSellUsd - costUsd - shippingUsd;
        return {
          ...order,
          _totalSellUsd: totalSellUsd,
          _totalSellIqd: usdToIqd(totalSellUsd),
          _costIqd: usdToIqd(costUsd),
          _profitUsd: profitUsd,
          _profitIqd: usdToIqd(profitUsd),
          _customerCount: oc.length,
        };
      });

      setOrders(enriched);
      calculateStats(enriched);
    } catch (error) {
      toast.error('Failed to fetch orders');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  const calculateStats = (orderData) => {
    setStats({
      total: orderData.length,
      pending: orderData.filter((o) => o.status === 'pending').length,
      arrived: orderData.filter((o) => o.status === 'arrived').length,
      delivered: orderData.filter((o) => o.status === 'delivered').length,
      totalRevenue: orderData.reduce((sum, o) => sum + o._totalSellUsd, 0),
      totalRevenueIQD: orderData.reduce((sum, o) => sum + o._totalSellIqd, 0),
      totalProfit: orderData
        .filter((o) => o.status === 'delivered')
        .reduce((sum, o) => sum + o._profitUsd, 0),
    });
  };

  // Create order (cost + sell price + notes)
  const createOrder = async (orderData) => {
    try {
      const { data, error } = await supabase.from('orders').insert({
        notes: orderData.notes || null,
        cost_price_usd: Number(orderData.cost_price_usd),
        sell_price_usd: Number(orderData.sell_price_usd) || 0,
        shipping_fee_usd: Number(orderData.shipping_fee_usd) || 0,
        status: 'pending',
      }).select().single();

      if (error) throw error;
      toast.success('Order created successfully');
      await fetchOrders();
      return data;
    } catch (error) {
      toast.error('Failed to create order');
      console.error(error);
      throw error;
    }
  };

  // Update order details (cost, shipping, link, notes)
  const updateOrder = async (id, orderData) => {
    try {
      const { error } = await supabase.from('orders').update(orderData).eq('id', id);
      if (error) throw error;
      toast.success('Order updated successfully');
      await fetchOrders();
    } catch (error) {
      toast.error('Failed to update order');
      console.error(error);
      throw error;
    }
  };

  const deleteOrder = async (id) => {
    try {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      toast.success('Order deleted successfully');
      await fetchOrders();
    } catch (error) {
      toast.error('Failed to delete order');
      console.error(error);
      throw error;
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const updates = { status: newStatus };
      if (newStatus === 'delivered') {
        updates.delivered_at = new Date().toISOString();
      }
      const { error } = await supabase.from('orders').update(updates).eq('id', id);
      if (error) throw error;
      toast.success(`Status updated to ${newStatus}`);
      await fetchOrders();
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
      throw error;
    }
  };

  const batchUpdate = async (ids, updates) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update(updates)
        .in('id', ids);
      if (error) throw error;
      toast.success(`${ids.length} orders updated`);
      await fetchOrders();
    } catch (error) {
      toast.error('Batch update failed');
      console.error(error);
      throw error;
    }
  };

  // --- Order-Customer junction operations ---

  const addCustomerToOrder = async (orderId, customerId, sellPriceUsd, notes) => {
    try {
      const { error } = await supabase.from('order_customers').insert({
        order_id: orderId,
        customer_id: customerId,
        sell_price_usd: Number(sellPriceUsd) || 0,
        notes: notes || null,
      });
      if (error) throw error;
      toast.success('Customer added to order');
      await fetchOrders();
    } catch (error) {
      if (error.code === '23505') {
        toast.error('Customer already added to this order');
      } else {
        toast.error('Failed to add customer');
      }
      console.error(error);
      throw error;
    }
  };

  const updateOrderCustomer = async (orderCustomerId, sellPriceUsd, notes) => {
    try {
      const { error } = await supabase
        .from('order_customers')
        .update({
          sell_price_usd: Number(sellPriceUsd) || 0,
          notes: notes || null,
        })
        .eq('id', orderCustomerId);
      if (error) throw error;
      toast.success('Customer updated');
      await fetchOrders();
    } catch (error) {
      toast.error('Failed to update customer');
      console.error(error);
      throw error;
    }
  };

  const removeCustomerFromOrder = async (orderCustomerId) => {
    try {
      const { error } = await supabase
        .from('order_customers')
        .delete()
        .eq('id', orderCustomerId);
      if (error) throw error;
      toast.success('Customer removed from order');
      await fetchOrders();
    } catch (error) {
      toast.error('Failed to remove customer');
      console.error(error);
      throw error;
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    loading,
    stats,
    fetchOrders,
    createOrder,
    updateOrder,
    deleteOrder,
    updateStatus,
    batchUpdate,
    addCustomerToOrder,
    updateOrderCustomer,
    removeCustomerFromOrder,
  };
}
