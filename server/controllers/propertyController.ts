import { Response } from "express";
import { db, Property } from "../db.js";
import { AuthenticatedRequest } from "../auth.js";

// GET /api/properties (Public Feed)
export async function getProperties(req: any, res: Response): Promise<void> {
  try {
    const { city, minPrice, maxPrice, type, search } = req.query;

    let properties = db.getProperties();

    if (city) {
      const cityQuery = String(city).toLowerCase().trim();
      properties = properties.filter((p) => p.city.toLowerCase().includes(cityQuery));
    }

    if (type) {
      const typeQuery = String(type).trim();
      properties = properties.filter((p) => p.propertyType === typeQuery);
    }

    if (minPrice) {
      const min = parseFloat(String(minPrice));
      if (!isNaN(min)) {
        properties = properties.filter((p) => p.price >= min);
      }
    }

    if (maxPrice) {
      const max = parseFloat(String(maxPrice));
      if (!isNaN(max)) {
        properties = properties.filter((p) => p.price <= max);
      }
    }

    if (search) {
      const searchQuery = String(search).toLowerCase().trim();
      properties = properties.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery) ||
          p.description.toLowerCase().includes(searchQuery) ||
          p.city.toLowerCase().includes(searchQuery) ||
          p.country.toLowerCase().includes(searchQuery)
      );
    }

    res.status(200).json(properties);
  } catch (error) {
    console.error("Error retrieving properties:", error);
    res.status(500).json({ error: "Failed to fetch property listings." });
  }
}

// GET /api/properties/my-listings (Private)
export async function getMyListings(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized access. Please log in first." });
      return;
    }

    const properties = db.getProperties().filter((p) => p.userId === userId);
    res.status(200).json(properties);
  } catch (error) {
    console.error("Error retrieving my properties:", error);
    res.status(500).json({ error: "Failed to retrieve your property listings." });
  }
}

// GET /api/properties/:id (Public Details)
export async function getPropertyById(req: any, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const property = db.getPropertyById(id);

    if (!property) {
      res.status(404).json({ error: "Property listing not found." });
      return;
    }

    res.status(200).json(property);
  } catch (error) {
    console.error("Error retrieving individual property:", error);
    res.status(500).json({ error: "Failed to fetch detailed property listing." });
  }
}

// POST /api/properties (Private)
export async function createProperty(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const username = req.user?.username;

    if (!userId || !username) {
      res.status(401).json({ error: "Unauthorized. Token missing or invalid." });
      return;
    }

    const { title, description, price, city, country, propertyType, imageUrls } = req.body;

    // Validate inputs
    if (!title || !description || price === undefined || !city || !country || !propertyType) {
      res.status(400).json({ error: "Please provide all required fields: Title, description, price, city, country, and property type." });
      return;
    }

    const priceNum = parseFloat(String(price));
    if (isNaN(priceNum) || priceNum <= 0) {
      res.status(400).json({ error: "Listing price must be a valid positive number." });
      return;
    }

    if (!["Apartment", "House", "Studio"].includes(propertyType)) {
      res.status(400).json({ error: "Property type must be one of: Apartment, House, or Studio." });
      return;
    }

    // Resolve owner contact phone if available from profile
    const ownerProfile = db.getUserById(userId);
    const phone = ownerProfile?.phone || "+1 555-0000"; // fallback

    // Validate images
    let images: string[] = [];
    if (Array.isArray(imageUrls) && imageUrls.length > 0) {
      images = imageUrls.map(i => String(i).trim()).filter(i => i !== "");
    }
    if (images.length === 0) {
      // Seed with beautiful default fallbacks depending on category
      const fallbacks = {
        Apartment: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=60",
        House: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop&q=60",
        Studio: "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&auto=format&fit=crop&q=60"
      };
      images = [fallbacks[propertyType as keyof typeof fallbacks]];
    }

    const newProperty = db.createProperty({
      title: title.trim(),
      description: description.trim(),
      price: priceNum,
      city: city.trim(),
      country: country.trim(),
      propertyType: propertyType as any,
      imageUrls: images,
      userId,
      username,
      phone
    });

    res.status(201).json({
      message: "Property listing created successfully!",
      property: newProperty
    });
  } catch (error) {
    console.error("Error creating property:", error);
    res.status(500).json({ error: "Backend failed to process new listing." });
  }
}

// PUT /api/properties/:id (Private, Authors only)
export async function updateProperty(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized action." });
      return;
    }

    const { id } = req.params;
    const existingProperty = db.getPropertyById(id);

    if (!existingProperty) {
      res.status(404).json({ error: "Target property listing not found." });
      return;
    }

    // Secure ownership guard
    if (existingProperty.userId !== userId) {
      res.status(403).json({ error: "Access Denied. You can only update listings that you have authored." });
      return;
    }

    const { title, description, price, city, country, propertyType, imageUrls } = req.body;

    const updates: Partial<Omit<Property, "id" | "userId" | "createdAt">> = {};

    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description.trim();
    if (city !== undefined) updates.city = city.trim();
    if (country !== undefined) updates.country = country.trim();

    if (price !== undefined) {
      const priceNum = parseFloat(String(price));
      if (isNaN(priceNum) || priceNum <= 0) {
        res.status(400).json({ error: "Listing price must be a valid positive number." });
        return;
      }
      updates.price = priceNum;
    }

    if (propertyType !== undefined) {
      if (!["Apartment", "House", "Studio"].includes(propertyType)) {
        res.status(400).json({ error: "Property type must be one of: Apartment, House, or Studio." });
        return;
      }
      updates.propertyType = propertyType as any;
    }

    if (imageUrls !== undefined) {
      if (Array.isArray(imageUrls)) {
        const cleanedImgs = imageUrls.map(i => String(i).trim()).filter(i => i !== "");
        if (cleanedImgs.length > 0) {
          updates.imageUrls = cleanedImgs;
        }
      }
    }

    const updated = db.updateProperty(id, updates);

    res.status(200).json({
      message: "Property listing modified successfully!",
      property: updated
    });
  } catch (error) {
    console.error("Error updating property:", error);
    res.status(500).json({ error: "Server failed to process listings updates." });
  }
}

// DELETE /api/properties/:id (Private, Authors only)
export async function deleteProperty(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized action." });
      return;
    }

    const { id } = req.params;
    const existingProperty = db.getPropertyById(id);

    if (!existingProperty) {
      res.status(404).json({ error: "Target property listing not found." });
      return;
    }

    // Secure ownership check
    if (existingProperty.userId !== userId) {
      res.status(403).json({ error: "Access Denied. You can only remove property listings that you have authored." });
      return;
    }

    db.deleteProperty(id);

    res.status(200).json({
      message: "Property listing removed successfully!"
    });
  } catch (error) {
    console.error("Error deleting property:", error);
    res.status(500).json({ error: "Server failed to complete the database deletion request." });
  }
}
