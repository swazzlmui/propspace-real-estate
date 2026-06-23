import { Response } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { generateToken, AuthenticatedRequest } from "../auth.js";

// Utility for clean validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(req: any, res: Response): Promise<void> {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      res.status(400).json({ error: "Email, username, and password are required fields." });
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (!emailRegex.test(trimmedEmail)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }

    if (trimmedUsername.length < 3) {
      res.status(400).json({ error: "Username must be at least 3 characters long." });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters long." });
      return;
    }

    // Check unique key constrains
    if (db.getUserByEmail(trimmedEmail)) {
      res.status(400).json({ error: "Email is already registered. Please choose another one." });
      return;
    }

    if (db.getUserByUsername(trimmedUsername)) {
      res.status(400).json({ error: "Username is already taken. Please choose another one." });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = db.createUser({
      id: "user-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
      email: trimmedEmail,
      username: trimmedUsername,
      passwordHash,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(trimmedUsername)}`
    });

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      username: newUser.username
    });

    res.status(201).json({
      message: "Registration successful!",
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        phone: newUser.phone,
        avatarUrl: newUser.avatarUrl,
        createdAt: newUser.createdAt
      }
    });
  } catch (error: any) {
    console.error("Error during registration:", error);
    res.status(500).json({ error: "An unexpected error occurred during registration." });
  }
}

export async function login(req: any, res: Response): Promise<void> {
  try {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      res.status(400).json({ error: "Email or username and password are required fields." });
      return;
    }

    const identifier = emailOrUsername.trim();

    // Find user by email first, then username
    let user = db.getUserByEmail(identifier);
    if (!user) {
      user = db.getUserByUsername(identifier);
    }

    if (!user) {
      res.status(401).json({ error: "Invalid email or password credentials." });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: "Invalid email or password credentials." });
      return;
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      username: user.username
    });

    res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    console.error("Error during login:", error);
    res.status(500).json({ error: "An unexpected error occurred during sign-in." });
  }
}

export async function getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized access." });
      return;
    }

    const user = db.getUserById(userId);
    if (!user) {
      res.status(404).json({ error: "User profile not found." });
      return;
    }

    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    console.error("Error getting user profile:", error);
    res.status(500).json({ error: "Failed to retrieve user profile." });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized access." });
      return;
    }

    const { username, phone, avatarUrl } = req.body;

    // Validate if they are changing username and if it's unique
    if (username) {
      const trimmedUsername = username.trim();
      if (trimmedUsername.length < 3) {
        res.status(400).json({ error: "Username must be at least 3 characters long." });
        return;
      }
      const existing = db.getUserByUsername(trimmedUsername);
      if (existing && existing.id !== userId) {
        res.status(400).json({ error: "Username is already taken." });
        return;
      }
    }

    const updatedUser = db.updateUser(userId, {
      ...(username ? { username: username.trim() } : {}),
      phone: phone !== undefined ? phone.trim() : undefined,
      avatarUrl: avatarUrl !== undefined ? avatarUrl.trim() : undefined
    });

    if (!updatedUser) {
      res.status(404).json({ error: "User profile not found." });
      return;
    }

    // Sign a new token reflecting possible username change
    const token = generateToken({
      id: updatedUser.id,
      email: updatedUser.email,
      username: updatedUser.username
    });

    res.status(200).json({
      message: "Profile updated successfully!",
      token,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        phone: updatedUser.phone,
        avatarUrl: updatedUser.avatarUrl,
        createdAt: updatedUser.createdAt
      }
    });
  } catch (error: any) {
    console.error("Error updating user profile:", error);
    res.status(500).json({ error: "A server error occurred while updating profile." });
  }
}

export async function changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized access." });
      return;
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400).json({ error: "Both current password and new password are required." });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ error: "New password must be at least 6 characters long." });
      return;
    }

    const user = db.getUserById(userId);
    if (!user) {
      res.status(404).json({ error: "User not found." });
      return;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ error: "Current password does not match our records." });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    db.updateUser(userId, { passwordHash: newPasswordHash });

    res.status(200).json({ message: "Password updated successfully!" });
  } catch (error: any) {
    console.error("Error changing password:", error);
    res.status(500).json({ error: "Failed to update profile security settings." });
  }
}
