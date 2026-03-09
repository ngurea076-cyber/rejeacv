import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

const Footer = () => (
  <footer className="border-t bg-gray-900 text-white">
    <div className="container py-12">
      <div className="grid gap-8 md:grid-cols-4">
        <div>
          <Link to="/" className="text-xl font-bold">
            <span className="font-serif text-white">Career</span>
            <span className="font-serif text-green-400">AI</span>
            <span className="ml-1 text-sm font-sans font-medium text-gray-400">
              Kenya
            </span>
          </Link>
          <p className="mt-3 text-sm text-gray-400">
            Build AI-powered CVs, cover letters,
            <br />
            and portfolios in 30 seconds.
          </p>
          <p className="mt-2 text-sm text-gray-400">
            Pay via M-Pesa in 30 seconds.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Products</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link
                to="/templates"
                className="hover:text-green-400 transition-colors"
              >
                Resume / CV Builder
              </Link>
            </li>
            <li>
              <Link
                to="/templates?type=cover"
                className="hover:text-green-400 transition-colors"
              >
                Cover Letter
              </Link>
            </li>
            <li>
              <Link
                to="/templates?type=portfolio"
                className="hover:text-green-400 transition-colors"
              >
                Portfolio Builder
              </Link>
            </li>
            <li>
              <Link
                to="/ats"
                className="hover:text-green-400 transition-colors"
              >
                ATS Analyzer
              </Link>
            </li>
            <li>
              <Link
                to="/templates"
                className="hover:text-green-400 transition-colors"
              >
                Templates
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Resources</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                CV Writing Tips
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                ATS Guide
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                Cover Letter Examples
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                Blog
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                Career Advice
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Company</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-green-400 transition-colors">
                Refund Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-10 border-t border-gray-700 pt-6 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} CareerAI Kenya. All rights reserved. Made
        with <Heart className="inline h-4 w-4 text-red-500 mx-1" /> in Kenya.
      </div>
    </div>
  </footer>
);

export default Footer;
