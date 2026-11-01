import Image from "next/image";
import { dbConnect } from "../lib/dbConnect";
import { auth } from "../auth";
import { User } from "./(backend)/models/user.models";
import { redirect } from "next/navigation";
import ProfileCompletion from "./(frontend)/components/ProfileCompletion";

export default async function Home() {
  const session = await auth();
  // console.log(session);

  await dbConnect();
  const user = await User.findById(session?.user?.id);
  if (!user) redirect("/login");

  // forcefully redirecting user to enter mobile and role
  const needsProfileCompletion =
    !user.mobileNum || !user.role || (!user.mobileNum && user.role === "USER");

  if (needsProfileCompletion) return <ProfileCompletion />;

  return <h1>Home</h1>;
}
