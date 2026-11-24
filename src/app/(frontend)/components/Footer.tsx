import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[#163D2B] text-white mt-10">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-5">
          <div className="flex items-center gap-3 pt-2">
            <Link
              href="#"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-orange-500"
            >
              <FaFacebookF size={18} />
            </Link>

            <Link
              href="#"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-orange-500"
            >
              <FaInstagram size={19} />
            </Link>

            <Link
              href="#"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-orange-500"
            >
              <FaLinkedinIn size={18} />
            </Link>
          </div>

          <div>
            <h3 className="mb-5 font-semibold">Quick Links</h3>

            <ul className="space-y-3 text-sm text-gray-300">
              <li>
                <Link href="/" className="transition hover:text-orange-500">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="transition hover:text-orange-500"
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition hover:text-orange-500"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-orange-500"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-semibold">Support</h3>

            <ul className="space-y-3 text-sm text-gray-300">
              <li>
                <Link href="/faq" className="transition hover:text-orange-500">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/help" className="transition hover:text-orange-500">
                  Help Center
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition hover:text-orange-500"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition hover:text-orange-500"
                >
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h3 className="mb-3 font-semibold">Stay Updated</h3>

            <p className="mb-4 text-sm leading-6 text-gray-300">
              Subscribe to get updates on fresh arrivals and special offers.
            </p>

            <form className="flex items-center rounded-lg bg-white p-1">
              <input
                type="email"
                placeholder="Your email address"
                aria-label="Your email address"
                required
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />

              <button
                type="submit"
                aria-label="Subscribe"
                className="rounded-md bg-orange-500 p-2.5 text-white transition hover:bg-orange-600"
              >
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-center text-sm text-gray-400 sm:flex-row sm:text-left">
            <p>© {new Date().getFullYear()} GROSDOOR. All rights reserved.</p>

            <p>Anything from door to door</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
