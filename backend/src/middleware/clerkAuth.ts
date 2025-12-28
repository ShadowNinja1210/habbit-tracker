import { clerkClient } from "@clerk/clerk-sdk-node";
import { Request, Response, NextFunction } from "express";

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
    email?: string;
  };
}

export async function clerkAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing authorization token" });
    }

    const token = authHeader.replace("Bearer ", "");

    const session = await clerkClient.verifyToken(token);

    const user = await clerkClient.users.getUser(session.sub);

    req.auth = {
      userId: user.id,
      email: user.emailAddresses[0]?.emailAddress,
    };

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
