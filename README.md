# Store Rating Platform

A full-stack web application that allows users to register, log in, browse registered stores, and submit or update ratings (1 to 5). Access and dashboards are separated by role: System Administrator, Normal User, and Store Owner.

## Tech Stack

- **Backend:** Node.js, Express.js, JWT, bcryptjs, Zod
- **Database:** MySQL
- **Frontend:** React (Vite), React Router, Axios

## Features

### System Administrator
- Dashboard displaying total users, total stores, and total submitted ratings
- Add new stores, normal users, store owners, and admin users
- View, filter (name, email, address, role), and sort user and store listings
- View individual user details, including average store rating for store owners

### Normal User
- Sign up, log in, and update password
- View all registered stores with overall rating and personal submitted rating
- Search stores by name and address, and sort table columns
- Submit a new rating (1-5) or modify an existing rating

### Store Owner
- Log in and update password
- View average rating for their assigned store
- View and sort the list of users who rated their store

## Prerequisites

- Node.js (v18 or higher)
- MySQL Server (v8 or higher)

## Setup Instructions

### 1. Database Setup

Log in to MySQL and run the schema file to create the database and tables:

```bash
mysql -u root -p < backend/SQL_query.sql
