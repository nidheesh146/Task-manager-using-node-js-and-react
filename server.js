require('dotenv').config(); // Load environment variables from .env file
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const taskRoutes = require('./routes/taskRoutes'); // Import our new routes
const { errorHandler } = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON requests
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Successfully connected to MongoDB!'))
  .catch((error) => console.error('MongoDB connection error:', error));


// A simple test route (Endpoint)
app.get('/', (req, res) => {
    res.json({ message: "Welcome to the Collaborative Task Manager API!" });
});

// Mount the task routes
// Every route inside taskRoutes will automatically be prefixed with '/api/tasks'
// (Like Django's 'include' function in urls.py)
app.use('/api/tasks', taskRoutes);
app.use('/api/users',authRoutes);

// Debugging catch-all route to see exactly what Postman is sending
app.use((req, res) => {
    console.log(`[DEBUG] Received a ${req.method} request to '${req.url}' but no route matched it.`);
    res.status(404).json({ 
        error: "Route not found", 
        method: req.method,
        path: req.url,
        message: "Check for typos or trailing spaces in the URL!"
    });
});

app.use((req, res, next) => {
    res.status(404);
    const error = new Error(`Route not found - ${req.originalUrl}`);
    next(error); // This sends the error down to our custom errorHandler!
});


app.use(errorHandler);

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

