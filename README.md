# A₹Pay Payment Gateway Simulation — Final User-Based Demo

Frontend-only final-year semester project.

## Customer flow
Register → Login → Category → Product → Product Details → Cart → Checkout → Payment Request → Payment Method → UPI/Card → OTP → Gateway Processing → Order Successful → Receipt → My Orders.

## UPI demo
UPI supports PhonePe, Paytm, Google Pay and BHIM selection, QR display/demo scanner and UPI ID input. No real payment is processed.

## Admin/Merchant flow
Dashboard Login → Live Dashboard → Transaction History → Analytics → Settlement.

Demo admin credentials: `merchant@apay.test` / `123456`

Demo customer OTP: `123456`

All customer accounts, cart, orders and transactions use browser localStorage. Product data is loaded from `data/products.json`. Run with VS Code Live Server.

## Final Fixes Applied — July 2026

This final build includes:
- Consistent A₹Pay header/footer navigation on store, checkout and gateway pages.
- Cart controls on index, products and product-detail pages using one shared localStorage cart.
- Customer registration/login protection before adding products and checkout.
- UPI payment method UI with PhonePe, Paytm, Google Pay and BHIM options, separate demo QR panels, and UPI ID mode.
- Animated gateway verification stages shown one-by-one.
- Animated payment-success confirmation and delayed order-confirmation popup.
- Detailed receipt with transaction ID, order ID, customer/user, payment method, address, date/time and purchased items.
- Receipt actions for Continue Shopping, Order Status and Browse Products.
- Successful transactions automatically create order history and clear the cart.
- Merchant/admin dashboard reads the same browser transaction history and shows IDs, customer, user ID, amount, payment method, status and date/time.
- Responsive layout improvements for desktop, tablet and mobile.

### Demo credentials
Customer: Register a new account from the store.
Merchant/Admin: `merchant@apay.test` / `123456`
Demo OTP: `123456`

This remains a browser-only academic simulation. No real payment, UPI, bank, camera, delivery or settlement network is contacted.

## Verification Notes — Final Build
- Product cards on the home page now use the same shared cart controls as the Products page.
- Add, increment, decrement and remove actions remain synchronized with Product Details and Cart.
- Payment-method QR panels are separated by PhonePe, Paytm, Google Pay and BHIM; the scanner is a visual simulation only.
- Gateway processing deliberately reveals each verification stage sequentially before the success confirmation and order popup.
- Merchant transaction tables include transaction ID, order ID, user ID, customer, amount, payment method, status and date/time.


## Final Demo Workflow

Register → Login → Browse Categories → Product → Add to Cart → Product Details → Cart → Checkout → Payment Method → UPI App / Demo QR / UPI ID → OTP → Step-by-step Gateway Verification → Payment Success → Order Confirmation → Receipt → Orders → Merchant Dashboard.

All payments, QR codes, OTP, transactions and settlement are browser-only academic simulations using localStorage and dummy JSON data. No real money or banking network is connected.
