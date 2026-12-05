# Store Rating Platform

A full-stack web application that allows users to sign up, log in, browse registered stores, and submit or update ratings (1 to 5). Access and dashboards are separated by role: System Administrator, Normal User, and Store Owner.

## Tech Stack

### Backend
- **Node.js & Express.js:** REST API server and routing
- **JWT (jsonwebtoken):** Token-based authentication and role-based access control
- **bcryptjs:** Password hashing
- **Zod:** Request body and form validation
- **CORS & dotenv:** Cross-origin request handling and environment variable management

### Frontend
- **React.js (Vite):** Component-based UI and fast development server
- **React Router DOM:** Role-based client-side routing (`/login`, `/signup`, `/admin`, `/user`, `/owner`)
- **Axios:** HTTP client with JWT request interceptor for API calls

### Database
- **MySQL (v8+):** Relational database storing `users`, `stores`, and `ratings` tables with foreign keys and a composite unique constraint on `(userId, storeId)`
- **mysql2:** Promise-based MySQL driver with connection pooling

### Development & Maintenance
- **Nodemon:** Automatically restarts the Express server on file changes
- **Oxlint:** Code linting for the React frontend
- **Git:** Version control

## Features

### System Administrator
- View dashboard statistics (total users, total stores, total submitted ratings)
- Add new stores, normal users, store owners, and admin users
- Filter user and store listings by name, email, address, and role
- Sort all table columns in ascending or descending order
- View individual user details, including average store rating for store owners

### Normal User
- Sign up, log in, and update password
- View all registered stores with overall rating and personal submitted rating
- Search stores by name and address, and sort table columns
- Submit a rating (1 to 5) or modify an existing rating

### Store Owner
- Log in and update password
- View average rating for their assigned store
- View and sort the list of users who rated their store

## Validation Rules

- **Name:** 20 to 60 characters
- **Address:** Maximum 400 characters
- **Password:** 8 to 16 characters, must include at least one uppercase letter and one special character
- **Email:** Standard email format

## Prerequisites

- Node.js (v18 or higher)
- MySQL Server (v8 or higher)

## How to Run This Project

### 1. Setup the Database

Log in to MySQL and import the schema file:

```bash
mysql -u root -p < backend/schema.sql
```

### 2. Setup and Run the Backend (Terminal 1)

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=store_rating_db
JWT_SECRET=my_local_jwt_secret_987
```

Seed the initial test accounts (run once) and start the Express server:

```bash
node seed.js
npx nodemon src/server.js
```

The backend runs on `http://localhost:5000`.

### 3. Setup and Run the Frontend (Terminal 2)

Open a second terminal in the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Test Credentials (Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| System Administrator | `admin@test.com` | `Admin@123` |
| Store Owner | `owner@test.com` | `Admin@123` |

Normal Users can register directly from the `/signup` page.
