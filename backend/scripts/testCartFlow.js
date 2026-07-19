const axios = require('axios');

const BASE = process.env.BASE_URL || 'http://localhost:5000';

async function ensureUser(email, name, password) {
  try {
    const reg = await axios.post(`${BASE}/api/auth/register`, { name, email, password });
    return reg.data.token;
  } catch (err) {
    // if user exists, try login
    if (err.response && err.response.status === 400) {
      const login = await axios.post(`${BASE}/api/auth/login`, { email, password });
      return login.data.token;
    }
    throw err;
  }
}

async function addItem(token, item) {
  const res = await axios.post(`${BASE}/api/cart/add`, item, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

async function getCart(token) {
  const res = await axios.get(`${BASE}/api/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

async function run() {
  try {
    console.log('Ensuring users...');
    const token1 = await ensureUser('gkumar006@example.com', 'gkumar006', 'password1');
    const token2 = await ensureUser('goutamkumardhn@example.com', 'goutamkumardhn', 'password2');

    console.log('Adding items for gkumar006 (3 items)...');
    await addItem(token1, { productId: 101, name: 'Item A', price: 10, quantity: 1 });
    await addItem(token1, { productId: 102, name: 'Item B', price: 20, quantity: 1 });
    await addItem(token1, { productId: 103, name: 'Item C', price: 30, quantity: 1 });

    console.log('Adding 1 item for goutamkumardhn...');
    await addItem(token2, { productId: 201, name: 'Item X', price: 15, quantity: 1 });

    const cart1 = await getCart(token1);
    const cart2 = await getCart(token2);

    console.log('gkumar006 cart items count:', (cart1.items || []).length);
    console.log('goutamkumardhn cart items count:', (cart2.items || []).length);

    console.log('gkumar006 cart:', JSON.stringify(cart1.items, null, 2));
    console.log('goutamkumardhn cart:', JSON.stringify(cart2.items, null, 2));

    console.log('Test flow complete. If counts match expected values, persistence works.');
  } catch (err) {
    if (err.response) console.error('Error:', err.response.status, err.response.data);
    else console.error(err);
  }
}

run();
