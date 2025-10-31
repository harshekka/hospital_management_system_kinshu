// updateAdminPassword.js
const mysql = require('mysql2');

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
    
    // Update the admin password with your hash
    const updateQuery = 'UPDATE users SET password = ? WHERE user_id = ? AND role = ?';
    const hash = '$2b$10$NS9sFlJ.Y/wOKf4hjBQvK.YN4qokFSs4etPBbIp9bGhOKeFWb2TWO';
    
    db.query(updateQuery, [hash, 'admin', 'admin'], (err, result) => {
        if (err) {
            console.error('Error updating admin password:', err);
            return;
        }
        
        if (result.affectedRows > 0) {
            console.log('Admin password updated successfully');
        } else {
            console.log('Admin user not found, inserting new admin user');
            
            // Insert admin user if not found
            const insertQuery = 'INSERT INTO users (user_id, password, role) VALUES (?, ?, ?)';
            db.query(insertQuery, ['admin', hash, 'admin'], (err) => {
                if (err) {
                    console.error('Error creating admin user:', err);
                    return;
                }
                console.log('Admin user created successfully');
            });
        }
        
        // Close the connection
        db.end();
    });
});