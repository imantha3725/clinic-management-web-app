# CareLink Clinic Management System

CareLink is a modern, full-stack Clinic Management System built with a Polyglot Persistence architecture (MongoDB + Oracle Database).

## Prerequisites

Before starting, ensure you have the following installed:
1.  **Node.js** (v18 or higher)
2.  **Oracle Database** (Xe or Enterprise Edition)
3.  **MongoDB** (Locally or Atlas)
4.  **Instant Client** (If using Oracle remotely, though usually included with local installs)

## Configuration

### 1. Backend Environment
Create a `.env` file in the `backend/` directory with the following credentials:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/carelink
ORACLE_USER=YOUR_ORACLE_USERNAME
ORACLE_PASSWORD=YOUR_ORACLE_PASSWORD
ORACLE_CONN_STR=localhost:1521/XEPDB1
JWT_SECRET=your_jwt_secret_key
```

### 2. Database Setup

#### Oracle Database (SQLPlus or SQL Developer)
Run the initialization scripts found in `backend/database/` in the following order:
1.  `init.sql` (Creates tables)
2.  `update_billing_schema.sql` (Adds billing tables and stored procedures)
3.  `procedures.sql` (Adds logic for appointment conflicts and invoice generation)

#### MongoDB
MongoDB will automatically create the `patients` collection when the first patient is added.

## Installation & Running

### 1. Start the Backend
Open a terminal in the `backend` folder:
```bash
cd backend
npm install
npm run dev
```
*   The server will start on `http://localhost:5000`.
*   It should log "Connected to MongoDB" and "Connected to Oracle Database".

### 2. Start the Frontend
Open a **new** terminal in the root project folder:
```bash
npm install
npm run dev
```
*   The application will launch at `http://localhost:5173`.

## Features
*   **Dashboard**: Real-time stats.
*   **Billing**: Generate PDF invoices (stored in Oracle).
*   **Patients**: Manage rich medical history (stored in Mongo).
*   **Appointments**: Bookings with conflict detection.
"# clinic-management-web-app" 
"# clinic-management-web-app" 
"# clinic-management-web-app" 
