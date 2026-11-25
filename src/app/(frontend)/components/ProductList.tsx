"use client";

import { useState } from "react";
import axios from "axios";
import ProductCard from "./ProductCard";
import Button from "./ui/Button";

const ProductList = ({ initialProducts, hasMore: initialHasMore }: any) => {
  const [products, setProducts] = useState(initialProducts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);

  const loadMore = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/products?page=${page + 1}`);

      setProducts((prev: any[]) => {
        const seen = new Set(prev.map((p) => p._id));
        return [...prev, ...data.products.filter((p: any) => !seen.has(p._id))];
      });
      setPage((p) => p + 1);
      setHasMore(data.hasMore);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mt-5 grid grid-cols-2 gap-5 px-4 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product: any) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center py-10">
          <Button
            onClick={loadMore}
            disabled={loading}
            className="rounded-lg bg-orange-500 px-8 py-3 text-white hover:bg-orange-600 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Loading..." : "Show More"}
          </Button>
        </div>
      )}
    </>
  );
};

export default ProductList;
