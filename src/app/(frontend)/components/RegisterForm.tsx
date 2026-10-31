"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import Image from "next/image";
import axios from "axios";
import googleImage from "@/assets/google-logo.png";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "../../../lib/getApiError";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Input from "./ui/Input";
import Button from "./ui/Button";
import { signIn } from "next-auth/react";

type RegisterFormProps = {
  prevStep: (step: number) => void;
};

type RegisterFormData = {
  name: string;
  email: string;
  password: string;
};

const RegisterForm = ({ prevStep }: RegisterFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isValid },
  } = useForm<RegisterFormData>({ mode: "onChange" });

  const handleRegister = async (data: RegisterFormData) => {
    try {
      setServerError("");
      const response = await axios.post("/api/auth/register", data);

      toast.success(response.data.message);
      reset();
      router.push("/login");
    } catch (error) {
      // console.log(error);
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-white px-4 py-12">
      <button
        type="button"
        onClick={() => prevStep(1)}
        className="absolute left-6 top-6 flex cursor-pointer items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">
            Create Account
          </h1>
          <p className="mt-2 text-sm text-gray-500">Join us today</p>
        </div>

        <form onSubmit={handleSubmit(handleRegister)} className="space-y-5">
          <Input
            type="text"
            placeholder="Enter Your Name"
            icon={<User size={20} />}
            error={errors.name?.message}
            {...register("name", {
              required: "Name is required",
              minLength: {
                value: 2,
                message: "Name must be at least 2 characters",
              },
            })}
          />

          <Input
            type="email"
            placeholder="Enter Your Email"
            icon={<Mail size={20} />}
            error={errors.email?.message}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address",
              },
            })}
          />

          <Input
            type="password"
            placeholder="Enter Your Password"
            icon={<Lock size={20} />}
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
          />

          <Button type="submit" disabled={!isValid} isLoading={isSubmitting}>
            {isSubmitting ? "Registering..." : "Register"}
          </Button>
        </form>

        <div className="my-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-sm text-gray-400">OR</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <button
          onClick={() => signIn("google")}
          type="button"
          className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-gray-200 py-3.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <Image width={20} height={20} src={googleImage} alt="Google" />
          Continue with Google
        </button>

        <p className="mt-9 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-orange-600 hover:text-orange-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;
