# ecommerce-web-project
Full-Stack E-Commerce Web Application


# E-Commerce Web Project (Phase 1: Front-End)

## 📁 Folder & File Structure
Please follow this exact naming convention so all pages link together seamlessly:

- `index.html` -> Landing Page + Shared Navbar & Footer *(Done)*
- `login.html` -> User Login Page *(Done)*
- `register.html` -> User Registration Page *(Done)*
- `products.html` -> Product & Category Page *(Done)*
- `product-details.html` -> Single Product Details Page
- `cart.html` -> Shopping Cart & Checkout Page
- `/css/` -> Put your page CSS here (`global.css` for Navbar/Footer, `home.css`, `products.css`, `cart.css`, `auth.css`)
- `/js/` -> Put your page JS here (`home.js`, `products.js`, `cart.js`, `auth.js`)
- `/images/` -> Put all product & UI images here

---

## 🔗 Shared `localStorage` Keys (Important for Integration)
To connect all pages together before the Back-End phase, use these exact keys:

1. **`users`** (Array of Objects): All registered user accounts.
2. **`currentUser`** (Object): The currently logged-in user (`{ fullName, email, phone, password }`).
   - *Navbar:* Check `JSON.parse(localStorage.getItem("currentUser"))` to display the user's name & Logout button, or show Login/Register links.
   - *Logout:* Run `localStorage.removeItem("currentUser")` and redirect to `login.html`.
3. **`cart`** (Array of Objects): Products added to the shopping cart.

---

## ⚙️ Back-End Setup (Phase 2)
Install **Node.js** (v20.19 or newer) and **MongoDB** (local, or a MongoDB Atlas connection string), then:

1. `cd backend`
2. Copy `.env.example` to `.env` and set your values:
   - **`MONGO_URI`**: MongoDB connection string (default `mongodb://127.0.0.1:27017/haven`).
   - **`PORT`**: API port (default `3000`).
3. `npm install`
4. `npm run seed` -> Clears the `products` collection and inserts the 10 products from `data.js`.
5. `npm run dev` -> Starts the API on `http://localhost:3000` and restarts on file changes.

- `backend/models/` -> Mongoose models (`Product.js`, `Order.js`)
- `backend/data.js` -> Seed products (the 4 landing page cards have `featured: true`)
- `backend/server.js` -> Express app, MongoDB connection and API routes

---

## 🌿 Git Workflow Rules (Must Follow)
1. **Never push directly to `main`**.
2. Create your own branch for your assigned Issue (e.g., `landing-page`, `products-page`, `product-details`, `cart-page`).
3. Always run `git pull origin main` before starting work to get the latest updates.
4. When finished, push your branch and open a **Pull Request (PR)** to merge into `main`.

---

## 🔌 Phase 2 API Routes & Frontend Integration

Run everything from `backend/`: `npm install` → `npm run seed` → `npm run dev`,
then open **http://localhost:3000** (the server also serves the frontend pages).

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/products` | All products. Filters: `?category=electronics\|fashion\|home`, `?featured=true` |
| GET | `/api/products/:id` | One product (400 invalid id, 404 not found) |
| POST | `/api/products` | Create product (used by Manage page) |
| PUT | `/api/products/:id` | Update product (Manage page edit) |
| DELETE | `/api/products/:id` | Delete product (Manage page) |
| GET | `/api/orders` | All orders, newest first |
| POST | `/api/orders` | Create order from checkout form; prices/totals calculated on the server |

Frontend wiring (all data via `fetch()`, no hard-coded products):
landing page featured cards (`js/home.js`), listing + category filter + search
(`js/products.js`), details page (`js/details.js`), cart checkout form creating
an order (`js/cart.js`), and `manage.html` for Add/Edit/Delete (`js/manage.js`).
Shared helper: `js/api.js`.
