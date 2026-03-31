import * as SQLite from 'expo-sqlite';

export const getDb = async () => {
  return await SQLite.openDatabaseAsync('gstbilling.db');
};

export const initDb = async () => {
  try {
    const db = await getDb();
    
    // Using execAsync for executing raw SQL statements which is perfect for schema creation
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
      
      CREATE TABLE IF NOT EXISTS BusinessProfile (
        id INTEGER PRIMARY KEY DEFAULT 1,
        businessName TEXT,
        gstin TEXT,
        address TEXT,
        phone TEXT,
        logo TEXT,
        bankName TEXT,
        accountNumber TEXT,
        ifsc TEXT
      );
      
      CREATE TABLE IF NOT EXISTS Products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        hsnCode TEXT,
        price REAL NOT NULL,
        gstSlab REAL NOT NULL
      );
      
      CREATE TABLE IF NOT EXISTS Invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoiceNumber TEXT UNIQUE,
        customerName TEXT,
        customerPhone TEXT,
        date TEXT,
        subTotal REAL,
        cgstTotal REAL,
        sgstTotal REAL,
        grandTotal REAL
      );
      
      CREATE TABLE IF NOT EXISTS InvoiceItems (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoiceId INTEGER,
        productId INTEGER,
        productName TEXT,
        quantity INTEGER,
        price REAL,
        gstSlab REAL,
        subTotal REAL,
        FOREIGN KEY (invoiceId) REFERENCES Invoices(id) ON DELETE CASCADE,
        FOREIGN KEY (productId) REFERENCES Products(id) ON DELETE SET NULL
      );
    `);
    
    console.log("Database initialized successfully.");
  } catch (error) {
    console.error("Error initializing database", error);
    throw error;
  }
};
