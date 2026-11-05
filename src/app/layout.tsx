import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Provider from "../lib/Provider";
import { Toaster } from "react-hot-toast";
import StoreProvider from "../redux/StoreProvider";
import CurrentUserLoader from "./(frontend)/components/CurrentUserLoader";
import "leaflet/dist/leaflet.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "GrosDoor | Grocery door to door",
  description:
    "Shop fresh groceries, fruits, vegetables, and everyday essentials online. Get your groceries delivered straight to your doorstep.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans  bg-[#FAF8F1]">
        <Provider>
          <StoreProvider>
            {/* current logged-in user */}
            <CurrentUserLoader />
            {children}
            <Toaster position="top-center" />
          </StoreProvider>
        </Provider>
      </body>
    </html>
  );
}
