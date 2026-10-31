import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
};

const Button = ({ isLoading, disabled, children, ...props }: ButtonProps) => (
  <button
    disabled={disabled || isLoading}
    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
    {...props}
  >
    {isLoading && <Loader2 size={18} className="animate-spin" />}
    {children}
  </button>
);

export default Button;
