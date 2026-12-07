# MediCare – Smart Hospital & Pharmacy Management System

A Full-Stack Healthcare Management Platform

MediCare is a role-based hospital and pharmacy management application designed to simplify healthcare operations by connecting patients, doctors, administrators, and pharmacists through a unified platform.

The application provides doctor discovery, appointment scheduling, prescription management, pharmacy inventory, medicine orders, laboratory services, and administrative dashboards.

---

## Live Application

| Component | Deployment |
|---|---|
| Frontend | [MediCare Live Application](https://medicare-atsujay.onrender.com/login) |
| Backend API | [MediCare Backend](https://medicare-sujay.onrender.com) |
| API Health Check | [Check API Status](https://medicare-sujay.onrender.com/api/health) |
| Database | Neon PostgreSQL |
| Hosting | Render |

---

## Technology Stack

### Frontend
- React 19
- Vite 8
- Tailwind CSS 4
- React Router 7
- Axios
- React Hook Form
- Zod
- Recharts
- Lucide React

### Backend
- Node.js
- Express 5
- Prisma ORM 7
- JWT Authentication
- bcryptjs
- Zod
- Helmet
- Morgan

### Database and Infrastructure
- PostgreSQL
- Neon Serverless PostgreSQL
- Prisma Neon Adapter
- Render
- Git and GitHub

---

## Application Features

### 1. Patient Dashboard
- Patient registration and authentication
- Personal dashboard
- Search and browse available doctors
- Book and manage appointments
- View prescriptions
- Browse medicines
- Place pharmacy orders
- Access laboratory test services

### 2. Doctor Dashboard
- Doctor-specific dashboard
- View appointment schedules
- Access patient consultation information
- Manage appointments
- Complete consultations
- Create prescriptions
- Manage laboratory requests

### 3. Administrator Dashboard
- Administrative dashboard with KPI cards
- Monitor hospital operations
- Manage doctors and users
- View appointment information
- Monitor system activities and statistics

### 4. Pharmacist Dashboard
- Manage medicine inventory
- Monitor medicine stock availability
- Process pharmacy orders
- Track inventory operations
- Monitor low-stock medicines

---

## Project Structure

```text
medicare-sujay/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── lib/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   │
│   ├── .env.example
│   ├── package.json
│   └── prisma.config.ts
│
├── database/
│   └── medicare_dump.sql
│
├── docs/
│   ├── loginpage.jpeg
│   ├── PatientDashboard.jpeg
│   ├── DocDashboard.jpeg
│   ├── AdminDashboard.jpeg
│   └── PharmaDashboard.jpeg
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Getting Started – 10-Minute Local Setup

### Prerequisites

Install the following:

- Node.js and npm
- Git
- PostgreSQL client (`psql`), preferably version 18
- A PostgreSQL database (Neon recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/sujay-707/medicare-sujay.git

cd medicare-sujay
```

### 2. Database Setup

The repository includes a PostgreSQL database dump containing the database schema and fictional demonstration records.

Create a separate, empty PostgreSQL database for local development and restore the dump:

```bash
psql "YOUR_DIRECT_DATABASE_URL" -f database/medicare_dump.sql
```

Replace `YOUR_DIRECT_DATABASE_URL` with your own direct PostgreSQL connection URL.

For Neon, use the direct (non-pooled) connection URL for the restore operation.

**Important:** Restore into a separate empty database or Neon branch. Do not run this command against the live production database.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Configure `backend/.env`:

```env
PORT=5000
DATABASE_URL=your_pooled_database_url
DIRECT_URL=your_direct_database_url
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

| Variable | Description |
|---|---|
| PORT | Backend server port |
| DATABASE_URL | Pooled PostgreSQL connection |
| DIRECT_URL | Direct PostgreSQL connection for Prisma CLI |
| JWT_SECRET | JWT authentication secret |
| CLIENT_URL | Frontend origin allowed by backend CORS |

Generate Prisma Client:

```bash
npx prisma generate
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

API health endpoint:

`http://localhost:5000/api/health`

### 4. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

---

## Demo Login Accounts

The following demonstration accounts are documented for evaluation.

| User Role | Email |
|---|---|
| Administrator | admin@medicare.in |
| Doctor | meera@medicare.in |
| Patient | kavya@medicare.in |
| Pharmacist | pharma@medicare.in |

**Demo passwords:** Shared privately with the evaluator through the submission email, in accordance with the assignment's confidentiality instructions.

These are demonstration accounts only. Do not reuse demonstration credentials for personal or production accounts.

---

## API Routes

The backend exposes REST API endpoints under `/api`.

| Endpoint | Description |
|---|---|
| `/api/auth` | Authentication and registration |
| `/api/admin` | Administrative operations |
| `/api/doctors` | Doctor-related operations |
| `/api/appointments` | Appointment management |
| `/api/prescriptions` | Prescription management |
| `/api/medicines` | Medicine management |
| `/api/orders` | Pharmacy orders |
| `/api/lab` | Laboratory services |
| `/api/health` | Backend health check |

---

## Database Information

| Item | Details |
|---|---|
| Database | PostgreSQL |
| Database Hosting | Neon |
| ORM | Prisma 7 |
| Database Dump | `database/medicare_dump.sql` |
| Prisma Schema | `backend/prisma/schema.prisma` |
| Seed Script | `backend/prisma/seed.js` |

### Running the Seed Script

From the backend directory:

```bash
node prisma/seed.js
```

The seed script creates additional demonstration records and uses `MediCare@123` for newly created accounts. Existing accounts are not assigned a new password by the script.

### Database Restore Command

```bash
psql "YOUR_DIRECT_DATABASE_URL" -f database/medicare_dump.sql
```

Use a separate empty database for restoration and testing.

---

## Deployment Architecture

The application is deployed using Render and Neon.

```text
              USERS
                |
                v
        RENDER STATIC SITE
           React + Vite
                |
                | HTTPS / REST API
                v
        RENDER WEB SERVICE
         Node.js + Express
                |
                v
           PRISMA ORM 7
                |
                v
        NEON POSTGRESQL
```

### Production URLs

**Frontend**

https://medicare-atsujay.onrender.com/login

**Backend**

https://medicare-sujay.onrender.com

**Health Check**

https://medicare-sujay.onrender.com/api/health

### Deployment Environment Variables

Backend:

```env
DATABASE_URL
DIRECT_URL
JWT_SECRET
CLIENT_URL
```

Frontend:

```env
VITE_API_URL
```

For the deployed frontend:

```env
VITE_API_URL=https://medicare-sujay.onrender.com/api
```

The backend's `CLIENT_URL` must match the deployed frontend origin.

Never commit actual `.env` files, database passwords, or private authentication secrets.

---

## Production Build

### Build the Frontend

```bash
cd frontend
npm run build
```

### Preview the Production Build

```bash
npm run preview
```

### Start the Backend

```bash
cd backend
npm start
```

---

## Application Screenshots

### Login Page

![MediCare Login](docs/loginpage.jpeg)

### Patient Dashboard

![Patient Dashboard](docs/PatientDashboard.jpeg)

### Doctor Dashboard

![Doctor Dashboard](docs/DocDashboard.jpeg)

### Administrator Dashboard

![Admin Dashboard](docs/AdminDashboard.jpeg)

### Pharmacist Dashboard

![Pharmacist Dashboard](docs/PharmaDashboard.jpeg)

---

## Limitations and Notes

- This project is developed for educational and demonstration purposes.
- The included database records are fictional demonstration data.
- A PostgreSQL database and valid environment configuration are required.
- Render free-tier services may spin down after inactivity, causing delays on the first request.
- The application is not intended for real-world clinical use or storage of actual patient medical information.
- Real payment processing, SMS notifications, and email notifications are outside the scope of this demonstration project.

---

## Author

**Sujay M Mundaragi**

- GitHub: [sujay-707](https://github.com/sujay-707)
- Portfolio: [isujay.netlify.app](https://isujay.netlify.app/)

---

**MediCare – Smart Hospital & Pharmacy Management System**

Built with React, Node.js, Express, Prisma, and PostgreSQL.
