import React, { useState } from "react";
import { InputFieldComponent } from "./InputFieldComponent";
import { User, Mail, Lock, ArrowRight, UserPlus, Compass } from "lucide-react";

interface RegisterComponentProps {
  onRegister: (email: string, username: string, password: string) => Promise<void>;
  onNavigateToLogin: () => void;
  onNavigateToHome: () => void;
}

export const RegisterComponent: React.FC<RegisterComponentProps> = ({
  onRegister,
  onNavigateToLogin,
  onNavigateToHome,
}) => {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!email.trim() || !username.trim() || !password) {
      setError("Please key in your registered email, username and password.");
      return;
    }

    if (username.trim().length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }

    if (password.length < 6) {
      setError("Secure login password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password confirmation field mismatch. Please check again.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onRegister(email.trim(), username.trim(), password);
    } catch (err: any) {
      setError(err.message || "Registration fail. Email/Username might already be registered.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-12 bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-xl animate-fade-in" id="register-container">
      <div className="text-center mb-8">
        <button
          onClick={onNavigateToHome}
          className="inline-flex items-center gap-2 p-2 bg-emerald-50 rounded-xl mb-4 text-emerald-600 hover:scale-105 duration-200 transition-transform cursor-pointer"
        >
          <Compass className="h-6 w-6" />
        </button>
        <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-none mb-2">
          Agent Register Desk
        </h2>
        <p className="text-xs text-gray-400 font-medium">
          Create an elite profile account on PropSpace for real estate listings.
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3 bg-red-50 border border-red-100 rounded-lg text-xs font-semibold text-red-600 animate-fade-in">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputFieldComponent
          id="register-username"
          label="Unique Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. Agent_Mila"
          icon={<User className="h-4.5 w-4.5" />}
        />

        <InputFieldComponent
          id="register-email"
          label="Email Account Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="yourname@gmail.com"
          icon={<Mail className="h-4.5 w-4.5" />}
        />

        <InputFieldComponent
          id="register-password"
          label="Preferred Secure Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 6 characters"
          icon={<Lock className="h-4.5 w-4.5" />}
        />

        <InputFieldComponent
          id="register-confirmPassword"
          label="Confirm Your Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter password"
          icon={<Lock className="h-4.5 w-4.5" />}
        />

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            id="btn-register-submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-lg transition-all duration-150 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            {isSubmitting ? "Generating Profile credentials..." : "Declare Partnership"}
            <UserPlus className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="mt-8 pt-6 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-400 font-medium">
          Already have an authorized profile?
        </p>
        <button
          onClick={onNavigateToLogin}
          className="mt-2 text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 transition-colors cursor-pointer"
          id="btn-login-link"
        >
          Sign in into your account
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};
