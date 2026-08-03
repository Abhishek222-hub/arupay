function checkout() {
    return Store.get('apay_checkout', null);
}

function transactionId() {
    return 'TXN-' + Date.now().toString().slice(-10);
}

function orderId() {
    return 'ORD-' + Date.now().toString().slice(-8);
}

function createTransaction(status, method, detail) {

    const c = checkout() || {};

    // Fixed (Store.user() does not exist)
    const u = {};

    const now = new Date();

    const txn = {

        id: transactionId(),

        orderId: orderId(),

        userId: c.userId || 'GUEST',

        customer: c.customer || 'Guest',

        email: c.email || '',

        address: c.address || '',

        amount: Number(c.amount || 0),

        method: method || 'UPI',

        detail: detail || '',

        upiApp: method === 'UPI'
            ? (String(detail || '').split(' · ')[0] || '')
            : '',

        upiId: method === 'UPI'
            ? (Store.get('apay_upi_id', '') || '')
            : '',

        status,

        items: Array.isArray(c.items) ? c.items : [],

        date: now.toISOString(),

        dateLabel: now.toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'medium'
        })

    };

    const transactions = Store.transactions();

    transactions.unshift(txn);

    Store.saveTransactions(transactions);

    Store.set('apay_last_txn', txn);

    if (status === 'SUCCESS') {

        const orders = Store.get('apay_orders', []);

        orders.unshift(txn);

        Store.set('apay_orders', orders);

        Store.saveCart([]);

    }

    return txn;
}