# 🛒 MERN-STORE — Full-Stack MERN E-Commerce Platform

<p align="center">
  <img src="https://images.unsplash.com/photo-1557821552-17105176677c?w=1200&auto=format&fit=crop&q=80" alt="NexusStore Banner" width="100%" style="border-radius: 12px;" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18.x%20%7C%2020.x-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-State-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux" />
</p>

---

## 📖 Table of Contents

- [🌟 Project Overview](#-project-overview)
- [✨ Key Features](#-key-features)
  - [👤 Customer Facing](#-customer-facing)
  - [🛡️ Admin Dashboard](#️-admin-dashboard)
  - [🔒 Security & Architecture](#-security--architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [📂 Project Architecture](#-project-architecture)
- [🔌 API Endpoints Reference](#-api-endpoints-reference)
- [🚀 Quickstart & Local Setup](#-quickstart--local-setup)
- [🌐 Production Deployment Guide (Render)](#-production-deployment-guide-render)
- [📄 Invoice Generation System](#-invoice-generation-system)
- [🛡️ Security Best Practices](#️-security-best-practices)
- [🤝 Contributing & License](#-contributing--license)

---

## 🌟 Project Overview

**MERN-STORE** is a modern, high-performance, full-stack **MERN** (MongoDB, Express.js, React, Node.js) e-commerce web application. Designed with speed, security, and user experience in mind, it features a **unified single-port architecture** where the Node.js backend serves both RESTful API routes and the compiled React Single Page Application (SPA), eliminating CORS complexities and providing zero-friction deployment to cloud platforms like **Render**, **Railway**, or **AWS**.

---

## ✨ Key Features

### 👤 Customer Facing
- **🛍️ Dynamic Product Catalog**: Browse products with real-time stock indicators, price badges, category filtering, and responsive grid layouts.
- **🔍 Deep Product Details**: Rich product view with high-resolution imagery, detailed descriptions, and instant add-to-cart controls.
- **🛒 Persistent Shopping Cart**: Real-time quantity adjustment, stock limit validation, and automatic subtotal/tax calculations.
- **💳 Multi-Step Checkout Flow**:
  - Shipping address collection & validation
  - Real-time tax (GST) and dynamic shipping charge calculation (Free shipping above threshold)
  - Secure payment processing via Stripe integration
- **📦 Order History & Tracking**: View order status progression (`Pending` ➔ `Processing` ➔ `Shipped` ➔ `Delivered`).
- **🧾 Instant PDF Invoice Download**: Generate and download professional, formatted PDF invoices directly in the browser using `jsPDF`.

### 🛡️ Admin Dashboard
- **📊 Business Analytics**: Real-time overview of Total Revenue, Total Orders, Delivered Shipments, and Cancelled Orders.
- **➕ Product Management**:
  - Add new products with direct image file upload to **Cloudinary** or custom image URLs.
  - In-place editing of price, description, categories, and inventory stock counts.
  - Delete products with confirmation safeguards.
- **🚚 Live Order Status Controls**: Instantly change customer order statuses with automated delivery date updates.

### 🔒 Security & Architecture
- **🔑 JWT Dual-Authentication**: Dual support for `Authorization: Bearer <token>` headers and `httpOnly` secure cookies.
- **🛡️ Role-Based Access Control (RBAC)**: Route guard middlewares restricting administrative routes.
- **⏱️ Smart Rate Limiting**: Built-in protection against DDoS and brute-force attacks via `express-rate-limit`.
- **⚡ Unified Single-Port Serving**: In production, Express hosts Vite-built static frontend assets and API endpoints simultaneously.

---

## 🛠️ Tech Stack

### **Frontend**
| Layer | Technology |
| :--- | :--- |
| **Framework** | [React 19](https://react.dev/) with [Vite](https://vitejs.dev/) |
| **State Management** | [Redux Toolkit](https://redux-toolkit.js.org/) + React Redux |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Custom Glassmorphism UI |
| **Routing** | [React Router v7](https://reactrouter.com/) |
| **Icons & Animation** | [Lucide React](https://lucide.dev/) & [Framer Motion](https://www.framer.com/motion/) |
| **HTTP Client** | [Axios](https://axios-http.com/) (with dynamic auth interceptors) |
| **PDF Generation** | [jsPDF](https://github.com/parallax/jsPDF) & [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) |
| **Notifications** | [React Hot Toast](https://react-hot-toast.com/) |

### **Backend**
| Layer | Technology |
| :--- | :--- |
| **Runtime & Server** | [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/) (ES Modules) |
| **Database** | [MongoDB Atlas](https://www.mongodb.com/atlas) with [Mongoose ODM](https://mongoosejs.com/) |
| **Authentication** | [JSON Web Tokens (JWT)](https://jwt.io/) & [Bcrypt.js](https://github.com/dcodeIO/bcrypt.js) |
| **Media Storage** | [Cloudinary SDK](https://cloudinary.com/) + [Multer](https://github.com/expressjs/multer) |
| **Payment Gateway** | [Stripe SDK](https://stripe.com/) |
| **Security** | [Helmet](https://helmetjs.github.io/), [CORS](https://github.com/expressjs/cors), [Express Rate Limit](https://github.com/express-rate-limit/express-rate-limit) |

---

## 📂 Project Architecture

```plaintext
MERN-Project/
├── config/                  # Configuration helpers
│   ├── cloudinary.js        # Cloudinary SDK credentials & setup
│   └── db.js                # MongoDB connection handler
├── controllers/             # Controller logic (Request handlers)
│   ├── authController.js    # Register, login, profile, logout
│   ├── cartController.js    # Add to cart, update qty, remove
│   ├── orderController.js   # Order creation, list, status patch, cancel
│   └── productController.js # CRUD handlers for products
├── middleware/              # Express middlewares
│   ├── authMiddleware.js    # JWT verification & admin guard
│   ├── errorMiddleware.js   # Custom 404 & global error handler
│   └── uploadMiddleware.js  # Multer memory storage filter
├── models/                  # Mongoose data schemas
│   ├── userModel.js         # User schema & password hashing
│   ├── productModel.js      # Product schema & inventory tracking
│   ├── orderModel.js        # Order schema, address & billing breakdown
│   └── Cart.js              # User cart schema
├── routes/                  # API Route declarations
│   ├── authRoutes.js        # /api/auth
│   ├── cartRoutes.js        # /api/cart
│   ├── orderRoutes.js       # /api/orders
│   ├── productRoutes.js     # /api/products
│   └── uploadRoutes.js      # /api/upload (Cloudinary)
├── src/                     # React Frontend Source Code
│   ├── app/                 # Redux Store configuration
│   ├── components/          # Reusable UI (Navbar, Route Guards, Cards)
│   ├── features/            # Redux Slices (auth, products, cart, order)
│   ├── pages/               # Views (Home, Cart, Checkout, Admin, Orders)
│   ├── utils/               # Axios instance & PDF Invoice Generator
│   ├── App.jsx              # Main React App & Route table
│   ├── main.jsx             # React DOM entry point
│   └── index.css            # Tailwind styles & theme variables
├── public/                  # Static public assets
├── dist/                    # Production built frontend bundle (Vite)
├── server.js                # Main Express server & SPA handler
├── vite.config.js           # Vite configuration & dev proxy
└── package.json             # Root dependencies & unified scripts
```

---

## 🔌 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & get 30-day token |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookies |
| `GET` | `/api/auth/profile` | Private | Get currently logged-in user profile |

### 📦 Products (`/api/products`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | Fetch all products list |
| `GET` | `/api/products/:id` | Public | Fetch single product by ID |
| `POST` | `/api/products` | Admin | Create a new product |
| `PUT` | `/api/products/:id` | Admin | Update product details |
| `DELETE`| `/api/products/:id` | Admin | Delete a product |

### 🛒 Cart & Upload (`/api/cart`, `/api/upload`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Private | Get user's active cart |
| `POST` | `/api/cart` | Private | Add product or update item quantity |
| `DELETE`| `/api/cart/:productId`| Private | Remove item from cart |
| `POST` | `/api/upload` | Admin | Upload image to Cloudinary (multipart/form-data) |

### 🧾 Orders (`/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Private | Place a new customer order |
| `GET` | `/api/orders/myorders` | Private | Get all orders of logged-in user |
| `GET` | `/api/orders` | Admin | Get all system orders |
| `PATCH`| `/api/orders/:id/status`| Admin | Update order delivery status |
| `DELETE`| `/api/orders/:id` | Private/Admin | Cancel customer order |

---

## 🚀 Quickstart & Local Setup

### 1️⃣ Prerequisites
- **Node.js**: v18.x or v20.x installed
- **MongoDB**: A free MongoDB Atlas cluster or local MongoDB instance

### 2️⃣ Clone & Install
```bash
# Clone the repository
git clone https://github.com/your-username/mern-ecommerce.git
cd mern-ecommerce

# Install dependencies
npm install
```

### 3️⃣ Environment Variables Configuration
Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database Connection
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority

# JWT Authentication Secrets
JWT_ACCESS_SECRET=your_jwt_access_secret_key_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_here

# Cloudinary (Image Uploads)
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

# Stripe Payment Gateway (Optional)
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_key
```

### 4️⃣ Running the Application

#### 🛠️ Development Mode (Hot Reloading for Frontend & Backend):
```bash
npm run dev
```
- Frontend UI: `http://localhost:5173`
- Backend API: `http://localhost:5000`

#### 📦 Single-Port Production Mode (Testing local Render build):
```bash
# Step 1: Build Vite bundle
npm run build

# Step 2: Start unified server
npm start
```
- Open `http://localhost:5000` (Frontend & Backend run simultaneously on port 5000).

---

## 🌐 Production Deployment Guide (Render)

Deploying this project to [Render](https://render.com/) is straightforward due to the single-port design:

1. **Push your code to GitHub / GitLab**.
2. **Log in to Render** and click **New + ➔ Web Service**.
3. **Connect your repository** and configure the service:
   - **Name**: `mern-store` (or your preferred name)
   - **Environment**: `Node`
   - **Region**: Closest to your users (e.g., *Singapore / Frankfurt / Oregon*)
   - **Branch**: `main`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
4. **Add Environment Variables** under the **Environment** tab:
   - `NODE_ENV`: `production`
   - `MONGO_URI`: `mongodb+srv://...`
   - `JWT_ACCESS_SECRET`: `your_random_secret_string`
   - `JWT_REFRESH_SECRET`: `your_random_secret_string`
   - `CLOUD_NAME`: `your_cloudinary_cloud_name`
   - `CLOUD_API_KEY`: `your_cloudinary_api_key`
   - `CLOUD_API_SECRET`: `your_cloudinary_api_secret`
   *(Render automatically assigns the `PORT` variable)*
5. Click **Create Web Service**. Your full-stack store will go live in a few minutes!

---

## 📄 Invoice Generation System

The platform includes a client-side PDF billing invoice engine:
- Built with **`jsPDF`** and **`jspdf-autotable`**.
- Automatically populates:
  - Unique Order ID, Invoice Date, Customer Details & Shipping Address
  - Product line items, quantities, and per-item pricing
  - Tax (GST 18%), Shipping Charge calculations, and Total Amount Due
  - Professional tabular format with brand styling
- Generates downloadable `invoice_<order_id>.pdf` directly without consuming server processing bandwidth.

---

## 🛡️ Security Best Practices

- **Password Hashing**: Passwords are automatically hashed with 10-round salt `bcryptjs` before storage.
- **Secure Token Lifecycle**: Access tokens are signed with cryptographic secrets and validated on all sensitive operations.
- **CORS & Rate Protection**: Configured for cross-origin isolation and API rate-limiting against abusive endpoints.
- **Input Sanitization**: Mongoose schemas enforce data types, email formats, and string limits.

---

## 🤝 Contributing & License

Contributions, issues, and feature requests are welcome! Feel free to open an issue or submit a pull request.


<p align="center">
  Made with ❤️ by Full-Stack Developers
</p>
