# MediCare – Smart Hospital & Pharmacy Management System

**A Full-Stack Healthcare Management Platform**

MediCare is a role-based hospital and pharmacy management application designed to simplify healthcare operations by connecting patients, doctors, administrators, and pharmacists through a unified platform.

The system provides appointment scheduling, patient management, prescription handling, medicine inventory management, pharmacy orders, laboratory services, and administrative dashboards.

## Live Application

| Component | Deployment |
|---|---|
| Frontend | [MediCare Live Application](https://medicare-atsujay.onrender.com/login) |
| Backend API | [MediCare Backend](https://medicare-sujay.onrender.com) |
| API Health Check | [Check API Status](https://medicare-sujay.onrender.com/api/health) |
| Database | Neon PostgreSQL |

**Deployment:** Render  
**Database Hosting:** Neon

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

## Application Features

### 1. Patient Dashboard
- Patient registration and authentication
- Personal patient dashboard
- Search and browse available doctors
- Book and manage appointments
- View prescriptions
- Browse available medicines
- Place pharmacy orders
- Access laboratory test services

### 2. Doctor Dashboard
- Doctor-specific dashboard
- View appointment schedules
- Manage patient appointments
- Access patient consultation information
- Complete consultations
- Create and manage prescriptions
- Manage laboratory requests

### 3. Administrator Dashboard
- Administrative dashboard with KPI cards
- Monitor hospital operations
- Manage doctors and users
- View appointment information
- Monitor system activities and statistics

### 4. Pharmacist Dashboard
- Pharmacist dashboard
- Manage medicine inventory
- Monitor medicine stock availability
- Process pharmacy orders
- Track inventory operations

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
│   └── screenshots/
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

## Getting Started

### Prerequisites

Install the following:

- Node.js and npm
- PostgreSQL client (`psql`), preferably version 18
- Git
- A PostgreSQL database (Neon recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/sujay-707/medicare-sujay.git

cd medicare-sujay
```

### 2. Database Setup

The repository includes a PostgreSQL database dump containing the database schema and fictional demonstration records.

Create a PostgreSQL database and restore the dump:

```bash
psql "YOUR_DIRECT_DATABASE_URL" -f database/medicare_dump.sql
```

Replace `YOUR_DIRECT_DATABASE_URL` with your own direct PostgreSQL connection URL.

For Neon, use the direct (non-pooled) connection URL for the restore operation.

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

**Environment variable details:**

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

## Demo Login Credentials

The following demonstration accounts have been verified.

**Default password for all four accounts:**

`MediCare@123`

| User Role | Email |
|---|---|
| Administrator | admin@medicare.in |
| Doctor | meera@medicare.in |
| Patient | kavya@medicare.in |
| Pharmacist | pharma@medicare.in |

Use these accounts to explore the respective role-based dashboards.

These are public demonstration credentials and must not be reused for personal or production accounts.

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

## Database Information

- **Database:** PostgreSQL
- **Database hosting:** Neon
- **ORM:** Prisma 7
- **Database dump:** `database/medicare_dump.sql`
- **Prisma schema:** `backend/prisma/schema.prisma`
- **Seed script:** `backend/prisma/seed.js`

To run the demonstration seed script:

```bash
cd backend
node prisma/seed.js
```

The seed script creates additional demonstration records and uses `MediCare@123` for newly created accounts. Existing accounts are not assigned a new password by the script.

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

**Frontend:**

https://medicare-atsujay.onrender.com/login

**Backend:**

https://medicare-sujay.onrender.com

**Health Check:**

https://medicare-sujay.onrender.com/api/health

### Deployment Environment Variables

Backend:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET`
- `CLIENT_URL`

Frontend:

- `VITE_API_URL`

For the deployed frontend, configure:

```env
VITE_API_URL=https://medicare-sujay.onrender.com/api
```

The backend's `CLIENT_URL` must match the deployed frontend origin.

Never commit actual `.env` files, database passwords, or private authentication secrets.

## Production Build

Build the frontend:

```bash
cd frontend
npm run build
```

Preview the production build:

```bash
npm run preview
```

Start the backend:

```bash
cd backend
npm start
```

## Screenshots

Application screenshots will be maintained in:

`docs/screenshots/`

Recommended screenshots include:

- Login and registration
- Patient dashboard
- Doctor dashboard
- Administrator dashboard
- Pharmacist dashboard
- Appointment booking
- Prescription management
- Medicine inventory
- Pharmacy orders
- Laboratory services

## Limitations and Notes

- This project is developed for educational and demonstration purposes.
- The included database records are fictional demonstration data.
- A PostgreSQL database and valid environment configuration are required.
- Render free-tier services may spin down after inactivity, causing delays on the first request.
- The application is not intended for real-world clinical use or storage of actual patient medical information.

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
## Author

**Sujay M Mundaragi**

- GitHub: [sujay-707](https://github.com/sujay-707)
- Portfolio: [isujay.netlify.app](https://isujay.netlify.app/)

---

**MediCare – Smart Hospital & Pharmacy Management System**

*Built with React, Node.js, Express, Prisma, and PostgreSQL.*
