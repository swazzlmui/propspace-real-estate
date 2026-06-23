import React from "react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  id: string;
}

export const InputFieldComponent: React.FC<InputFieldProps> = ({
  label,
  error,
  icon,
  id,
  className = "",
  ...props
}) => {
  return (
    <div className={`mb-4 w-full ${className}`}>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5"
      >
        {label}
      </label>
      <div className="relative rounded-lg shadow-xs">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {icon}
          </div>
        )}
        <input
          id={id}
          className={`block w-full rounded-lg border text-sm transition-all duration-200 outline-none
            ${icon ? "pl-10" : "pl-4"} pr-4 py-2.5 bg-gray-50 text-gray-900 border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500
            ${error ? "border-red-300 bg-red-50/50 focus:ring-red-500/20 focus:border-red-500" : ""}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-red-600 font-medium animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
};
