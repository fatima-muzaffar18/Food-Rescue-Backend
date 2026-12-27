
const multer = require("multer");
const path = require("path");
// Configure storage location and image filename
const storage = multer.diskStorage({

    // Set the folder where uploaded images will be saved
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads"));
    },

    // Generate a unique filename for each uploaded image
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

// Allow only image files
const fileFilter = (req, file, cb) => {

    // Check whether the uploaded file is an image
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"), false);
    }
};

// Configure Multer upload settings
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,

    // Set maximum image size to 5 MB
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Export upload middleware for use in routes
module.exports = upload;
