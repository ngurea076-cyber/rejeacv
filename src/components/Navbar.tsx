import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Resume / CV", href: "/templates" },
  { label: "Cover Letter", href: "/templates?type=cover" },
  { label: "Portfolio", href: "/templates?type=portfolio" },
  { label: "ATS Analyzer", href: "/ats" },
];

const Navbar = () => {
  const location = useLocation();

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
                location.pathname === link.href
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Button asChild>
          <Link to="/dashboard">Dashboard</Link>
        </Button>
      </div>
    </header>
  );
};

export default Navbar;
