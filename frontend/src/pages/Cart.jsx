import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart, removeFromCart, clearCartItems } from '../features/cart/cartSlice';
import { addOrder } from '../features/order/orderSlice';
import axiosInstance from '../utils/axios';
import { 
  ShoppingBag, Trash2, ArrowLeft, ArrowRight, MapPin, 
  CreditCard, CheckCircle, ShieldCheck, Building, Globe, Mail 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);

  const cartItems = useSelector((state) => state.cart?.cartItems || []);

  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('PayPal');

  // Price Calculations
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);
  const shippingPrice = itemsPrice > 500 || itemsPrice === 0 ? 0 : 50;
  const taxPrice = Number((0.18 * itemsPrice).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  const handleQtyChange = (product, qty) => {
    dispatch(addToCart({ ...product, qty: Number(qty) }));
  };

  const handleRemoveFromCart = (id) => {
    dispatch(removeFromCart(id));
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setCurrentStep(3);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    setCurrentStep(4);
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      const payload = {
        orderItems: cartItems.map((item) => ({
          ...item,
          qty: Number(item.qty),
          price: Number(item.price),
          product: item._id || item.product || item.id,
        })),
        shippingAddress: {
          address: shippingAddress.address,
          city: shippingAddress.city,
          postalCode: shippingAddress.postalCode,
          country: shippingAddress.country,
        },
        paymentMethod,
        totalPrice,
      };

      const response = await axiosInstance.post('/orders', payload);

      const newOrder = {
        _id: response.data?._id || `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: response.data?.createdAt || new Date().toISOString(),
        orderItems: cartItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
        isPaid: true,
        isDelivered: false,
        status: 'Processing',
      };

      dispatch(addOrder(newOrder));
      dispatch(clearCartItems());

      toast.success('Order placed successfully!');
      navigate('/myorders');
    } catch (error) {
      console.error('Place order error:', error);
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Steps Progress Indicator */}
      <div className="flex items-center justify-between max-w-2xl mx-auto mb-10 px-2">
        {[
          { step: 1, label: 'Cart', icon: ShoppingBag },
          { step: 2, label: 'Shipping', icon: MapPin },
          { step: 3, label: 'Payment', icon: CreditCard },
          { step: 4, label: 'Overview', icon: CheckCircle },
        ].map((item, idx) => (
          <React.Fragment key={item.step}>
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all ${
                  currentStep >= item.step
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                    : 'bg-slate-800 text-slate-500 border border-slate-700'
                }`}
              >
                <item.icon className="w-5 h-5" />
              </div>
              <span className={`text-xs font-medium ${currentStep >= item.step ? 'text-indigo-400' : 'text-slate-500'}`}>
                {item.label}
              </span>
            </div>
            {idx < 3 && (
              <div
                className={`flex-1 h-0.5 mx-2 rounded transition-all ${
                  currentStep > item.step ? 'bg-indigo-600' : 'bg-slate-800'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* STEP 1: CART ITEMS */}
      {currentStep === 1 && (
        <>
          {cartItems.length === 0 ? (
            <div className="card-dark p-12 text-center rounded-2xl border border-slate-800">
              <p className="text-slate-400 text-lg mb-6">Your cart is currently empty.</p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 btn-primary px-6 py-3 text-sm font-semibold rounded-xl"
              >
                <ArrowLeft className="w-4 h-4" /> Go Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => {
                  const productId = item._id || item.product;
                  return (
                    <div
                      key={productId}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg bg-slate-800"
                      />

                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${productId}`}
                          className="text-slate-200 font-semibold text-sm hover:text-indigo-400 truncate block"
                        >
                          {item.name}
                        </Link>
                        <p className="text-slate-400 text-xs mt-1">₹{item.price}</p>
                      </div>

                      <select
                        value={item.qty}
                        onChange={(e) => handleQtyChange(item, e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                      >
                        {[...Array(item.countInStock || 10).keys()].map((x) => (
                          <option key={x + 1} value={x + 1}>
                            {x + 1}
                          </option>
                        ))}
                      </select>

                      <p className="text-slate-200 font-bold text-sm w-20 text-right">
                        ₹{(item.qty * item.price).toFixed(2)}
                      </p>

                      <button
                        onClick={() => handleRemoveFromCart(productId)}
                        className="p-2 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="card-dark p-6 rounded-2xl border border-slate-800 h-fit space-y-6">
                <h2 className="text-lg font-bold text-slate-100 border-b border-slate-800 pb-4">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>Total Items</span>
                    <span className="text-slate-200 font-semibold">
                      {cartItems.reduce((acc, item) => acc + item.qty, 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="text-indigo-400 font-bold text-lg">
                      ₹{itemsPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setCurrentStep(2)}
                  className="btn-primary w-full py-3.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* STEP 2: SHIPPING ADDRESS */}
      {currentStep === 2 && (
        <div className="max-w-lg mx-auto card-dark p-8 shadow-2xl border border-slate-800 rounded-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-100">Shipping Address</h2>
            <p className="text-slate-400 text-sm mt-1">Where should we deliver your order?</p>
          </div>

          <form onSubmit={handleShippingSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Street Address</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  className="input-field w-full pl-10 text-sm"
                  placeholder="123 Main St"
                  value={shippingAddress.address}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">City</label>
              <div className="relative">
                <Building className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  className="input-field w-full pl-10 text-sm"
                  placeholder="Mumbai"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Postal Code</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    className="input-field w-full pl-10 text-sm"
                    placeholder="400001"
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Country</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    className="input-field w-full pl-10 text-sm"
                    placeholder="India"
                    value={shippingAddress.country}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="w-1/3 py-3 text-sm font-semibold rounded-xl border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="btn-primary w-2/3 py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 3: PAYMENT METHOD */}
      {currentStep === 3 && (
        <div className="max-w-md mx-auto card-dark p-8 shadow-2xl border border-slate-800 rounded-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-100">Payment Method</h2>
            <p className="text-slate-400 text-sm mt-1">Select your payment method</p>
          </div>

          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-900/60 cursor-pointer hover:border-indigo-500 transition-all">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="PayPal"
                  checked={paymentMethod === 'PayPal'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-slate-200 text-sm font-medium">PayPal or Credit Card</span>
              </label>

              <label className="flex items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-900/60 cursor-pointer hover:border-indigo-500 transition-all">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Stripe"
                  checked={paymentMethod === 'Stripe'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-slate-200 text-sm font-medium">Stripe / Cards</span>
              </label>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Encrypted & 100% Secure Transaction</span>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="w-1/3 py-3 text-sm font-semibold rounded-xl border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="btn-primary w-2/3 py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                Review Order <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 4: ORDER OVERVIEW */}
      {currentStep === 4 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card-dark p-6 rounded-2xl border border-slate-800">
              <h3 className="text-indigo-400 font-semibold mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Delivery Address
              </h3>
              <p className="text-slate-300 text-sm">
                {shippingAddress.address}, {shippingAddress.city}, {shippingAddress.postalCode}, {shippingAddress.country}
              </p>
            </div>

            <div className="card-dark p-6 rounded-2xl border border-slate-800">
              <h3 className="text-indigo-400 font-semibold mb-2 flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Payment Method
              </h3>
              <p className="text-slate-300 text-sm">{paymentMethod}</p>
            </div>

            <div className="card-dark p-6 rounded-2xl border border-slate-800">
              <h3 className="text-indigo-400 font-semibold mb-4 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" /> Items ({cartItems.length})
              </h3>
              <div className="space-y-3">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                    <div className="flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                      <span className="text-sm text-slate-200">{item.name}</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {item.qty} x ₹{item.price} = <span className="text-slate-200 font-bold">₹{(item.qty * item.price).toFixed(2)}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card-dark p-6 rounded-2xl border border-slate-800 h-fit space-y-4">
            <h2 className="text-lg font-bold text-slate-100 border-b border-slate-800 pb-4">Final Summary</h2>
            <div className="flex justify-between text-sm text-slate-400">
              <span>Items Subtotal</span>
              <span className="text-slate-200 font-semibold">₹{itemsPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-400">
              <span>Shipping Fee</span>
              <span className="text-slate-200 font-semibold">₹{shippingPrice}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-400">
              <span>GST / Tax (18%)</span>
              <span className="text-slate-200 font-semibold">₹{taxPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-100 font-bold border-t border-slate-800 pt-3">
              <span>Total Payable</span>
              <span className="text-indigo-400 text-lg">₹{totalPrice.toFixed(2)}</span>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setCurrentStep(3)}
                className="w-1/3 py-3 text-sm font-semibold rounded-xl border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handlePlaceOrder}
                className="btn-primary w-2/3 py-3.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                <CheckCircle className="w-4 h-4" /> Confirm & Pay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;