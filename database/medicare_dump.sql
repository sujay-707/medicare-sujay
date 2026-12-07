--
-- PostgreSQL database dump
--

\restrict uOAsKwGMXuzpxFkbb4pImrTYSdofdSJXBMTjwRzEOHMZ5S067p52yM3jm3pGHPa

-- Dumped from database version 18.7 (3190d2f)
-- Dumped by pg_dump version 18.7 (Debian 18.7-1.pgdg13+5)

-- Started on 2026-12-07 12:44:59 UTC

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 6 (class 2615 OID 43075)
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- TOC entry 3696 (class 0 OID 0)
-- Dependencies: 6
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


--
-- TOC entry 2 (class 3079 OID 43699)
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- TOC entry 3697 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- TOC entry 929 (class 1247 OID 43148)
-- Name: AppointmentStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."AppointmentStatus" AS ENUM (
    'CONFIRMED',
    'COMPLETED',
    'CANCELLED',
    'NO_SHOW'
);


--
-- TOC entry 923 (class 1247 OID 43112)
-- Name: BloodGroup; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."BloodGroup" AS ENUM (
    'A_POSITIVE',
    'A_NEGATIVE',
    'B_POSITIVE',
    'B_NEGATIVE',
    'AB_POSITIVE',
    'AB_NEGATIVE',
    'O_POSITIVE',
    'O_NEGATIVE',
    'UNKNOWN'
);


--
-- TOC entry 926 (class 1247 OID 43132)
-- Name: DayOfWeek; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."DayOfWeek" AS ENUM (
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY',
    'SUNDAY'
);


--
-- TOC entry 932 (class 1247 OID 43158)
-- Name: DosageForm; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."DosageForm" AS ENUM (
    'TABLET',
    'CAPSULE',
    'SYRUP',
    'INJECTION',
    'CREAM',
    'OINTMENT',
    'DROPS',
    'INHALER',
    'OTHER'
);


--
-- TOC entry 920 (class 1247 OID 43102)
-- Name: Gender; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Gender" AS ENUM (
    'MALE',
    'FEMALE',
    'OTHER',
    'PREFER_NOT_TO_SAY'
);


--
-- TOC entry 935 (class 1247 OID 43200)
-- Name: LabTestStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."LabTestStatus" AS ENUM (
    'BOOKED',
    'SAMPLE_COLLECTED',
    'REPORT_READY'
);


--
-- TOC entry 905 (class 1247 OID 43178)
-- Name: OrderStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."OrderStatus" AS ENUM (
    'PENDING',
    'DELIVERED',
    'CANCELLED'
);


--
-- TOC entry 908 (class 1247 OID 43186)
-- Name: PrescriptionStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."PrescriptionStatus" AS ENUM (
    'PENDING',
    'VERIFIED',
    'REJECTED'
);


--
-- TOC entry 917 (class 1247 OID 43093)
-- Name: Role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Role" AS ENUM (
    'ADMIN',
    'DOCTOR',
    'PATIENT',
    'PHARMACIST'
);


--
-- TOC entry 911 (class 1247 OID 43194)
-- Name: StockMovementType; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."StockMovementType" AS ENUM (
    'STOCK_IN',
    'STOCK_OUT'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 220 (class 1259 OID 43078)
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- TOC entry 225 (class 1259 OID 43278)
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    id text NOT NULL,
    "patientId" text NOT NULL,
    "doctorId" text NOT NULL,
    "appointmentDate" date NOT NULL,
    "slotTime" time(0) without time zone NOT NULL,
    "endTime" time(0) without time zone NOT NULL,
    status public."AppointmentStatus" DEFAULT 'CONFIRMED'::public."AppointmentStatus" NOT NULL,
    reason text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 224 (class 1259 OID 43259)
-- Name: doctor_availability; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor_availability (
    id text NOT NULL,
    "doctorId" text NOT NULL,
    "dayOfWeek" public."DayOfWeek" NOT NULL,
    "startTime" time(0) without time zone NOT NULL,
    "endTime" time(0) without time zone NOT NULL,
    "slotDuration" integer DEFAULT 30 NOT NULL,
    "isAvailable" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 223 (class 1259 OID 43238)
-- Name: doctors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctors (
    id text NOT NULL,
    "userId" text NOT NULL,
    specialization text NOT NULL,
    qualifications text NOT NULL,
    "experienceYears" integer DEFAULT 0 NOT NULL,
    "consultationFee" numeric(10,2) NOT NULL,
    rating numeric(3,2) DEFAULT 0 NOT NULL,
    bio text,
    "isAvailable" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 231 (class 1259 OID 43384)
-- Name: inventory_movements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory_movements (
    id text NOT NULL,
    "medicineId" text NOT NULL,
    "orderId" text,
    "performedById" text NOT NULL,
    type public."StockMovementType" NOT NULL,
    quantity integer NOT NULL,
    note text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- TOC entry 233 (class 1259 OID 43416)
-- Name: lab_bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lab_bookings (
    id text NOT NULL,
    "patientId" text NOT NULL,
    "labTestId" text NOT NULL,
    "doctorId" text,
    "bookingDate" date DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status public."LabTestStatus" DEFAULT 'BOOKED'::public."LabTestStatus" NOT NULL,
    "collectedAt" timestamp(3) with time zone,
    "reportReadyAt" timestamp(3) with time zone,
    notes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 234 (class 1259 OID 43433)
-- Name: lab_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lab_reports (
    id text NOT NULL,
    "bookingId" text NOT NULL,
    "resultSummary" text,
    "reportFileUrl" text,
    remarks text,
    "generatedAt" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 232 (class 1259 OID 43398)
-- Name: lab_tests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lab_tests (
    id text NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    "preparationInstructions" text,
    "turnaroundHours" integer DEFAULT 24 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 226 (class 1259 OID 43296)
-- Name: medicines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medicines (
    id text NOT NULL,
    name text NOT NULL,
    category text NOT NULL,
    "genericName" text,
    "brandName" text,
    sku text NOT NULL,
    "dosageForm" public."DosageForm" NOT NULL,
    strength text,
    description text,
    price numeric(10,2) NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    "reorderLevel" integer DEFAULT 10 NOT NULL,
    "expiryDate" date NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    CONSTRAINT medicines_stock_nonnegative_check CHECK ((stock >= 0))
);


--
-- TOC entry 230 (class 1259 OID 43368)
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id text NOT NULL,
    "orderId" text NOT NULL,
    "medicineId" text NOT NULL,
    quantity integer NOT NULL,
    "unitPrice" numeric(10,2) NOT NULL,
    "lineTotal" numeric(10,2) NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 229 (class 1259 OID 43352)
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id text NOT NULL,
    "patientId" text NOT NULL,
    "prescriptionId" text,
    "totalAmount" numeric(10,2) DEFAULT 0 NOT NULL,
    status public."OrderStatus" DEFAULT 'PENDING'::public."OrderStatus" NOT NULL,
    notes text,
    "deliveredAt" timestamp(3) with time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 222 (class 1259 OID 43224)
-- Name: patients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patients (
    id text NOT NULL,
    "userId" text NOT NULL,
    "dateOfBirth" date,
    gender public."Gender",
    "bloodGroup" public."BloodGroup" DEFAULT 'UNKNOWN'::public."BloodGroup" NOT NULL,
    address text,
    allergies text,
    "emergencyContact" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 228 (class 1259 OID 43335)
-- Name: prescription_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prescription_items (
    id text NOT NULL,
    "prescriptionId" text NOT NULL,
    "medicineId" text NOT NULL,
    dose text NOT NULL,
    frequency text NOT NULL,
    duration text NOT NULL,
    quantity integer NOT NULL,
    instructions text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 227 (class 1259 OID 43319)
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prescriptions (
    id text NOT NULL,
    "appointmentId" text NOT NULL,
    "doctorId" text NOT NULL,
    "patientId" text NOT NULL,
    notes text,
    status public."PrescriptionStatus" DEFAULT 'PENDING'::public."PrescriptionStatus" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 235 (class 1259 OID 43447)
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id text NOT NULL,
    "appointmentId" text NOT NULL,
    "doctorId" text NOT NULL,
    "patientId" text NOT NULL,
    rating integer NOT NULL,
    comment text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 221 (class 1259 OID 43207)
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    phone text,
    role public."Role" NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- TOC entry 3675 (class 0 OID 43078)
-- Dependencies: 220
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
16d31b26-2f7e-48d0-8f07-fc6b396a182f	006448dc62e4d0aaa114adaf084a396b290593ff8f1ce1242e36363ceb34e211	2026-12-07 08:32:24.152822+00	20261207083218_init	\N	\N	2026-12-07 08:32:18.62342+00	1
8b25a25e-d577-43bb-8ed8-b93587f40416	d9d867b61e8757aa2a13171cea4b09b33e029fc26a8c64a0c4e59dc65c3be98d	2026-12-07 11:27:02.64343+00	20261207112500_add_database_integrity_constraints		\N	2026-12-07 11:27:02.64343+00	0
\.


--
-- TOC entry 3680 (class 0 OID 43278)
-- Dependencies: 225
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointments (id, "patientId", "doctorId", "appointmentDate", "slotTime", "endTime", status, reason, "createdAt", "updatedAt") FROM stdin;
40000000-0000-4000-8000-000000000001	10000000-0000-4000-8000-000000000001	20000000-0000-4000-8000-000000000001	2026-12-05	09:00:00	09:30:00	COMPLETED	Cardiology consultation	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
40000000-0000-4000-8000-000000000002	10000000-0000-4000-8000-000000000002	20000000-0000-4000-8000-000000000002	2026-12-08	10:00:00	10:30:00	CONFIRMED	General health consultation	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
40000000-0000-4000-8000-000000000004	10000000-0000-4000-8000-000000000002	20000000-0000-4000-8000-000000000001	2026-12-06	10:00:00	10:30:00	COMPLETED	Cardiology follow-up	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
76495435-e419-434d-8d30-ded1b2a5c90b	10000000-0000-4000-8000-000000000002	20000000-0000-4000-8000-000000000002	2026-12-08	11:30:00	12:00:00	CONFIRMED	General consultation.	2026-12-07 09:40:29.685	2026-12-07 09:40:29.685
40000000-0000-4000-8000-000000000003	10000000-0000-4000-8000-000000000003	20000000-0000-4000-8000-000000000002	2026-12-09	11:00:00	11:30:00	CANCELLED	Routine medical consultation	2026-12-07 08:39:32.964	2026-12-07 10:42:44.613
941020a7-2ac7-4d3c-a37d-e29a756f8ac4	800993eb-970d-46a5-89b5-6a2520436ddb	ca11ec33-4d18-40be-a75f-cef12c8f8645	2026-11-24	09:00:00	09:30:00	COMPLETED	Routine health consultation	2026-12-07 11:19:57.143	2026-12-07 11:19:57.143
4d05b16f-4863-43c3-866a-299c79e71ced	cd93ed30-8d37-4fce-be5a-aba28f40efdd	6144b5c0-a76c-4e6a-b296-843658619bf2	2026-11-25	10:00:00	10:30:00	COMPLETED	Joint pain consultation	2026-12-07 11:19:57.355	2026-12-07 11:19:57.355
b92987b8-09d4-4705-8793-b64c9812e307	eda86acc-31ac-4b55-be5f-65dd6caac475	c9d3efb5-85cf-4096-804f-e6d778c276ab	2026-12-01	11:00:00	11:30:00	COMPLETED	Neurological consultation	2026-12-07 11:19:57.486	2026-12-07 11:19:57.486
ba18c71d-2e6c-4a77-8ffe-6c540c0317d8	176f3553-28b9-414e-9417-0fb381369d72	ca11ec33-4d18-40be-a75f-cef12c8f8645	2026-12-08	09:00:00	09:30:00	CONFIRMED	General health checkup	2026-12-07 11:19:57.607	2026-12-07 11:19:57.607
90626c25-f527-4b5f-beb1-aabfd3627696	38c7a39b-753a-44f4-9f81-c7f47a9d1ed7	6144b5c0-a76c-4e6a-b296-843658619bf2	2026-12-15	10:00:00	10:30:00	CONFIRMED	Orthopedic follow-up	2026-12-07 11:19:57.714	2026-12-07 11:19:57.714
3513a2c4-e605-49b7-8103-96274fce141a	800993eb-970d-46a5-89b5-6a2520436ddb	c9d3efb5-85cf-4096-804f-e6d778c276ab	2026-11-24	12:00:00	12:30:00	CANCELLED	Patient requested cancellation	2026-12-07 11:19:57.841	2026-12-07 11:19:57.841
eea78a73-93e1-4b1d-a3e2-7aaecf7f6890	cd93ed30-8d37-4fce-be5a-aba28f40efdd	32b648fc-b340-4fb3-b198-ee3a257e816a	2026-11-25	12:00:00	12:30:00	CANCELLED	Appointment cancelled by patient	2026-12-07 11:19:57.965	2026-12-07 11:19:57.965
7ff7e802-50b6-45e0-8557-3f26e9d7f659	800993eb-970d-46a5-89b5-6a2520436ddb	ca11ec33-4d18-40be-a75f-cef12c8f8645	2026-12-29	10:30:00	11:00:00	CONFIRMED	Automated R1 primary booking	2026-12-07 11:54:21.432	2026-12-07 11:54:21.432
\.


--
-- TOC entry 3679 (class 0 OID 43259)
-- Dependencies: 224
-- Data for Name: doctor_availability; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor_availability (id, "doctorId", "dayOfWeek", "startTime", "endTime", "slotDuration", "isAvailable", "createdAt", "updatedAt") FROM stdin;
30000000-0000-4000-8000-000000000001	20000000-0000-4000-8000-000000000001	TUESDAY	09:00:00	13:00:00	30	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
30000000-0000-4000-8000-000000000002	20000000-0000-4000-8000-000000000001	WEDNESDAY	14:00:00	18:00:00	30	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
30000000-0000-4000-8000-000000000003	20000000-0000-4000-8000-000000000002	TUESDAY	10:00:00	14:00:00	30	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
30000000-0000-4000-8000-000000000004	20000000-0000-4000-8000-000000000002	WEDNESDAY	09:00:00	13:00:00	30	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
f479eb15-fa01-43d1-a623-0bc3c1c12e5a	ca11ec33-4d18-40be-a75f-cef12c8f8645	TUESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:47.632	2026-12-07 11:19:47.632
eae09ef8-a324-44b2-966a-819d758e64b5	ca11ec33-4d18-40be-a75f-cef12c8f8645	WEDNESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:47.935	2026-12-07 11:19:47.935
6ebbe21d-39e6-4737-9684-157bb98906d9	6144b5c0-a76c-4e6a-b296-843658619bf2	TUESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:48.249	2026-12-07 11:19:48.249
cb654917-a2f7-4061-8bd9-89b2231a776c	6144b5c0-a76c-4e6a-b296-843658619bf2	WEDNESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:48.563	2026-12-07 11:19:48.563
576ef264-19a2-4501-a17d-9736f49203d8	c9d3efb5-85cf-4096-804f-e6d778c276ab	TUESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:48.858	2026-12-07 11:19:48.858
a7749616-8928-4816-aab2-4adfc9ed4c90	c9d3efb5-85cf-4096-804f-e6d778c276ab	WEDNESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:49.138	2026-12-07 11:19:49.138
44375a75-fe8a-4869-99f7-972438a8198a	32b648fc-b340-4fb3-b198-ee3a257e816a	TUESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:49.453	2026-12-07 11:19:49.453
a75a8954-3602-466f-9093-8b0d5e51bf62	32b648fc-b340-4fb3-b198-ee3a257e816a	WEDNESDAY	09:00:00	13:00:00	30	t	2026-12-07 11:19:49.753	2026-12-07 11:19:49.753
\.


--
-- TOC entry 3678 (class 0 OID 43238)
-- Dependencies: 223
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctors (id, "userId", specialization, qualifications, "experienceYears", "consultationFee", rating, bio, "isAvailable", "createdAt", "updatedAt") FROM stdin;
20000000-0000-4000-8000-000000000001	00000000-0000-4000-8000-000000000002	Cardiology	MBBS, MD Cardiology	10	800.00	4.80	Cardiology specialist.	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
20000000-0000-4000-8000-000000000002	00000000-0000-4000-8000-000000000003	General Medicine	MBBS, MD General Medicine	7	600.00	4.60	General medicine specialist.	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
ca11ec33-4d18-40be-a75f-cef12c8f8645	e84863d2-376b-477a-aa1f-2afd509c2d22	Pediatrics	MBBS, MD Pediatrics	9	650.00	0.00	Experienced pediatrician providing child healthcare.	t	2026-12-07 11:19:45.318	2026-12-07 11:19:45.318
6144b5c0-a76c-4e6a-b296-843658619bf2	ad079d11-f988-49ef-964d-9abf95ca851f	Orthopedics	MBBS, MS Orthopedics	12	800.00	0.00	Specialist in bone and joint care.	t	2026-12-07 11:19:45.956	2026-12-07 11:19:45.956
c9d3efb5-85cf-4096-804f-e6d778c276ab	6fa9becf-fc72-4461-8b91-a476dc85a862	Neurology	MBBS, DM Neurology	8	750.00	0.00	Neurologist specializing in nervous system disorders.	t	2026-12-07 11:19:46.582	2026-12-07 11:19:46.582
32b648fc-b340-4fb3-b198-ee3a257e816a	0d2c18e6-acd9-486c-9ccb-3159e196ca73	General Medicine	MBBS, MD General Medicine	10	550.00	0.00	General physician focused on preventive healthcare.	t	2026-12-07 11:19:47.33	2026-12-07 11:54:27.098
\.


--
-- TOC entry 3686 (class 0 OID 43384)
-- Dependencies: 231
-- Data for Name: inventory_movements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inventory_movements (id, "medicineId", "orderId", "performedById", type, quantity, note, "createdAt") FROM stdin;
a0000000-0000-4000-8000-000000000001	50000000-0000-4000-8000-000000000001	\N	00000000-0000-4000-8000-000000000007	STOCK_IN	500	Initial stock.	2026-12-07 08:39:32.964
a0000000-0000-4000-8000-000000000002	50000000-0000-4000-8000-000000000002	\N	00000000-0000-4000-8000-000000000007	STOCK_IN	200	Initial stock.	2026-12-07 08:39:32.964
a0000000-0000-4000-8000-000000000003	50000000-0000-4000-8000-000000000003	\N	00000000-0000-4000-8000-000000000007	STOCK_IN	300	Initial stock.	2026-12-07 08:39:32.964
a0000000-0000-4000-8000-000000000004	50000000-0000-4000-8000-000000000004	\N	00000000-0000-4000-8000-000000000007	STOCK_IN	150	Initial stock.	2026-12-07 08:39:32.964
a0000000-0000-4000-8000-000000000005	50000000-0000-4000-8000-000000000005	\N	00000000-0000-4000-8000-000000000007	STOCK_IN	20	Initial stock.	2026-12-07 08:39:32.964
a0000000-0000-4000-8000-000000000006	50000000-0000-4000-8000-000000000006	\N	00000000-0000-4000-8000-000000000007	STOCK_IN	100	Initial stock.	2026-12-07 08:39:32.964
a0000000-0000-4000-8000-000000000007	50000000-0000-4000-8000-000000000001	80000000-0000-4000-8000-000000000001	00000000-0000-4000-8000-000000000007	STOCK_OUT	10	Delivered development order.	2026-12-07 08:39:32.964
a0000000-0000-4000-8000-000000000008	50000000-0000-4000-8000-000000000004	80000000-0000-4000-8000-000000000001	00000000-0000-4000-8000-000000000007	STOCK_OUT	5	Delivered development order.	2026-12-07 08:39:32.964
7ca67c8d-6c31-479e-92ad-789441dd2dab	50000000-0000-4000-8000-000000000003	81fe0235-d412-42d3-8af4-29c4570ff58d	00000000-0000-4000-8000-000000000005	STOCK_OUT	2	Stock deducted for order 81fe0235-d412-42d3-8af4-29c4570ff58d	2026-12-07 09:57:12.524
db431860-6b8c-4396-8caf-cad1191f4471	c22878bf-f535-4329-a78b-ad50094910bd	d277a2f9-568c-4d88-9ded-47a6ea71a9ab	b0e929af-d8ea-42e5-9a4e-44cfcb533690	STOCK_OUT	4	Stock deducted for order d277a2f9-568c-4d88-9ded-47a6ea71a9ab	2026-12-07 11:44:32
2164f075-506d-4ce7-8a24-d32acc305f88	c22878bf-f535-4329-a78b-ad50094910bd	d9c64476-ec54-4772-8fd1-e7a6b530541e	b0e929af-d8ea-42e5-9a4e-44cfcb533690	STOCK_OUT	4	Stock deducted for order d9c64476-ec54-4772-8fd1-e7a6b530541e	2026-12-07 11:46:46.806
e2122a23-81ea-4733-85e4-37c7b6905903	c22878bf-f535-4329-a78b-ad50094910bd	26d9c10d-3c8b-4dae-8ffc-23fe1e8bb942	b0e929af-d8ea-42e5-9a4e-44cfcb533690	STOCK_OUT	4	Stock deducted for order 26d9c10d-3c8b-4dae-8ffc-23fe1e8bb942	2026-12-07 11:50:28.252
fe8fc014-6327-4f32-b620-7789548612bf	c22878bf-f535-4329-a78b-ad50094910bd	311bec41-f37f-4de7-bbe7-064d6589e929	b0e929af-d8ea-42e5-9a4e-44cfcb533690	STOCK_OUT	4	Stock deducted for order 311bec41-f37f-4de7-bbe7-064d6589e929	2026-12-07 11:54:24.658
\.


--
-- TOC entry 3688 (class 0 OID 43416)
-- Dependencies: 233
-- Data for Name: lab_bookings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.lab_bookings (id, "patientId", "labTestId", "doctorId", "bookingDate", status, "collectedAt", "reportReadyAt", notes, "createdAt", "updatedAt") FROM stdin;
c0000000-0000-4000-8000-000000000001	10000000-0000-4000-8000-000000000001	b0000000-0000-4000-8000-000000000001	20000000-0000-4000-8000-000000000001	2026-12-05	REPORT_READY	2026-12-07 08:39:32.964+00	2026-12-07 08:39:32.964+00	Development test booking.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
c0000000-0000-4000-8000-000000000002	10000000-0000-4000-8000-000000000002	b0000000-0000-4000-8000-000000000002	20000000-0000-4000-8000-000000000002	2026-12-07	SAMPLE_COLLECTED	2026-12-07 08:39:32.964+00	\N	Development test booking.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
c0000000-0000-4000-8000-000000000003	10000000-0000-4000-8000-000000000003	b0000000-0000-4000-8000-000000000003	\N	2026-12-08	BOOKED	\N	\N	Development test booking.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
\.


--
-- TOC entry 3689 (class 0 OID 43433)
-- Dependencies: 234
-- Data for Name: lab_reports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.lab_reports (id, "bookingId", "resultSummary", "reportFileUrl", remarks, "generatedAt", "createdAt", "updatedAt") FROM stdin;
d0000000-0000-4000-8000-000000000001	c0000000-0000-4000-8000-000000000001	Synthetic development report. No real laboratory results.	\N	Development testing only. Not for clinical use.	2026-12-07 08:39:32.964+00	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
\.


--
-- TOC entry 3687 (class 0 OID 43398)
-- Dependencies: 232
-- Data for Name: lab_tests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.lab_tests (id, name, code, description, price, "preparationInstructions", "turnaroundHours", "isActive", "createdAt", "updatedAt") FROM stdin;
b0000000-0000-4000-8000-000000000001	Complete Blood Count	LAB-CBC	Measures different components of blood.	450.00	Follow laboratory instructions.	24	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
b0000000-0000-4000-8000-000000000002	Blood Glucose Test	LAB-BGT	Measures blood glucose level.	150.00	Follow the instructions provided by the laboratory.	12	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
b0000000-0000-4000-8000-000000000003	Lipid Profile	LAB-LIP	Measures cholesterol and triglycerides.	650.00	Follow laboratory fasting instructions.	24	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
b6d4a6d6-a33f-4b2b-9dfe-a6f68327adf7	Liver Function Test	LFT-SEED	Measures liver health indicators.	650.00	Follow laboratory fasting instructions.	24	t	2026-12-07 11:19:56.195	2026-12-07 11:19:56.195
a2ffd37d-d1d5-466d-9168-560b48b2187d	Thyroid Profile	THYROID-SEED	Measures thyroid hormone levels.	550.00	Follow laboratory instructions.	24	t	2026-12-07 11:19:56.497	2026-12-07 11:19:56.497
594736fc-2ac2-4a4e-a083-b81d9ad0283f	Vitamin D Test	VITD-SEED	Measures Vitamin D levels.	800.00	No special preparation unless advised.	48	t	2026-12-07 11:19:56.814	2026-12-07 11:19:56.814
\.


--
-- TOC entry 3681 (class 0 OID 43296)
-- Dependencies: 226
-- Data for Name: medicines; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medicines (id, name, category, "genericName", "brandName", sku, "dosageForm", strength, description, price, stock, "reorderLevel", "expiryDate", "isActive", "createdAt", "updatedAt") FROM stdin;
50000000-0000-4000-8000-000000000001	Paracetamol	Analgesic	Paracetamol	Generic	MED-PAR-001	TABLET	500 mg	Paracetamol tablets.	2.50	490	50	2028-12-31	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
50000000-0000-4000-8000-000000000002	Amoxicillin	Antibiotic	Amoxicillin	Generic	MED-AMX-002	CAPSULE	500 mg	Amoxicillin capsules.	8.00	200	30	2028-10-31	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
50000000-0000-4000-8000-000000000004	Omeprazole	Gastrointestinal	Omeprazole	Generic	MED-OME-004	CAPSULE	20 mg	Omeprazole capsules.	5.00	145	30	2028-11-30	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
50000000-0000-4000-8000-000000000005	Vitamin C	Supplement	Ascorbic Acid	Generic	MED-VTC-005	TABLET	500 mg	Vitamin C tablets.	4.00	20	40	2028-09-30	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
50000000-0000-4000-8000-000000000006	ORS	Electrolyte	Oral Rehydration Salts	Generic	MED-ORS-006	OTHER	Standard	Oral rehydration salts sachet.	20.00	100	20	2028-07-31	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
50000000-0000-4000-8000-000000000003	Cetirizine	Antihistamine	Cetirizine	Generic	MED-CET-003	TABLET	10 mg	Cetirizine tablets.	3.00	298	40	2028-08-31	t	2026-12-07 08:39:32.964	2026-12-07 09:57:12.454
28c5c8ec-e8b7-4230-8405-866e2a100664	Aspirin	Pain Relief	Acetylsalicylic Acid	Ecosprin	MED-SEED-001	TABLET	75 mg	Synthetic seed inventory record.	25.00	0	10	2027-10-31	t	2026-12-07 11:19:53.108	2026-12-07 11:19:53.108
43dcebf6-04b9-4f90-abc5-d426a7c0000a	Cetirizine	Antihistamine	Cetirizine	Cetzine	MED-SEED-002	TABLET	10 mg	Antihistamine medicine.	35.00	4	10	2027-08-31	t	2026-12-07 11:19:53.417	2026-12-07 11:19:53.417
1db6415d-d0ab-4c2b-82bc-c50a9ddec2f3	Azithromycin	Antibiotic	Azithromycin	Azithral	MED-SEED-003	TABLET	500 mg	Antibiotic medicine.	95.00	35	10	2027-12-31	t	2026-12-07 11:19:53.702	2026-12-07 11:19:53.702
9628a7d3-bdbd-4bff-9f20-83c653cebff4	Vitamin C	Supplement	Ascorbic Acid	Limcee	MED-SEED-004	TABLET	500 mg	Vitamin C supplement.	30.00	80	15	2028-04-30	t	2026-12-07 11:19:54.018	2026-12-07 11:19:54.018
2faac789-4395-4989-b236-1d1c6fc26eb8	Metformin	Diabetes	Metformin	Glycomet	MED-SEED-006	TABLET	500 mg	Medicine for blood glucose management.	55.00	120	20	2028-02-29	t	2026-12-07 11:19:54.629	2026-12-07 11:19:54.629
a4bb0d4a-1621-49a1-8257-e308a9077584	Amoxicillin	Antibiotic	Amoxicillin	Mox	MED-SEED-007	CAPSULE	500 mg	Antibiotic medicine.	70.00	0	10	2027-06-30	t	2026-12-07 11:19:54.954	2026-12-07 11:19:54.954
be7d437d-d2f6-4341-afd1-cedec03c537f	ORS	Electrolyte	Oral Rehydration Salts	Electral	MED-SEED-008	OTHER	21 g	Oral rehydration salts.	22.00	50	10	2027-11-30	t	2026-12-07 11:19:55.295	2026-12-07 11:19:55.295
f750b53f-3e08-4a30-9707-910fe5d22f5f	Omeprazole	Gastrointestinal	Omeprazole	Omez	MED-SEED-009	CAPSULE	20 mg	Gastric acid reduction medicine.	40.00	7	10	2026-11-30	t	2026-12-07 11:19:55.594	2026-12-07 11:19:55.594
999b858b-024e-484b-be0c-92b2dce5a248	Calcium Supplement	Supplement	Calcium Carbonate	Shelcal	MED-SEED-010	TABLET	500 mg	Calcium supplement.	65.00	45	10	2026-12-20	t	2026-12-07 11:19:55.888	2026-12-07 11:19:55.888
c22878bf-f535-4329-a78b-ad50094910bd	Ibuprofen	Pain Relief	Ibuprofen	Brufen	MED-SEED-005	TABLET	400 mg	Anti-inflammatory medicine.	45.00	1	10	2027-09-30	t	2026-12-07 11:19:54.318	2026-12-07 11:54:24.603
\.


--
-- TOC entry 3685 (class 0 OID 43368)
-- Dependencies: 230
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (id, "orderId", "medicineId", quantity, "unitPrice", "lineTotal", "createdAt", "updatedAt") FROM stdin;
90000000-0000-4000-8000-000000000001	80000000-0000-4000-8000-000000000001	50000000-0000-4000-8000-000000000001	10	2.50	25.00	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
90000000-0000-4000-8000-000000000002	80000000-0000-4000-8000-000000000001	50000000-0000-4000-8000-000000000004	5	5.00	25.00	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
90000000-0000-4000-8000-000000000003	80000000-0000-4000-8000-000000000002	50000000-0000-4000-8000-000000000003	5	3.00	15.00	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
90000000-0000-4000-8000-000000000004	80000000-0000-4000-8000-000000000003	50000000-0000-4000-8000-000000000006	2	20.00	40.00	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
5e5f3409-1d79-419c-8f8f-252d85399154	81fe0235-d412-42d3-8af4-29c4570ff58d	50000000-0000-4000-8000-000000000003	2	3.00	6.00	2026-12-07 09:57:12.594	2026-12-07 09:57:12.594
639c6339-0e85-4d79-bd73-10ac1f957067	d277a2f9-568c-4d88-9ded-47a6ea71a9ab	c22878bf-f535-4329-a78b-ad50094910bd	4	45.00	180.00	2026-12-07 11:44:32.067	2026-12-07 11:44:32.067
e04dd3e4-5036-42a4-bcce-956fcd79ea77	d9c64476-ec54-4772-8fd1-e7a6b530541e	c22878bf-f535-4329-a78b-ad50094910bd	4	45.00	180.00	2026-12-07 11:46:46.867	2026-12-07 11:46:46.867
99e1b271-b0fa-4bbf-b373-684325576514	26d9c10d-3c8b-4dae-8ffc-23fe1e8bb942	c22878bf-f535-4329-a78b-ad50094910bd	4	45.00	180.00	2026-12-07 11:50:28.308	2026-12-07 11:50:28.308
2a8018a8-33e5-4930-a6cd-b261db4b3e71	311bec41-f37f-4de7-bbe7-064d6589e929	c22878bf-f535-4329-a78b-ad50094910bd	4	45.00	180.00	2026-12-07 11:54:24.721	2026-12-07 11:54:24.721
\.


--
-- TOC entry 3684 (class 0 OID 43352)
-- Dependencies: 229
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, "patientId", "prescriptionId", "totalAmount", status, notes, "deliveredAt", "createdAt", "updatedAt") FROM stdin;
80000000-0000-4000-8000-000000000001	10000000-0000-4000-8000-000000000001	60000000-0000-4000-8000-000000000001	50.00	DELIVERED	Development test order.	2026-12-07 08:39:32.964+00	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
80000000-0000-4000-8000-000000000002	10000000-0000-4000-8000-000000000002	60000000-0000-4000-8000-000000000002	15.00	PENDING	Development test order.	\N	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
80000000-0000-4000-8000-000000000003	10000000-0000-4000-8000-000000000002	\N	40.00	PENDING	Development test order.	\N	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
81fe0235-d412-42d3-8af4-29c4570ff58d	10000000-0000-4000-8000-000000000002	\N	6.00	PENDING	\N	\N	2026-12-07 09:57:12.369	2026-12-07 09:57:12.369
d277a2f9-568c-4d88-9ded-47a6ea71a9ab	800993eb-970d-46a5-89b5-6a2520436ddb	\N	180.00	PENDING	\N	\N	2026-12-07 11:44:31.88	2026-12-07 11:44:31.88
d9c64476-ec54-4772-8fd1-e7a6b530541e	800993eb-970d-46a5-89b5-6a2520436ddb	\N	180.00	PENDING	\N	\N	2026-12-07 11:46:46.682	2026-12-07 11:46:46.682
26d9c10d-3c8b-4dae-8ffc-23fe1e8bb942	800993eb-970d-46a5-89b5-6a2520436ddb	\N	180.00	PENDING	\N	\N	2026-12-07 11:50:28.131	2026-12-07 11:50:28.131
311bec41-f37f-4de7-bbe7-064d6589e929	800993eb-970d-46a5-89b5-6a2520436ddb	\N	180.00	PENDING	\N	\N	2026-12-07 11:54:24.546	2026-12-07 11:54:24.546
\.


--
-- TOC entry 3677 (class 0 OID 43224)
-- Dependencies: 222
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.patients (id, "userId", "dateOfBirth", gender, "bloodGroup", address, allergies, "emergencyContact", "createdAt", "updatedAt") FROM stdin;
10000000-0000-4000-8000-000000000001	00000000-0000-4000-8000-000000000004	1998-04-12	MALE	O_POSITIVE	Bengaluru, Karnataka	No known allergies	9000000014	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
10000000-0000-4000-8000-000000000002	00000000-0000-4000-8000-000000000005	2000-09-21	FEMALE	B_POSITIVE	Hubballi, Karnataka	Penicillin	9000000015	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
10000000-0000-4000-8000-000000000003	00000000-0000-4000-8000-000000000006	1995-02-08	MALE	A_POSITIVE	Dharwad, Karnataka	\N	9000000016	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
800993eb-970d-46a5-89b5-6a2520436ddb	b0e929af-d8ea-42e5-9a4e-44cfcb533690	1998-05-14	FEMALE	A_POSITIVE	Bengaluru, Karnataka	None reported	9876502001	2026-12-07 11:19:50.365	2026-12-07 11:19:50.365
cd93ed30-8d37-4fce-be5a-aba28f40efdd	4bf32c35-6cfb-4b8a-ae0f-776fa57c548e	1995-08-21	MALE	B_POSITIVE	Hubballi, Karnataka	Penicillin	9876502002	2026-12-07 11:19:50.963	2026-12-07 11:19:50.963
eda86acc-31ac-4b55-be5f-65dd6caac475	76ad17ee-01eb-4acf-a698-ceacb369b547	2000-02-11	FEMALE	O_POSITIVE	Dharwad, Karnataka	None reported	9876502003	2026-12-07 11:19:51.554	2026-12-07 11:19:51.554
176f3553-28b9-414e-9417-0fb381369d72	276c92be-a775-4c72-9cc9-8a2a79f1a618	1997-11-03	MALE	AB_POSITIVE	Pune, Maharashtra	Dust allergy	9876502004	2026-12-07 11:19:52.165	2026-12-07 11:19:52.165
38c7a39b-753a-44f4-9f81-c7f47a9d1ed7	88909460-4a0b-4ac3-9e7b-c658d85c9214	1999-07-19	FEMALE	O_NEGATIVE	Mangaluru, Karnataka	None reported	9876502005	2026-12-07 11:19:52.776	2026-12-07 11:19:52.776
\.


--
-- TOC entry 3683 (class 0 OID 43335)
-- Dependencies: 228
-- Data for Name: prescription_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.prescription_items (id, "prescriptionId", "medicineId", dose, frequency, duration, quantity, instructions, "createdAt", "updatedAt") FROM stdin;
70000000-0000-4000-8000-000000000001	60000000-0000-4000-8000-000000000001	50000000-0000-4000-8000-000000000001	As prescribed	As prescribed	As prescribed	10	Development test record.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
70000000-0000-4000-8000-000000000002	60000000-0000-4000-8000-000000000001	50000000-0000-4000-8000-000000000004	As prescribed	As prescribed	As prescribed	10	Development test record.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
70000000-0000-4000-8000-000000000003	60000000-0000-4000-8000-000000000002	50000000-0000-4000-8000-000000000003	As prescribed	As prescribed	As prescribed	5	Development test record.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
70000000-0000-4000-8000-000000000004	60000000-0000-4000-8000-000000000003	50000000-0000-4000-8000-000000000002	As prescribed	As prescribed	As prescribed	10	Development test record.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
70000000-0000-4000-8000-000000000005	60000000-0000-4000-8000-000000000003	50000000-0000-4000-8000-000000000006	As prescribed	As prescribed	As prescribed	2	Development test record.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
5c3bc1a0-c9f2-4666-8d17-fd85b9f24fa1	372fd246-e8ef-49e6-a07c-7dc9b4cdd944	43dcebf6-04b9-4f90-abc5-d426a7c0000a	1 tablet	Once daily	5 days	5	Take after food.	2026-12-07 11:19:58.294	2026-12-07 11:19:58.294
1fb2cd35-311c-40e1-91af-e6a6ce7db525	372fd246-e8ef-49e6-a07c-7dc9b4cdd944	9628a7d3-bdbd-4bff-9f20-83c653cebff4	1 tablet	Once daily	10 days	10	Take after food.	2026-12-07 11:19:58.294	2026-12-07 11:19:58.294
db8a7965-5230-4749-9b61-867f98ce4601	6300b765-f053-4f6d-84a6-7ead010b2fbd	c22878bf-f535-4329-a78b-ad50094910bd	1 tablet	Twice daily	5 days	10	Take after food.	2026-12-07 11:19:58.672	2026-12-07 11:19:58.672
a81246c8-57fa-4bf4-b200-0564e3e50997	6300b765-f053-4f6d-84a6-7ead010b2fbd	f750b53f-3e08-4a30-9707-910fe5d22f5f	1 capsule	Once daily	5 days	5	Take before food.	2026-12-07 11:19:58.672	2026-12-07 11:19:58.672
76348eed-c9fd-4bdf-bfd9-89f389d74d95	90b994f3-3cc2-4b05-8dec-125a0ce2daf7	2faac789-4395-4989-b236-1d1c6fc26eb8	1 tablet	Twice daily	7 days	14	Take after food.	2026-12-07 11:19:59.034	2026-12-07 11:19:59.034
fd02358d-4ff3-49d0-89f3-7b924492a4d3	90b994f3-3cc2-4b05-8dec-125a0ce2daf7	9628a7d3-bdbd-4bff-9f20-83c653cebff4	1 tablet	Once daily	7 days	7	Take after food.	2026-12-07 11:19:59.034	2026-12-07 11:19:59.034
\.


--
-- TOC entry 3682 (class 0 OID 43319)
-- Dependencies: 227
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.prescriptions (id, "appointmentId", "doctorId", "patientId", notes, status, "createdAt", "updatedAt") FROM stdin;
60000000-0000-4000-8000-000000000001	40000000-0000-4000-8000-000000000001	20000000-0000-4000-8000-000000000001	10000000-0000-4000-8000-000000000001	Synthetic development prescription.	VERIFIED	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
60000000-0000-4000-8000-000000000003	40000000-0000-4000-8000-000000000002	20000000-0000-4000-8000-000000000002	10000000-0000-4000-8000-000000000002	Synthetic development prescription.	PENDING	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
60000000-0000-4000-8000-000000000002	40000000-0000-4000-8000-000000000004	20000000-0000-4000-8000-000000000001	10000000-0000-4000-8000-000000000002	Synthetic development prescription.	VERIFIED	2026-12-07 08:39:32.964	2026-12-07 09:03:20.77
372fd246-e8ef-49e6-a07c-7dc9b4cdd944	941020a7-2ac7-4d3c-a37d-e29a756f8ac4	ca11ec33-4d18-40be-a75f-cef12c8f8645	800993eb-970d-46a5-89b5-6a2520436ddb	Take medicines according to the prescribed schedule.	PENDING	2026-12-07 11:19:58.294	2026-12-07 11:19:58.294
6300b765-f053-4f6d-84a6-7ead010b2fbd	4d05b16f-4863-43c3-866a-299c79e71ced	6144b5c0-a76c-4e6a-b296-843658619bf2	cd93ed30-8d37-4fce-be5a-aba28f40efdd	Follow the prescribed medication schedule.	PENDING	2026-12-07 11:19:58.672	2026-12-07 11:19:58.672
90b994f3-3cc2-4b05-8dec-125a0ce2daf7	b92987b8-09d4-4705-8793-b64c9812e307	c9d3efb5-85cf-4096-804f-e6d778c276ab	eda86acc-31ac-4b55-be5f-65dd6caac475	Follow up as advised by the doctor.	PENDING	2026-12-07 11:19:59.034	2026-12-07 11:19:59.034
\.


--
-- TOC entry 3690 (class 0 OID 43447)
-- Dependencies: 235
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reviews (id, "appointmentId", "doctorId", "patientId", rating, comment, "createdAt", "updatedAt") FROM stdin;
e0000000-0000-4000-8000-000000000001	40000000-0000-4000-8000-000000000001	20000000-0000-4000-8000-000000000001	10000000-0000-4000-8000-000000000001	5	Development test review.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
e0000000-0000-4000-8000-000000000002	40000000-0000-4000-8000-000000000004	20000000-0000-4000-8000-000000000001	10000000-0000-4000-8000-000000000002	4	Development test review.	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
\.


--
-- TOC entry 3676 (class 0 OID 43207)
-- Dependencies: 221
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, "passwordHash", phone, role, "isActive", "createdAt", "updatedAt") FROM stdin;
00000000-0000-4000-8000-000000000001	System Admin	admin@medicare.in	$2a$10$r59yp9.T7og3r4SEc5Ic9epyocAOiZuBaDZYzCp9LKvrwvXUqOmUm	9000000001	ADMIN	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
00000000-0000-4000-8000-000000000002	Dr. Ananya Rao	ananya@medicare.in	$2a$10$HkXq7PD6vQ8w8UaG6Dtd1.uiIVMNXFgaghjcRcKVk3izDiw5qJZQW	9000000002	DOCTOR	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
00000000-0000-4000-8000-000000000003	Dr. Rahul Sharma	rahul@medicare.in	$2a$10$yEkgDIv85a8JGQO1dASFCOhAMBpTrlJG06q255jEFknwZpyvzHJwC	9000000003	DOCTOR	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
00000000-0000-4000-8000-000000000007	Anita Sharma	pharma@medicare.in	$2a$10$q6zx1Ac2n2l26GhhPIoy3uW5n.gWQzMfacU6eHydlHGWMLZwCm6N2	9000000007	PHARMACIST	t	2026-12-07 08:39:32.964	2026-12-07 08:39:32.964
00000000-0000-4000-8000-000000000005	Diya Patel	diya@medicare.in	$2a$10$qujlDbTzKKkUNSUp58Fj4OmuFDqjdMR5ZBJ439kuZgWOSs71GQY0.	9000000005	PATIENT	t	2026-12-07 08:39:32.964	2026-12-07 10:52:32.265
00000000-0000-4000-8000-000000000004	Aarav Mehta	aarav@medicare.in	$2a$10$2up.m30C6BtED4XJDgx/jOT1VDbPdwFI6YtmTWcC7CteL/9ZEuhde	9000000004	PATIENT	t	2026-12-07 08:39:32.964	2026-12-07 10:52:40.706
00000000-0000-4000-8000-000000000006	Kabir Nair	kabir@medicare.in	$2a$10$ltSTpUkf5WNMKoza/GvsqOLPylFPH8xjs6uVPUzS4DVFWMXmLvKV6	9000000006	PATIENT	t	2026-12-07 08:39:32.964	2026-12-07 10:52:48.995
e84863d2-376b-477a-aa1f-2afd509c2d22	Dr. Meera Nair	meera@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876501001	DOCTOR	t	2026-12-07 11:19:44.988	2026-12-07 11:19:44.988
ad079d11-f988-49ef-964d-9abf95ca851f	Dr. Vikram Desai	vikram@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876501002	DOCTOR	t	2026-12-07 11:19:45.626	2026-12-07 11:19:45.626
6fa9becf-fc72-4461-8b91-a476dc85a862	Dr. Neha Kulkarni	neha@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876501003	DOCTOR	t	2026-12-07 11:19:46.271	2026-12-07 11:19:46.271
0d2c18e6-acd9-486c-9ccb-3159e196ca73	Dr. Arjun Reddy	arjun@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876501004	DOCTOR	t	2026-12-07 11:19:47.026	2026-12-07 11:19:47.026
b0e929af-d8ea-42e5-9a4e-44cfcb533690	Kavya Rao	kavya@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876502001	PATIENT	t	2026-12-07 11:19:50.066	2026-12-07 11:19:50.066
4bf32c35-6cfb-4b8a-ae0f-776fa57c548e	Rohan Patil	rohan@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876502002	PATIENT	t	2026-12-07 11:19:50.668	2026-12-07 11:19:50.668
76ad17ee-01eb-4acf-a698-ceacb369b547	Sneha Joshi	sneha@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876502003	PATIENT	t	2026-12-07 11:19:51.26	2026-12-07 11:19:51.26
276c92be-a775-4c72-9cc9-8a2a79f1a618	Aditya Kulkarni	aditya@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876502004	PATIENT	t	2026-12-07 11:19:51.854	2026-12-07 11:19:51.854
88909460-4a0b-4ac3-9e7b-c658d85c9214	Pooja Shetty	pooja@medicare.in	$2b$12$ujw20oPrNAuQGF6XL4/ek.9Z569i8uz.mRNWnbpyS.d0U1kYOMnzi	9876502005	PATIENT	t	2026-12-07 11:19:52.472	2026-12-07 11:19:52.472
\.


--
-- TOC entry 3434 (class 2606 OID 43091)
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- TOC entry 3452 (class 2606 OID 43295)
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- TOC entry 3447 (class 2606 OID 43277)
-- Name: doctor_availability doctor_availability_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_availability
    ADD CONSTRAINT doctor_availability_pkey PRIMARY KEY (id);


--
-- TOC entry 3442 (class 2606 OID 43258)
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- TOC entry 3485 (class 2606 OID 43397)
-- Name: inventory_movements inventory_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT inventory_movements_pkey PRIMARY KEY (id);


--
-- TOC entry 3494 (class 2606 OID 43432)
-- Name: lab_bookings lab_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_pkey PRIMARY KEY (id);


--
-- TOC entry 3498 (class 2606 OID 43446)
-- Name: lab_reports lab_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_reports
    ADD CONSTRAINT lab_reports_pkey PRIMARY KEY (id);


--
-- TOC entry 3490 (class 2606 OID 43415)
-- Name: lab_tests lab_tests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_tests
    ADD CONSTRAINT lab_tests_pkey PRIMARY KEY (id);


--
-- TOC entry 3459 (class 2606 OID 43318)
-- Name: medicines medicines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medicines
    ADD CONSTRAINT medicines_pkey PRIMARY KEY (id);


--
-- TOC entry 3480 (class 2606 OID 43383)
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- TOC entry 3474 (class 2606 OID 43367)
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- TOC entry 3439 (class 2606 OID 43237)
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- TOC entry 3470 (class 2606 OID 43351)
-- Name: prescription_items prescription_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_pkey PRIMARY KEY (id);


--
-- TOC entry 3466 (class 2606 OID 43334)
-- Name: prescriptions prescriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_pkey PRIMARY KEY (id);


--
-- TOC entry 3503 (class 2606 OID 43461)
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- TOC entry 3437 (class 2606 OID 43223)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 3448 (class 1259 OID 43467)
-- Name: appointments_doctorId_appointmentDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "appointments_doctorId_appointmentDate_idx" ON public.appointments USING btree ("doctorId", "appointmentDate");


--
-- TOC entry 3449 (class 1259 OID 49152)
-- Name: appointments_doctor_slot_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX appointments_doctor_slot_unique ON public.appointments USING btree ("doctorId", "appointmentDate", "slotTime") WHERE (status <> 'CANCELLED'::public."AppointmentStatus");


--
-- TOC entry 3450 (class 1259 OID 43468)
-- Name: appointments_patientId_appointmentDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "appointments_patientId_appointmentDate_idx" ON public.appointments USING btree ("patientId", "appointmentDate");


--
-- TOC entry 3453 (class 1259 OID 43469)
-- Name: appointments_status_appointmentDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "appointments_status_appointmentDate_idx" ON public.appointments USING btree (status, "appointmentDate");


--
-- TOC entry 3445 (class 1259 OID 43466)
-- Name: doctor_availability_doctorId_dayOfWeek_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "doctor_availability_doctorId_dayOfWeek_key" ON public.doctor_availability USING btree ("doctorId", "dayOfWeek");


--
-- TOC entry 3443 (class 1259 OID 43465)
-- Name: doctors_specialization_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX doctors_specialization_idx ON public.doctors USING btree (specialization);


--
-- TOC entry 3444 (class 1259 OID 43464)
-- Name: doctors_userId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "doctors_userId_key" ON public.doctors USING btree ("userId");


--
-- TOC entry 3481 (class 1259 OID 43487)
-- Name: inventory_movements_medicineId_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "inventory_movements_medicineId_createdAt_idx" ON public.inventory_movements USING btree ("medicineId", "createdAt");


--
-- TOC entry 3482 (class 1259 OID 43488)
-- Name: inventory_movements_orderId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "inventory_movements_orderId_idx" ON public.inventory_movements USING btree ("orderId");


--
-- TOC entry 3483 (class 1259 OID 43489)
-- Name: inventory_movements_performedById_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "inventory_movements_performedById_idx" ON public.inventory_movements USING btree ("performedById");


--
-- TOC entry 3491 (class 1259 OID 43494)
-- Name: lab_bookings_doctorId_bookingDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "lab_bookings_doctorId_bookingDate_idx" ON public.lab_bookings USING btree ("doctorId", "bookingDate");


--
-- TOC entry 3492 (class 1259 OID 43493)
-- Name: lab_bookings_patientId_bookingDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "lab_bookings_patientId_bookingDate_idx" ON public.lab_bookings USING btree ("patientId", "bookingDate");


--
-- TOC entry 3495 (class 1259 OID 43495)
-- Name: lab_bookings_status_bookingDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "lab_bookings_status_bookingDate_idx" ON public.lab_bookings USING btree (status, "bookingDate");


--
-- TOC entry 3496 (class 1259 OID 43496)
-- Name: lab_reports_bookingId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "lab_reports_bookingId_key" ON public.lab_reports USING btree ("bookingId");


--
-- TOC entry 3486 (class 1259 OID 43490)
-- Name: lab_tests_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX lab_tests_code_key ON public.lab_tests USING btree (code);


--
-- TOC entry 3487 (class 1259 OID 43492)
-- Name: lab_tests_isActive_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "lab_tests_isActive_idx" ON public.lab_tests USING btree ("isActive");


--
-- TOC entry 3488 (class 1259 OID 43491)
-- Name: lab_tests_name_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX lab_tests_name_idx ON public.lab_tests USING btree (name);


--
-- TOC entry 3454 (class 1259 OID 43472)
-- Name: medicines_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medicines_category_idx ON public.medicines USING btree (category);


--
-- TOC entry 3455 (class 1259 OID 43474)
-- Name: medicines_expiryDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "medicines_expiryDate_idx" ON public.medicines USING btree ("expiryDate");


--
-- TOC entry 3456 (class 1259 OID 43475)
-- Name: medicines_isActive_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "medicines_isActive_idx" ON public.medicines USING btree ("isActive");


--
-- TOC entry 3457 (class 1259 OID 43471)
-- Name: medicines_name_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medicines_name_idx ON public.medicines USING btree (name);


--
-- TOC entry 3460 (class 1259 OID 43470)
-- Name: medicines_sku_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX medicines_sku_key ON public.medicines USING btree (sku);


--
-- TOC entry 3461 (class 1259 OID 43473)
-- Name: medicines_stock_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medicines_stock_idx ON public.medicines USING btree (stock);


--
-- TOC entry 3477 (class 1259 OID 43485)
-- Name: order_items_medicineId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "order_items_medicineId_idx" ON public.order_items USING btree ("medicineId");


--
-- TOC entry 3478 (class 1259 OID 43486)
-- Name: order_items_orderId_medicineId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "order_items_orderId_medicineId_key" ON public.order_items USING btree ("orderId", "medicineId");


--
-- TOC entry 3472 (class 1259 OID 43482)
-- Name: orders_patientId_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "orders_patientId_createdAt_idx" ON public.orders USING btree ("patientId", "createdAt");


--
-- TOC entry 3475 (class 1259 OID 43483)
-- Name: orders_prescriptionId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "orders_prescriptionId_idx" ON public.orders USING btree ("prescriptionId");


--
-- TOC entry 3476 (class 1259 OID 43484)
-- Name: orders_status_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "orders_status_createdAt_idx" ON public.orders USING btree (status, "createdAt");


--
-- TOC entry 3440 (class 1259 OID 43463)
-- Name: patients_userId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "patients_userId_key" ON public.patients USING btree ("userId");


--
-- TOC entry 3468 (class 1259 OID 43480)
-- Name: prescription_items_medicineId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "prescription_items_medicineId_idx" ON public.prescription_items USING btree ("medicineId");


--
-- TOC entry 3471 (class 1259 OID 43481)
-- Name: prescription_items_prescriptionId_medicineId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "prescription_items_prescriptionId_medicineId_key" ON public.prescription_items USING btree ("prescriptionId", "medicineId");


--
-- TOC entry 3462 (class 1259 OID 43476)
-- Name: prescriptions_appointmentId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "prescriptions_appointmentId_key" ON public.prescriptions USING btree ("appointmentId");


--
-- TOC entry 3463 (class 1259 OID 43477)
-- Name: prescriptions_doctorId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "prescriptions_doctorId_idx" ON public.prescriptions USING btree ("doctorId");


--
-- TOC entry 3464 (class 1259 OID 43478)
-- Name: prescriptions_patientId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "prescriptions_patientId_idx" ON public.prescriptions USING btree ("patientId");


--
-- TOC entry 3467 (class 1259 OID 43479)
-- Name: prescriptions_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX prescriptions_status_idx ON public.prescriptions USING btree (status);


--
-- TOC entry 3499 (class 1259 OID 43497)
-- Name: reviews_appointmentId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "reviews_appointmentId_key" ON public.reviews USING btree ("appointmentId");


--
-- TOC entry 3500 (class 1259 OID 43498)
-- Name: reviews_doctorId_createdAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "reviews_doctorId_createdAt_idx" ON public.reviews USING btree ("doctorId", "createdAt");


--
-- TOC entry 3501 (class 1259 OID 43499)
-- Name: reviews_patientId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "reviews_patientId_idx" ON public.reviews USING btree ("patientId");


--
-- TOC entry 3435 (class 1259 OID 43462)
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- TOC entry 3507 (class 2606 OID 43520)
-- Name: appointments appointments_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT "appointments_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3508 (class 2606 OID 43515)
-- Name: appointments appointments_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT "appointments_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3506 (class 2606 OID 43510)
-- Name: doctor_availability doctor_availability_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_availability
    ADD CONSTRAINT "doctor_availability_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3505 (class 2606 OID 43505)
-- Name: doctors doctors_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT "doctors_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3518 (class 2606 OID 43570)
-- Name: inventory_movements inventory_movements_medicineId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES public.medicines(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3519 (class 2606 OID 43575)
-- Name: inventory_movements inventory_movements_orderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3520 (class 2606 OID 43580)
-- Name: inventory_movements inventory_movements_performedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_movements
    ADD CONSTRAINT "inventory_movements_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3521 (class 2606 OID 43595)
-- Name: lab_bookings lab_bookings_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT "lab_bookings_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3522 (class 2606 OID 43590)
-- Name: lab_bookings lab_bookings_labTestId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT "lab_bookings_labTestId_fkey" FOREIGN KEY ("labTestId") REFERENCES public.lab_tests(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3523 (class 2606 OID 43585)
-- Name: lab_bookings lab_bookings_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT "lab_bookings_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3524 (class 2606 OID 43600)
-- Name: lab_reports lab_reports_bookingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_reports
    ADD CONSTRAINT "lab_reports_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES public.lab_bookings(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3516 (class 2606 OID 43565)
-- Name: order_items order_items_medicineId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT "order_items_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES public.medicines(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3517 (class 2606 OID 43560)
-- Name: order_items order_items_orderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT "order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3514 (class 2606 OID 43550)
-- Name: orders orders_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "orders_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3515 (class 2606 OID 43555)
-- Name: orders orders_prescriptionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "orders_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES public.prescriptions(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3504 (class 2606 OID 43500)
-- Name: patients patients_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT "patients_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3512 (class 2606 OID 43545)
-- Name: prescription_items prescription_items_medicineId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT "prescription_items_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES public.medicines(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3513 (class 2606 OID 43540)
-- Name: prescription_items prescription_items_prescriptionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT "prescription_items_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES public.prescriptions(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3509 (class 2606 OID 43525)
-- Name: prescriptions prescriptions_appointmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT "prescriptions_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES public.appointments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3510 (class 2606 OID 43530)
-- Name: prescriptions prescriptions_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT "prescriptions_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3511 (class 2606 OID 43535)
-- Name: prescriptions prescriptions_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT "prescriptions_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3525 (class 2606 OID 43605)
-- Name: reviews reviews_appointmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "reviews_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES public.appointments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3526 (class 2606 OID 43610)
-- Name: reviews reviews_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "reviews_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 3527 (class 2606 OID 43615)
-- Name: reviews reviews_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "reviews_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


-- Completed on 2026-12-07 12:46:08 UTC

--
-- PostgreSQL database dump complete
--

\unrestrict uOAsKwGMXuzpxFkbb4pImrTYSdofdSJXBMTjwRzEOHMZ5S067p52yM3jm3pGHPa

