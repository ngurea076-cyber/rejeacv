import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { templates } from "@/components/TemplatesPreview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, FileText, Mail, Globe } from "lucide-react";
import CreateWithAIDialog from "@/components/CreateWithAIDialog";

const categories = [
  { id: "all", label: "All" },
  { id: "ats", label: "ATS" },
  { id: "simple", label: "Simple" },
  { id: "modern", label: "Modern" },
  { id: "creative", label: "Creative" },
];

const sortOptions = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "popular", label: "Popular" },
];

const Templates = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [filterSort, setFilterSort] = useState("popular");
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [templateType, setTemplateType] = useState<
    "resume" | "cover-letter" | "portfolio"
  >(
    searchParams.get("type") === "cover" ||
      searchParams.get("type") === "cover-letter"
      ? "cover-letter"
      : searchParams.get("type") === "portfolio"
        ? "portfolio"
        : "resume",
  );

  // Update template type when URL search params change
  useEffect(() => {
    const type = searchParams.get("type");
    if (type === "cover" || type === "cover-letter") {
      setTemplateType("cover-letter");
      setFilterSort("all");
    } else if (type === "portfolio") {
      setTemplateType("portfolio");
      setFilterSort("all");
    } else {
      setTemplateType("resume");
    }
  }, [searchParams]);

  // Filter templates by type (resume, cover letter, portfolio)
  let filtered = templates.filter((t) => {
    if (templateType === "resume")
      return t.category !== "portfolio" && t.category !== "cover-letter";
    if (templateType === "cover-letter") return t.category === "cover-letter";
    if (templateType === "portfolio") return t.category === "portfolio";
    return true;
  });

  // Filter by category
  filtered =
    activeCategory === "all"
      ? filtered
      : filtered.filter(
          (t) => t.category?.toLowerCase() === activeCategory.toLowerCase(),
        );

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FAFAF8" }}>
      <Navbar />

      {/* Main Content Container */}
      <div className="w-[90%] max-w-[1200px] mx-auto px-6">
        {/* Breadcrumb */}
        <div className="pt-8 pb-4">
          <nav className="text-sm">
            <span className="text-green-600">Home</span>
            <span className="text-gray-400 mx-2">›</span>
            <span className="text-gray-500">
              {templateType === "resume"
                ? "Resume / CV Templates"
                : templateType === "cover-letter"
                  ? "Cover Letter Templates"
                  : "Portfolio Templates"}
            </span>
          </nav>
        </div>

        {/* Main Heading */}
        <div className="pb-6">
          <h1 className="text-2xl md:text-5xl font-extrabold text-gray-900 leading-tight">
            {templateType === "resume"
              ? "Resume & CV Templates"
              : templateType === "cover-letter"
                ? "Cover Letter Templates"
                : "Portfolio Templates"}
          </h1>
          {templateType === "resume" ? (
            <p className="mt-2 text-sm md:text-base text-gray-500 max-w-2xl">
              Stand out with professional resume templates. Get hired faster.
            </p>
          ) : templateType === "cover-letter" ? (
            <p className="mt-2 text-sm md:text-base text-gray-500 max-w-2xl">
              Increase your chances of getting interviewed.
            </p>
          ) : (
            <p className="mt-2 text-sm md:text-base text-gray-500 max-w-2xl">
              Showcase your work professionally.
            </p>
          )}
        </div>

        {/* Divider */}
        <hr className="border-gray-200" />

        {/* Tab Navigation */}
        <div className="py-5">
          <Tabs
            value={templateType}
            onValueChange={(v) => {
              setTemplateType(v as typeof templateType);
              setActiveCategory("all");
              setFilterSort("all");
            }}
          >
            <TabsList className="bg-transparent h-auto p-0 gap-6">
              <TabsTrigger
                value="resume"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:text-green-600 px-0 pb-3 pt-0 text-gray-500 hover:text-gray-700 rounded-none gap-2"
              >
                <FileText className="h-4 w-4" />
                Resume / CV
              </TabsTrigger>
              <TabsTrigger
                value="cover-letter"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:text-green-600 px-0 pb-3 pt-0 text-gray-500 hover:text-gray-700 rounded-none gap-2"
              >
                <Mail className="h-4 w-4" />
                Cover Letter
              </TabsTrigger>
              <TabsTrigger
                value="portfolio"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:text-green-600 px-0 pb-3 pt-0 text-gray-500 hover:text-gray-700 rounded-none gap-2"
              >
                <Globe className="h-4 w-4" />
                Portfolio
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Filter Row */}
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between py-5 border-b border-gray-100">
          {/* Filter Pills - Different for each tab */}
          <div className="flex flex-wrap gap-2 w-full">
            {templateType === "resume"
              ? // Resume/CV: Show category filters
                categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-colors ${
                      activeCategory === cat.id
                        ? "border-2 border-green-600 bg-green-50 text-green-700"
                        : "border border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))
              : // Cover Letter & Portfolio: Show sort options + button in one row on mobile
                sortOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFilterSort(opt.id)}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-colors ${
                      filterSort === opt.id
                        ? "border-2 border-green-600 bg-green-50 text-green-700"
                        : "border border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
            {/* Create with AI Button - Inline on Cover/Portfolio for mobile */}
            {templateType !== "resume" && (
              <Button
                onClick={() => setAiDialogOpen(true)}
                className="bg-green-600 hover:bg-green-700 text-white rounded-full px-3 py-1.5 text-xs sm:text-sm whitespace-nowrap ml-auto"
              >
                <Sparkles className="mr-1 h-3 w-3" />
                Create with AI
              </Button>
            )}
          </div>

          {/* Create with AI Button - Desktop only on Resume */}
          {templateType === "resume" && (
            <Button
              onClick={() => setAiDialogOpen(true)}
              className="hidden md:flex bg-green-600 hover:bg-green-700 text-white rounded-full px-4 py-1.5 text-sm whitespace-nowrap"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Create with AI
            </Button>
          )}
        </div>

        {/* Results Count */}
        <div className="py-5">
          <p className="text-sm text-gray-500">
            Showing {filtered.length}{" "}
            {templateType === "resume"
              ? "resume"
              : templateType === "cover-letter"
                ? "cover letter"
                : "portfolio"}{" "}
            templates
            {templateType === "resume" &&
              activeCategory !== "all" &&
              ` • ${categories.find((c) => c.id === activeCategory)?.label}`}
            {templateType !== "resume" &&
              filterSort !== "all" &&
              ` • Sorted by ${sortOptions.find((s) => s.id === filterSort)?.label}`}
          </p>
        </div>

        {/* Template Grid */}
        <div className="pb-16">
          <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((t) => (
              <div
                key={t.id}
                className="template-card cursor-pointer bg-white rounded-xl border border-gray-100 overflow-hidden hover:border-gray-200 transition-all"
                style={{ boxShadow: "none" }}
                onClick={() =>
                  navigate(`/builder?template=${t.id}&type=${templateType}`)
                }
              >
                <div
                  className="relative overflow-hidden bg-gray-50"
                  style={{ aspectRatio: "210/297" }}
                >
                  <img
                    src={t.image}
                    alt={t.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-gray-900">{t.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                    {t.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No templates found</p>
              <Button
                variant="outline"
                className="mt-4 border-gray-200 text-gray-700"
                onClick={() => {
                  setActiveCategory("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div className="pb-16">
          <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Not sure which template to pick?
            </h2>
            <p className="mt-2 text-gray-500">
              Use AI Create Mode — enter your role and skills and we'll suggest
              the best template for your industry.
            </p>
            <Button
              className="mt-6 bg-green-600 hover:bg-green-700 text-white rounded-full px-6"
              size="lg"
              onClick={() => setAiDialogOpen(true)}
            >
              <Sparkles className="mr-2 h-4 w-4" /> Let AI Choose
            </Button>
          </div>
        </div>
      </div>

      {/* Floating Create with AI Button - Mobile Only - Resume Tab */}
      {templateType === "resume" && (
        <Button
          onClick={() => setAiDialogOpen(true)}
          className="fixed bottom-6 right-6 md:hidden bg-green-600 hover:bg-green-700 text-white rounded-full w-14 h-14 p-0 shadow-lg z-50"
        >
          <Sparkles className="h-6 w-6" />
        </Button>
      )}

      <Footer />

      <CreateWithAIDialog
        open={aiDialogOpen}
        onOpenChange={setAiDialogOpen}
        defaultType={
          templateType === "resume"
            ? "cv"
            : templateType === "cover-letter"
              ? "cover"
              : "portfolio"
        }
      />
    </div>
  );
};

export default Templates;
