
##  Overview

This project is a Student and Group Management System that allows students to:
- View their profile and group progress.
- Create or join groups.
- Submit and confirm assignments (individual and group-wise).
- Admins can view and verify submissions student-wise or group-wise.

The system includes a React frontend, Node.js + Express backend, and PostgreSQL database with secure authentication middleware.

---

##  Setup & Run Instructions

###  Prerequisites
- Node.js >= 16
- PostgreSQL >= 13
- npm or yarn

---

###  1. Clone the repository
```bash
git clone https://github.com/<your-username>/student-group-confirmation.git
cd student-group-confirmation
````

---

###  2. Setup Backend

```bash
cd backend
npm install
```

####  Create `.env` file:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/studentdb
JWT_SECRET=your_jwt_secret_key
```

####  Run server

```bash
npm start
```

Backend runs at: [http://localhost:5000](http://localhost:5000)

---

###  3. Setup Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs at: [http://localhost:5173](http://localhost:5173)

---

## API Endpoint Details


POST `/api/student/groups`                           Create new group                                  
POST `/api/student/groups/:groupId/join`             Join existing group                               
GET   `/api/student/groups`                          List all groups of logged-in student              
GET   `/api/student/assignments`                     View assignments assigned to the student or group 
POST  `/api/student/assignments/:assignmentId/confirm`     Confirm submission for an assignment              
Student 
GET   `/api/user/profile`                           Fetch logged-in user's profile                    
POST  `/api/auth/login`                           Login user                                        
POST  `/api/auth/register`                        Register user                                     

---

##  Database Schema & Relationships

### Tables

#### users

 Column         Type                     Description                

 id             UUID (PK)                User ID                    
 name           VARCHAR                  Full name                  
 email          VARCHAR                  Unique email               
 password       VARCHAR                  Hashed password            
 role           ENUM('admin','student')  Role of the user           
 profile_image  TEXT                     Optional profile image URL 

#### groups

Column    Type                Description       

 id        UUID (PK)           Group ID           
 name      VARCHAR             Group name         
 owner_id  UUID (FK→users.id)  Created by student 

#### group_members

 Column    Type                 Description      

 group_id  UUID (FK→groups.id)  Group reference  
 user_id   UUID (FK→users.id)   Member reference 

#### assignments

 Column         Type      Description              

 id            UUID (PK)  Assignment ID            
 title         VARCHAR    Assignment title         
 description   TEXT       Details                  
 due_date      DATE       Deadline                 
 assign_to_all BOOLEAN    True if for all students 

#### assignment_groups

 Column         Type                     Description          
 assignment_id  UUID (FK→assignments.id)  Assignment reference 
 group_id       UUID (FK→groups.id)       Assigned group       

#### submissions

 Column        Type                      Description          

 id             UUID (PK)                 Submission ID        
 assignment_id  UUID (FK→assignments.id)  Assignment reference 
 group_id       UUID (FK→groups.id)       Group reference      
 confirmed_by   UUID (FK→users.id)        Who confirmed        
 confirmed_at   TIMESTAMP                 Date of confirmation 

---

###  ER Diagram (Description)

```
┌──────────┐        ┌──────────┐
│  users   │◄──────►│  groups  │
└──────────┘        └──────────┘
     ▲                  ▲
     │                  │
     │         ┌────────┘
     │         │
     ▼         ▼
┌──────────────┐
│ group_members│
└──────────────┘

┌──────────────┐        ┌──────────────┐
│ assignments  │◄──────►│ assignment_groups │
└──────────────┘        └──────────────┘
                              │
                              ▼
                        ┌────────────┐
                        │ submissions│
                        └────────────┘


##  Architecture Overview

###  Frontend (React + Vite)

* Components:

  * `StudentDashboard.jsx` — Displays profile & group progress
  * `AdminDashboard.jsx` — Shows all students/groups confirmations
  * Uses `axios` for API communication
* Auth stored via cookies/JWT
* UI built with Tailwind CSS

###  Backend (Node.js + Express)

* RESTful APIs for students and admins
* Middleware for authentication & role-based access
* PostgreSQL database pool stored in `app.locals.pool`
* Uses JWT for secure user sessions

### Database (PostgreSQL)

* Normalized relational schema
* Foreign key relationships between users, groups, and assignments



## Key Design & Deployment Decisions

1. Role-based Access Control (RBAC):

   * Middleware checks user’s role before accessing routes.
   * Students and admins have separate endpoints.

2. Separation of Concerns:

   * Independent backend and frontend projects.
   * Clean API-based communication.

3. Scalability:

   * PostgreSQL chosen for relational data consistency.
   * UUIDs ensure globally unique records.

4. Deployment Readiness:

   * Frontend can be built and served via `Vercel` or `Netlify`.
   * Backend deployable on `Render`, `Railway`, or `AWS EC2`.
   * `.env` variables used for flexible configurations.

5. Security:

   * Passwords hashed with bcrypt.
   * JWT authentication middleware.
   * Protected routes for all user-specific data.

6. Future Enhancements:

   * Add progress analytics per student/group.
   * Add file submission tracking.
   * Integrate email notifications for group confirmation.



Developed by: Vaishalini G
Tech Stack: React, Node.js, Express, PostgreSQL, Tailwind CSS
Year: 2025


