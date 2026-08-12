import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { generateInvoice } from '../utils/generateInvoice';
import axiosInstance from '../utils/axios';
import { Download, Package, Trash2, RefreshCw } from 'lucide-react';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const normalizeOrders = (data) => (Array.isArray(data) ? data : []);
  const formatCurrency = (value) => `₹${Number(value || 0).toFixed(2)}`;

  const computeOrderTotals = (order) => {
    const items = Array.isArray(order?.orderItems) ? order.orderItems : [];
    const subtotal = items.reduce((sum, item) => {
      const qty = Number(item?.qty ?? 1);
      const price = Number(item?.price ?? 0);
      return sum + qty * price;
    }, 0);

    const gstRate = 0.18;
    const gstAmount = Number((subtotal * gstRate).toFixed(2));
    const shippingCharge = subtotal > 1000 ? 0 : 50;
    const finalAmount = Number((subtotal + gstAmount + shippingCharge).toFixed(2));

    return {
      subtotal: order?.subtotal ?? subtotal,
      gstAmount: order?.gstAmount ?? gstAmount,
      shippingCharge: order?.shippingCharge ?? shippingCharge,
      finalAmount: order?.finalAmount ?? finalAmount,
    };
  };

  const fetchMyOrders = async () => {
    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) {
        toast.error('Please login first');
        setLoading(false);
        return;
      }

      const { data } = await axiosInstance.get('/orders/myorders');
      setOrders(normalizeOrders(data));
    } catch (error) {
      console.error('Fetch My Orders Error:', error);
      toast.error(error.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  // Customer Cancel/Delete Order
  const handleCancelOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel and remove this order?')) {
      try {
        await axiosInstance.delete(`/orders/${orderId}`);
        setOrders((prev) => prev.filter((order) => order._id !== orderId));
        toast.success('Order cancelled and removed successfully!');
        fetchMyOrders();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to cancel order');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-400 gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Package className="w-6 h-6 text-indigo-400" /> My Orders
          </h1>
          <p className="text-slate-400 text-sm">Track purchases, cancel orders & download PDF receipts</p>
        </div>
        <button
          onClick={fetchMyOrders}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all"
          title="Refresh Orders"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
          <p className="text-lg font-medium text-slate-300">You haven't placed any orders yet.</p>
          <p className="text-sm">Place an order from the store/cart, and it will appear here immediately.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase">Order ID</span>
                  <p className="font-bold text-slate-200">{order._id}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase font-mono">Date</span>
                  <p className="text-xs font-semibold text-slate-300">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase">Total Amount</span>
                  <p className="font-bold text-indigo-400">₹{order.totalPrice}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase">Status</span>
                  <p className="text-xs font-semibold text-emerald-400">{order.status || 'Processing'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => generateInvoice(order)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-xl text-xs font-semibold hover:bg-indigo-600/30 transition-all"
                  >
                    <Download className="w-4 h-4" /> Invoice
                  </button>
                  <button
                    onClick={() => handleCancelOrder(order._id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-xs font-semibold hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 className="w-4 h-4" /> Cancel
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4 space-y-3">
                {(() => {
                const totals = computeOrderTotals(order);
                return (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wide text-slate-500 font-semibold">Payment Summary</span>
                      <span className="text-sm font-semibold text-slate-200">Payable: {formatCurrency(totals.finalAmount)}</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div className="rounded-xl bg-slate-900/70 p-3">
                        <p className="text-slate-500 text-xs">Subtotal</p>
                        <p className="font-semibold text-slate-200">{formatCurrency(totals.subtotal)}</p>
                      </div>
                      <div className="rounded-xl bg-slate-900/70 p-3">
                        <p className="text-slate-500 text-xs">GST (18%)</p>
                        <p className="font-semibold text-slate-200">{formatCurrency(totals.gstAmount)}</p>
                      </div>
                      <div className="rounded-xl bg-slate-900/70 p-3">
                        <p className="text-slate-500 text-xs">Shipping</p>
                        <p className="font-semibold text-slate-200">{formatCurrency(totals.shippingCharge)}</p>
                      </div>
                      <div className="rounded-xl bg-slate-900/70 p-3">
                        <p className="text-slate-500 text-xs">Final Amount</p>
                        <p className="font-semibold text-indigo-400">{formatCurrency(totals.finalAmount)}</p>
                      </div>
                    </div>
                  </>
                );
              })()}
              </div>

              {/* Items List */}
              {order.orderItems && order.orderItems.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs text-slate-500 uppercase font-semibold">Items:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {order.orderItems.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-950/50 p-2.5 rounded-xl text-xs">
                        <span className="text-slate-300 font-medium truncate max-w-[200px]">{item.name}</span>
                        <span className="text-slate-400">{item.qty} x ₹{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;