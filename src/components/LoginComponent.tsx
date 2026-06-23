import React, { useState } from "react";
import { InputFieldComponent } from "./InputFieldComponent";
import { Mail, Lock, LogIn, ArrowRight, Compass } from "lucide-react";

interface LoginComponentProps {
  onLogin: (emailOrUsername: string, password: string) => Promise<void>;
  onNavigateToRegister: () => void;
  onNavigateToHome: () => void;
}

export const LoginComponent: React.FC<LoginComponentProps> = ({
  onLogin,
  onNavigateToRegister,
  onNavigateToHome,
}) => {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!emailOrUsername.trim()) {
      setError("Please specify your email address or username.");
      return;
    }
    if (!password) {
      setError("Please provide your login security password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onLogin(emailOrUsername.trim(), password);
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please attempt again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-12 bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-xl animate-fade-in" id="login-container">
      <div className="text-center mb-8">
        <button
          onClick={onNavigateToHome}
          className="inline-flex items-center gap-2 p-2 bg-emerald-50 rounded-xl mb-4 text-emerald-600 hover:scale-105 duration-200 transition-transform cursor-pointer"
        >
          <Compass className="h-6 w-6" />
        </button>
        <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-none mb-2">
          Verify Partner Credentials
        </h2>
        <p className="text-xs text-gray-400 font-medium">
          Sign in to manage active portfolio listings and properties.
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3 bg-red-50 border border-red-100 rounded-lg text-xs font-semibold text-red-600 animate-fade-in">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputFieldComponent
          id="login-username"
          label="Email Account or Username"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          placeholder="you@example.com or admin_id"
          icon={<Mail className="h-4.5 w-4.5" />}
        />

        <InputFieldComponent
          id="login-password"
          label="Security Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          icon={<Lock className="h-4.5 w-4.5" />}
        />

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            id="btn-login-submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-lg transition-all duration-150 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            {isSubmitting ? "Authenticating Session..." : "Secure Sign-In"}
            <LogIn className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="mt-8 pt-6 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-400 font-medium">
          First time listing on PropSpace?
        </p>
        <button
          onClick={onNavigateToRegister}
          className="mt-2 text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 transition-colors cursor-pointer"
          id="btn-register-link"
        >
          Create Real Estate Agent Account
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};
