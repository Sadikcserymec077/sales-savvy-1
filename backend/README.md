# Sales Savvy — Backend

> Placeholder for the Sales Savvy backend API server.

## Overview

This directory will contain the backend REST API for the Sales Savvy e-commerce platform.

## Planned Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL / PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)

## API Endpoints (Planned)

| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| POST   | /api/auth/login    | User login               |
| POST   | /api/auth/register | User registration        |
| GET    | /api/products      | Get all products         |
| GET    | /api/products/:id  | Get product by ID        |
| GET    | /api/cart          | Get user's cart          |
| POST   | /api/cart          | Add item to cart         |
| PUT    | /api/cart/:id      | Update cart item         |
| DELETE | /api/cart/:id      | Remove item from cart    |
| DELETE | /api/cart          | Clear cart               |
| POST   | /api/orders        | Place an order           |
| GET    | /api/orders        | Get user's orders        |
| GET    | /api/orders/:id    | Get order by ID          |

## Setup

```bash
cd backend
npm install
npm run dev
```

The server will run on `http://localhost:8080`.
