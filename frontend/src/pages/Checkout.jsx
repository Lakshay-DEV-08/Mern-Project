import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { clearCart } from '../features/cart/cartSlice';
import axiosInstance from '../utils/axios';
import toast from 'react-hot-toast';
import { ShoppingBag, MapPin, CreditCard } from 'lucide-react';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cart = useSelector((state) => state.cart);
  const { cartItems, shippingAddress, paymentMethod } = cart;

  const totalPrice = cartItems.reduce(
    (acc, item) => acc + item.qty * item.price,
    0
  );

  const placeOrderHandler = async () => {
    try {
      const orderData = {
        orderItems: cartItems,
        shippingAddress,
        paymentMethod,
        totalPrice,
      };

      await axiosInstance.post('/orders', orderData);
      toast.success('Order placed successfully! 🎉');
      dispatch(clearCart());
      navigate('/orders');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to place order'
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-100 flex items-center gap-2">
        <ShoppingBag /> Order Summary & Place Order
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Info */}
          <div className="p-6 bg-darkCard rounded-xl border border-darkBorder">
            <h2 className="text-xl font-bold text-gray-100 mb-2 flex items-center gap-2">
              <MapPin className="text-indigo-400" /> Shipping Address
            </h2>
            <p className="text-gray-300">
              {shippingAddress.address}, {shippingAddress.city},{' '}
              {shippingAddress.postalCode}, {shippingAddress.country}
            </p>
            <Link
              to="/shipping"
              className="text-indigo-400 text-sm hover:underline mt-2 inline-block"
            >
              Edit Address
            </Link>
          </div>

          {/* Payment Method */}
          <div className="p-6 bg-darkCard rounded-xl border border-darkBorder">
            <h2 className="text-xl font-bold text-gray-100 mb-2 flex items-center gap-2">
              <CreditCard className="text-indigo-400" /> Payment Method
            </h2>
            <p className="text-gray-300">{paymentMethod || 'Credit / Debit Card'}</p>
          </div>

          {/* Order Items */}
          <div className="p-6 bg-darkCard rounded-xl border border-darkBorder">
            <h2 className="text-xl font-bold text-gray-100 mb-4">Order Items</h2>
            {cartItems.length === 0 ? (
              <p className="text-gray-400">Your cart is empty.</p>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between border-b border-darkBorder pb-3"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 object-cover rounded-lg"
                      />
                      <div>
                        <Link
                          to={`/product/${item._id}`}
                          className="font-medium text-gray-200 hover:text-indigo-400"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-gray-400">
                          {item.qty} x ${item.price}
                        </p>
                      </div>
                    </div>
                    <p className="font-bold text-indigo-400">
                      ${(item.qty * item.price).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order Totals Box */}
        <div className="p-6 bg-darkCard rounded-xl border border-darkBorder h-fit space-y-4">
          <h2 className="text-xl font-bold text-gray-100 mb-4">Order Summary</h2>

          <div className="flex justify-between text-gray-300">
            <span>Items Subtotal:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-300">
            <span>Shipping:</span>
            <span>Free</span>
          </div>

          <div className="border-t border-darkBorder pt-4 flex justify-between text-xl font-extrabold text-indigo-400">
            <span>Total:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>

          <button
            onClick={placeOrderHandler}
            disabled={cartItems.length === 0}
            className="btn-primary w-full py-3 text-base"
          >
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;