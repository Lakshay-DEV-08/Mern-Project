const base = 'http://localhost:5000/api';

async function req(path, method = 'GET', body = null, headers = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; }
  catch { data = text; }

  if (!response.ok) {
    throw new Error(`${method} ${path} -> ${response.status}: ${JSON.stringify(data)}`);
  }

  return data;
}

async function main() {
  const customerEmail = 'customer' + Date.now() + '@test.com';
  const customer = await req('/auth/register', 'POST', { name: 'Customer', email: customerEmail, password: '123456' });
  const customerToken = customer.token;

  const order = await req('/orders', 'POST', {
    orderItems: [{ _id: 'prod_123', name: 'Demo item', qty: 1, image: 'x', price: 99 }],
    shippingAddress: { address: 'A', city: 'B', postalCode: '123', country: 'C' },
    paymentMethod: 'PayPal',
    totalPrice: 99,
  }, { Authorization: `Bearer ${customerToken}` });

  const before = await req('/orders/myorders', 'GET', null, { Authorization: `Bearer ${customerToken}` });
  const cancelled = await req('/orders/' + order._id, 'DELETE', null, { Authorization: `Bearer ${customerToken}` });
  const after = await req('/orders/myorders', 'GET', null, { Authorization: `Bearer ${customerToken}` });
  console.log('CUSTOMER_ORDER_ID=' + order._id);
  console.log('MY_ORDERS_COUNT_BEFORE=' + before.length);
  console.log('CANCEL_MESSAGE=' + cancelled.message);
  console.log('MY_ORDERS_COUNT_AFTER=' + after.length);

  const adminEmail = 'admin' + Date.now() + '@test.com';
  const adminUser = await req('/auth/register', 'POST', { name: 'Admin', email: adminEmail, password: '123456' });
  const adminToken = adminUser.token;

  const { default: User } = await import('file://' + 'G:/Project/backend/models/userModel.js');
  const mongoose = await import('mongoose');
  await mongoose.default.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce');
  await User.findOneAndUpdate({ email: adminEmail }, { $set: { isAdmin: true, role: 'admin' } }, { upsert: true, new: true, setDefaultsOnInsert: true });
  await mongoose.default.disconnect();

  const adminLogin = await req('/auth/login', 'POST', { email: adminEmail, password: '123456' });
  const adminToken2 = adminLogin.token;
  const adminOrders = await req('/orders', 'GET', null, { Authorization: `Bearer ${adminToken2}` });
  const product = await req('/products', 'POST', {
    name: 'Test Product',
    price: 499,
    description: 'Side-check',
    image: 'https://example.com/test.jpg',
    category: 'Test',
    countInStock: 10,
  }, { Authorization: `Bearer ${adminToken2}` });
  const updated = await req('/products/' + product._id, 'PUT', {
    name: 'Updated Product',
    price: 549,
    description: 'Updated',
    image: 'https://example.com/test.jpg',
    category: 'Test',
    countInStock: 5,
  }, { Authorization: `Bearer ${adminToken2}` });
  const deleted = await req('/products/' + product._id, 'DELETE', null, { Authorization: `Bearer ${adminToken2}` });

  console.log('ADMIN_ORDERS_COUNT=' + adminOrders.length);
  console.log('PRODUCT_ID=' + product._id);
  console.log('UPDATED_PRODUCT=' + updated.name);
  console.log('DELETE_PRODUCT_MESSAGE=' + deleted.message);
}

main().catch((error) => {
  console.error('VERIFY_FAILED');
  console.error(error.message);
  process.exit(1);
});
