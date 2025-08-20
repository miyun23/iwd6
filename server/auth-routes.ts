import type { Express, Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { users } from "@shared/schema";
import { loginSchema, updateProfileSchema, type LoginRequest, type LoginResponse, type AuthUser, type UpdateProfileRequest } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { z } from "zod";

// JWT secret - in production, this should be in environment variables
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key-should-be-env-var";

// Extend Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// Middleware to verify JWT token
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    // Get user from database
    const [user] = await db.select().from(users).where(eq(users.id, decoded.userId));
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt?.toISOString() || '',
      lastLogin: user.lastLogin?.toISOString(),
    };

    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

export function registerAuthRoutes(app: Express) {
  // Login endpoint
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const credentials: LoginRequest = loginSchema.parse(req.body);

      // Find user by email
      const [user] = await db.select().from(users).where(eq(users.email, credentials.email));

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Verify password
      const passwordValid = await bcrypt.compare(credentials.password, user.passwordHash);

      if (!passwordValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Update last login
      await db.update(users)
        .set({ lastLogin: new Date() })
        .where(eq(users.id, user.id));

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Prepare response
      const authUser: AuthUser = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt?.toISOString() || '',
        lastLogin: new Date().toISOString(),
      };

      const response: LoginResponse = {
        user: authUser,
        token,
      };

      res.json(response);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: error.errors 
        });
      }
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Verify token endpoint
  app.get("/api/auth/verify", authenticateToken, (req: Request, res: Response) => {
    // If we get here, the token is valid (middleware passed)
    res.json(req.user);
  });

  // Update profile endpoint
  app.put("/api/auth/profile", authenticateToken, async (req: Request, res: Response) => {
    try {
      const profileData: UpdateProfileRequest = updateProfileSchema.parse(req.body);
      
      // Update user in database
      const [updatedUser] = await db.update(users)
        .set({ name: profileData.name })
        .where(eq(users.id, req.user!.id))
        .returning();

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Return updated user info
      const authUser: AuthUser = {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        createdAt: updatedUser.createdAt?.toISOString() || '',
        lastLogin: updatedUser.lastLogin?.toISOString(),
      };

      res.json(authUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: error.errors 
        });
      }
      console.error("Profile update error:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Logout endpoint (optional - mainly for cleanup)
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    // Client should remove the token from localStorage
    res.json({ message: "Logged out successfully" });
  });

  // Create default admin user if it doesn't exist (for demo purposes)
  app.post("/api/auth/setup", async (req: Request, res: Response) => {
    try {
      // Check if admin user already exists
      const [existingAdmin] = await db.select().from(users).where(eq(users.email, 'admin@uow.edu.my'));

      if (existingAdmin) {
        return res.json({ message: "Admin user already exists" });
      }

      // Create admin user
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const [newAdmin] = await db.insert(users).values({
        email: 'admin@uow.edu.my',
        name: 'System Administrator',
        passwordHash: hashedPassword,
        role: 'admin',
      }).returning();

      res.status(201).json({ 
        message: "Admin user created successfully",
        user: {
          id: newAdmin.id,
          email: newAdmin.email,
          name: newAdmin.name,
          role: newAdmin.role,
        }
      });
    } catch (error) {
      console.error("Setup error:", error);
      res.status(500).json({ message: "Failed to create admin user" });
    }
  });
}