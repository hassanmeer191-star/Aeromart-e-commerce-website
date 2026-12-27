# AeroMart — E-Commerce Website

A multi-page e-commerce website for fitness equipment, designed and developed by **Muhammad Hassan**.

AeroMart is a front-end storefront where visitors can browse fitness products, view product details, manage a cart and wishlist, and go through a checkout flow. It also includes customer and seller dashboard pages.

## Features

- **Product catalogue** — browse fitness equipment with product images, prices, and categories
- **Product detail pages** for individual items
- **Shopping cart** with add/remove functionality, saved in the browser using `localStorage`
- **Wishlist** for saving products for later
- **Checkout flow** with an order summary
- **Orders page** to view placed orders
- **Login page** for customer sign-in
- **Customer dashboard** and **seller dashboard** pages
- **Site search** across products

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` / `products.html` | Product listing and home page |
| `product.html` | Single product details |
| `cart.html` | Shopping cart |
| `wishlist.html` | Saved products |
| `checkout.html` | Checkout flow |
| `orders.html` | Order history |
| `login.html` | Customer login |
| `dashboard.html` | Customer dashboard |
| `seller.html` | Seller dashboard |

## Tech Stack

- **HTML5** for page structure
- **CSS3** for styling and layout (`styles.css`)
- **JavaScript** for cart, wishlist, search, and page interactions (`main.js`, `products.js`)
- **localStorage** for persisting cart data in the browser

## Getting Started

No build step or dependencies are required.

1. Clone the repository:
   ```bash
   git clone https://github.com/hassanmeer191-star/Aeromart-e-commerce-website.git
   ```
2. Open `index.html` in your browser, or serve the folder with a local server for the best experience:
   ```bash
   npx serve .
   ```

## Author

**Muhammad Hassan** — Software Engineering undergraduate at Foundation University of Science and Technology, Rawalpindi, Pakistan.
