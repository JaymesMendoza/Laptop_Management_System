import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./laptop_management.db');

// Promisified database methods
const dbRun = (sql: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const dbGet = (sql: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql: string, params: any[] = []): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Initialize database tables
export const initDatabase = async () => {
  try {
    // Users table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'staff', 'borrower')),
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        active INTEGER DEFAULT 1
      )
    `);

    // Laptops table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS laptops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        model TEXT NOT NULL,
        brand TEXT NOT NULL,
        serialNumber TEXT UNIQUE NOT NULL,
        specifications TEXT,
        status TEXT NOT NULL CHECK(status IN ('available', 'borrowed', 'maintenance', 'damaged')) DEFAULT 'available',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Borrow requests table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS borrow_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        laptopId INTEGER,
        status TEXT NOT NULL CHECK(status IN ('pending', 'approved', 'rejected', 'returned')) DEFAULT 'pending',
        requestDate DATETIME DEFAULT CURRENT_TIMESTAMP,
        approvalDate DATETIME,
        expectedReturnDate DATETIME,
        actualReturnDate DATETIME,
        purpose TEXT,
        notes TEXT,
        rejectionReason TEXT,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (laptopId) REFERENCES laptops(id)
      )
    `);

    // Create default admin user (username: admin, password: admin123)
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await dbRun(`
      INSERT OR IGNORE INTO users (username, password, role, email, name)
      VALUES ('admin', ?, 'admin', 'admin@laptop-mgmt.com', 'System Administrator')
    `, [hashedPassword]);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

export { db, dbRun, dbGet, dbAll };
