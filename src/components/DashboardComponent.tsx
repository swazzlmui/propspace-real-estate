import React, { useState } from "react";
import { User } from "../types";
import { UserService } from "../services/api";
import { InputFieldComponent } from "./InputFieldComponent";
import { User as UserIcon, Phone, Image as ImageIcon, Lock, ShieldAlert, Building, CheckCircle2 } from "lucide-react";

interface DashboardComponentProps {
  currentUser: User;
  onProfileUpdated: (updatedUser: User) => void;
}

export const DashboardComponent: React.FC<DashboardComponentProps> = ({
  currentUser,
  onProfileUpdated,
}) => {
  // Profile settings state
  const [username, setUsername] = useState(currentUser.username);
  const [phone, setPhone] = useState(currentUser.phone || "");
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || "");
  
  // Security settings state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Notification alerts
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  // Loading states
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);
    setProfileError(null);

    if (!username.trim()) {
      setProfileError("Username cannot be empty.");
      return;
    }

    setUpdatingProfile(true);
    try {
      const res = await UserService.updateProfile({
        username: username.trim(),
        phone: phone.trim() || undefined,
        avatarUrl: avatarUrl.trim() || undefined
      });
      onProfileUpdated(res.user);
      setProfileSuccess(res.message || "Profile metadata updated successfully!");
    } catch (err: any) {
      setProfileError(err.message || "Failed to edit user profile details.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassSuccess(null);
    setPassError(null);

    if (!currentPassword) {
      setPassError("You must verify your current login password.");
      return;
    }

    if (newPassword.length < 6) {
      setPassError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassError("New password confirmation mismatch.");
      return;
    }

    setUpdatingPassword(true);
    try {
      const res = await UserService.changePassword(currentPassword, newPassword);
      setPassSuccess(res.message || "Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPassError(err.message || "Password modification rejected.");
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in" id="dashboard-container">
      {/* Welcome Banner Card */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-12 -translate-y-6 scale-150">
          <Building className="h-64 w-64" />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5 relative z-10 text-center sm:text-left">
          <img
            src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.username}`}
            alt={currentUser.username}
            className="w-20 h-20 rounded-full border-2 border-white/20 bg-white/5 shadow-inner"
          />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Hello, {currentUser.username}!
            </h1>
            <p className="text-emerald-200 text-xs font-medium mt-1 font-sans">
              Manage your profile configurations and listing capabilities.
            </p>
            <p className="text-[10px] text-emerald-300/80 font-mono tracking-wider mt-2.5">
              MEMBER SINCE: {new Date(currentUser.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="p-4 bg-white/5 backdrop-blur-xs rounded-xl border border-white/10 text-center min-w-[150px]">
          <span className="block text-[10px] font-bold text-emerald-300 uppercase tracking-widest leading-none mb-1">
            Account Status
          </span>
          <span className="text-sm font-extrabold text-white">
            Verified Partner
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Bento Card 1: Profile Settings */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-50">
              <div className="p-1.5 bg-emerald-50 rounded-lg text-emerald-600">
                <UserIcon className="h-4.5 w-4.5" />
              </div>
              <h2 className="text-base font-bold text-gray-900 tracking-tight">
                Profile Personalization
              </h2>
            </div>

            {profileSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-start gap-2 text-xs font-semibold text-emerald-700 animate-fade-in">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{profileSuccess}</span>
              </div>
            )}

            {profileError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2 text-xs font-semibold text-red-600 animate-fade-in">
                <ShieldAlert className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <InputFieldComponent
                id="profile-username"
                label="Username / Agent ID"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Unique username"
                icon={<UserIcon className="h-4.5 w-4.5" />}
              />

              <InputFieldComponent
                id="profile-phone"
                label="Contact Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +1 555-0199"
                icon={<Phone className="h-4.5 w-4.5" />}
              />

              <InputFieldComponent
                id="profile-avatarUrl"
                label="Avatar Profile URL"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://api.dicebear.com/..."
                icon={<ImageIcon className="h-4.5 w-4.5" />}
              />

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={updatingProfile}
                  id="btn-save-profile"
                  className="w-full py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold rounded-lg transition-all duration-150 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {updatingProfile ? "Updating Details..." : "Save Public Settings"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bento Card 2: Security settings */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-50">
              <div className="p-1.5 bg-emerald-50 rounded-lg text-emerald-600">
                <Lock className="h-4.5 w-4.5" />
              </div>
              <h2 className="text-base font-bold text-gray-900 tracking-tight">
                Security & Passwords
              </h2>
            </div>

            {passSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-start gap-2 text-xs font-semibold text-emerald-700 animate-fade-in">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{passSuccess}</span>
              </div>
            )}

            {passError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2 text-xs font-semibold text-red-600 animate-fade-in">
                <ShieldAlert className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span>{passError}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <InputFieldComponent
                id="security-currentPassword"
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                icon={<Lock className="h-4.5 w-4.5" />}
              />

              <InputFieldComponent
                id="security-newPassword"
                label="New Secure Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                icon={<Lock className="h-4.5 w-4.5" />}
              />

              <InputFieldComponent
                id="security-confirmPassword"
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                icon={<Lock className="h-4.5 w-4.5" />}
              />

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={updatingPassword}
                  id="btn-save-password"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all duration-150 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {updatingPassword ? "Changing..." : "Trigger Password Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
