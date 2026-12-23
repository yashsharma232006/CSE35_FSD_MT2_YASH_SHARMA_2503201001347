# ShopSphere — Responsive Shopping Cart (React + Express)

A full-stack responsive shopping cart application built from scratch with a **React (Vite)** frontend and an **Express** backend. The backend uses `https://dummyjson.com/products` as its product data source, and React communicates **exclusively** with the Express server.

## Project Structure

```text
MT2_FSD/
├── server/
│   ├── package.json
│   ├── server.js
│   ├── routes/
│   │   ├── products.js
│   │   └── cart.js
│   └── services/
│       └── productService.js
└── client/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── api.js
        └── components/
            ├── Navbar.jsx
            ├── CategoryFilter.jsx
            ├── ProductList.jsx
            ├── ProductCard.jsx
            ├── ProductModal.jsx
            ├── CartDrawer.jsx
            ├── CartItem.jsx
            ├── CartSummary.jsx
            └── Toast.jsx
```

## Backend APIs (`http://localhost:5000`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/products` | Get all products (`?limit=30&skip=0`) |
| `GET` | `/products/:id` | Get a single product by ID |
| `GET` | `/products/search?q=phone` | Search products by keyword |
| `POST` | `/cart` | Add an item (`{ "productId": 1, "quantity": 1 }`) |
| `GET` | `/cart` | Show all cart items and summary |
| `PUT` | `/cart/:id` | Update item quantity (`{ "quantity": 2 }`, `0` removes item) |
| `DELETE` | `/cart/:id` | Delete a single item from the cart |
| `DELETE` | `/cart/` | Clear the entire cart |
| `GET` | `/cart/summary` | Get cart summary (items, subtotal, discount, shipping, tax, grand total) |

## How to Run

### 1. Start the Express Backend
```bash
cd server
npm install
npm run dev
```
Server runs at `http://localhost:5000`.

### 2. Start the React Frontend
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.
