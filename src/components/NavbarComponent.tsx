import React from "react";
import { User } from "../types";
import { Compass, Plus, LogOut, Home, User as UserIcon, Building } from "lucide-react";

interface NavbarComponentProps {
  currentUser: User | null;
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  onOpenAddModal: () => void;
}

export const NavbarComponent: React.FC<NavbarComponentProps> = ({
  currentUser,
  activeView,
  onNavigate,
  onLogout,
  onOpenAddModal,
}) => {
  return (
    <nav className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo Brand / Human Friendly */}
          <button
            onClick={() => onNavigate("properties")}
            className="flex items-center gap-2.5 group cursor-pointer text-left"
            id="nav-logo-btn"
          >
            <div className="p-2 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors duration-200">
              <Building className="h-6 w-6 text-emerald-600 group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div>
              <span className="block text-lg font-display font-semibold text-gray-950 tracking-tight leading-none">
                PropSpace
              </span>
              <span className="block text-[9px] text-emerald-600 uppercase tracking-widest font-extrabold mt-0.5">
                Worldwide Rentals
              </span>
            </div>
          </button>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={() => onNavigate("properties")}
              id="nav-explore"
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
                activeView === "properties"
                  ? "bg-emerald-50 text-emerald-700 font-semibold"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              Explore Feed
            </button>

            {currentUser && (
              <>
                <button
                  onClick={() => onNavigate("my-listings")}
                  id="nav-my-listings"
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
                    activeView === "my-listings"
                      ? "bg-emerald-50 text-emerald-700 font-semibold"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  My Listings
                </button>
                <button
                  onClick={() => onNavigate("dashboard")}
                  id="nav-dashboard"
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer ${
                    activeView === "dashboard"
                      ? "bg-emerald-50 text-emerald-700 font-semibold"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  Profile Hub
                </button>
              </>
            )}
          </div>

          {/* Action Area / Profile Badge */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                <button
                  onClick={onOpenAddModal}
                  id="nav-add-btn"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  List Property
                </button>

                <div className="sm:flex items-center gap-2 pl-2 border-l border-gray-100">
                  <button
                    onClick={() => onNavigate("dashboard")}
                    className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
                    id="nav-user-avatar-btn"
                  >
                    <img
                      src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.username}`}
                      alt={currentUser.username}
                      className="h-8 w-8 rounded-full border border-gray-200 bg-gray-50 group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="hidden lg:block">
                      <p className="text-xs font-semibold text-gray-800 leading-none">
                        {currentUser.username}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-none">
                        Owner Portfolio
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={onLogout}
                    title="Sign Out"
                    id="nav-logout-btn"
                    className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors duration-150 cursor-pointer ml-1"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate("login")}
                  id="nav-login"
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onNavigate("register")}
                  id="nav-register"
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile View Navigation Rail */}
        {currentUser && (
          <div className="md:hidden flex justify-around border-t border-gray-100 py-2">
            <button
              onClick={() => onNavigate("properties")}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-all ${
                activeView === "properties" ? "text-emerald-600 font-bold" : "text-gray-500"
              }`}
            >
              <Compass className="h-4.5 w-4.5" />
              Explore
            </button>
            <button
              onClick={() => onNavigate("my-listings")}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-all ${
                activeView === "my-listings" ? "text-emerald-600 font-bold" : "text-gray-500"
              }`}
            >
              <Building className="h-4.5 w-4.5" />
              My Listings
            </button>
            <button
              onClick={() => onNavigate("dashboard")}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-all ${
                activeView === "dashboard" ? "text-emerald-600 font-bold" : "text-gray-500"
              }`}
            >
              <UserIcon className="h-4.5 w-4.5" />
              Profile
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
