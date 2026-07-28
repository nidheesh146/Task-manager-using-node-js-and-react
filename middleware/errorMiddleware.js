// middleware/errorMiddleware.js

const errorHandler = (err, req, res, next) => {
    // If a status code was already set by a route, keep it. Otherwise default to 500 (Internal Server Error)
    const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
    
    res.status(statusCode);

    // Send a clean JSON response
    res.json({
        message: err.message,
        // Only show the detailed error stack trace if we are in development mode (for security)
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

module.exports = { errorHandler };
