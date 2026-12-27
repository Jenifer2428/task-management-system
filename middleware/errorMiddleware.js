
const notFound = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    });
};

const errorHandler = (error, req, res, next) => {
    console.error(error);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID or value"
        });
    }

    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
};

module.exports = {
    notFound,
    errorHandler
};
