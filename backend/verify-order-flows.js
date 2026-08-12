const base = 'http://localhost:5000/api';

async function req(path, method = 'GET', body = null, headers = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; }
  catch { data = text; }

  if (!res.ok) {
    throw new Error(path + ' -> ' + res.status + ' ' + JSON.stringify(data));
  }

  return data;
}

(async () => {
  const customerEmail = 'customer' + Date.now() + '@test.com';
  const customer = await req('/auth/register', 'POST', { name: 'Customer', email: customerEmail, password: '123456' });
  const customerToken = customer.token;

  const order = await req('/orders', 'POST', {
    orderItems: [{ _id: 'prod_123', name: 'Demo item', qty: 1, image: 'x', price: 99 }],
    shippingAddress: { address: 'A', city: 'B', postalCode: '123', country: 'C' },
    paymentMethod: 'PayPal',
    totalPrice: 99,
  }, { Authorization: 'Bearer ' + customerToken });

  const cancelled = await req('/orders/' + order._id, 'DELETE', null, { Authorization: 'Bearer ' + customerToken });
  const myOrders = await req('/orders/myorders', 'GET', null, { Authorization: 'Bearer ' + customerToken });

  console.log('CANCEL_MESSAGE=' + cancelled.message);
  console.log('MY_ORDERS_COUNT=' + myOrders.length);

  const adminEmail = 'admin' + Date.now() + '@test.com';
  const mongoose = await import('mongoose');
  await mongoose.default.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce');
  const User = (await import('./models/userModel.js')).default;
  await User.findOneAndUpdate({ email: adminEmail }, { $set: { isAdmin: true, role: 'admin' } }, { upsert: true, new: true, setDefaultsOnInsert: true });
  await mongoose.default.disconnect();

  const adminLogin = await req('/auth/login', 'POST', { email: adminEmail, password: '123456' });
  const adminToken = adminLogin.token;
  const adminOrders = await req('/orders', 'GET', null, { Authorization: 'Bearer ' + adminToken });
  console.log('ADMIN_ORDERS_COUNT=' + adminOrders.length);
  console.log('ADMIN_STATUS=' + (adminOrders[0] ? adminOrders[0].status : 'none'));
})();
