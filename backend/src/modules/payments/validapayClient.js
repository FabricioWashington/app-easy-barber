const axios = require('axios');
const qs = require('querystring');

let tokenCache = { token: null, expiresAt: 0 };

async function getToken() {
  if (tokenCache.token && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const { data } = await axios.post(
    `${process.env.VALIDAPAY_OAUTH_URL}/auth/token`,
    qs.stringify({
      grant_type: 'client_credentials',
      client_id: process.env.VALIDAPAY_CLIENT_ID,
      client_secret: process.env.VALIDAPAY_CLIENT_SECRET,
      scope: 'pix.cob/write pix.cob/read checkouts/write checkouts/read',
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };

  return tokenCache.token;
}

async function criarPix() {
  const token = await getToken();
  const { data } = await axios.post(
    `${process.env.VALIDAPAY_BASE_URL}/v1/charges/pix`,
    { amount: parseFloat(process.env.VALIDAPAY_PLAN_AMOUNT) },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data; // { chargeId, emv }
}

async function criarCartao({ customer, card }) {
  const token = await getToken();
  const { data } = await axios.post(
    `${process.env.VALIDAPAY_BASE_URL}/v1/charges`,
    {
      paymentMethod: 'creditcard',
      customer,
      card,
      items: [{ priceId: process.env.VALIDAPAY_PRICE_ID, quantity: 1 }],
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data; // { success, customerId, paymentId }
}

async function criarBoleto({ customer }) {
  const token = await getToken();
  const { data } = await axios.post(
    `${process.env.VALIDAPAY_BASE_URL}/v1/charges`,
    {
      paymentMethod: 'boleto',
      customer,
      items: [{ priceId: process.env.VALIDAPAY_PRICE_ID, quantity: 1 }],
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
}

module.exports = { criarPix, criarCartao, criarBoleto };
