import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export function useCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      toast.error('Failed to fetch customers');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createCustomer = async (customerData) => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .insert({
          name: customerData.name,
          phone: customerData.phone || null,
          address: customerData.address || null,
          notes: customerData.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      toast.success('Customer added successfully');
      await fetchCustomers();
      return data;
    } catch (error) {
      toast.error('Failed to add customer');
      console.error(error);
      throw error;
    }
  };

  const updateCustomer = async (id, customerData) => {
    try {
      const { error } = await supabase
        .from('customers')
        .update({
          name: customerData.name,
          phone: customerData.phone || null,
          address: customerData.address || null,
          notes: customerData.notes || null,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success('Customer updated successfully');
      await fetchCustomers();
    } catch (error) {
      toast.error('Failed to update customer');
      console.error(error);
      throw error;
    }
  };

  const deleteCustomer = async (id) => {
    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Customer deleted successfully');
      await fetchCustomers();
    } catch (error) {
      toast.error('Failed to delete customer');
      console.error(error);
      throw error;
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return {
    customers,
    loading,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
}
