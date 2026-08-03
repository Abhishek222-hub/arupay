window.API = {
  async products() {
    const r = await fetch(`${window.APP_ROOT || ""}data/products.json`);

    if (!r.ok) {
      throw new Error("Products unavailable");
    }

    return r.json();
  },

  async users() {
    const r = await fetch(`${window.APP_ROOT || ""}data/users.json`);

    if (!r.ok) {
      throw new Error("Users unavailable");
    }

    return r.json();
  },

  async seedTransactions() {
    const existing = Store.transactions();

    if (existing.length) {
      return normalizeTransactions(existing);
    }

    const r = await fetch(`${window.APP_ROOT || ""}data/transactions.json`);

    if (!r.ok) {
      throw new Error("Transactions unavailable");
    }

    const seeded = normalizeTransactions(await r.json());

    Store.saveTransactions(seeded);

    return seeded;
  }
};

function normalizeTransactions(list) {
  return (Array.isArray(list) ? list : [])
    .map((x, i) => {
      const d = x.date || new Date().toISOString();
      const dt = new Date(d);

      return {
        ...x,

        id: x.id || `TXN-${Date.now()}-${i}`,

        orderId:
          x.orderId ||
          `ORD-${String(i + 1).padStart(4, "0")}`,

        userId: x.userId || "DEMO-USER",

        customer: x.customer || "Demo Customer",

        email: x.email || "",

        amount: Number(x.amount || 0),

        method: x.method || "UPI",

        detail: x.detail || "",

        status: x.status || "SUCCESS",

        date: d,

        dateLabel:
          x.dateLabel ||
          (isNaN(dt)
            ? String(d)
            : dt.toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "medium"
              })),

        items: Array.isArray(x.items) ? x.items : []
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}