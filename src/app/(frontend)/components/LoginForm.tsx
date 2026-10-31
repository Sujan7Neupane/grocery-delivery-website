"use client";

import { useState } from "react";
import { Lock, Mail } from "lucide-react";

import { signIn, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "../../../lib/getApiError";
import toast from "react-hot-toast";
import Input from "./ui/Input";
import Button from "./ui/Button";

type LoginFormData = {
  email: string;
  password: string;
};

const LoginForm = () => {
  const [serverError, setServerError] = useState("");

  const router = useRouter();
  const session = useSession();
  //   console.log(session);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LoginFormData>({ mode: "onChange" });

  const handleLogin = async (data: LoginFormData) => {
    setServerError("");
    try {
      const response = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (response?.error) {
        toast.error("Invalid email or password");
        return;
      }

      toast.success("Logged in successfully");
      reset();
      router.push("/");
      router.refresh();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit(handleLogin)} className="space-y-5">
        <div>
          <Input
            type="email"
            placeholder="Enter Your Email"
            icon={<Mail size={20} />}
            error={errors.email?.message}
            {...register("email", { required: "Email is required" })}
          />
        </div>

        <div>
          <Input
            type="password"
            placeholder="Enter Your Password"
            icon={<Lock size={20} />}
            error={errors.password?.message}
            {...register("password", { required: "Password is required" })}
          />
        </div>

        {serverError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {serverError}
          </p>
        )}

        <Button type="submit" disabled={!isValid} isLoading={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </form>
    </div>
  );
};

export default LoginForm;
