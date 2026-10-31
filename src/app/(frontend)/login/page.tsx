import Link from "next/link";
import Image from "next/image";
import googleImage from "@/assets/google-logo.png";
import LoginForm from "../components/LoginForm";

const LoginPage = () => {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-white px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-gray-500">Lets get started</p>
        </div>

        <LoginForm />

        <div className="my-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-sm text-gray-400">OR</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-gray-200 py-3.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <Image width={20} height={20} src={googleImage} alt="Google" />
          Continue with Google
        </button>

        <p className="mt-9 text-center text-sm text-gray-500">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-orange-600 hover:text-orange-700"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
