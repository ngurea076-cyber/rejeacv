import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t bg-secondary/50">
    <div className="container py-12">
      <div className="grid gap-8 md:grid-cols-4">
        <div>
          <Link to="/" className="text-xl font-bold">
            <span className="font-serif text-foreground">Career</span>
            <span className="font-serif text-primary">AI</span>
            <span className="ml-1 text-sm font-sans font-medium text-muted-foreground">Kenya</span>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">
            Build AI-powered CVs, cover letters,<br />
            and portfolios in 30 seconds.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Pay via M-Pesa in 30 seconds.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Products</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/templates" className="hover:text-primary transition-colors">Resume / CV Builder</Link></li>
            <li><Link to="/templates?type=cover" className="hover:text-primary transition-colors">Cover Letter</Link></li>
            <li><Link to="/templates?type=portfolio" className="hover:text-primary transition-colors">Portfolio Builder</Link></li>
            <li><Link to="/ats" className="hover:text-primary transition-colors">ATS Analyzer</Link></li>
            <li><Link to="/templates" className="hover:text-primary transition-colors">Templates</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Resources</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary transition-colors">CV Writing Tips</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">ATS Guide</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Cover Letter Examples</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Blog</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Career Advice</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Contact</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Refund Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="mt-10 border-t pt-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} CareerAI Kenya. All rights reserved. Made with ♡ in Kenya.
      </div>
    </div>
  </footer>
);

export default Footer;
