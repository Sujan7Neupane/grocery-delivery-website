import { dbConnect } from "../lib/dbConnect";
import { auth } from "../auth";
import { User } from "./(backend)/models/user.models";
import { redirect } from "next/navigation";
import ProfileCompletion from "./(frontend)/components/ProfileCompletion";
import Navbar from "./(frontend)/components/Navbar";
import UserPage from "./(frontend)/pages/UserPage";
import DeliveryPage from "./(frontend)/pages/DeliveryPage";
import AdminPage from "./(frontend)/pages/AdminPage";
import GeoUpdater from "./(frontend)/components/GeoUpdater";
import Footer from "./(frontend)/components/Footer";

export default async function Home() {
  const session = await auth();
  // console.log(session);

  await dbConnect();
  const user = await User.findById(session?.user?.id);
  const formattedUser = {
    _id: user?._id.toString(),
    name: user?.name,
    email: user?.email,
    role: user?.role,
    image: user?.image,
    mobileNum: user?.mobileNum,
  };

  if (!user) redirect("/login");

  // forcefully redirecting user to enter mobile and role
  const needsProfileCompletion =
    !user.mobileNum || !user.role || (!user.mobileNum && user.role === "USER");

  if (needsProfileCompletion) return <ProfileCompletion />;

  return (
    <>
      <Navbar user={formattedUser} />
      <GeoUpdater userId={formattedUser._id} />
      {user.role === "USER" ? (
        <UserPage />
      ) : user.role === "DELIVERYGUY" ? (
        <DeliveryPage />
      ) : (
        <AdminPage />
      )}
      <Footer />
    </>
  );
}
