// Import required modules
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config({ path: './config/.env' });

// Create Express application
const app = express();

// Middleware to parse JSON bodies
// This allows us to access req.body in POST and PUT requests
app.use(express.json());

// Import the User model
const User = require('./models/User');

// Connect to MongoDB database
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('✅ Successfully connected to MongoDB');
})
.catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);  // Exit the application if connection fails
});

// ==========================================
// REST API ROUTES
// ==========================================

// GET: Return all users
// Route: GET http://localhost:5000/api/users
app.get('/api/users', async (req, res) => {
    try {
        // Use mongoose method to find all users in the database
        const users = await User.find();
        
        // Send successful response with all users
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        // Handle errors and send error response
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
});

// POST: Add a new user to the database
// Route: POST http://localhost:5000/api/users
// Body: { "firstName": "John", "lastName": "Doe", "email": "john@example.com", "age": 30 }
app.post('/api/users', async (req, res) => {
    try {
        // Extract user data from request body
        const { firstName, lastName, email, age } = req.body;
        
        // Validate required fields
        if (!firstName || !lastName || !email || !age) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: firstName, lastName, email, and age'
            });
        }
        
        // Create a new user using mongoose method
        const newUser = await User.create({
            firstName,
            lastName,
            email,
            age
        });
        
        // Send successful response with the created user
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: newUser
        });
    } catch (error) {
        // Handle errors (including duplicate email)
        res.status(500).json({
            success: false,
            message: 'Error creating user',
            error: error.message
        });
    }
});

// PUT: Edit a user by ID
// Route: PUT http://localhost:5000/api/users/:id
// Body: { "firstName": "Jane", "lastName": "Smith", "email": "jane@example.com", "age": 25 }
app.put('/api/users/:id', async (req, res) => {
    try {
        // Get user ID from URL parameters
        const userId = req.params.id;
        
        // Extract updated user data from request body
        const { firstName, lastName, email, age } = req.body;
        
        // Use mongoose method to find and update user by ID
        // { new: true } returns the updated document
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                firstName,
                lastName,
                email,
                age
            },
            {
                new: true,  // Return the updated document
                runValidators: true  // Run schema validators
            }
        );
        
        // Check if user was found
        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Send successful response with updated user
        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        });
    } catch (error) {
        // Handle errors
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
});

// DELETE: Remove a user by ID
// Route: DELETE http://localhost:5000/api/users/:id
app.delete('/api/users/:id', async (req, res) => {
    try {
        // Get user ID from URL parameters
        const userId = req.params.id;
        
        // Use mongoose method to find and delete user by ID
        const deletedUser = await User.findByIdAndDelete(userId);
        
        // Check if user was found
        if (!deletedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Send successful response
        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
            data: deletedUser
        });
    } catch (error) {
        // Handle errors
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
});

// Start the server
// Listen on the port specified in the .env file
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

