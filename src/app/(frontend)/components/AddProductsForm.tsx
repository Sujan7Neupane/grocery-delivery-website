"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { Plus, ImagePlus, Save } from "lucide-react";
import Input from "./ui/Input";
import Button from "./ui/Button";
import { getErrorMessage } from "@/lib/getApiError";

export type ProductFormData = {
  name: string;
  category: string;
  unit: string;
  price: string;
  image: FileList;
};

type Category = {
  _id: string;
  name: string;
};

type Product = {
  _id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  image: string;
};

const AddProductsForm = ({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) => {
  // console.log(categories);

  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>({
    defaultValues: {
      name: product?.name || "",
      category: product?.category || "",
      unit: product?.unit || "",
      price: product?.price?.toString() || "",
    },
  });

  const selectedImage = watch("image")?.[0];

  const onSubmit = async (data: ProductFormData) => {
    try {
      setPending(true);

      const formData = new FormData();

      formData.append("name", data.name);
      formData.append("category", data.category);
      formData.append("unit", data.unit);
      formData.append("price", data.price);

      if (data.image?.[0]) {
        formData.append("image", data.image[0]);
      } else if (product) {
        formData.append("image", product.image);
      }

      const response = product
        ? await axios.patch(
            `/api/admin/manage-products/edit/${product._id}`,
            formData,
          )
        : await axios.post("/api/admin/add-products", formData);

      toast.success(response.data.message);

      if (!product) {
        reset();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      console.log(error);
    } finally {
      setPending(false);
    }
  };

  // Image preview
  const displayImage = selectedImage
    ? URL.createObjectURL(selectedImage)
    : product?.image;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Product Name
        </label>
        <Input
          {...register("name", {
            required: "Product name is required",
          })}
          placeholder="e.g. Fresh Apples"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Category
        </label>
        <select
          {...register("category", {
            required: "Please select a category",
          })}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
        >
          <option value="">Select a category</option>

          {categories?.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="mt-1 text-sm text-red-500">{errors.category.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Unit
          </label>
          <select
            {...register("unit", { required: "Please select a unit" })}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 cursor-pointer"
          >
            <option value="">Select unit</option>
            {["kg", "g", "liter", "ml", "piece", "pack"].map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
          {errors.unit && (
            <p className="mt-1 text-sm text-red-500">{errors.unit.message}</p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Price
          </label>
          <Input
            type="number"
            step="0.01"
            {...register("price", {
              required: "Price is required",
              min: { value: 0.01, message: "Price must be greater than 0" },
            })}
            placeholder="e.g. 150"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-500">{errors.price.message}</p>
          )}
        </div>
      </div>

      <div>
        <label>Product Image {!product && "*"}</label>

        {/* image preview */}
        {displayImage && (
          <img
            src={displayImage}
            alt="Product"
            className="mb-3 h-30 w-full rounded-lg border border-gray-200 object-contain"
          />
        )}

        <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-gray-300 px-4 py-5 transition hover:border-orange-500">
          <ImagePlus size={24} className="shrink-0 text-gray-400" />

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-700">
              {selectedImage ? selectedImage.name : "Choose an image"}
            </p>
            <p className="mt-1 text-xs text-gray-400">PNG, JPG or WEBP</p>
          </div>

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            {...register("image", {
              required: product ? false : "Product image is required",
            })}
          />
        </label>

        {errors.image && (
          <p className="mt-1 text-sm text-red-500">{errors.image.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60 cursor-pointer"
      >
        {product ? <Save size={18} /> : <Plus size={18} />}

        {pending
          ? product
            ? "Updating..."
            : "Adding..."
          : product
            ? "Update Product"
            : "Add Product"}
      </Button>
    </form>
  );
};

export default AddProductsForm;
