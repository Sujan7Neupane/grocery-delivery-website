"use client";

import { forwardRef, InputHTMLAttributes, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
  error?: string;
  wrapperClassName?: string;
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      icon,
      error,
      type = "text",
      className = "",
      wrapperClassName = "",
      ...props
    },
    ref,
  ) => {
    const [show, setShow] = useState(false);

    return (
      <div className={wrapperClassName}>
        <div className="relative">
          {icon && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              {icon}
            </span>
          )}

          <input
            ref={ref}
            type={type === "password" && show ? "text" : type}
            className={`w-full rounded-xl border border-gray-200 py-3.5 text-sm outline-none focus:border-orange-600 ${
              icon ? "pl-12" : "pl-4"
            } ${type === "password" ? "pr-12" : "pr-4"} ${className}`}
            {...props}
          />

          {type === "password" && (
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400"
            >
              {show ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}
        </div>

        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
