# MERN Store

A full-stack ecommerce application built with the MERN stack, designed for modern online shopping with secure authentication, product management, cart flow, order tracking, and an admin dashboard.

This project includes both the backend API and a React + Vite frontend, making it suitable for learning, portfolio work, or as a base for a production-ready ecommerce product.

## Overview

MERN Store is a complete shopping platform that allows users to:

- browse products
- add products to cart
- manage shipping details
- place orders
- track their order history
- cancel orders
- download invoice PDFs

Admin users can:

- manage product catalog
- create, update, and delete products
- view all customer orders
- update order status
- monitor revenue and sales metrics

## Tech Stack

### Frontend
- React 19
- Vite
- Redux Toolkit
- React Router DOM
- Axios
- Framer Motion
- Tailwind CSS
- Lucide React
- React Hot Toast
- jsPDF + jsPDF AutoTable
- Stripe React integration

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Cookie-based auth
- Express Rate Limiting
- CORS
- Helmet
- Cloudinary integration
- Stripe payment support

## Key Features

### 1. User Authentication
- User registration and login
- JWT token-based authentication
- Secure cookie handling
- Protected routes for authenticated users
- Admin-only access control

What it does:
- prevents unauthorized access to private pages and APIs
- separates customer and admin functionality
- keeps session management secure and efficient

### 2. Product Catalog
- Fetch all products from MongoDB
- View individual product details
- Product card layout for storefront display
- Admin product creation, editing, and deletion

What it does:
- gives customers a clear shopping experience
- makes product management easy for admin users
- supports inventory-based product flow

### 3. Shopping Cart and Checkout
- add/remove items from cart
- update product quantity
- store cart in local storage
- shipping address form
- payment method selection
- order placement flow

What it does:
- simplifies the buyer journey from cart to purchase
- keeps checkout logic organized and user-friendly
- supports common ecommerce purchase flows

### 4. Order Management
- create orders after checkout
- view current and past orders
- cancel orders
- admin updates order status
- support for invoice generation

What it does:
- gives customers visibility into their purchases
- enables operational workflow for store administrators
- helps track fulfillment stages like Pending, Processing, Shipped, Delivered, and Cancelled

### 5. Admin Dashboard
- total revenue summary
- total order count
- delivered order count
- cancelled order count
- product management form
- order status change controls

What it does:
- centralizes store administration into one dashboard
- supports business monitoring and operational control
- reduces manual work for product and order handling

### 6. Invoice Generation
- customer can download invoice as PDF
- includes order totals and item breakdown

What it does:
- improves post-purchase experience
- provides a professional receipt for customers

### 7. Security and Performance
- JWT-based route protection
- admin authorization checks
- rate limiting
- CORS configuration
- MongoDB connection management
- Cloudinary upload support for images

What it does:
- reduces abuse and high-traffic attacks
- protects restricted endpoints
- improves reliability of the application

## Project Structure

```bash
MERN-Project/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   └── productController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Coupon.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── productModel.js
│   │   ├── User.js
│   │   └── userModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   ├── utils/
│   │   ├── cloudinaryUpload.js
│   │   └── generateTokens.js
│   ├── .env
│   ├── package.json
│   ├── server.js
│   ├── verify-flows.js
│   └── verify-order-flows.js
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
├── .gitignore
├── README.md
└── package.json
```

## Installation Guide

### Prerequisites

Before running the project, make sure you have:

- Node.js installed
- MongoDB running locally or a MongoDB Atlas cluster
- npm or yarn installed
- Git installed

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd MERN-Project
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the `backend` folder with the following values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_ACCESS_SECRET=your_access_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
CLIENT_URL=http://localhost:5173
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

> Replace the sample values with your own working credentials.

### Step 5: Start the Backend

```bash
cd backend
npm run dev
```

The backend will run on:

```bash
http://localhost:5000
```

### Step 6: Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend will run on:

```bash
http://localhost:5173
```

## Running the Application

Once both servers are running:

1. Open the frontend in your browser.
2. Register a new account or log in.
3. Browse products and add items to the cart.
4. Proceed to checkout and place the order.
5. Access the My Orders page to view order details and download invoices.
6. Log in as an admin to access product and order management.

## Admin Access

This project supports admin roles. To access the admin dashboard:

- either create a user with admin privileges in the database
- or update an existing user document with `role: "admin"` or `isAdmin: true`

Then log in to the app and access the admin route from the navbar.

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/profile`
- `GET /api/auth/check`

### Products
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (Admin)
- `PUT /api/products/:id` (Admin)
- `DELETE /api/products/:id` (Admin)

### Orders
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/myorders`
- `PATCH /api/orders/:id/status` (Admin)
- `DELETE /api/orders/:id`

## Notes

- The application uses localStorage for cart persistence on the frontend.
- JWT tokens are set as cookies for authentication.
- Cloudinary is included to support image uploads and media management.
- Stripe packages are present in the project for future checkout/payment integration.
- The app is structured in a way that can be easily extended with additional ecommerce features such as coupons, reviews, search, filtering, and payment gateways.

## Future Enhancements

Potential improvements for this project include:

- product search and filtering
- category-based browsing
- wishlist/favorites
- coupon and discount logic
- real Stripe checkout integration
- user profile management
- review and rating system
- admin analytics charts
- deployment to Vercel/Render/Netlify

## License

This project is provided for educational and portfolio purposes. You may use, modify, and extend it according to your project requirements.

## Contact

For questions or support, feel free to reach out through the project repository or your preferred communication channel.

## Summary

MERN Store is a practical ecommerce project that combines a secure backend, modern frontend, and real shopping workflows. It covers the essentials of a production-ready online store and serves as a strong base for further feature development and deployment.
