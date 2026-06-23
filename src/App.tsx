/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Property, FilterParams, PropertyType } from "./types";
import { AuthService, PropertyService } from "./services/api";
import { NavbarComponent } from "./components/NavbarComponent";
import { FilterSidebarComponent } from "./components/FilterSidebarComponent";
import { PropertyCardComponent } from "./components/PropertyCardComponent";
import { PropertyFormComponent } from "./components/PropertyFormComponent";
import { PropertyDetailModal } from "./components/PropertyDetailModal";
import { DashboardComponent } from "./components/DashboardComponent";
import { LoginComponent } from "./components/LoginComponent";
import { RegisterComponent } from "./components/RegisterComponent";
import { Compass, Search, Smile, AlertCircle, Bell, Building, MapPin, DollarSign, Calendar } from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<string>("properties");

  // Filter params
  const [filters, setFilters] = useState<FilterParams>({
    city: "",
    minPrice: "",
    maxPrice: "",
    type: "",
    search: "",
  });

  // Properties state
  const [properties, setProperties] = useState<Property[]>([]);
  const [loadingListings, setLoadingListings] = useState(false);
  const [listingsError, setListingsError] = useState<string | null>(null);

  // Listing Form admin state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | null>(null);

  // Property details focus state
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  // Toast notifications
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Init Auth subscription
  useEffect(() => {
    const unsubscribe = AuthService.subscribe((user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  // Fetch properties helper
  const loadProperties = async () => {
    setLoadingListings(true);
    setListingsError(null);
    try {
      if (activeView === "my-listings") {
        // Fetch personal properties only
        const data = await PropertyService.getMyListings();
        setProperties(data);
      } else {
        // Fetch public feed with active filters
        const data = await PropertyService.getProperties(filters);
        setProperties(data);
      }
    } catch (err: any) {
      console.error("Listing load failed:", err);
      setListingsError(err.message || "Failed to establish a network connection with the PropSpace server.");
    } finally {
      setLoadingListings(false);
    }
  };

  // Reload properties on filters or view changes
  useEffect(() => {
    // Client-side Route Guard (CanActivate) in React
    if ((activeView === "dashboard" || activeView === "my-listings") && !AuthService.getToken()) {
      showToast("Verification Required. Please sign in to manage your property portfolios.", "info");
      setActiveView("login");
      return;
    }

    loadProperties();
  }, [filters, activeView]);

  // Toast notifier helper
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Auth actions
  const handleLogin = async (emailOrUsername: string, pass: string) => {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailOrUsername, password: pass }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Authentication failed. Incorrect credentials.");
    }

    const data = await res.json();
    AuthService.saveSession(data.token, data.user);
    showToast(`Welcome back, ${data.user.username}!`, "success");
    setActiveView("properties");
  };

  const handleRegister = async (email: string, username: string, pass: string) => {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password: pass }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Signup failed. Account might already exist.");
    }

    const data = await res.json();
    AuthService.saveSession(data.token, data.user);
    showToast(`Account registered successfully! Welcome, ${data.user.username}!`, "success");
    setActiveView("properties");
  };

  const handleLogout = () => {
    AuthService.clearSession();
    showToast("You have been securely signed out of your session.", "info");
    setActiveView("properties");
  };

  // Property Form save action
  const handleSaveProperty = async (data: any) => {
    try {
      if (propertyToEdit) {
        // Update existing
        const res = await PropertyService.updateProperty(propertyToEdit.id, data);
        showToast(res.message, "success");
      } else {
        // Create new
        const res = await PropertyService.createProperty(data);
        showToast(res.message, "success");
      }
      setIsFormOpen(false);
      setPropertyToEdit(null);
      loadProperties();
    } catch (err: any) {
      throw new Error(err.message || "Failed to commit real estate details.");
    }
  };

  // Property removal action
  const handleDeleteProperty = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this listing from the market? This cannot be undone.")) {
      return;
    }
    try {
      const res = await PropertyService.deleteProperty(id);
      showToast(res.message, "success");
      loadProperties();
    } catch (err: any) {
      showToast(err.message || "Deletion failed.", "error");
    }
  };

  const handleTriggerEdit = (prop: Property) => {
    setPropertyToEdit(prop);
    setIsFormOpen(true);
  };

  const handleTriggerNewListing = () => {
    if (!currentUser) {
      showToast("Access Denied. Please sign in to list new properties for rent.", "info");
      setActiveView("login");
      return;
    }
    setPropertyToEdit(null);
    setIsFormOpen(true);
  };

  const handleClearFilters = () => {
    setFilters({
      city: "",
      minPrice: "",
      maxPrice: "",
      type: "",
      search: "",
    });
    showToast("Filters successfully rest", "success");
  };

  const activePropertyDetails = selectedPropertyId
    ? properties.find((p) => p.id === selectedPropertyId)
    : null;

  return (
    <div className="min-h-screen bg-gray-50/55 text-gray-900 selection:bg-emerald-100 flex flex-col justify-between font-sans">
      
      {/* Dynamic Pop-up Toast system */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce max-w-sm rounded-xl p-4 shadow-xl border backdrop-blur-md flex items-center gap-3 bg-white/95 border-gray-100">
          <div className={`p-2 rounded-lg ${
            toast.type === "success" ? "bg-emerald-50 text-emerald-600" :
            toast.type === "error" ? "bg-red-50 text-red-600" : "bg-cyan-50 text-cyan-600"
          }`}>
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-800 leading-none">Notification</p>
            <p className="text-[11px] font-medium text-gray-500 mt-1">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Hero Banner Header */}
      <NavbarComponent
        currentUser={currentUser}
        activeView={activeView}
        onNavigate={setActiveView}
        onLogout={handleLogout}
        onOpenAddModal={handleTriggerNewListing}
      />

      {/* Main Content Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Public Feed View */}
        {(activeView === "properties" || activeView === "my-listings") && (
          <div className="space-y-8">
            
            {/* Header intro cards */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 sm:p-8 rounded-2xl border border-gray-150/60 shadow-xs relative overflow-hidden">
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-[10px] uppercase font-bold tracking-wider mb-2">
                  <Building className="h-3.5 w-3.5" />
                  Premium Real-Estate
                </span>
                <h1 className="text-xl sm:text-2xl font-display font-medium text-gray-900 tracking-tight">
                  {activeView === "my-listings" ? "Your Private Portfolios" : "Discover Your PropSpace"}
                </h1>
                <p className="text-xs text-gray-400 font-medium mt-1.5 leading-relaxed font-sans">
                  {activeView === "my-listings"
                    ? "Manage, update or terminate listings you have hosted on the service."
                    : "Search premium apartments, studio lofts, and cozy family houses globally."}
                </p>
              </div>

              {activeView === "properties" && (
                <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100 size-fit shrink-0">
                  <div className="p-2 bg-emerald-600 text-white rounded-lg">
                    <Building className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-450 uppercase font-black leading-none mb-1">
                      Platform Catalog
                    </span>
                    <span className="text-sm font-extrabold text-gray-800">
                      {properties.length} Listings Active
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Layout Split side-by-side with Sidebar and Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
              
              {/* Left-hand column filter controls */}
              <div className="lg:col-span-1">
                <FilterSidebarComponent
                  filters={filters}
                  onChange={(updates) => setFilters((f) => ({ ...f, ...updates }))}
                  onClear={handleClearFilters}
                />
              </div>

              {/* Right-hand column lists elements */}
              <div className="lg:col-span-3">
                
                {/* Async Loading state feedback loop */}
                {loadingListings ? (
                  <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 rounded-2xl p-8" id="listings-loading">
                    <div className="h-10 w-10 border-4 border-dashed border-emerald-500 rounded-full animate-spin mb-4" />
                    <p className="text-xs font-semibold text-gray-500">Querying live listings backplane...</p>
                    <p className="text-[10px] text-gray-400 italic mt-1">Contacting express server routes...</p>
                  </div>
                ) : listingsError ? (
                  /* Error handling state feedback loop */
                  <div className="flex flex-col items-center text-center justify-center py-20 bg-red-50/50 border border-red-100 rounded-2xl p-8" id="listings-error">
                    <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                    <h3 className="text-sm font-bold text-gray-800">Failed to establish sync</h3>
                    <p className="text-xs text-red-600 font-medium max-w-sm mt-1">{listingsError}</p>
                    <button
                      onClick={loadProperties}
                      className="mt-4 px-4 py-2 bg-gray-900 text-white text-xs font-semibold rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
                    >
                      Attempt Reconnect
                    </button>
                  </div>
                ) : properties.length === 0 ? (
                  /* Empty Listings state feedback loop */
                  <div className="flex flex-col items-center text-center justify-center py-20 bg-white border border-gray-100 rounded-2xl p-8" id="listings-empty">
                    <div className="p-3 bg-gray-50 rounded-full text-gray-400 mb-4">
                      <Building className="h-8 w-8" />
                    </div>
                    <h3 className="text-sm font-bold text-gray-850">Empty Results</h3>
                    <p className="text-xs text-gray-400 font-medium max-w-xs mt-1">
                      No property listings conform to your filters. Adjust keyword searches or reset price filters.
                    </p>
                    <button
                      onClick={handleClearFilters}
                      className="mt-4 px-4 py-2 text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors text-xs font-bold cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  /* Feed Grid cards list */
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" id="listings-grid">
                    {properties.map((property) => (
                      <PropertyCardComponent
                        key={property.id}
                        property={property}
                        currentUser={currentUser}
                        onViewDetails={setSelectedPropertyId}
                        onEdit={handleTriggerEdit}
                        onDelete={handleDeleteProperty}
                      />
                    ))}
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* Dashboard Account profile View */}
        {activeView === "dashboard" && currentUser && (
          <DashboardComponent
            currentUser={currentUser}
            onProfileUpdated={(updated) => {
              setCurrentUser(updated);
              showToast("Your registered profile metadata is updated!", "success");
            }}
          />
        )}

        {/* Login Form view */}
        {activeView === "login" && (
          <LoginComponent
            onLogin={handleLogin}
            onNavigateToRegister={() => setActiveView("register")}
            onNavigateToHome={() => setActiveView("properties")}
          />
        )}

        {/* Registration Form view */}
        {activeView === "register" && (
          <RegisterComponent
            onRegister={handleRegister}
            onNavigateToLogin={() => setActiveView("login")}
            onNavigateToHome={() => setActiveView("properties")}
          />
        )}

      </main>

      {/* Create / Edit Form Modal popup */}
      {isFormOpen && (
        <PropertyFormComponent
          propertyToEdit={propertyToEdit}
          onSave={handleSaveProperty}
          onClose={() => {
            setIsFormOpen(false);
            setPropertyToEdit(null);
          }}
        />
      )}

      {/* Property detailed spec block popup */}
      {selectedPropertyId && activePropertyDetails && (
        <PropertyDetailModal
          property={activePropertyDetails}
          onClose={() => setSelectedPropertyId(null)}
        />
      )}

      {/* Aesthetic Footer section (Architecture Honesty: Humility and Human friendly markup) */}
      <footer className="bg-white border-t border-gray-100 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-800">PropSpace Listings Inc.</span>
            <span className="h-3 w-px bg-gray-200" />
            <span className="text-[10px] text-gray-400 font-medium">© 2026 Metropolis Markets</span>
          </div>
          <div className="flex gap-4 text-[11px] font-semibold text-gray-400">
            <button onClick={() => setActiveView("properties")} className="hover:text-emerald-600 transition-colors">Feed</button>
            <button onClick={() => handleTriggerNewListing()} className="hover:text-emerald-600 transition-colors">List Flat</button>
            <button onClick={() => { if (currentUser) setActiveView("dashboard"); else setActiveView("login"); }} className="hover:text-emerald-600 transition-colors">Account Portal</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
