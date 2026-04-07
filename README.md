# NGO Donation Platform (HopeConnect)

A modern, trustworthy platform for donating money (via mock Blockchain) and goods to verified NGOs.

## 🚨 Prerequisites
**You must have Node.js installed to run this project.**
1. Download and install it from: [https://nodejs.org/](https://nodejs.org/)
2. After installing, restart your terminal/computer.

## 🚀 How to Run

This project consists of a React frontend and a Node.js/Express backend. You will need to run both concurrently.

### 1. Database Setup
Before starting the backend, make sure your MongoDB database is set up. 
Please refer to the [DATABASE_GUIDE.md](./DATABASE_GUIDE.md) for detailed instructions on getting your `MONGO_URI`.

### 2. Start the Backend Server
Open a terminal and navigate to the backend folder:
```bash
cd "d:/project vi sem/backend"
npm install
npm start
```
The server will start on port 5000 and connect to your MongoDB database.

### 3. Start the Frontend App
Open a **new** separate terminal and navigate to the project root:
```bash
cd "d:/project vi sem"
npm install
npm run dev
```
Click the link shown in the terminal (usually `http://localhost:5173`) to open the website.

## ✨ Features
- **Donor Registration**: Create a profile to track your giving.
- **Find NGOs**: Filter by category (Education, Health, etc.) or distance (Radius filter).
- **Donate Goods**: Schedule pickups for physical donations.
- **Crypto Payments**: Simulate transparent blockchain transactions with ease.
