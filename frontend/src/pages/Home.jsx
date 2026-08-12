import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { addToCart } from '../features/cart/cartSlice';
import { fetchProducts } from '../features/products/productSlice';
import toast from 'react-hot-toast';

// Dummy products agar backend response delay kar raha ho
const fallbackProducts = [
  {
    _id: '6888df1e0f1b2a5e4d0f2d91',
    name: 'Wireless Noise Cancelling Headphones',
    price: 299,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
    description: 'High-quality sound with active noise cancellation.',
    countInStock: 10,
  },
  {
    _id: '6888df1e0f1b2a5e4d0f2d92',
    name: 'Smart Watch Series 7',
    price: 199,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
    description: 'Track your fitness, heart rate, and notifications.',
    countInStock: 5,
  },
  {
    _id: '6888df1e0f1b2a5e4d0f2d93',
    name: 'Mechanical Gaming Keyboard',
    price: 149,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',
    description: 'RGB Backlit mechanical switches for ultimate gaming.',
    countInStock: 8,
  },
];

const Home = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const productState = useSelector((state) => state.products?.products || state.products?.items || []);
  const productsList = productState.length > 0 ? productState : fallbackProducts;

  const handleAddToCart = (product) => {
    dispatch(addToCart({ ...product, qty: 1 }));
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">
      {/* Hero Section */}
      <div className="card-dark p-8 md:p-12 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 text-left relative overflow-hidden">
        <div className="max-w-xl space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            ✨ NEXT-GEN SHOPPING
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-100 leading-tight">
            Discover Tech & Gear in Dark Style.
          </h1>
          <p className="text-slate-400 text-sm md:text-base">
            Explore curated items with instant delivery, secure checkout, and full dark-theme experience.
          </p>
        </div>
      </div>

      {/* Featured Products Header */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Featured Products</h2>
            <p className="text-slate-400 text-sm">Explore top items in our collection</p>
          </div>
          <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs font-semibold rounded-full border border-slate-700">
            {productsList.length} Products
          </span>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {productsList.map((product) => (
            <div
              key={product._id}
              className="card-dark rounded-2xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-48 object-cover bg-slate-800"
                />
                <div className="p-5 space-y-2">
                  <h3 className="font-bold text-slate-100 text-base line-clamp-1">{product.name}</h3>
                  <p className="text-slate-400 text-xs line-clamp-2">{product.description}</p>
                  <p className="text-xl font-bold text-indigo-400 pt-2">₹{product.price}</p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  onClick={() => handleAddToCart(product)}
                  className="btn-primary w-full py-2.5 text-xs font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;