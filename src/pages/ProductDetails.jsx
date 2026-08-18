import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById, resetProductDetails } from '../features/products/productSlice';
import { addToCart } from '../features/cart/cartSlice';
import { ShoppingCart, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [qty, setQty] = useState(1);

  const { product, isLoading, isError, message } = useSelector(
    (state) => state.products || {}
  );

  useEffect(() => {
    dispatch(fetchProductById(id));

    return () => {
      dispatch(resetProductDetails());
    };
  }, [dispatch, id]);

  const handleAddToCart = () => {
    if (product) {
      dispatch(addToCart({ ...product, qty: Number(qty) }));
      toast.success(`${product.name} added to cart!`);
    }
  };

  if (isLoading) {
    return <div className="text-center py-20 text-gray-300">Loading product details...</div>;
  }

  if (isError) {
    return (
      <div className="text-center py-20 text-red-400">
        {message || 'Failed to load product details'}
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-400 hover:text-gray-200 mb-6"
      >
        <ArrowLeft className="w-5 h-5" /> Go Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-96 object-cover rounded-xl border border-darkBorder"
          />
        </div>

        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-100">{product.name}</h1>
          <p className="text-2xl font-extrabold text-indigo-400">${product.price}</p>
          <p className="text-gray-300 leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-4">
            <span className="text-gray-300 font-medium">Quantity:</span>
            <select
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="input-field w-24"
            >
              {[...Array(product.countInStock || 10).keys()].map((x) => (
                <option key={x + 1} value={x + 1}>
                  {x + 1}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleAddToCart}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-lg"
          >
            <ShoppingCart className="w-5 h-5" /> Add to Cart
          </button>

          <div className="border-t border-darkBorder pt-6 space-y-3 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-indigo-400" /> Fast Delivery Available
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" /> 100% Quality Guarantee
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;