import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";

import { Category } from "../../../(backend)/models/category.models";
import { dbConnect } from "../../../../lib/dbConnect";
import AddProductsForm from "../../components/AddProductsForm";

const AddProductsContent = async () => {
  await connection();
  await dbConnect();

  const categories = await Category.find().select("name").lean();
  // console.log(categories);

  const formattedCategories = categories.map((category) => ({
    _id: category._id.toString(),
    name: category.name,
  }));
  // console.log(formattedCategories);

  return <AddProductsForm categories={formattedCategories} />;
};

const AddProducts = () => {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">Add Products</h1>

          <p className="mt-2 text-sm text-gray-500">
            Add new grocery products to your store.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <Suspense fallback={<p>Loading categories...</p>}>
            <AddProductsContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default AddProducts;
