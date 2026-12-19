# PizzaHub – Pizza Ordering & Delivery Platform

PizzaHub is a full-stack pizza ordering and delivery platform. Customers can browse and order pizzas, vendors can manage their menu and orders, and admins can manage the platform.

## Live Website

Add your deployed website link here.

## Technologies Used

- Next.js
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Framer Motion
- Better Auth
- Express.js
- MongoDB
- ImgBB
- Stripe

## User Roles

### Customer
- Browse available pizzas.
- Search and filter menu items.
- Place orders with delivery information.
- View and cancel pending orders.
- Manage profile information.

### Vendor
- Add, edit, and delete menu items.
- Upload menu images.
- Manage customer orders.
- Accept or reject orders.
- Upgrade to Premium subscription.

### Admin
- Manage users and block accounts.
- Approve or reject menu items.
- View platform statistics.
- View transaction records.

## Main Features

- Google and email/password authentication.
- Role-based access control.
- Protected API routes.
- Responsive user interface.
- Image upload using ImgBB.
- Premium vendor subscription using Stripe.
- Toast notifications.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/aurnobisaha/pizzahub-client
```

### 2. Navigate to Client

```bash
cd client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file and add the required environment variables.

```env
NEXT_PUBLIC_API_URL=https://pizzahub-server-theta.vercel.app
```

Add the other Better Auth and authentication provider variables required by your project.

### 5. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Related Repository

**Server Repository:** https://github.com/aurnobisaha/pizzahub-server

## Notes

- Never commit `.env` files.
- The backend server must be running for API-dependent features.

