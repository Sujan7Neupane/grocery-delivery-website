import { Product } from "../../(backend)/models/product.models";
import { dbConnect } from "../../../lib/dbConnect";
import CategorySlider from "../components/CategorySlider";
import Container from "../components/Container";
import HeroSection from "../components/HeroSection";
import ProductCard from "../components/ProductCard";

const UserPage = async () => {
  await dbConnect();
  const products = await Product.find({}).populate("category", "name").lean();
  // console.log(products);

  return (
    <div>
      <Container>
        <HeroSection />
        <CategorySlider />
        <div className="grid grid-cols-2 gap-5 px-4 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 mt-5">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </Container>
    </div>
  );
};

export default UserPage;
