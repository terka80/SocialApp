import type { NextFunction, Request, Response } from "express";

export const globalErrorHandling = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): Response => {
  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 600
      ? error.status
      : 500;
  const message =
    status === 500
      ? "Internal server error"
      : error instanceof Error
        ? error.message
        : "Request failed";
  return res.status(status).json({
    status,
    error_message: message,
  });
};
