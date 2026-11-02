"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { UserRound, Bike, ArrowRight, Phone } from "lucide-react";

import Input from "./ui/Input";
import Button from "./ui/Button";
import { getErrorMessage } from "../../../lib/getApiError";
import { useSession } from "next-auth/react";

type ProfileFormData = {
  role: "USER" | "DELIVERYGUY" | "";
  mobileNum: string;
};

const roles = [
  {
    id: "USER",
    label: "User",
    icon: <UserRound size={30} className="text-gray-600" />,
  },
  {
    id: "DELIVERYGUY",
    label: "Delivery Service",
    icon: <Bike size={30} className="text-gray-600" />,
  },
] as const;

export default function ProfileCompletion() {
  const router = useRouter();

  const { update } = useSession();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ProfileFormData>({
    mode: "onChange",
    defaultValues: {
      role: "",
      mobileNum: "",
    },
  });

  const selectedRole = watch("role");

  const handleProfileData = async (data: ProfileFormData) => {
    try {
      await axios.post("/api/user/profile-completion", data);

      //updating session role
      await update({ role: data.role });

      toast.success("Registration completed successfully!");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f2fbf5] px-4 py-10">
      <form
        onSubmit={handleSubmit(handleProfileData)}
        className="w-full max-w-3xl text-center"
      >
        <h1 className="mb-10 text-3xl font-bold text-orange-600 sm:text-4xl">
          Select Your Role
        </h1>

        <div className="mx-auto grid max-w-xl grid-cols-2 gap-5">
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() =>
                setValue("role", role.id, {
                  shouldValidate: true,
                  shouldDirty: true,
                  shouldTouch: true,
                })
              }
              className={`flex aspect-square cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 bg-white transition ${
                selectedRole === role.id
                  ? "border-orange-600 bg-orange-50"
                  : "border-gray-200 hover:border-orange-600"
              }`}
            >
              {role.icon}

              <span className="text-base font-medium text-gray-600">
                {role.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-sm">
          <label className="mb-3 block text-center text-base font-semibold text-gray-600">
            Enter Your Mobile Number.
          </label>

          <Input
            type="tel"
            placeholder="eg: 9812345678"
            icon={<Phone size={20} />}
            error={errors.mobileNum?.message}
            {...register("mobileNum", {
              required: "Mobile number is required",
              pattern: {
                value: /^\d{10}$/,
                message: "Mobile number must be exactly 10 digits",
              },
            })}
          />
        </div>

        <Button
          type="submit"
          disabled={!isValid || isSubmitting}
          isLoading={isSubmitting}
          className="mt-16 inline-flex items-center gap-3 rounded-2xl bg-orange-600 px-10 py-4 font-semibold text-white shadow-md transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 cursor-pointer"
        >
          Complete Registration
          {!isSubmitting && <ArrowRight size={20} />}
        </Button>
      </form>
    </div>
  );
}
