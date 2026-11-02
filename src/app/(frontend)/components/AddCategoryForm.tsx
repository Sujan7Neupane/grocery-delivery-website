"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import Input from "./ui/Input";
import Button from "./ui/Button";
import { getErrorMessage } from "../../../lib/getApiError";

export default function AddCategoryForm() {
  const [categoryName, setCategoryName] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setPending(true);

      const response = await axios.post("/api/admin/add-categories", {
        name: categoryName,
      });

      toast.success(response.data.message);

      setCategoryName("");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="categoryName"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Category Name
        </label>

        <Input
          id="categoryName"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          required
          placeholder="e.g. Fruits, Vegetables, Dairy"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
        />
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60 cursor-pointer"
      >
        <Plus size={18} />
        {pending ? "Adding..." : "Add Category"}
      </Button>
    </form>
  );
}
