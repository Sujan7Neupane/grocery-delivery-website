import { dbConnect } from "../../../lib/dbConnect";
import { Category } from "../../(backend)/models/category.models";
import CategorySliderClient from "./client/CategorySliderClient";

const CategorySlider = async () => {
  await dbConnect();

  const categories = await Category.find().select("_id name").lean();

  const categoryList = categories.map((category) => ({
    _id: category._id.toString(),
    name: category.name,
  }));

  return <CategorySliderClient categories={categoryList} />;
};

export default CategorySlider;
