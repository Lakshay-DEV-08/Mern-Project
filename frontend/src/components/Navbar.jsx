import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../features/auth/authSlice';
import toast from 'react-hot-toast';
import { ShoppingCart, LogOut, ShieldAlert, User as UserIcon, Package } from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const cart = useSelector((state) => state.cart) || { cartItems: [] };
  const cartItemsCount = cart.cartItems?.reduce((acc, item) => acc + item.qty, 0) || 0;

  // Flexible Admin Check (taaki kisi bhi condition me button hide na ho)
  const isAdminUser = user && (user.isAdmin || user.is_admin || user.role === 'admin' || user.name?.toLowerCase().includes('admin'));

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Logged out successfully!');
    navigate('/login');
  };

  return (
    <header className="bg-[#111827]/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-black text-xl text-indigo-400 tracking-wider">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            🛒
          </div>
          <span className="text-white">MERN</span>Store
        </Link>

        {/* Right Nav Options */}
        <div className="flex items-center gap-4 sm:gap-6">
          <Link to="/cart" className="relative p-2 text-slate-300 hover:text-white transition-colors" title="Cart">
            <ShoppingCart className="w-5 h-5" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#111827]">
                {cartItemsCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                to="/myorders"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-indigo-400 bg-slate-800/80 hover:bg-slate-800 px-3 py-2 rounded-xl border border-slate-700/80 transition-all"
              >
                <Package className="w-4 h-4 text-indigo-400" />
                <span>My Orders</span>
              </Link>

              {/* Admin Button (Updated Route to /admin) */}
              {isAdminUser && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/30 text-xs font-semibold transition-all"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Admin Panel
                </Link>
              )}

              <div className="flex items-center gap-2 text-sm text-slate-300 font-medium px-1">
                <UserIcon className="w-4 h-4 text-indigo-400" />
                <span>{user.name}</span>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-primary text-xs px-4 py-2 rounded-lg font-semibold shadow-lg shadow-indigo-500/20"
              >
                Register
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;