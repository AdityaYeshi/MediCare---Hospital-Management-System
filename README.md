# MediCare - Hospital Management System 🏥

A complete, full-stack **Hospital Management System** built with **Java (Spring Boot 3)** REST API backend, **Angular 17** Single-Page Application (SPA) frontend with **Bootstrap 5** styling, and **MySQL / H2** database support.

---

## 🌟 Key Features

1. **User Authentication & Authorization**: Role-based access control (`ADMIN`, `DOCTOR`, `RECEPTIONIST`, `PATIENT`) with pre-seeded demo accounts.
2. **Patient Management**: Patient registration with auto-generated IDs (`PAT-xxxx`), search bar, detail views, edit, and deletion.
3. **Doctor Management**: Doctor registration (`DOC-xxxx`), specialization filtering (Cardiology, Orthopedics, Pediatrics, etc.), availability schedules, fee management, and active/inactive status toggles.
4. **Appointment Booking & Conflict Detection**: Booking interface with patient/doctor dropdowns, date & time pickers, reschedule modals, status manager (`SCHEDULED`, `COMPLETED`, `CANCELLED`), and automated **double-booking conflict prevention**.
5. **Medical Records & Clinical History**: Patient medical history timeline in reverse chronological order, diagnosis logger, treatment tracker, and prescription manager (`REC-xxxx`).
6. **Dashboard Analytics**: Real-time KPI cards (Total Patients, Active Doctors, Today's Schedule, Pending, Completed) and recent activity logs.

---

## 🛠️ Technology Stack

- **Backend**: Java 17, Spring Boot 3.2, Spring Data JPA, Hibernate, REST API, Maven
- **Frontend**: Angular 17, TypeScript, HTML5, CSS3, Bootstrap 5, Bootstrap Icons
- **Database**: MySQL 8.0 & H2 In-Memory / File Database (Zero-configuration fallback)

---

## 🚀 Quick Start Guide

### Prerequisites
- **Java 17+** installed
- **Node.js 18+** and **npm** installed

### 1. Run Backend (Spring Boot API)
```bash
# From project root
d:\Projects\hospital-management-system\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run -f backend/pom.xml
```
*Backend runs on `http://localhost:8080`*

### 2. Run Frontend (Angular Web App)
```bash
cd frontend
npm start
```
*Frontend runs on `http://localhost:4200`*

---

## 🔑 Default Credentials

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `Password123!` |
| **Doctor** | `drpriya` | `Password123!` |
| **Receptionist** | `reception` | `Password123!` |

---

## 📁 Repository Structure

```
hospital-management-system/
├── backend/                  # Spring Boot REST API
│   ├── src/main/java/        # Entities, Repositories, Services, Controllers
│   └── src/main/resources/   # Application properties & SQL scripts
├── frontend/                 # Angular SPA Web Application
│   ├── src/app/components/   # Dashboard, Patients, Doctors, Appointments, Medical Records
│   └── src/app/core/         # Services & Guards
└── README.md
```
