import React from "react";
import Input from "./ui/Input";
import { auth } from "../../../auth";
import { Search } from "lucide-react";

const NavbarSearch = async () => {
  const session = await auth();

  return (
    <div>
      {session?.user?.role === "USER" && (
        <form
          action="/"
          method="GET"
          className="order-last w-full md:order-0 md:max-w-md md:flex-1"
        >
          <Input
            type="text"
            name="search"
            placeholder="Search groceries..."
            icon={<Search size={19} />}
            className="rounded-full border-gray-200 bg-gray-50 py-2.5 focus:border-orange-500 focus:bg-white"
          />
        </form>
      )}
    </div>
  );
};

export default NavbarSearch;
