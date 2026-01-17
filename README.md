# FitMesh - Gym & Wellness Platform

A modern fitness and wellness platform built with Node.js, Express, PostgreSQL, and integrated with OnePipe PayWithAccount (PWA) for seamless payment processing.

![FitMesh](https://img.shields.io/badge/FitMesh-Gym%20%26%20Wellness-7c3aed)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue)
![License](https://img.shields.io/badge/License-ISC-yellow)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Database Setup](#-database-setup)
- [Environment Configuration](#-environment-configuration)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Payment Integration](#-payment-integration)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Features

- **User Authentication** - Secure signup/login with JWT tokens
- **Membership Plans** - Basic, Premium, and Elite subscription tiers
- **Payment Processing** - OnePipe PayWithAccount integration for Nigerian banks
- **Single Payments** - Daily passes, class packages, personal training sessions
- **Recurring Subscriptions** - Automated monthly/quarterly/yearly billing
- **Responsive Design** - Modern dark theme UI with purple accents
- **Admin Dashboard** - Manage members and subscriptions

---

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL, Sequelize ORM |
| **Authentication** | JWT, bcryptjs |
| **Payments** | OnePipe PayWithAccount API |
| **Frontend** | HTML5, CSS3, JavaScript |
| **Fonts/Icons** | Google Fonts (Inter, Poppins), Font Awesome |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

### 1. Node.js (v18 or higher)

Download and install from: https://nodejs.org/

Verify installation:
```bash
node --version
npm --version
```

### 2. PostgreSQL (v14 or higher)

Download and install from: https://www.postgresql.org/download/

**Windows Installation:**
1. Download the installer from the official website
2. Run the installer and follow the setup wizard
3. Set a password for the `postgres` user (remember this!)
4. Keep the default port `5432`
5. Complete the installation

Verify installation:
```bash
psql --version
```

### 3. Git (optional, for cloning)

Download from: https://git-scm.com/

---

## 🚀 Installation

### Step 1: Clone or Download the Project

```bash
# Clone the repository
git clone <repository-url>
cd FitMesh

# OR if you have the files, navigate to the project folder
cd path/to/FitMesh
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages:
- express
- sequelize
- pg (PostgreSQL driver)
- bcryptjs
- jsonwebtoken
- axios
- cors
- dotenv

---

## 🗄 Database Setup

### Step 1: Start PostgreSQL Service

**Windows:**
```powershell
# Check if PostgreSQL is running
Get-Service -Name "postgresql*"

# If not running, start it
Start-Service -Name "postgresql-x64-17"
```

**Linux/Mac:**
```bash
# Start PostgreSQL
sudo service postgresql start
# OR
brew services start postgresql
```

### Step 2: Create the Database

Open a terminal and run:

```bash
# Windows PowerShell
psql -U postgres -c "CREATE DATABASE fitmesh;"

# You'll be prompted for the postgres password you set during installation
```

**Alternative: Using pgAdmin**
1. Open pgAdmin (installed with PostgreSQL)
2. Connect to your local server
3. Right-click on "Databases" → "Create" → "Database"
4. Enter `fitmesh` as the database name
5. Click "Save"

### Step 3: Verify Database Creation

```bash
psql -U postgres -c "\l"
```

You should see `fitmesh` in the list of databases.

---

## ⚙️ Environment Configuration

### Step 1: Create Environment File

Copy the example environment file:

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

### Step 2: Configure Environment Variables

Open `.env` in a text editor and update the following:

```env
# ================================
# DATABASE CONFIGURATION
# ================================
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=fitmesh
DB_USER=postgres
DB_PASS=your_postgres_password    # ← Change this!

# ================================
# JWT CONFIGURATION
# ================================
JWT_SECRET=your_super_secret_jwt_key_here    # ← Change this!

# ================================
# SERVER CONFIGURATION
# ================================
PORT=3000

# ================================
# ONEPIPE PWA CONFIGURATION
# ================================
PWA_API_URL=https://api.onepipe.io/v2/transact
PWA_API_KEY=your_onepipe_api_key           # ← Get from OnePipe Dashboard
PWA_SECRET_KEY=your_24_character_secret     # ← Get from OnePipe Dashboard
PWA_BILLER_CODE=000019                      # ← Your assigned biller code
PWA_MODE=Live                               # Use 'Inspect' for testing
```

### Important Notes:

| Variable | Description |
|----------|-------------|
| `DB_PASS` | Your PostgreSQL password (set during installation) |
| `JWT_SECRET` | Random string for token signing (make it long and random) |
| `PWA_API_KEY` | Bearer token from OnePipe dashboard |
| `PWA_SECRET_KEY` | Must be exactly 24 characters for TripleDES encryption |
| `PWA_BILLER_CODE` | Assigned by OnePipe during onboarding |

---

## 🏃 Running the Application

### Development Mode

```bash
npm start
```

You should see:
```
DB Config: { host: '127.0.0.1', port: '5432', name: 'fitmesh', user: 'postgres', pass: '***' }
Database connected successfully.
✅ Database synced successfully
🚀 FitMesh server running on http://localhost:3000
📄 View website at http://localhost:3000
```

### Access the Application

Open your browser and navigate to:

| Page | URL |
|------|-----|
| **Homepage** | http://localhost:3000 |
| **Sign Up** | http://localhost:3000/signup |
| **Login** | http://localhost:3000/login |
| **Admin** | http://localhost:3000/admin |

---

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/signup` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |

**Signup Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login Request:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful!",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Payment Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/payments/single` | Create single payment | Yes |
| POST | `/api/payments/daily-pass` | Pay for daily pass | Yes |
| POST | `/api/payments/class-package` | Pay for class package | Yes |
| POST | `/api/payments/personal-training` | Pay for PT sessions | Yes |

**Single Payment Request:**
```json
{
  "amount": 2000000,
  "description": "Monthly Membership",
  "customer": {
    "customerRef": "2348012345678",
    "firstname": "John",
    "surname": "Doe",
    "email": "john@example.com"
  }
}
```

### Subscription Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/subscriptions/create` | Create subscription | Yes |
| POST | `/api/subscriptions/cancel` | Cancel subscription | Yes |
| GET | `/api/subscriptions/my-subscriptions` | Get user subscriptions | Yes |
| GET | `/api/subscriptions/plans` | Get available plans | No |

**Create Subscription Request:**
```json
{
  "plan": "premium",
  "frequency": "monthly",
  "customer": {
    "customerRef": "2348012345678",
    "accountNumber": "1234567890",
    "bankCode": "058",
    "firstname": "John",
    "surname": "Doe",
    "email": "john@example.com"
  }
}
```

### Webhook Endpoint

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhooks` | Receive OnePipe notifications |

---

## 📁 Project Structure

```
FitMesh/
├── models/                    # Database models
│   ├── index.js              # Sequelize configuration
│   ├── userModel.js          # User model
│   ├── subscriptionModel.js  # Subscription model
│   └── trainer.js            # Trainer model
│
├── routes/                    # API routes
│   ├── authRoutes.js         # Authentication routes
│   ├── paymentRouts.js       # Payment routes
│   ├── suscriptionRoutes.js  # Subscription routes
│   └── webhookRoutes.js      # Webhook handlers
│
├── middlewares/               # Express middlewares
│   └── authMiddleware.js     # JWT authentication
│
├── services/                  # Business logic
│   └── paymentService.js     # OnePipe PWA integration
│
├── utils/                     # Utility functions
│   └── cryptoUtils.js        # Encryption & signatures
│
├── views/                     # HTML pages
│   ├── index.html            # Homepage
│   ├── login.html            # Login page
│   ├── signup.html           # Signup page
│   └── admin.html            # Admin dashboard
│
├── public/                    # Static assets
│   ├── css/
│   │   └── style.css         # Main stylesheet
│   ├── js/                   # JavaScript files
│   └── images/               # Image assets
│
├── server.js                  # Express server entry point
├── package.json              # Dependencies
├── .env                      # Environment variables (create this)
├── .env.example              # Environment template
└── README.md                 # This file
```

---

## 💳 Payment Integration

FitMesh uses **OnePipe PayWithAccount (PWA)** for payment processing. This allows customers to pay directly from their Nigerian bank accounts.

### Supported Payment Types

1. **Single Payments**
   - Daily gym passes (₦2,000)
   - Class packages (₦3,500 - ₦5,000)
   - Personal training sessions (₦10,000/session)

2. **Subscription Payments**
   - Basic: ₦29,000/month
   - Premium: ₦59,000/month
   - Elite: ₦99,000/month

### How It Works

1. Customer initiates payment
2. System generates a virtual account via OnePipe
3. Customer transfers to the virtual account
4. OnePipe sends webhook notification
5. System confirms payment and grants access

### OnePipe Onboarding

To use the payment features:
1. Register at OnePipe PWA Dashboard
2. Complete KYC/KYB verification
3. Get your API credentials
4. Update `.env` with your credentials
5. Configure webhook URL in OnePipe dashboard

---

## 🔧 Troubleshooting

### Database Connection Failed

**Error:** `password authentication failed for user "postgres"`

**Solutions:**
1. Verify your PostgreSQL password in `.env`
2. Try using `127.0.0.1` instead of `localhost` for `DB_HOST`
3. Check if PostgreSQL service is running:
   ```powershell
   Get-Service -Name "postgresql*"
   ```

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3000`

**Solution:**
```powershell
# Find and kill the process using port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change the port in .env
PORT=3001
```

### Module Not Found

**Error:** `Cannot find module 'xxx'`

**Solution:**
```bash
npm install
# OR install specific module
npm install <module-name>
```

### Database Sync Issues

If you need to reset the database:
```bash
# Drop and recreate database
psql -U postgres -c "DROP DATABASE fitmesh;"
psql -U postgres -c "CREATE DATABASE fitmesh;"

# Restart the server (tables will be recreated)
npm start
```

---

## 👥 Team

**Group 18 - FitMesh Gym & Wellness**

---

## 📄 License

This project is licensed under the ISC License.

---

## 🆘 Support

For issues or questions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review the API documentation
3. Contact the development team

---

Made with 💜 by the FitMesh Team
