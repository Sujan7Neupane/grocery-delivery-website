import { Product } from "../../(backend)/models/product.models";
import { dbConnect } from "../../../lib/dbConnect";
import CategorySlider from "../components/CategorySlider";
import Container from "../components/Container";
import HeroSection from "../components/HeroSection";
import ProductList from "../components/ProductList";

const UserPage = async () => {
  await dbConnect();
  const LIMIT = 4;
  const products = await Product.find({})
    .populate("category", "name")
    .sort({ createdAt: -1, _id: -1 })
    .limit(LIMIT + 1)
    .lean();
  // console.log(products);

  return (
    <div>
      <Container>
        <HeroSection />
        <CategorySlider />
        <ProductList
          initialProducts={JSON.parse(JSON.stringify(products.slice(0, LIMIT)))}
          hasMore={products.length > LIMIT}
        />
      </Container>
    </div>
  );
};

export default UserPage;
