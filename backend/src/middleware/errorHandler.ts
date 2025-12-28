import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("Unhandled Error:", err);

  if (err.message === "User not synced") {
    return res.status(403).json({
      message: "User not synced. Call /auth/sync-user first.",
    });
  }

  return res.status(500).json({
    message: "Internal server error",
  });
}
