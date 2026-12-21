# QR Cake Order & Management System

A mobile-first QR cake ordering storefront and owner management dashboard built with **React (Vite + Tailwind CSS)**, **Node.js + Express**, **MongoDB Atlas (Mongoose)**, **Cloudinary (`multer-storage-cloudinary`)**, **JWT Auth**, and **WhatsApp Click-to-Chat (`wa.me`)**.

## Project Structure

```text
CAKE/
├── backend/                  # Express REST API, Mongoose models, Cloudinary upload
│   ├── src/
│   │   ├── config/           # MongoDB & Cloudinary/Multer setup
│   │   ├── middleware/       # JWT auth guard & centralized error handler
│   │   ├── models/           # Cake, Order, Admin, Counter schemas
│   │   ├── routes/           # auth, cakes, orders, dashboard routes
│   │   ├── utils/            # atomic orderId generator & WhatsApp URL builder
│   │   ├── seed.js           # Seeds initial Admin + 6 sample cakes
│   │   └── server.js         # Entry point
│   └── .env.example
└── frontend/                 # React + Vite + Tailwind CSS SPA
    ├── src/
    │   ├── api/              # Axios client & env constants
    │   ├── components/       # CakeCard, CakeOrderModal, AdminLayout, CakeFormModal, etc.
    │   ├── context/          # Admin AuthContext
    │   ├── pages/            # MenuPage + Admin (Login, Overview, Orders, Menu, QR Poster)
    │   └── utils/            # INR formatting, date helpers, WhatsApp reply link
    ├── vercel.json           # SPA rewrite config for Vercel
    └── .env.example
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your real credentials:
- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — strong random string
- `CLOUDINARY_CLOUD_NAME` — `dmftoofrk` (pre-filled)
- `CLOUDINARY_API_KEY` & `CLOUDINARY_API_SECRET` — from your Cloudinary dashboard
- `SHOP_WHATSAPP_NUMBER` — digits only with country code (e.g. `919876543210`)
- `CLIENT_URL` — your frontend URL (e.g. `http://localhost:5173`)

Seed the initial admin account and sample cakes (optional sample cakes run only when `cakes` collection is empty):

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open:
- **Customer QR Menu:** `http://localhost:5173`
- **Owner Dashboard:** `http://localhost:5173/admin` (redirects to `/admin/login`)

## REST API Endpoints

### Public
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/cakes` | Fetch cakes (`?category=&search=&inStock=`) |
| `GET` | `/api/cakes/:id` | Fetch single cake |
| `POST` | `/api/orders` | Create order (server validates unit/price/flavour and computes `totalPrice`), returns `{ order, whatsappUrl }` |

### Protected Admin (`Authorization: Bearer <token>`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Admin login, returns JWT |
| `GET` | `/api/auth/me` | Verify current admin session |
| `POST` | `/api/cakes` | Add cake (`multipart/form-data` with `image` uploaded to Cloudinary) |
| `PUT` | `/api/cakes/:id` | Update cake details, pricing, stock toggle, or replacement image |
| `DELETE` | `/api/cakes/:id` | Delete cake from MongoDB (and Cloudinary if `imagePublicId` exists) |
| `GET` | `/api/orders` | List orders (`?orderStatus=&paymentStatus=&date=today&search=`) |
| `PATCH` | `/api/orders/:id/status` | Update `orderStatus` and/or `paymentStatus` |
| `GET` | `/api/dashboard/stats` | Aggregated counts, revenue, today's deliveries & recent orders (`?range=today\|week\|all`) |

## Security Notes
- Never commit `.env` files (`.gitignore` excludes them).
- `POST /api/orders` ignores any client-submitted price and always computes `totalPrice = unitPrice × quantity` from the MongoDB `Cake` document.
- Order IDs (`CK-1001`, `CK-1002`, ...) are generated atomically using a MongoDB `Counter` collection.

## Deployment
- **Backend (Render / Railway):** Deploy `backend/` with `npm start` and configure all variables from `backend/.env.example`. Set `CLIENT_URL` to your deployed Vercel domain.
- **Frontend (Vercel):** Deploy `frontend/` (`npm run build`, output dir `dist`). `vercel.json` handles React Router SPA rewrites. Set `VITE_API_URL` to `<your-backend-url>/api`.
