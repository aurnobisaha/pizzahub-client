
import Link from "next/link";
import { Pizza, Mail, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            href="/"
            className="mb-4 flex items-center gap-2 text-2xl font-bold text-white"
          >
            <Pizza className="text-orange-500" size={28} />
            PizzaHub
          </Link>

          <p className="text-sm leading-7 text-gray-400">
            Delicious pizzas, fresh ingredients, and easy ordering.
            Your favorite pizza is just a click away!
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-bold text-white">
            Quick Links
          </h3>

          <ul className="space-y-3 text-sm">
            <li>
              <Link href="/" className="hover:text-orange-500">Home</Link>
            </li>
            <li>
              <Link href="/menu" className="hover:text-orange-500">Menu</Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-orange-500">Sign In</Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-orange-500">Get Started</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-bold text-white">
            Contact Us
          </h3>

          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Mail size={17} className="text-orange-500" />
              support@pizzahub.com
            </li>

            <li className="flex items-center gap-2">
              <Phone size={17} className="text-orange-500" />
              +880 1700-000000
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-bold text-white">
            Follow Us
          </h3>

          <div className="flex gap-4">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="transition hover:text-orange-500"
            >
              <FaFacebookF size={23} />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="transition hover:text-orange-500"
            >
              <FaInstagram size={23} />
            </a>
          </div>

          <p className="mt-4 text-sm text-gray-400">
            Follow us for delicious updates!
          </p>
        </div>
      </div>

      <div className="border-t border-gray-800 px-6 py-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} PizzaHub. All rights reserved.
      </div>
    </footer>
  );
}


