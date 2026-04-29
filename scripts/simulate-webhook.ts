import fetch from 'node-fetch';

const orderId = process.argv[2];
const status = process.argv[3] || 'SUCCEEDED';
const token = process.env.XENDIT_WEBHOOK_TOKEN || 'YOUR_WEBHOOK';

if (!orderId) {
  console.error('Usage: ts-node simulate-webhook.ts <order_id> [SUCCEEDED|FAILED]');
  process.exit(1);
}

const payload = {
  event: 'payment.captured',
  data: {
    reference_id: orderId,
    status: status,
    payment_request_id: 'mock_payment_request_id'
  }
};

fetch('http://localhost:3000/webhooks/xendit', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-callback-token': token
  },
  body: JSON.stringify(payload)
})
.then(res => res.json().then(data => ({ status: res.status, data })))
.then(result => {
  console.log('Webhook response:', result);
})
.catch(err => {
  console.error('Webhook error:', err);
});
