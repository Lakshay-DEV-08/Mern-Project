import Cart from '../models/Cart.js';
import Product from '../models/productModel.js';

// @desc    Get User Cart
// @route   GET /api/cart
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('cartItems.product', 'name price images stock');
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, cartItems: [], totalAmount: 0 });
    }
    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart or update quantity
// @route   POST /api/cart
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: 'Requested quantity exceeds stock' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, cartItems: [] });
    }

    const itemIndex = cart.cartItems.findIndex((item) => item.product.toString() === productId);

    if (itemIndex > 0 || itemIndex === 0) {
      cart.cartItems[itemIndex].quantity = quantity;
      cart.cartItems[itemIndex].price = product.discountPrice > 0 ? product.discountPrice : product.price;
    } else {
      cart.cartItems.push({
        product: productId,
        quantity,
        price: product.discountPrice > 0 ? product.discountPrice : product.price,
      });
    }

    cart.totalAmount = cart.cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    await cart.save();

    res.status(200).json({ success: true, message: 'Cart updated successfully', cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
export const removeFromCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.cartItems = cart.cartItems.filter((item) => item.product.toString() !== req.params.productId);
    cart.totalAmount = cart.cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    await cart.save();
    res.status(200).json({ success: true, message: 'Item removed from cart', cart });
  } catch (error) {
    next(error);
  }
};