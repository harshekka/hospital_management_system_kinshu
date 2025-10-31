const express = require('express');
const mysql = require('mysql2');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Session configuration
app.use(session({
    secret: 'hospital_management_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 3600000 } // 1 hour
}));

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'hospitaldb'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection error:', err);
        return;
    }
    console.log('Connected to MySQL database');
    
    // Create users table if it doesn't exist
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(50) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role ENUM('patient', 'doctor', 'admin') NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    db.query(createTableQuery, (err) => {
        if (err) {
            console.error('Error creating users table:', err);
            return;
        }
        console.log('Users table ready');
        
        // Check if admin user exists
        const checkAdminQuery = 'SELECT * FROM users WHERE user_id = ?';
        db.query(checkAdminQuery, ['admin'], async (err, results) => {
            if (err) {
                console.error('Error checking admin user:', err);
                return;
            }
            
            if (results.length === 0) {
                console.log('Admin user not found, creating...');
                // Use the provided hash
                const hashedPassword = '$2b$10$NS9sFlJ.Y/wOKf4hjBQvK.YN4qokFSs4etPBbIp9bGhOKeFWb2TWO';
                
                // Insert admin user
                const insertAdminQuery = 'INSERT INTO users (user_id, password, role) VALUES (?, ?, ?)';
                db.query(insertAdminQuery, ['admin', hashedPassword, 'admin'], (err) => {
                    if (err) {
                        console.error('Error creating admin user:', err);
                        return;
                    }
                    console.log('Admin user created successfully');
                });
            } else {
                console.log('Admin user already exists');
                console.log('Stored hash:', results[0].password);
            }
        });
    });
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/login', async (req, res) => {
    const { loginId, password, role } = req.body;
    
    console.log('Login attempt:', { loginId, role, passwordLength: password.length }); // Debug log
    
    if (!loginId || !password) {
        return res.status(400).json({ success: false, message: 'Please provide both user ID and password' });
    }
    
    // Query the database
    const query = 'SELECT * FROM users WHERE user_id = ? AND role = ?';
    db.query(query, [loginId, role], async (err, results) => {
        if (err) {
            console.error('Database query error:', err);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
        
        console.log('Query results:', results.length > 0 ? 'User found' : 'User not found'); // Debug log
        
        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        // Compare passwords
        const user = results[0];
        console.log('Stored password hash:', user.password); // Debug log
        
        try {
            const passwordMatch = await bcrypt.compare(password, user.password);
            console.log('Password match:', passwordMatch); // Debug log
            
            if (!passwordMatch) {
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }
            
            // Store user information in session
            req.session.user = {
                id: user.id,
                user_id: user.user_id,
                role: user.role
            };
            
            // Return success response
            res.json({ success: true, message: 'Login successful', redirect: '/dashboard.html' });
        } catch (compareError) {
            console.error('Password comparison error:', compareError);
            return res.status(500).json({ success: false, message: 'Server error during authentication' });
        }
    });
});

// Dashboard route (protected)
app.get('/dashboard.html', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// Logout route
app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error('Session destruction error:', err);
        }
        res.redirect('/');
    });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});