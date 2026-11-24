"use client";

import mongoose from "mongoose";

interface IUser {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  mobileNum?: string;
  role: "USER" | "DELIVERYGUY" | "ADMIN";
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
  Package,
  CirclePlus,
  Menu,
  X,
  PackagePlus,
} from "lucide-react";
import Image from "next/image";
import { signOut } from "next-auth/react";
import Button from "./ui/Button";
import Input from "./ui/Input";
import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import axios from "axios";

type SearchProduct = {
  _id: string;
  name: string;
  category: {
    name: string;
  };
  price: number;
  unit: string;
  image: string;
};

const Navbar = ({ user }: { user: IUser }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const { cartData } = useSelector((state: RootState) => state.cart);
  // console.log(cartData);

  const [search, setSearch] = useState("");
  const [searchedProducts, setSearchProducts] = useState<SearchProduct[]>([]);
  // console.log(searchedProducts);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);

    if (!e.target.value.trim()) {
      setSearchProducts([]);
      return;
    }

    try {
      const response = await axios.get(
        `/api/products?search=${e.target.value}`,
      );

      setSearchProducts(response.data.products);
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <nav className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <Link href="/" className="shrink-0">
            <h1 className="text-2xl font-bold text-orange-600">GROSDOOR</h1>
          </Link>

          {user.role === "USER" && (
            <div className="relative order-last w-full md:order-0 md:max-w-md md:flex-1">
              <Input
                type="text"
                placeholder="Search groceries..."
                value={search}
                onChange={handleSearch}
                icon={<Search size={19} />}
                className="rounded-full border-gray-200 bg-gray-50 py-2.5 focus:border-orange-500 focus:bg-white"
              />

              {search.trim() && (
                <div className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                  {searchedProducts.length > 0 ? (
                    searchedProducts.map((product) => (
                      <Link
                        href={`/products/${product._id}`}
                        key={product._id}
                        className="flex items-center gap-3 border-b border-gray-100 p-3 last:border-0 hover:bg-orange-50"
                      >
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={50}
                          height={50}
                          className="h-12 w-12 rounded-lg object-cover"
                        />

                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">
                            {product.name}
                          </p>

                          <p className="text-sm font-semibold text-orange-600">
                            Rs. {product.price} / {product.unit}
                          </p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="p-4 text-center text-sm text-gray-500">
                      No products found.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="col-start-2 row-start-1 flex min-w-0 items-center justify-end gap-3 md:col-start-3">
            {user.role === "USER" && (
              <Link
                href="/user/cart"
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white hover:bg-orange-600"
              >
                <ShoppingCart size={20} />
                {cartData.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-green-600 px-1 text-xs font-semibold text-white">
                    {cartData.length}
                  </span>
                )}
              </Link>
            )}

            {user.role === "ADMIN" && (
              <>
                <div className="hidden items-center gap-2 lg:flex">
                  <Link
                    href="/admin/add-categories"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                  >
                    <CirclePlus size={17} />
                    Add Categories
                  </Link>
                  <Link
                    href="/admin/add-products"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                  >
                    <CirclePlus size={17} />
                    Add Products
                  </Link>
                  <Link
                    href="/admin/manage-orders"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                  >
                    <Package size={17} />
                    Manage Orders
                  </Link>

                  <Link
                    href="/admin/manage-products"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                  >
                    <PackagePlus size={17} />
                    Manage Products
                  </Link>
                </div>

                <div className="relative lg:hidden">
                  <button
                    onClick={() => setShowAdminMenu(!showAdminMenu)}
                    className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    {showAdminMenu ? <X size={22} /> : <Menu size={22} />}
                  </button>

                  {showAdminMenu && (
                    <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
                      <Link
                        href="/admin/add-categories"
                        onClick={() => setShowAdminMenu(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                      >
                        <CirclePlus size={17} />
                        Add Categories
                      </Link>

                      <Link
                        href="/admin/add-products"
                        onClick={() => setShowAdminMenu(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                      >
                        <CirclePlus size={17} />
                        Add Products
                      </Link>

                      <Link
                        href="/admin/manage-orders"
                        onClick={() => setShowAdminMenu(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                      >
                        <Package size={17} />
                        Manage Orders
                      </Link>

                      <Link
                        href="/admin/manage-products"
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                      >
                        <PackagePlus size={17} />
                        Manage Products
                      </Link>
                    </div>
                  )}
                </div>
              </>
            )}
            <div className="relative shrink-0">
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
                <div className="absolute right-0 z-50 mt-3 w-60 rounded-lg border border-gray-200 bg-white p-3 shadow-lg cursor-pointer ">
                  <div className="border-b border-gray-200 pb-3">
                    <p className="font-semibold text-gray-800">{user.name}</p>

                    <p className="mt-1 truncate text-sm text-gray-500">
                      {user.email}
                    </p>
                  </div>

                  {user.role === "USER" && (
                    <>
                      <Link
                        href="/profile"
                        onClick={() => setShowDropdown(false)}
                        className="mt-2 flex items-center gap-2 rounded-md px-2 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <UserRound size={17} />
                        My Profile
                      </Link>

                      <Link
                        href="/user/my-orders"
                        onClick={() => setShowDropdown(false)}
                        className="mt-2 flex items-center gap-2 rounded-md px-2 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Package size={17} />
                        My Orders
                      </Link>
                    </>
                  )}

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
