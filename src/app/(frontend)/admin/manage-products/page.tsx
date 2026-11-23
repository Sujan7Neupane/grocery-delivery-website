"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Container from "../../components/Container";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Button from "../../components/ui/Button";
import { useRouter } from "next/navigation";

interface Product {
  _id: string;
  name: string;
  category: {
    _id: string;
    name: string;
  };
  price: number;
  unit: string;
  image: string;
}

const ManageProducts = () => {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await axios.get("/api/admin/manage-products");
      //   console.log(response);

      setProducts(response.data.products);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);

      await axios.delete(`/api/admin/manage-products/edit/${id}`);

      setProducts((prev) => prev.filter((product) => product._id !== id));

      toast.success("Product deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Container>
      <div className="py-6 sm:py-8">
        <div className="mb-6">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <h1 className="text-2xl font-semibold text-gray-800">
            Manage Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage all your grocery products.
          </p>
        </div>

        <div className="bg-orange-50 border border-orange-300 rounded-xl p-6 mb-4">
          <p className="text-sm text-gray-500">Total Products</p>
          <h2 className="mt-1 text-2xl font-semibold text-gray-800">
            {products.length}
          </h2>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          {loading ? (
            <div className="py-12 text-center text-gray-500">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              No products found.
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-12 gap-4 border-b bg-gray-50 px-5 py-4 text-sm font-medium text-gray-600 md:grid">
                <div className="col-span-4">Product</div>
                <div className="col-span-2">Category</div>
                <div className="col-span-2">Price</div>
                <div className="col-span-2">Unit</div>
                <div className="col-span-2">Actions</div>
              </div>

              <div className="divide-y divide-gray-100">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="grid grid-cols-1 items-center gap-4 p-4 transition hover:bg-gray-50 sm:p-5 md:grid-cols-12 md:gap-4"
                  >
                    <div className="flex min-w-0 items-center gap-3 md:col-span-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-16 w-16 shrink-0 rounded-lg border border-gray-300 object-cover p-1"
                      />

                      <div className="min-w-0">
                        <h3 className="truncate font-medium text-gray-800">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 md:hidden">
                          {product.category?.name || "Unknown"}
                        </p>
                      </div>
                    </div>

                    <div className="hidden text-sm text-gray-600 md:col-span-2 md:block">
                      {product.category?.name || "Unknown"}
                    </div>

                    <div className="flex items-center justify-between text-sm md:col-span-2 md:block">
                      <span className="text-gray-500 md:hidden">Price</span>
                      <span className="font-medium text-gray-800">
                        Rs. {product.price}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm md:col-span-2 md:block">
                      <span className="text-gray-500 md:hidden">Unit</span>
                      <span className="text-gray-600">{product.unit}</span>
                    </div>

                    <div className="flex items-center gap-4 border-t border-gray-100 pt-3 md:col-span-2 md:border-0 md:pt-0">
                      <Button
                        onClick={() =>
                          router.push(
                            `/admin/manage-products/edit/${product._id}`,
                          )
                        }
                        className="text-sm font-medium text-blue-600 transition hover:text-blue-800 cursor-pointer"
                      >
                        Edit
                      </Button>

                      <Button
                        onClick={() => handleDelete(product._id)}
                        disabled={deletingId === product._id}
                        className="text-sm font-medium text-red-600 transition hover:text-red-800 disabled:opacity-50 cursor-pointer"
                      >
                        {deletingId === product._id ? "Deleting..." : "Delete"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Container>
  );
};

export default ManageProducts;
