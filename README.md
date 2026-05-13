# Sales Savvy 🛒

A production-level, modern e-commerce platform with a premium dark-themed frontend.

## Project Structure

```
sales_savvy/
├── frontend/          # React.js frontend (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Application pages
│   │   ├── services/      # API communication layer
│   │   ├── context/       # Global state (Auth, Cart)
│   │   ├── utils/         # Helpers and mock data
│   │   ├── App.jsx        # Root component with routing
│   │   ├── main.jsx       # Entry point
│   │   └── index.css      # Design system & global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── backend/           # REST API server (planned)
    └── README.md
```

## Frontend

### Tech Stack
- **React.js 19** — Component-based UI framework
- **Vite 8** — Lightning-fast build tool
- **Tailwind CSS 4** — Utility-first CSS framework
- **React Router DOM 7** — Client-side routing (SPA)
- **Axios** — HTTP client for API communication
- **React Toastify** — Toast notifications
- **React Icons** — Icon library
- **Context API** — Global state management (Auth & Cart)

### Features
- ✅ Premium dark theme with glassmorphism effects
- ✅ Hero section with floating animations
- ✅ Product catalog with search, filter, and sort
- ✅ Shopping cart with quantity controls
- ✅ Checkout with shipping form and validation
- ✅ User authentication (Login/Register)
- ✅ Protected routes for checkout
- ✅ Toast notifications for user feedback
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ SEO-optimized HTML with meta tags
- ✅ Modular component architecture
- ✅ localStorage persistence for cart and auth

### Quick Start

```bash
cd frontend
npm install
npm run dev
```

The app will run at `http://localhost:3000` (or next available port).

### Pages
| Route         | Page          | Description                     |
|---------------|---------------|---------------------------------|
| `/`           | Home          | Hero, features, product showcase|
| `/login`      | Login         | Email/password sign in          |
| `/register`   | Register      | New account creation            |
| `/products`   | Product List  | Browse, search, filter products |
| `/cart`        | Shopping Cart | Manage cart items               |
| `/checkout`   | Checkout      | Shipping form & order placement |

### API Proxy
The frontend is configured to proxy `/api/*` requests to `http://localhost:8080` (backend server). This is configured in `vite.config.js`.

## Backend (Planned)

The backend will provide REST APIs for authentication, products, cart, and orders. See `backend/README.md` for the planned API endpoints.

## License

MIT
