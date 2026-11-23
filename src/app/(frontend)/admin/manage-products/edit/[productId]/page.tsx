import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Category } from "@/app/(backend)/models/category.models";
import { Product } from "@/app/(backend)/models/product.models";
import { dbConnect } from "@/lib/dbConnect";
import AddProductsForm from "../../../../components/AddProductsForm";

interface Props {
  params: Promise<{
    productId: string;
  }>;
}

const EditProductContent = async ({ productId }: { productId: string }) => {
  await connection();
  await dbConnect();

  const product = await Product.findById(productId).lean();

  if (!product) {
    notFound();
  }

  const categories = await Category.find().select("name").lean();

  const formattedCategories = categories.map((category) => ({
    _id: category._id.toString(),
    name: category.name,
  }));

  const formattedProduct = {
    _id: product._id.toString(),
    name: product.name,
    category: product.category.toString(),
    price: product.price,
    unit: product.unit,
    image: product.image,
  };

  return (
    <AddProductsForm
      categories={formattedCategories}
      product={formattedProduct}
    />
  );
};

const EditProduct = async ({ params }: Props) => {
  const { productId } = await params;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <Link
            href="/admin/manage-products"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600"
          >
            <ArrowLeft size={18} />
            Back to Products
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>

          <p className="mt-2 text-sm text-gray-500">
            Update your grocery product details.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <Suspense fallback={<p>Loading product details...</p>}>
            <EditProductContent productId={productId} />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;
