"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandling = void 0;
const globalErrorHandling = (error, req, res, next) => {
    const status = typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number" &&
        error.status >= 400 &&
        error.status < 600
        ? error.status
        : 500;
    const message = status === 500
        ? "Internal server error"
        : error instanceof Error
            ? error.message
            : "Request failed";
    return res.status(status).json({
        status,
        error_message: message,
    });
};
exports.globalErrorHandling = globalErrorHandling;
