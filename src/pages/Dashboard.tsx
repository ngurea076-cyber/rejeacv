import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  SlidersHorizontal,
  Download,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import CreateWithAIDialog from "@/components/CreateWithAIDialog";
import { supabase } from "@/integrations/supabase/client";

import bannerImg from "@/assets/dashboard-banner.jpg";
import docCv1 from "@/assets/doc-cv-1.jpg";
import docCover1 from "@/assets/doc-cover-1.jpg";
import docCv2 from "@/assets/doc-cv-2.jpg";
import docPortfolio1 from "@/assets/doc-portfolio-1.jpg";
import docCover2 from "@/assets/doc-cover-2.jpg";

type DocStatus = "paid" | "pending";
type DocType = "cv" | "cover" | "portfolio";

interface Document {
  id: string;
  title: string;
  date: string;
  status: DocStatus;
  type: DocType;
  image: string;
}

const mockDocs: Document[] = [
  {
    id: "1",
    title: "Professional CV",
    date: "2024-02-15",
    status: "paid",
    type: "cv",
    image: docCv1,
  },
  {
    id: "2",
    title: "Cover Letter",
    date: "2024-01-20",
    status: "pending",
    type: "cover",
    image: docCover1,
  },
  {
    id: "3",
    title: "Executive CV",
    date: "2024-01-10",
    status: "paid",
    type: "cv",
    image: docCv2,
  },
  {
    id: "4",
    title: "Portfolio Website",
    date: "2024-01-05",
    status: "paid",
    type: "portfolio",
    image: docPortfolio1,
  },
  {
    id: "5",
    title: "Creative Cover Letter",
    date: "2023-12-20",
    status: "paid",
    type: "cover",
    image: docCover2,
  },
];

const filterTabs: { label: string; value: string }[] = [
  { label: "All", value: "all" },
  { label: "CV", value: "cv" },
  { label: "Cover", value: "cover" },
  { label: "Portfolio", value: "portfolio" },
];

const Dashboard = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [banners, setBanners] = useState<any[]>([]);
  const [currentBanner, setCurrentBanner] = useState(0);

  // Fetch banners from Supabase
  useEffect(() => {
    const fetchBanners = async () => {
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("active", true)
        .order("position", { ascending: true });

      if (!error && data) {
        setBanners(data);
      }
    };
    fetchBanners();
  }, []);

  // Auto-rotate banners
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  const nextBanner = () => {
    setCurrentBanner((prev) => (prev + 1) % banners.length);
  };

  const prevBanner = () => {
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const filtered = mockDocs.filter((d) => {
    const matchesFilter = activeFilter === "all" || d.type === activeFilter;
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Dashboard Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-1 text-xl font-bold">
            <span className="font-serif text-foreground">Career</span>
            <span className="font-serif text-primary">AI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button onClick={() => setAiDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> New CV
            </Button>
            <Button variant="outline">Logout</Button>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Welcome */}
        <h1 className="text-2xl font-serif md:text-3xl">Welcome back, User</h1>

        {/* Banner Carousel */}
        {banners.length > 0 ? (
          <div className="relative mt-6 overflow-hidden rounded-2xl">
            {/* Banner Image */}
            {banners[currentBanner]?.image ? (
              <img
                src={`/src/assets/${banners[currentBanner].image}`}
                alt={banners[currentBanner].title}
                className="h-48 w-full object-cover brightness-50 md:h-56"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                  target.nextElementSibling?.classList.remove("hidden");
                }}
              />
            ) : null}
            {/* Fallback background */}
            <div
              className={`absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 ${banners[currentBanner]?.image ? "hidden" : ""}`}
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <h2 className="text-xl font-serif text-primary-foreground md:text-2xl">
                {banners[currentBanner]?.title || "Special Offer"}
              </h2>
              <p className="mt-1 text-sm text-primary-foreground/80">
                {banners[currentBanner]?.description ||
                  "Check out our latest deals"}
              </p>
              {banners[currentBanner]?.offer_price > 0 && (
                <p className="mt-2 text-2xl font-bold text-yellow-300">
                  KES {banners[currentBanner].offer_price.toLocaleString()}
                </p>
              )}
              {banners[currentBanner]?.button_name ? (
                <Button className="mt-4" onClick={() => setAiDialogOpen(true)}>
                  {banners[currentBanner].button_name}
                </Button>
              ) : (
                <Button className="mt-4" onClick={() => setAiDialogOpen(true)}>
                  Get Started
                </Button>
              )}
            </div>

            {/* Navigation Arrows */}
            {banners.length > 1 && (
              <>
                <button
                  onClick={prevBanner}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 hover:bg-white/40"
                >
                  <ChevronLeft className="h-5 w-5 text-white" />
                </button>
                <button
                  onClick={nextBanner}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 hover:bg-white/40"
                >
                  <ChevronRight className="h-5 w-5 text-white" />
                </button>
              </>
            )}

            {/* Dots indicator */}
            {banners.length > 1 && (
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                {banners.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      idx === currentBanner
                        ? "bg-primary-foreground"
                        : "bg-primary-foreground/50"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Default Banner when no banners in database */
          <div className="relative mt-6 overflow-hidden rounded-2xl">
            <img
              src={bannerImg}
              alt="Create your CV"
              className="h-48 w-full object-cover brightness-50 md:h-56"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <h2 className="text-xl font-serif text-primary-foreground md:text-2xl">
                Create Your Professional CV
              </h2>
              <p className="mt-1 text-sm text-primary-foreground/80">
                Stand out from the crowd with our AI-powered CV builder
              </p>
              <Button className="mt-4" onClick={() => setAiDialogOpen(true)}>
                Get Started
              </Button>
            </div>
          </div>
        )}

        {/* Search & Filters */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            {filterTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveFilter(tab.value)}
                className={`filter-chip ${activeFilter === tab.value ? "filter-chip-active" : "filter-chip-inactive"}`}
              >
                {tab.label}
              </button>
            ))}
            <button className="filter-chip filter-chip-inactive flex items-center gap-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Document Grid */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Create New Card */}
          <button
            onClick={() => setAiDialogOpen(true)}
            className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background transition-colors hover:border-primary/50 hover:bg-secondary/30"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
              <Plus className="h-6 w-6 text-primary-foreground" />
            </div>
            <p className="mt-4 font-semibold text-foreground">Create New</p>
            <p className="mt-1 text-sm text-muted-foreground">
              CV, Cover Letter or Portfolio
            </p>
          </button>

          {/* Document Cards */}
          {filtered.map((doc) => (
            <div key={doc.id} className="template-card overflow-hidden">
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={doc.image}
                  alt={doc.title}
                  className="h-full w-full object-cover"
                />
                {/* Status badge */}
                <span
                  className={`absolute right-3 top-3 rounded-md px-2.5 py-1 text-xs font-semibold text-primary-foreground ${
                    doc.status === "paid" ? "bg-primary" : "bg-warning"
                  }`}
                >
                  {doc.status === "paid" ? "PAID" : "PENDING"}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-foreground">{doc.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {doc.date}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="flex-1 gap-1.5">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  {doc.status === "paid" ? (
                    <Button size="sm" className="flex-1 gap-1.5">
                      <Download className="h-3.5 w-3.5" /> Download
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                      disabled
                    >
                      Pending
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <CreateWithAIDialog open={aiDialogOpen} onOpenChange={setAiDialogOpen} />
    </div>
  );
};

export default Dashboard;
