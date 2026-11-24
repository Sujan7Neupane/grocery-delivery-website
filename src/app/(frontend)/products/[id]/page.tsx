import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ArrowLeft } from "lucide-react";

import { dbConnect } from "@/lib/dbConnect";
import Product from "@/app/(backend)/models/product.models";
import AddToCartButton from "../../components/client/AddToCartButton";

type Props = {
  params: Promise<{ id: string }>;
};

const ProductDetailsPage = async ({ params }: Props) => {
  const { id } = await params;

  // console.log("from product details page:", id);

  await dbConnect();

  const product = await Product.findById(id)
    .populate("category", "name")
    .lean();

  if (!product) {
    notFound();
  }

  const cartProduct = {
    _id: String(product._id),
    name: product.name,
    category: {
      name: (product.category as any).name,
    },
    price: product.price,
    unit: product.unit,
    image: product.image,
  };

  return (
    <div className="min-h-screen bg-gray-50/70">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/"
            className="text-gray-500 transition hover:text-orange-600"
          >
            Home
          </Link>

          <ChevronRight size={15} className="text-gray-400" />

          <span className="text-gray-500">{cartProduct.category.name}</span>

          <ChevronRight size={15} className="text-gray-400" />

          <span className="font-medium text-gray-800">{product.name}</span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="grid md:grid-cols-2">
            <div className="relative flex min-h-87.5 items-center justify-center bg-gray-50 p-6 sm:min-h-120 sm:p-10">
              <div className="absolute left-5 top-5">
                <Link
                  href="/"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm transition hover:text-orange-600"
                >
                  <ArrowLeft size={19} />
                </Link>
              </div>

              <div className="relative h-70 w-full max-w-md sm:h-98">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 768px) 90vw, 45vw"
                  className="object-contain mix-blend-multiply"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
              <div className="mb-4 w-fit rounded-full bg-orange-50 px-4 py-1.5 text-sm font-medium text-orange-600">
                {cartProduct.category.name}
              </div>

              <h1 className="text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Fresh quality groceries carefully selected for your everyday
                needs. Add this product to your cart and enjoy convenient
                grocery shopping.
              </p>

              <div className="mt-7 border-y border-gray-100 py-6">
                <p className="text-sm font-medium text-gray-500">Price</p>

                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-orange-600">
                    Rs. {product.price.toFixed(2)}
                  </span>

                  <span className="text-sm text-gray-500">
                    / {product.unit}
                  </span>
                </div>
              </div>

              <AddToCartButton product={cartProduct} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
