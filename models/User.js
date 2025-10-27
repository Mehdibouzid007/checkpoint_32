// Import mongoose module to work with MongoDB
const mongoose = require('mongoose');

// Define the User Schema with mongoose
// This schema will define the structure of user documents in the database
const userSchema = new mongoose.Schema({
    // User's first name
    firstName: {
        type: String,
        required: true  // This field is mandatory
    },
    // User's last name
    lastName: {
        type: String,
        required: true  // This field is mandatory
    },
    // User's email address
    email: {
        type: String,
        required: true,  // This field is mandatory
        unique: true     // This field must be unique across all users
    },
    // User's age
    age: {
        type: Number,
        required: true  // This field is mandatory
    }
}, {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true
});

// Export the User model to be used in other files
module.exports = mongoose.model('User', userSchema);

