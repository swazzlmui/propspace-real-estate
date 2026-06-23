import { User, Property, FilterParams } from "../types";

const TOKEN_KEY = "propspace_jwt_token";
const USER_KEY = "propspace_user_data";

// Custom listener list for reactive auth state changes
type AuthChangeListener = (user: User | null, token: string | null) => void;
const authListeners = new Set<AuthChangeListener>();

export const AuthService = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser(): User | null {
    const data = localStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  saveSession(token: string, user: User): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.notify(user, token);
  },

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.notify(null, null);
  },

  subscribe(listener: AuthChangeListener): () => void {
    authListeners.add(listener);
    // Initial call
    listener(this.getUser(), this.getToken());
    return () => {
      authListeners.delete(listener);
    };
  },

  notify(user: User | null, token: string | null): void {
    authListeners.forEach((listener) => listener(user, token));
  }
};

// Global interceptor fetch client
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = AuthService.getToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      // Clear session automatically on authentication failure
      AuthService.clearSession();
    }
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `HTTP error ${response.status}: ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export const PropertyService = {
  async getProperties(filters: FilterParams): Promise<Property[]> {
    const params = new URLSearchParams();
    if (filters.city) params.set("city", filters.city);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.type) params.set("type", filters.type);
    if (filters.search) params.set("search", filters.search);

    const queryString = params.toString();
    const url = `/api/properties${queryString ? "?" + queryString : ""}`;
    return request<Property[]>(url, { method: "GET" });
  },

  async getMyListings(): Promise<Property[]> {
    return request<Property[]>("/api/properties/my-listings", { method: "GET" });
  },

  async getPropertyById(id: string): Promise<Property> {
    return request<Property>(`/api/properties/${id}`, { method: "GET" });
  },

  async createProperty(property: Omit<Property, "id" | "userId" | "username" | "createdAt">): Promise<{ property: Property; message: string }> {
    return request<{ property: Property; message: string }>("/api/properties", {
      method: "POST",
      body: JSON.stringify(property),
    });
  },

  async updateProperty(id: string, property: Partial<Property>): Promise<{ property: Property; message: string }> {
    return request<{ property: Property; message: string }>(`/api/properties/${id}`, {
      method: "PUT",
      body: JSON.stringify(property),
    });
  },

  async deleteProperty(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/api/properties/${id}`, {
      method: "DELETE",
    });
  }
};

export const UserService = {
  async updateProfile(updates: { username?: string; phone?: string; avatarUrl?: string }): Promise<{ user: User; token: string; message: string }> {
    const res = await request<{ user: User; token: string; message: string }>("/api/users/profile", {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    // Update local storage session
    AuthService.saveSession(res.token, res.user);
    return res;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return request<{ message: string }>("/api/users/change-password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }
};
