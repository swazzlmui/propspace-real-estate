import { Router } from "express";
import { register, login, getProfile, updateProfile, changePassword } from "./controllers/userController.js";
import { getProperties, getMyListings, getPropertyById, createProperty, updateProperty, deleteProperty } from "./controllers/propertyController.js";
import { authMiddleware, AuthenticatedRequest } from "./auth.js";

const router = Router();

// --- Auth Routes ---
router.post("/register", register as any);
router.post("/login", login as any);

// --- User Profile Routes ---
router.get("/users/profile", authMiddleware as any, getProfile as any);
router.put("/users/profile", authMiddleware as any, updateProfile as any);
router.put("/users/change-password", authMiddleware as any, changePassword as any);

// --- Property Routes ---
// Note: getMyListings must be defined before getPropertyById to avoid matching "my-listings" as ":id"!
router.get("/properties/my-listings", authMiddleware as any, getMyListings as any);
router.get("/properties", getProperties as any);
router.get("/properties/:id", getPropertyById as any);
router.post("/properties", authMiddleware as any, createProperty as any);
router.put("/properties/:id", authMiddleware as any, updateProperty as any);
router.delete("/properties/:id", authMiddleware as any, deleteProperty as any);

export default router;
