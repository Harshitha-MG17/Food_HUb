# FoodHub — Modern Multi-Tenant Food Delivery Platform

FoodHub is a full-stack MERN food delivery and subscription management web application. It features a customer ordering flow, a dedicated restaurant owner dashboard with real-time order tracking, and a platform administration portal.

---

## 🛠️ Technology Stack

### Client (`/client`)
- **Framework**: React 19 + Vite
- **State Management**: Redux Toolkit (Persistent Cart & User Auth)
- **Styling**: Tailwind CSS v4 + Vanilla CSS Design System
- **Animations**: Framer Motion (page transitions, 3D card tilts, modals)
- **Charts & Analytics**: Recharts
- **Real-Time Client**: Socket.IO Client
- **Notifications**: React Toastify (zero native `alert()` calls)
- **HTTP Client**: Centralized Axios instance with automatic JWT interceptors

### Server (`/server`)
- **Runtime**: Node.js + Express (ES Modules)
- **Database**: MongoDB via Mongoose
- **Authentication**: JWT with Role-Based Access Control (`customer`, `restaurant`, `admin`)
- **Real-Time Engine**: Socket.IO with isolated rooms (`restaurant:<id>`, `customer:<id>`)
- **File Uploads**: Multer for dish photos and restaurant images
- **Payments**: Stripe Checkout & Subscriptions

---

## 🚀 Key Features

### 1. Customer Experience
- **Live Search & Filter**: Search dishes across cuisine, keywords, or partner restaurants directly from the Home hero or Menu page.
- **Dish Detail Modal**: Instant preview with high-res photo, prep time, spice rating, veg/non-veg indicator, and quantity controls.
- **Single-Restaurant Cart Enforcement**: Ensures multi-item orders are placed from a single kitchen, prompting a clear confirmation modal if items from another restaurant are selected.
- **Persistent Cart**: Automatically synchronized and hydrated from `localStorage`.
- **Live Order Tracker**: Real-time visual status stepper (`Placed` → `Accepted` → `Preparing` → `On the Way` → `Delivered`) powered by Socket.IO.
- **Order Reordering & Reviews**: Reorder past meals with one click, and submit verified 1-to-5 star reviews that automatically recalculate restaurant ratings.

### 2. Restaurant Owner Portal (`/owner/dashboard`)
- **Dedicated Login**: `/owner/login` with role validation and isolation.
- **Live Analytics**: 4 KPI stat cards (Total Revenue, Orders, Average Order Value, Active Menu Items) and Recharts trend visualizations (Today / 7 Days / 30 Days).
- **Kanban Live Order Management**: Drag-or-click state transitions (`Pending` → `Accepted` → `Preparing` → `Out for delivery` → `Delivered` / `Cancelled`) with real-time Socket.IO synchronization.
- **Menu Management**: Full CRUD for dishes with pricing, cuisine tags, image upload / URL, category, and instant single-click availability toggle or "Mark All Unavailable" emergency switch.
- **Customer Reviews**: Real-time rating breakdown and customer feedback feed.
- **Restaurant Profile**: Manage operating hours, address, cuisines, and open/closed status toggle.

### 3. Administrator Portal (`/admin/dashboard`)
- **Dedicated Admin Login**: `/admin/login` strictly for system administrators.
- **Platform Analytics**: Global revenue, order count, registered users, and active subscriptions.
- **Cascade Deletion**: Deleting a partner restaurant automatically cascades to clean up its owner user account, all associated menu dishes, and restaurant reviews.
- **User Management**: Role badges (`admin`, `restaurant`, `customer`) with protection preventing admins from deleting their own active account.

---

## 🔑 Demo Accounts (Pre-Seeded)

Run `npm run seed` in `server/` to populate the database with 4 authentic restaurants, 36 dishes with high-quality photography, demo customers, and past orders.

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@foodhub.com` | `Admin@123456` | Full system control |
| **Restaurant Owner** | `owner.spiceroute@foodhub.com` | `Owner@12345` | Spice Route (Indian) |
| **Restaurant Owner** | `owner.bellanapoli@foodhub.com` | `Owner@12345` | Bella Napoli (Italian) |
| **Restaurant Owner** | `owner.dragonwok@foodhub.com` | `Owner@12345` | Dragon Wok (Chinese) |
| **Restaurant Owner** | `owner.casafiesta@foodhub.com` | `Owner@12345` | Casa Fiesta (Mexican) |
| **Customer** | `alex@customer.com` | `Customer@123` | Active customer with past orders |
| **Customer** | `sarah@customer.com` | `Customer@123` | Customer |
| **Customer** | `rahul@customer.com` | `Customer@123` | Customer |

---

## ⚡ Real-Time Socket.IO Architecture

The server initializes Socket.IO alongside Express and isolates updates through rooms:

- **`join:restaurant` (`restaurant:<restaurantId>`)**:
  - `order:new`: Fired when a customer places an order, updating the owner's Kanban board immediately.
  - `order:updated`: Fired when status transitions occur.
- **`join:customer` (`customer:<customerId>`)**:
  - `order:statusUpdate`: Fired when a restaurant owner advances an order status, updating the customer's live stepper tracker in real-time.

---

## 💻 Installation & Setup

### 1. Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB instance (local or MongoDB Atlas)

### 2. Backend Setup
```bash
cd server
npm install
```

Create `server/.env` based on `server/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/foodhub
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
STRIPE_SECRET_KEY=your_stripe_secret_key
```

Seed initial data:
```bash
npm run seed
```

Start backend development server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
```

Create `client/.env` based on `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend development server:
```bash
npm run dev
```

---

## 🛡️ Security & Integrity Highlights
- **Role Isolation**: Customers cannot access owner routes (`/owner/*`); owners cannot place customer orders; admins have separate access guards.
- **Price Tampering Protection**: The client sends only menu item IDs and quantities. The server looks up current prices directly from the database and recalculates `totalPrice` on the backend.
- **Sanitized Outputs**: Passwords and sensitive fields are excluded from all API responses.
- **Zero Raw Alerts**: All notifications utilize `react-toastify` or inline custom modals.
- **Error Boundary & 404 Routing**: Built-in React `ErrorBoundary` and dedicated custom 404 page prevent application crashes.

---

## 📜 License
MIT License. Created for the FoodHub Modern Web Application.
