# 🏥 SmartQueue

### Intelligent Hospital Queue & Bottleneck Management System

SmartQueue is a hospital queue management system designed to improve **patient flow and waiting-time management**.

Instead of only generating tokens, SmartQueue monitors the movement of patients across different hospital departments and helps staff identify and manage **bottlenecks** that can cause unexpected delays.

---

## 🎯 Problem

In a hospital, a patient may need to pass through multiple stages:

```text
Registration
     ↓
Doctor Consultation
     ↓
Laboratory / Tests
     ↓
Pharmacy
     ↓
OT / Other Departments
```

A delay in one department can create a queue and increase the waiting time for many patients.

Traditional token systems mainly manage the patient's turn, but they may not provide enough visibility into **where the delay is happening and how the hospital staff can respond**.

---

## 💡 Our Solution

SmartQueue provides a centralized view of the patient journey.

The system allows hospital staff to update patient progress at each stage and monitors the overall queue.

When a department becomes overloaded, SmartQueue identifies a potential **bottleneck** and provides staff with information and recommended actions.

### Core idea

> **Don't just manage the queue — monitor and manage the patient flow.**

---

## 🔄 Patient Flow

```text
Patient Registration
        ↓
Token Generation
        ↓
Doctor Consultation
        ↓
Laboratory / Test
        ↓
Pharmacy
        ↓
OT / Required Department
        ↓
Treatment Completed
```

At each stage, the responsible staff member can update the patient's status.

Example:

```text
Waiting → In Progress → Completed
```

After completing one stage, the patient can move to the next required stage.

---

## 🚨 Bottleneck Management

A bottleneck occurs when one department cannot process patients as quickly as they arrive.

For example:

```text
Patient Flow

Doctor
  ↓
  ↓
  ↓
Laboratory
  ↓
  ↓
  ↓
🚨 Queue Increasing
```

SmartQueue monitors this situation and displays the affected department, queue information and bottleneck status.

Staff can review the recommendation and take an appropriate action.

### When additional resources are unavailable

The system does not assume that another doctor, laboratory or staff member is always available.

If no additional capacity exists, patients remain in the queue while SmartQueue continues to:

* Track their status
* Monitor waiting time
* Monitor the bottleneck
* Keep staff informed
* Support operational decision-making

---

## 👥 User Roles

Different hospital staff members are responsible for different stages.

| Role               | Responsibility                        |
| ------------------ | ------------------------------------- |
| Admin              | Monitor overall hospital flow         |
| Doctor             | Update consultation status            |
| Laboratory Staff   | Update laboratory/test status         |
| Pharmacy Staff     | Update pharmacy status                |
| OT Staff           | Update OT-related status              |
| Registration Staff | Register patients and generate tokens |

---

## ✨ Current Implementation

The current hackathon prototype includes:

* Patient registration
* Token generation
* Patient queue management
* Patient status updates
* Department-based patient flow
* Doctor workflow
* Laboratory workflow
* Pharmacy workflow
* Bottleneck detection
* Bottleneck monitoring
* Recommendation workflow
* Approve/action workflow
* ASP.NET Core backend APIs
* React frontend
* SQL Server database
* Entity Framework Core migrations
* Swagger API testing

---

## 🧠 Innovation

A basic queue system answers:

> **"Who is next?"**

SmartQueue focuses on a bigger question:

> **"Where is the patient flow getting delayed, and what can staff do about it?"**

### Traditional System

```text
Patient
   ↓
Token
   ↓
Wait
   ↓
Service
```

### SmartQueue

```text
Patient
   ↓
Token
   ↓
Department Flow
   ↓
Continuous Monitoring
   ↓
Bottleneck Detection
   ↓
Recommendation
   ↓
Staff Action
   ↓
Monitor
```

---

## 🏗️ System Architecture

```text
                 SmartQueue
                     │
          ┌──────────┴──────────┐
          │                     │
       Frontend              Backend
        React              ASP.NET Core
          │                     │
          │                   REST API
          │                     │
          └──────────┬──────────┘
                     │
                SQL Server
```

---

## 🛠️ Technology Stack

### Frontend

* React.js
* JavaScript / JSX
* Tailwind CSS
* Axios
* React Router

### Backend

* C#
* ASP.NET Core Web API
* Entity Framework Core
* REST APIs
* Swagger

### Database

* Microsoft SQL Server
* EF Core Migrations

### Tools

* Git
* GitHub
* Visual Studio / VS Code
* SQL Server Management Studio
* Swagger

---

## 📂 Project Structure

```text
SmartQueue/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── Controllers/
│   ├── Services/
│   ├── Models/
│   ├── Data/
│   ├── Migrations/
│   ├── Program.cs
│   └── ...
│
├── database/
│   └── SeedData.sql
│
├── README.md
└── .gitignore
```

---

# ⚙️ Setup & Installation

## 1. Clone the repository

```bash
git clone <YOUR-GITHUB-REPOSITORY-URL>
cd SmartQueueDb
```

---

## 🗄️ Database Setup

SmartQueueDb uses Microsoft SQL Server with Entity Framework Core.

### 1. Configure the connection string

Update `backend/appsettings.json` with your SQL Server connection:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=SmartQueueDb;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}

The project uses **Microsoft SQL Server**.

The database structure is managed using **Entity Framework Core migrations**.

### Configure the connection string

Update the backend `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=SmartQueue;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

Use your own SQL Server configuration if required.

---

## 3. Apply EF Core migrations

Open a terminal inside the backend folder:

```bash
dotnet ef database update
```

This creates the required database tables from the existing migrations.

---

## 4. Add Demo Data

After applying the migrations, open:

```text
database/SeedData.sql
```

Execute the script in SQL Server Management Studio.

This inserts the sample/demo data required to demonstrate the SmartQueue workflow.

> The repository contains demo data only. No real patient information should be used.

---

# ▶️ Run the Backend

Navigate to the backend:

```bash
cd backend
```

Restore dependencies:

```bash
dotnet restore
```

Run the API:

```bash
dotnet run
```

The API can be tested using Swagger.

---

# ▶️ Run the Frontend

Open another terminal:

```bash
cd frontend/Hackathon
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the URL displayed by Vite in your browser.

---

# 🗄️ Database

The project follows this approach:

```text
EF Core Migrations
        ↓
Create Database Structure
        ↓
SeedData.sql
        ↓
Insert Demo Data
        ↓
Backend API
        ↓
React Frontend
```

The SQL Server database is **not required to be uploaded to GitHub**.

Only the migration files and demo seed script are included.

---

# 🚀 Future Implementation

The current version is a hackathon prototype. Future versions can extend SmartQueue with:

### 🤖 AI-Based Bottleneck Prediction

Predict potential bottlenecks before they become critical using:

* Historical patient flow
* Queue size
* Department capacity
* Average service time
* Patient arrival patterns

### ⏱️ Dynamic Waiting-Time Prediction

Instead of relying only on token numbers, the system can dynamically estimate waiting time based on real-time department conditions.

### 🔔 Real-Time Notifications

Patients could receive notifications when:

* Their turn is approaching
* Waiting time changes
* They need to move to another department
* Their next stage is ready

### ⚡ Intelligent Resource Recommendations

The system could recommend:

* Workload redistribution
* Opening additional counters
* Assigning available staff
* Queue prioritization

### 📊 Advanced Analytics

Hospital administrators could monitor:

* Average waiting time
* Department performance
* Peak hours
* Bottleneck frequency
* Resource utilization
* Patient flow trends

### 🏥 Hospital System Integration

Future versions could integrate with existing:

* Hospital Information Systems
* Electronic Medical Records
* Laboratory systems
* Pharmacy systems

---

# 📌 Project Status

**🚧 Hackathon Prototype**

The current version demonstrates the core concept of SmartQueue:

```text
Patient Queue
     ↓
Patient Flow Monitoring
     ↓
Bottleneck Detection
     ↓
Recommendation
     ↓
Staff Action
     ↓
Monitoring
```

The system can be further extended with predictive analytics, real-time notifications and AI-assisted decision making.

---

# 🎯 Vision

SmartQueue aims to transform hospital queue management from a **passive token system** into an **active patient-flow management system**.

The goal is to help hospitals:

**Reduce unnecessary waiting → Identify bottlenecks → Support staff decisions → Improve patient flow**

---

## 👨‍💻 Team

**SmartQueue – Hackathon Project**

Built using **React + ASP.NET Core + SQL Server**.
