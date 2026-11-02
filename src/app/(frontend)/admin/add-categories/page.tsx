import { ArrowLeft, Tags } from "lucide-react";
import Link from "next/link";
import AddCategoryForm from "../../components/AddCategoryForm";

const AddCategories = () => {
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
          <h1 className="text-2xl font-bold text-gray-900">Add Categories</h1>
          <p className="mt-2 text-sm text-gray-500">
            Create new categories to organize your grocery products.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <AddCategoryForm />
        </div>
      </div>
    </div>
  );
};

export default AddCategories;
