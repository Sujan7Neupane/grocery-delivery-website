import Image from "next/image";
import AddToCartButton from "./client/AddToCartButton";
import Link from "next/link";

type Product = {
  _id?: string;
  name: string;
  category: { name: string };
  price: number;
  unit: string;
  image: string;
  quantity: number;
};

type ProductCardProps = {
  product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {
  //   console.log(product);
  const cartProduct = {
    _id: String(product._id),
    name: product.name,
    category: { name: product.category.name },
    price: product.price,
    unit: product.unit,
    image: product.image,
  };

  return (
    <div className="group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white shadow-md shadow-gray-200/80 ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-200/60">
      <Link href={`/products/${product._id}`}>
        <div className="relative h-36 w-full overflow-hidden border-b border-gray-200 sm:h-44">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-1 flex-col p-3 sm:p-4">
          <p className="text-xs text-gray-500">{product.category.name}</p>

          <h3 className="mt-0.5 truncate font-semibold text-gray-600 transition-colors group-hover:text-orange-500">
            {product.name}
          </h3>

          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
              {product.unit}
            </span>
            <p className="text-base font-bold text-gray-500 sm:text-lg">
              Rs. {product.price.toFixed(2)}
            </p>
          </div>

          <AddToCartButton product={cartProduct} />
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
