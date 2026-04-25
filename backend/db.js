const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'concertpass_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

// Initialize Database Schema
const initDb = async () => {
  try {
    console.log("Checking / Creating tables...");
    
    // Check if database exists, wait, we connect to the database directly in the pool.
    // If the database doesn't exist, this will throw an error. 
    // Usually it's better to connect without DB name, create DB, then use DB.
    // Assuming the user will create the database 'concertpass_db' or already has it.

    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS Users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(50),
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'user') DEFAULT 'user'
      )
    `);

    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS Artists (
        id INT AUTO_INCREMENT PRIMARY KEY,
        artist_name VARCHAR(255) NOT NULL,
        genre VARCHAR(100),
        contact_email VARCHAR(255)
      )
    `);

    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS Concerts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_name VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        time TIME NOT NULL,
        location VARCHAR(255) NOT NULL,
        image_url VARCHAR(500),
        total_tickets INT DEFAULT 100,
        tickets_left INT DEFAULT 100,
        artist_id INT,
        vip_price DECIMAL(10,2) NOT NULL,
        general_price DECIMAL(10,2) NOT NULL,
        student_price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (artist_id) REFERENCES Artists(id) ON DELETE SET NULL
      )
    `);

    // Ensure new columns exist for existing tables
    try {
      await promisePool.query('ALTER TABLE Concerts ADD COLUMN total_tickets INT DEFAULT 100 AFTER image_url');
      await promisePool.query('ALTER TABLE Concerts ADD COLUMN tickets_left INT DEFAULT 100 AFTER total_tickets');
    } catch (e) {
      // Columns might already exist
    }

    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS Tickets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        user_id INT NOT NULL,
        ticket_type ENUM('VIP', 'General', 'Student') NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        status ENUM('Pending', 'Confirmed', 'Cancelled') DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES Concerts(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
      )
    `);

    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS Payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ticket_id INT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        pay_method ENUM('Credit Card', 'UPI', 'Cash') NOT NULL,
        payment_status ENUM('Pending', 'Completed', 'Failed') DEFAULT 'Completed',
        payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ticket_id) REFERENCES Tickets(id) ON DELETE CASCADE
      )
    `);

    // Insert default admin if no users exist
    const [rows] = await promisePool.query('SELECT COUNT(*) as count FROM Users');
    if (rows[0].count === 0) {
      await promisePool.query(
        'INSERT INTO Users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
        ['Admin User', 'admin@concertpass.com', '1234567890', 'admin', 'admin']
      );
      console.log('Inserted default admin user.');
    }

    console.log("Database initialized successfully.");
  } catch (err) {
    console.error("Database initialization failed. (Ensure 'concertpass_db' exists in MySQL):", err.message);
  }
};

initDb();

module.exports = promisePool;
