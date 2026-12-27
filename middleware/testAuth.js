// Temporary authentication middleware for local testing

const testAuth = (req, res, next) => {

    // Set a fixed test donor ID
    req.user = {
        _id: "65a1b2c3d4e5f67890123456"
    };

    // Continue to the next middleware or controller
    next();
};

module.exports = testAuth;