import Order from '../models/Order.js';

const normalizeOrderItems = (orderItems = []) =>
  orderItems.map((item = {}) => {
    const productId = item.product || item._id || item.productId || item.id || '';
    const qty = Number(item.qty ?? item.quantity ?? 1);
    const price = Number(item.price ?? 0);

    return {
      name: item.name || 'Unnamed Product',
      qty: Number.isFinite(qty) ? qty : 1,
      image: item.image || 'https://via.placeholder.com/150',
      price: Number.isFinite(price) ? price : 0,
      product: productId,
    };
  });

const normalizeShippingAddress = (shippingAddress = {}) => ({
  address: shippingAddress.address || shippingAddress.street || '',
  city: shippingAddress.city || '',
  postalCode: shippingAddress.postalCode || shippingAddress.zipCode || '',
  country: shippingAddress.country || '',
});

const VALID_ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const calculateOrderTotals = (orderItems = [], providedTotalPrice = 0) => {
  const subtotal = orderItems.reduce((sum, item) => {
    const qty = Number(item?.qty ?? 1);
    const price = Number(item?.price ?? 0);
    return sum + qty * price;
  }, 0);

  const shippingCharge = subtotal > 1000 ? 0 : 50;
  const gstRate = 0.18;
  const gstAmount = Number((subtotal * gstRate).toFixed(2));
  const finalAmount = Number(
    (Number(providedTotalPrice) > 0 ? Number(providedTotalPrice) : subtotal + shippingCharge + gstAmount).toFixed(2)
  );

  return {
    subtotal: Number(subtotal.toFixed(2)),
    gstRate,
    gstAmount,
    shippingCharge: Number(shippingCharge.toFixed(2)),
    discountAmount: 0,
    finalAmount,
    totalPrice: finalAmount,
  };
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, totalPrice } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const formattedOrderItems = normalizeOrderItems(orderItems);
    const normalizedAddress = normalizeShippingAddress(shippingAddress);
    const totals = calculateOrderTotals(formattedOrderItems, totalPrice);

    if (!normalizedAddress.address || !normalizedAddress.city || !normalizedAddress.country || !normalizedAddress.postalCode) {
      return res.status(400).json({ message: 'Shipping address is incomplete' });
    }

    const order = new Order({
      orderItems: formattedOrderItems,
      user: req.user._id,
      shippingAddress: normalizedAddress,
      paymentMethod: paymentMethod || 'Card',
      totalPrice: totals.totalPrice,
      subtotal: totals.subtotal,
      gstRate: totals.gstRate,
      gstAmount: totals.gstAmount,
      shippingCharge: totals.shippingCharge,
      discountAmount: totals.discountAmount,
      finalAmount: totals.finalAmount,
      status: 'Pending',
      isPaid: true,
      isDelivered: false,
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error('Order save error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get all orders for admin
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
      status: { $ne: 'Cancelled' },
    }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    const isAdminUser = Boolean(req.user?.isAdmin || req.user?.role === 'admin' || req.user?.isAdminUser?.());
    if (!isAdminUser) {
      return res.status(403).json({ message: 'Not authorized as an admin' });
    }

    const normalizedStatus = String(status || '').trim();
    if (!VALID_ORDER_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = normalizedStatus;
    order.isDelivered = normalizedStatus.toLowerCase() === 'delivered';

    if (normalizedStatus.toLowerCase() === 'cancelled') {
      order.isDelivered = false;
    }

    await order.save();

    res.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Cancel order
// @route   DELETE /api/orders/:id
// @access  Private
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isOwner = req.user && order.user && order.user.toString() === req.user._id.toString();
    const isAdminUser = Boolean(req.user?.isAdmin || req.user?.role === 'admin' || req.user?.isAdminUser?.());

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.json({ message: 'Order cancelled and removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};