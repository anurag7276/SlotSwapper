# SlotSwapper - Full Stack MERN Application

**Submission for the ServiceHive Software Development Internship Assignment**

---

### 🚀 **Live Demo URL** 🚀

**[Click Me TO Visit Application live ](https://slot-swapper-gamma.vercel.app/)**

---


SlotSwapper is a peer-to-peer time-slot scheduling application built with the MERN stack (MongoDB, Express.js, React, Node.js). It allows users to manage their schedules, mark time slots as "swappable," and trade them with other users.

## Features

* **User Authentication:** Secure Sign Up and Log In using JWT (JSON Web Tokens) and password hashing (bcrypt).
* **Event Management (CRUD):** Logged-in users can create, view, update, and delete their own calendar events.
* **Swapping Marketplace:** A global view where users can see all "swappable" slots from other users.
* **Core Swap Logic:** A robust, transaction-based backend system to:
    * Create swap requests.
    * Lock slots (as `SWAP_PENDING`) once a request is made.
    * Allow users to `Accept` or `Reject` incoming requests.
* **Atomic Swaps:** When a swap is accepted, the `owner` field of the two event documents is atomically exchanged. If rejected, both slots are safely returned to their `SWAPPABLE` state.
* **Dynamic Frontend:** A clean, component-based React frontend built with Vite, featuring protected routes and global state management with React Context.

## 📸 Screenshots

Here is a brief overview of the application's UI.

| Login Page | My Dashboard |
| :---: | :---: |
| ![Login Page](/_screenshots/01-login.png) | ![User Dashboard Page](/_screenshots/03-dashboard.png) |
| **Marketplace** | **Swap Request Modal** |
| :---: | :---: |
| ![Marketplace Page](/_screenshots/04-marcketPlace.png) | ![Swap Request Modal](/_screenshots/07-swaprequestmodal.png) |
| **Swap Requests Page** | |
| :---: | :---: |
| ![Swap Requests Page](/_screenshots/05-request.png) | ![Swap Request PAGE](/_screenshots/06-request.png) |






## Tech Stack

* **Backend:** Node.js, Express.js
* **Frontend:** React (Vite), React Router
* **Database:** MongoDB (with Mongoose)
* **Authentication:** JSON Web Tokens (JWT), bcrypt.js
* **API Client:** Axios (with interceptors for auth)

---

## 🚀 How to Run Locally

To set up and run this project on your local machine, please follow these steps.

### Prerequisites

* [Node.js](https://nodejs.org/) (v16 or later recommended)
* [MongoDB](https://www.mongodb.com/try/download/community) (or a free MongoDB Atlas account)
* A code editor (e.g., VS Code)

### 1. Clone the Repository

```bash
git clone https://github.com/anurag7276/SlotSwapper.git
cd SlotSwapper
```

### 2. Configure the Backend

```bash
# 1. Navigate to the backend directory:
cd backend

# 2. Install dependencies:
npm install

#3. Create a .env file in the backend folder. Copy the contents
# of .env.example (if you made one) or use this template:

# Server Port
PORT=5000
# Your MongoDB Connection String
MONGO_URI=mongodb+srv://<user>:<password>@cluster...
# Your JWT Secret Key
JWT_SECRET=yourstrongsecretkey

## Crucial: You must replace MONGO_URI with your own MongoDB connection string.


#4. Start the backend server (it will use nodemon to watch for changes):
npm run dev
  #The server should now be running at http://localhost:5000.
```

### 3. Configure the Frontend

```bash
# 1. Open a new terminal window and navigate to the frontend directory:
cd frontend
# 2. Install dependencies:
npm install
# 3. Start the React development server:
npm run dev

# The app should open automatically, or you can access it at http://localhost:5173.
```

### 4. You're All Set!

```bash
You can now register new users and test the full application flow. 
The frontend is proxied to the backend, so all API requests will work correctly.

API Endpoints
All routes are protected by JWT authentication unless specified.
```



## API Endpoints

All routes are protected by JWT authentication unless specified.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | (Public) Register a new user. |
| `POST` | `/api/auth/login` | (Public) Log in a user and get a token. |
| `GET` | `/api/events/my-events` | Get all events for the logged-in user. |
| `POST` | `/api/events` | Create a new event for the user. |
| `PUT` | `/api/events/:id` | Update an event (e.g., change status to `SWAPPABLE`). |
| `DELETE`| `/api/events/:id` | Delete one of the user's events. |
| `GET` | `/api/swap/swappable-slots` | Get all `SWAPPABLE` slots from *other* users. |
| `POST` | `/api/swap/request` | Create a new swap request. |
| `POST` | `/api/swap/response/:id` | `Accept` or `Reject` an incoming swap request. |
| `GET` | `/api/swap/requests/incoming`| Get all pending requests *for* me. |
| `GET` | `/api/swap/requests/outgoing`| Get all pending requests *from* me. |


---

## Submitted By

**Anurag Singh**

* **Email:** `[anurag7276singh@gmail.com]`
* **LinkedIn:** `[ https://www.linkedin.com/in/anurag-singh-6366a1293/]`
* **Portfolio:** `[ https://anurag-portfolio-seven-ochre.vercel.app/]` 