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

## 🌿 Git Workflow Rules (Must Follow)
1. **Never push directly to `main`**.
2. Create your own branch for your assigned Issue (e.g., `landing-page`, `products-page`, `product-details`, `cart-page`).
3. Always run `git pull origin main` before starting work to get the latest updates.
4. When finished, push your branch and open a **Pull Request (PR)** to merge into `main`.
