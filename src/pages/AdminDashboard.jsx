import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axiosInstance from '../utils/axios';
import toast from 'react-hot-toast';
import { ShieldAlert, CheckCircle, Package, DollarSign, Plus, Pencil, Trash2 } from 'lucide-react';

const emptyProductForm = {
  name: '',
  price: '',
  description: '',
  image: '',
  category: '',
  countInStock: '',
};

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [editingProductId, setEditingProductId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const user = useSelector((state) => state.auth.user);
  const statusOptions = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  const totalRevenue = orders.reduce((acc, item) => acc + (Number(item.totalPrice) || 0), 0);
  const deliveredOrders = orders.filter((o) => o.isDelivered).length;
  const cancelledOrders = orders.filter((o) => (o.status || '').toLowerCase() === 'cancelled').length;

  const fetchOrders = async () => {
    try {
      const { data } = await axiosInstance.get('/orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Fetch Orders Error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch orders');
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await axiosInstance.get('/products');
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Fetch Products Error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch products');
    }
  };

  useEffect(() => {
    if (user && (user.isAdmin || user.is_admin || user.role === 'admin')) {
      fetchOrders();
      fetchProducts();
    }
  }, [user]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axiosInstance.patch(`/orders/${orderId}/status`, { status: newStatus });
      toast.success('Order status updated');
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update order status');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setIsUploading(true);
    try {
      const { data } = await axiosInstance.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProductForm((prev) => ({ ...prev, image: data.url }));
      toast.success('Image uploaded to Cloudinary! 📸');
    } catch (error) {
      console.error('Image Upload Error:', error);
      toast.error(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();

    if (!user || !user.token) {
      toast.error('Session expired or admin token missing. Please log in again.');
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        name: productForm.name.trim(),
        description: productForm.description.trim(),
        category: productForm.category.trim(),
        image: productForm.image?.trim() || 'https://res.cloudinary.com/demo/image/upload/v1571218039/sample.jpg',
        price: Number(productForm.price),
        countInStock: Number(productForm.countInStock),
      };

      if (editingProductId) {
        await axiosInstance.put(`/products/${editingProductId}`, payload);
        toast.success('Product updated successfully! ✅');
      } else {
        await axiosInstance.post('/products', payload);
        toast.success('Product created successfully! 🎉');
      }

      setProductForm(emptyProductForm);
      setEditingProductId(null);
      fetchProducts();
    } catch (error) {
      console.error('Save Product Error:', error);
      const errMsg = error.response?.data?.message || 'Failed to save product';
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProductId(product._id);
    setProductForm({
      name: product.name || '',
      price: product.price || '',
      description: product.description || '',
      image: product.image || '',
      category: product.category || '',
      countInStock: product.countInStock || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await axiosInstance.delete(`/products/${productId}`);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete product');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-600/10 rounded-2xl text-indigo-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Admin Control Center</h1>
            <p className="text-slate-400 text-sm">Manage orders, sales analytics and product catalog</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold rounded-full">
          ADMIN ACCESS ACTIVE
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="card-dark p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase">Total Revenue</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-1">₹{totalRevenue.toFixed(2)}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="card-dark p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase">Total Orders</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-1">{orders.length}</h3>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="card-dark p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase">Delivered Orders</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-1">{deliveredOrders}</h3>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="card-dark p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase">Cancelled Orders</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-1">{cancelledOrders}</h3>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
            <Trash2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 card-dark rounded-2xl border border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-lg font-bold text-slate-100">Recent Customer Orders</h2>
          </div>

          {orders.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No customer orders available to display yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900/80 text-xs uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {orders.map((o) => (
                    <tr key={o._id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-100">{o._id}</td>
                      <td className="px-6 py-4 text-slate-400">{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td className="px-6 py-4 text-indigo-400 font-bold">₹{o.totalPrice}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {o.isPaid ? 'Paid' : 'Pending'} ({o.paymentMethod || 'Online'})
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <select
                            value={o.status || 'Pending'}
                            onChange={(e) => handleStatusChange(o._id, e.target.value)}
                            className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:border-indigo-500 focus:outline-none"
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            (o.status || '').toLowerCase() === 'cancelled'
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          }`}>
                            {o.status || 'Pending'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-dark rounded-2xl border border-slate-800 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-400" />
              {editingProductId ? 'Edit Product' : 'Add New Product'}
            </h2>
          </div>

          <form onSubmit={handleProductSubmit} className="space-y-4">
            <input
              className="input-field w-full text-sm"
              placeholder="Product name"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              required
            />
            <input
              className="input-field w-full text-sm"
              placeholder="Price"
              type="number"
              value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
              required
            />
            <input
              className="input-field w-full text-sm"
              placeholder="Category"
              value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
              required
            />
            <input
              className="input-field w-full text-sm"
              placeholder="Stock"
              type="number"
              value={productForm.countInStock}
              onChange={(e) => setProductForm({ ...productForm, countInStock: e.target.value })}
              required
            />
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400">Product Image (URL or Upload)</label>
              <div className="flex gap-2 items-center">
                <input
                  className="input-field flex-1 text-sm"
                  placeholder="https://example.com/image.jpg"
                  value={productForm.image}
                  onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 inline-flex items-center gap-1.5 transition-colors">
                  <Plus className="w-3.5 h-3.5 text-indigo-400" />
                  {isUploading ? 'Uploading to Cloudinary...' : 'Upload Image File'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
                {productForm.image && (
                  <span className="text-xs text-emerald-400 truncate max-w-[200px]">
                    Image ready
                  </span>
                )}
              </div>
              {productForm.image && (
                <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-slate-700">
                  <img src={productForm.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <textarea
              className="input-field w-full text-sm min-h-[100px]"
              placeholder="Description"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              required
            />

            <button type="submit" disabled={isLoading || isUploading} className="btn-primary w-full py-3 text-sm font-semibold rounded-xl">
              {isLoading ? 'Saving Product...' : editingProductId ? 'Update Product' : 'Create Product'}
            </button>

            {editingProductId && (
              <button
                type="button"
                onClick={() => {
                  setEditingProductId(null);
                  setProductForm(emptyProductForm);
                }}
                className="w-full text-sm text-slate-300 border border-slate-700 rounded-xl py-2.5 hover:bg-slate-800"
              >
                Cancel Edit
              </button>
            )}
          </form>
        </div>
      </div>

      <div className="card-dark rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-lg font-bold text-slate-100">Product Catalog</h2>
        </div>

        <div className="divide-y divide-slate-800">
          {products.map((product) => (
            <div key={product._id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4">
              <div className="flex items-center gap-4">
                <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded-xl border border-slate-700" />
                <div>
                  <p className="font-semibold text-slate-100">{product.name}</p>
                  <p className="text-xs text-slate-400">{product.category}</p>
                  <p className="text-xs text-indigo-400 font-semibold">₹{product.price}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => handleEditProduct(product)} className="px-3 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleDeleteProduct(product._id)} className="px-3 py-2 rounded-xl bg-red-500/10 text-red-400 text-xs font-semibold flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;