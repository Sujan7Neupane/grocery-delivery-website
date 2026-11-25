# GROSDOOR

A simple grocery delivery platform, like a small version of Instacart or Blinkit. Admins manage products and orders. Delivery riders drop the orders off.

![grosdoor banner](/screenshots/home.png)

## Screenshots

| Home                           | Products                               | Product Details                                      |
| ------------------------------ | -------------------------------------- | ---------------------------------------------------- |
| ![Home](/screenshots/home.png) | ![Products](/screenshots/products.png) | ![Product Details](/screenshots/product-details.png) |

### Dashboards

| Delivery Person Dashboard                                | Admin                                      |
| -------------------------------------------------------- | ------------------------------------------ |
| ![Delivery Person Dashboard](/screenshots/delivery_.png) | ![Admin Dashboard](/screenshots/admin.png) |

## What can each user do?

**Delivery Rider**
- Log in
- See assigned orders
- Update delivery status (Picked Up, On the Way, Delivered)

**Admin**
- Add, edit, and delete products and categories
- Manage stock
- View all orders and assign riders
- Update order status (Placed, Packed, Out for Delivery, Delivered, Cancelled)
- Disable or delete users

## Tech Stack

- **Framework:** Next.js (React), frontend and backend in one app
- **Styling:** Tailwind CSS
- **API:** Next.js Route Handlers 
- **Database:** MongoDB (Mongoose)
- **Login:** JWT + cookies
- **File uploads:** Cloudinary

## Main Data (MongoDB)

- **User**: name, email, password, role, address, isActive
- **Category**: name, image
- **Product**: name, description, price, image, stock, unit, category
- **Cart**: user, items (product, quantity)
- **Order**: user, items, address, totalPrice, paymentMethod, status, rider

## Folder Structure

```
grosdoor/
├── src/
│   ├── app/          (pages and API routes)
│   ├── components/   (reusable UI)
│   ├── models/       (Mongoose models)
│   ├── lib/          (database, auth, helpers)
│   └── screenshots/  (images used in this README)
└── public/           (static files)
```

## How to Run

```bash
# Get the code
git clone https://github.com/Sujan7Neupane/grocery-delivery-website.git
cd grocery-delivery-website

# Install and start (frontend and backend run together)
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Environment Variables

Create a `.env` file in the project root:

```
MONGODB_URL=''
DB_NAME=""
AUTH_SECRET=""

GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

ESEWA_PRODUCT_CODE="EPAYTEST"
ESEWA_SECRET_KEY="8gBm/:&EnhH.1/q"
ESEWA_PAYMENT_URL="https://rc-epay.esewa.com.np/api/epay/main/v2/form"
APP_URL="http://localhost:3000"

NEXT_BASE_URL=http://localhost:3000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000

SOCKET_SERVER_URL=http://localhost:4000

GEMINI_API_KEY=

SMTP_USER=""
SMTP_PASS=""

SEED_ADMIN_NAME=""
SEED_ADMIN_EMAIL=""
SEED_ADMIN_PASSWORD=""
```

## Plan

1. Project setup
2. Login and register
3. User profile and addresses
4. Categories and products
5. Product search, filters, and pagination
6. Cart
7. Orders and checkout
8. Rider delivery flow
9. Admin tools
10. Dashboards
11. Online payments
12. Live map tracking
13. AI recommendations
14. Real-time chat between customer and rider

## Future Improvements

1. Ratings and reviews
2. Discount codes
3. Delivery time slots
4. Email and SMS notifications
5. Multiple stores
6. Refunds
7. Multi-language support
8. A mobile app
9. Docker and CI/CD