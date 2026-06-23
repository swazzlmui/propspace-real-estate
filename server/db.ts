import fs from "fs";
import path from "path";

export interface User {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  city: string;
  country: string;
  propertyType: "Apartment" | "House" | "Studio";
  imageUrls: string[];
  userId: string;
  username: string;
  phone?: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

interface DatabaseSchema {
  users: User[];
  properties: Property[];
}

const DEFAULT_PROPERTIES: Property[] = [
  {
    id: "prop-1",
    title: "Luxury Penthouse with Skyline Views",
    description: "Stunning penthouse in the heart of London featuring floor-to-ceiling windows, private elevator, state-of-the-art kitchen, and an expansive wraparound terrace overlooking the skyline.",
    price: 3200,
    city: "London",
    country: "United Kingdom",
    propertyType: "Apartment",
    imageUrls: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner",
    username: "Alex_Sovereign",
    phone: "+44 7911 123456",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop-2",
    title: "Cozy Modernist Loft",
    description: "A gorgeous industrial-style studio in Paris containing exposed brick walls, steel beams, polished concrete floors, and a modern lofted bedroom profile. Perfect for creative professionals.",
    price: 1450,
    city: "Paris",
    country: "France",
    propertyType: "Studio",
    imageUrls: [
      "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner",
    username: "Chantal_Studio",
    phone: "+33 6 1234 5678",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop-3",
    title: "Spacious Suburban Family House",
    description: "An elegant, light-filled 4-bedroom house with a large manicured private garden, high ceilings, a two-car garage, and top-tier smart home security systems installed throughout.",
    price: 4500,
    city: "New York",
    country: "United States",
    propertyType: "House",
    imageUrls: [
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner-2",
    username: "David_Homer",
    phone: "+1 555-0199",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop-4",
    title: "Minimalist Zen Studio",
    description: "Elegant, compact studio listing featuring custom Japanese tatami aesthetics, sliding screens, modern clean-line bathroom fixtures, and an air of tranquility. Close to popular dining and transit.",
    price: 120000,
    city: "Tokyo",
    country: "Japan",
    propertyType: "Studio",
    imageUrls: [
      "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner-2",
    username: "David_Homer",
    phone: "+1 555-0199",
    createdAt: new Date().toISOString()
  },
  {
    id: "prop-5",
    title: "Luxury Bonapriso Suite",
    description: "A premium 2-bedroom serviced apartment situated in the high-ticket Bonapriso residential hub of Douala, Cameroon. Safe high-rise apartment features 24/7 security concierge, soundproof design, high-frequency generator backup, and modern air conditioning system throughout.",
    price: 350000,
    city: "Douala",
    country: "Cameroon",
    propertyType: "Apartment",
    imageUrls: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner",
    username: "Alex_Sovereign",
    phone: "+237 670 123 456",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop-6",
    title: "Bastos Diplomatic Mansion",
    description: "An elegant multi-level family mansion located in the premier diplomatic avenue of Bastos, Yaoundé. Encompasses custom marble floor corridors, grand balconies, double-gated 24h entry access, high ceilings, a massive lush green manicured garden, and service quarters.",
    price: 750000,
    city: "Yaoundé",
    country: "Cameroon",
    propertyType: "House",
    imageUrls: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner-2",
    username: "David_Homer",
    phone: "+1 555-0199",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop-7",
    title: "Oceanview Residence Victoria Island",
    description: "A gorgeous, highly design-forward 3-bedroom sky-high suite looking out over the Atlantic sea. Located on Victoria Island, Lagos, Nigeria, featuring absolute luxury fitments, fully integrated smart kitchen appliances, personal gym, and swimming pool access.",
    price: 1200000,
    city: "Lagos",
    country: "Nigeria",
    propertyType: "Apartment",
    imageUrls: [
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner",
    username: "Alex_Sovereign",
    phone: "+234 803 456 7890",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop-8",
    title: "Kreuzberg Art-Deco Studio",
    description: "A cozy high-ceiling bohemian design loft in the heart of Kreuzberg, Berlin, Germany. Decorated with minimalist industrial accents, fully restored parquet surfaces, warm lighting accents, and dynamic city life adjacent.",
    price: 1350,
    city: "Berlin",
    country: "Germany",
    propertyType: "Studio",
    imageUrls: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop&q=60"
    ],
    userId: "system-owner",
    username: "Chantal_Studio",
    phone: "+49 30 123456",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

class Database {
  private data: DatabaseSchema = { users: [], properties: [] };

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const content = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(content);
        // Guarantee they have properties & update to expanded catalog if they have older version (fewer than 8 properties)
        if (!this.data.properties || this.data.properties.length < 8) {
          this.data.properties = [...DEFAULT_PROPERTIES];
          this.save();
        }
        if (!this.data.users) {
          this.data.users = [];
          this.save();
        }
      } else {
        this.data = {
          users: [],
          properties: [...DEFAULT_PROPERTIES]
        };
        this.save();
      }
    } catch (e) {
      console.error("Failed to initialize file-based database. Using in-memory fallback.", e);
      this.data = {
        users: [],
        properties: [...DEFAULT_PROPERTIES]
      };
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to save database to file.", e);
    }
  }

  // User operations
  getUsers(): User[] {
    return this.data.users;
  }

  getUserById(id: string): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    const searchEmail = email.toLowerCase().trim();
    return this.data.users.find((u) => u.email.toLowerCase() === searchEmail);
  }

  getUserByUsername(username: string): User | undefined {
    const searchName = username.toLowerCase().trim();
    return this.data.users.find((u) => u.username.toLowerCase() === searchName);
  }

  createUser(user: Omit<User, "createdAt">): User {
    const newUser: User = {
      ...user,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  updateUser(id: string, updates: Partial<Omit<User, "id" | "createdAt" | "email">>): User | undefined {
    const userIndex = this.data.users.findIndex((u) => u.id === id);
    if (userIndex === -1) return undefined;

    this.data.users[userIndex] = {
      ...this.data.users[userIndex],
      ...updates
    };
    this.save();

    // Also cascade user updates to property listings if name/phone changes
    const updatedUser = this.data.users[userIndex];
    let cascadeNeeded = false;
    this.data.properties = this.data.properties.map((prop) => {
      if (prop.userId === id) {
        cascadeNeeded = true;
        return {
          ...prop,
          username: updatedUser.username,
          phone: updatedUser.phone || prop.phone
        };
      }
      return prop;
    });

    if (cascadeNeeded) {
      this.save();
    }

    return updatedUser;
  }

  // Property operations
  getProperties(): Property[] {
    return this.data.properties;
  }

  getPropertyById(id: string): Property | undefined {
    return this.data.properties.find((p) => p.id === id);
  }

  createProperty(prop: Omit<Property, "id" | "createdAt">): Property {
    const newProp: Property = {
      ...prop,
      id: "prop-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString()
    };
    this.data.properties.push(newProp);
    this.save();
    return newProp;
  }

  updateProperty(id: string, updates: Partial<Omit<Property, "id" | "userId" | "createdAt">>): Property | undefined {
    const propIndex = this.data.properties.findIndex((p) => p.id === id);
    if (propIndex === -1) return undefined;

    this.data.properties[propIndex] = {
      ...this.data.properties[propIndex],
      ...updates
    };
    this.save();
    return this.data.properties[propIndex];
  }

  deleteProperty(id: string): boolean {
    const lenBefore = this.data.properties.length;
    this.data.properties = this.data.properties.filter((p) => p.id !== id);
    if (this.data.properties.length !== lenBefore) {
      this.save();
      return true;
    }
    return false;
  }
}

export const db = new Database();
