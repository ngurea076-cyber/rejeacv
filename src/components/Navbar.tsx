import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Resume / CV", href: "/templates", type: "resume" },
  {
    label: "Cover Letter",
    href: "/templates?type=cover",
    type: "cover-letter",
  },
  { label: "Portfolio", href: "/templates?type=portfolio", type: "portfolio" },
  { label: "ATS Analyzer", href: "/ats", type: "" },
];

const Navbar = () => {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check if current page matches link
  const isActive = (link: (typeof navLinks)[0]) => {
    if (link.type === "") {
      return location.pathname === link.href;
    }
    // For template links, check both pathname and query params
    if (location.pathname === "/templates") {
      const params = new URLSearchParams(location.search);
      const currentType = params.get("type");
      if (link.type === "resume") return !currentType || currentType === "";
      if (link.type === "cover-letter")
        return currentType === "cover" || currentType === "cover-letter";
      if (link.type === "portfolio") return currentType === "portfolio";
    }
    return location.pathname + location.search === link.href;
  };

  useEffect(() => {
    // Check localStorage for login status on mount
    const loggedIn = localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(loggedIn);
  }, []);

  const handleLogout = () => {
    localStorage.setItem("isLoggedIn", "false");
    setIsLoggedIn(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-1 text-xl font-bold">
          <span className="font-serif text-foreground">Career</span>
          <span className="font-serif text-primary">AI</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive(link) ? "text-green-600" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {isLoggedIn ? (
          <div className="flex items-center gap-2">
            <Button asChild className="bg-green-600 hover:bg-green-700">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          </div>
        ) : (
          <Button asChild>
            <Link to="/auth">Login</Link>
          </Button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
