"use client";

import mongoose from "mongoose";

interface IUser {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  mobileNum?: string;
  role: "USER" | "DELIVERYGUY";
  image?: string;
}

import { useState } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  UserRound,
  LogOut,
  ChevronDown,
  Search,
} from "lucide-react";
import Image from "next/image";
import { signOut } from "next-auth/react";
import Button from "./ui/Button";
import Input from "./ui/Input";

const Navbar = ({
  user,
  cartCount = 0,
}: {
  user: IUser;
  cartCount?: number;
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <Link href="/" className="shrink-0">
            <h1 className="text-2xl font-bold text-orange-600">GROSDOOR</h1>
          </Link>

          <div className="order-last w-full md:order-0 md:w-full md:max-w-md md:flex-1">
            <div className="flex items-center rounded-lg border border-gray-300 px-3">
              <Search size={19} className="text-gray-400" />

              <Input
                type="text"
                placeholder="Search groceries..."
                className="w-full px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <Link
              href="/cart"
              className="relative flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-white hover:bg-orange-600"
            >
              <ShoppingCart size={20} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-green-600 px-1 text-xs font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 cursor-pointer"
              >
                {user.image ? (
                  <Image
                    width={36}
                    height={36}
                    src={user.image}
                    alt={user.name}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                    <UserRound size={20} />
                  </div>
                )}

                <ChevronDown size={16} className="text-gray-500" />
              </button>

              {showDropdown && (
                <div className="absolute right-0 z-50 mt-3 w-60 rounded-lg border border-gray-200 bg-white p-3 shadow-lg cursor-pointer">
                  <div className="border-b border-gray-200 pb-3">
                    <p className="font-semibold text-gray-800">{user.name}</p>

                    <p className="mt-1 truncate text-sm text-gray-500">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setShowDropdown(false)}
                    className="mt-2 flex items-center gap-2 rounded-md px-2 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  <Button
                    onClick={() => signOut({ redirectTo: "/login" })}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut size={17} />
                    Logout
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
