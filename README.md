# 🏫 Campus Maintenance and Fault Tracking System

The Campus Maintenance System is a comprehensive web application that enables fast and effective digital management of technical faults, maintenance requests, and repair processes within university campuses.

🔗 **Repository:** [github.com/Porphyri0n/Kampus-bakim-sistemi](https://github.com/Porphyri0n/Kampus-bakim-sistemi)

---

## 📋 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Technologies](#-technologies)
- [Installation and Setup](#️-installation-and-setup)
- [Usage Scenarios](#-usage-scenarios)
- [Development Team](#-development-team)
- [License](#-license)

---

## 🚀 About the Project

This project was developed to report issues in categories such as hardware, electrical, and plumbing across campus facilities (faculties, cafeterias, libraries, etc.) and to track these reports by assigning them to relevant technical personnel. Built with modern web technologies, it offers a user-friendly and mobile-responsive interface.

Students and staff can submit instant notifications, while administrators and technicians can manage the process transparently.

---

## ✨ Features

### 👥 Role-Based Authorization
- **Administrator (Admin):** Full system management privileges
- **Technician:** Fault resolution and task tracking
- **Staff:** Administrative operations and notification creation
- **Student:** Fault reporting and tracking

### 🔔 Instant Notifications and Tracking
- Quick fault record creation with location and photo support
- Live tracking of notification status (Queued, In Progress, Completed)

### 📊 Admin Dashboard
- Detailed statistics and graphical reports
- Personnel, user, location, and category management
- System settings and maintenance mode control

### 📱 Responsive Design
- Fully compatible modern interface for mobile and desktop devices

---

## 🛠 Technologies

This project is built using the latest web technologies:

| Domain | Technology | Description |
|--------|-----------|-------------|
| **Frontend** | React (v19) | User interface library |
| **Language** | TypeScript | Type safety and scalability |
| **Build Tool** | Vite | Fast development and build tool |
| **Backend** | Firebase | Auth, Firestore, and Hosting services |
| **Styling** | Tailwind CSS | Modern and fast CSS framework |
| **Icons** | Lucide React | Consistent icon set |
| **Charts** | Recharts | Data visualization library |

---

## ⚙️ Installation and Setup

Follow these steps to run the project in your local environment:

### Prerequisites
You must have [Node.js](https://nodejs.org/) installed on your computer.

### 1. Clone the Repository
```bash
git clone https://github.com/Porphyri0n/Kampus-bakim-sistemi.git
cd Kampus-bakim-sistemi
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Configuration

The project requires Firebase configuration to run. Make sure the settings in `src/firebase.ts` are connected to your own Firebase project, or configure your `.env` file.

### 4. Start the Application
```bash
npm run dev
```

The application will typically run at `http://localhost:3000`.

---

## 📱 Usage Scenarios

- **Administrator Login:** Provides full system access. Manages the fault pool, assigns technicians, and modifies general system settings.
- **Technician Login:** Takes on tasks from the "To-Do" list, adds notes related to faults, and completes tasks.
- **Student/Staff Login:** Creates new fault records and tracks the status of previous notifications.

> 💡 **Tip:** For quick testing during development, you can use the ready-made user buttons on the login screen (Default Password: `ankara.06`).

---

## 👥 Development Team

This project was developed by the following team:

- 👨‍💻 **Erdoğan Başer**
- 👨‍💻 **Talha Yiğit**
- 👨‍💻 **Emir Koray Çoban**
- 👨‍💻 **Kemal Metehan Özpeker**

---
