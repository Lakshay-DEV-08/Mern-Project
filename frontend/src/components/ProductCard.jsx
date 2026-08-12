import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';

const ProductCard = ({ product }) => {
  return (
    <div className="card-dark group flex flex-col justify-between hover:border-indigo-500/50 transition-all duration-300">
      <div>
        <div className="relative overflow-hidden aspect-square bg-gray-900">
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/300'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className="absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-900/80 text-indigo-400 border border-indigo-500/30 backdrop-blur-md">
            {product.category}
          </span>
        </div>

        <div className="p-4 space-y-2">
          <h3 className="font-semibold text-gray-100 text-lg truncate group-hover:text-indigo-400 transition-colors">
            {product.title}
          </h3>
          <p className="text-gray-400 text-xs line-clamp-2">{product.description}</p>
        </div>
      </div>

      <div className="p-4 pt-0 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-gray-100">₹{product.price}</span>
          <div className="flex items-center gap-1 text-amber-400 text-xs">
            <Star className="h-4 w-4 fill-amber-400" />
            <span>4.5</span>
          </div>
        </div>

        <Link to={`/product/${product._id}`} className="btn-primary w-full text-sm py-2">
          <ShoppingCart className="h-4 w-4" /> View Details
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;