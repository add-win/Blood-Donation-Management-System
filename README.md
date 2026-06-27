# Blood Donation Management System 🩸

A web-based dashboard and API service designed to streamline the administration of blood donations. It enables hospitals and staff to register new donors, verify donor eligibility (based on a 90-day donation interval), update blood stock quantities, search active eligible donors filtered by location and blood group, and trigger donation requests.

---

## 🚀 Features

- **Staff Authentication**: Secure login portal for authorized hospital staff.
- **Donor Registry**: Register new donors with form validations (e.g., age between 18 and 65, valid blood groups, and 10-digit phone format).
- **Eligibility Check & Updation**: Input a Donor ID to check eligibility. If eligible (> 90 days since the last donation), update their location, contact, and latest donation details.
- **Active Donors Directory**: Search and filter active/eligible donors by blood group and location. Send requests individually or broadcast requests to all matches.
- **Blood Stock Management**: Fetch current quantities and update the inventory levels for each blood type.
- **Monthly Statistics & Availability Dashboard**: View donor metrics and current blood counts dynamically updated from the database on the landing page.

---

## 🛠️ Technology Stack

* **Frontend**: Vanilla HTML5, CSS3 (Responsive layouts with video backgrounds and hover micro-animations), JavaScript (ES6, Fetch API)
* **Backend**: Node.js, Express.js
* **Database**: MySQL (using `mysql2/promise` pool connection)
* **Environment Configuration**: Dotenv, CORS

---

## 📋 Database Setup

You will need a MySQL server instance running locally or hosted. Create a database named `blood` and execute the following SQL script to create the necessary tables and populate initial count configurations:

```sql
CREATE DATABASE IF NOT EXISTS blood;
USE blood;

-- 1. Donors Table
CREATE TABLE IF NOT EXISTS donors (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    blood_type VARCHAR(10) NOT NULL,
    location VARCHAR(100),
    mobile VARCHAR(15),
    age INT,
    height INT,
    weight INT,
    last_donation DATE,
    gender VARCHAR(10)
);

-- 2. Actives Table
CREATE TABLE IF NOT EXISTS actives (
    aid VARCHAR(50) PRIMARY KEY,
    aname VARCHAR(100),
    ablood_type VARCHAR(10)
);

-- 3. Counts Table
CREATE TABLE IF NOT EXISTS count (
    bgroup VARCHAR(10) PRIMARY KEY,
    num INT DEFAULT 0
);

-- Initialize count values for all blood types
INSERT INTO count (bgroup, num) VALUES 
('A+', 0),
('A-', 0),
('B+', 0),
('B-', 0),
('AB+', 0),
('AB-', 0),
('O+', 0),
('O-', 0)
ON DUPLICATE KEY UPDATE num = num;
```

---

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/add-win/Blood-Donation-Management-System.git
cd Blood-Donation-Management-System
```

### 2. Configure Environment Variables
Copy `.env.example` into a new `.env` file at the root:
```bash
cp .env.example .env
```
Open `.env` and fill in your local port and MySQL database configurations:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_DATABASE=blood
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start the API Server
```bash
npm start
```
The server will boot and display:
```
Server running on port 3000
```

---

## 🖥️ Running the Frontend

Once the Express API server is running on `http://localhost:3000`:
1. Navigate to the `login/` directory.
2. Double-click `login.html` to open the portal in your browser, or serve it using a local static file server (e.g. Live Server).
3. **Login Credentials**:
   * **Email**: `abc@gmail.com`
   * **Password**: `1234567`
