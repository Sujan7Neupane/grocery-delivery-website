"use client";

import { ChevronRight } from "lucide-react";
import Button from "../ui/Button";

type CategoryItem = {
  _id: string;
  name: string;
};

type Props = {
  categories: CategoryItem[];
};

const CategorySliderClient = ({ categories }: Props) => {
  return (
    <section className="mt-7">
      <div className="mb-3 px-4 text-center">
        <h2 className="text-xl font-semibold">Shop by Category</h2>
        <p className="mt-1 flex items-center justify-center gap-1 text-sm text-gray-500 lg:hidden">
          Swipe to see more categories
          <ChevronRight size={16} />
        </p>
      </div>

      {categories.length === 0 ? (
        <p className="px-4 text-center text-sm text-gray-500">
          No categories found.
        </p>
      ) : (
        <div className="overflow-x-auto px-4 scrollbar-hide">
          <div className="mx-auto flex w-max gap-3">
            {categories.map((category) => (
              <Button
                key={category._id}
                className="shrink-0 cursor-pointer rounded-full border px-5 py-2 text-sm font-medium transition-colors hover:border-orange-500 hover:text-orange-500 text-gray-600"
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default CategorySliderClient;
