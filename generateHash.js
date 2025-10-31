// generateHash.js

// 1. Import the bcrypt library
const bcrypt = require('bcrypt');

// 2. Define the password you want to hash
const passwordToHash = '1234'; // Change this to any password you need

// 3. Define the number of salt rounds (10 is a good, secure default)
const saltRounds = 10;

// 4. Create an async function to generate and display the hash
async function generateHash() {
    try {
        // Hash the password
        const hash = await bcrypt.hash(passwordToHash, saltRounds);
        
        // Display the results
        console.log('------------------------------------------');
        console.log('Password to Hash:', passwordToHash);
        console.log('Generated Hash: ', hash);
        console.log('------------------------------------------');
        console.log('You can now copy the "Generated Hash" and use it in your SQL query.');

    } catch (error) {
        console.error('Error generating hash:', error);
    }
}

// Run the function
generateHash();