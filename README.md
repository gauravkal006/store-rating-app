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
- Search stores by name and address, and
