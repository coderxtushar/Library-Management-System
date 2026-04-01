# Library Management System 📚

![System Analytics Dashboard](assets/dashboard.png)

Welcome to the **Library Management System**! This is a modern, full-stack web application built to help administrators and library members effortlessly handle book borrowing, returning, late fines, and dynamic membership plans.

---

## What’s Inside? 

*   **For Admins:**
    *   **Manage Books:** Add, edit, and keep track of all books.
    *   **Manage Users:** Register accounts and monitor their activities.
    *   **Dashboard Analytics:** See quick stats on active issues, total books, and members.
*   **For Users:**
    *   **My Activity:** View your current borrowed books and pending returns.
    *   **Issue Book:** Browse and borrow any available book instantly.
    *   **Return & Fine Pay:** Return books safely. If you’re late, the system automatically calculates a daily fine and requires you to click a simple payment checkbox before finalizing!
    *   **Membership Management:** Subscribe to a new membership (6 Mo, 1 Yr, 2 Yr choices), directly copy your unique Library ID, and extend or cancel your existing membership.

---

## 🛠️ Required Software

Before you start, make sure you have the following installed on your computer:
1.  **[Node.js](https://nodejs.org/)** (v18 or higher recommended)
2.  **[MongoDB](https://www.mongodb.com/try/download/community)** (Running locally or via a cloud MongoDB Atlas link)
3.  **Git** (optional, but helpful for version control)

---

## 🚀 Step-by-Step Setup Guide

Follow these easy steps to get the project running on your local machine:

### Step 1: Clone or Open the Project
Open the `Library Management System` folder in your preferred code editor (like Visual Studio Code).

### Step 2: Set up the Backend (Server & Database)
1. Open a new terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install all the necessary server packages:
   ```bash
   npm install
   ```
3. Create a **`.env`** file inside the `backend` folder and add your database variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/library_db
   JWT_SECRET=your_super_secret_key
   ```
   *(If you're using MongoDB Atlas, replace the `MONGO_URI` with your connection string).*
   
4. **Seed the database (Optional but recommended):**
   If you want to instantly fill your database with mock books and a default admin user, run:
   ```bash
   node seedMockData.js
   ```
   
5. Start the backend server:
   ```bash
   node server.js
   ```
   *(You should see a message saying "Connected to MongoDB" and "Server started on port 5000").*

### Step 3: Set up the Frontend (User Interface)
1. Open a **second** terminal and navigate to the frontend folder:
   ```bash
   cd react_frontend
   ```
2. Install all the React layout and icons packages:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```

### Step 4: Open the App
* Click the link provided by Vite in the second terminal (usually **http://localhost:5173**).
* Log in using the default admin credentials (if you ran the seeder), or log in as a newly created user!

---

## 🎨 Tech Stack Used
*   **Frontend**: React (Vite), Tailwind CSS, Lucide React (Icons), React Router.
*   **Backend**: Node.js, Express.js.
*   **Database**: MongoDB (Mongoose).
*   **Security**: bcrypt (Password Hashing), JSON Web Tokens (JWT).

Enjoy managing your digital library!
