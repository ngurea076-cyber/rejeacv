import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { templates } from "@/components/TemplatesPreview";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import CreateWithAIDialog from "@/components/CreateWithAIDialog";

const categories = ["All", "ATS", "Simple", "Modern", "Creative"];

const Templates = () => {
  const [active, setActive] = useState("All");
  const [aiDialogOpen, setAiDialogOpen] = useState(false);

  const filtered = active === "All" ? templates : templates.filter((t) => t.category === active);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-10">
        <nav className="text-sm text-muted-foreground mb-2">
          <span>Home</span> › <span>Resume / CV Templates</span>
        </nav>
        <h1 className="text-3xl md:text-4xl">Resume & CV Templates</h1>
        <p className="mt-2 max-w-lg text-muted-foreground">
          Professional, ATS-optimized templates designed to get you noticed.
          Choose a design and let AI fill it in for you.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                className={`filter-chip ${active === c ? "filter-chip-active" : "filter-chip-inactive"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <Button onClick={() => setAiDialogOpen(true)}>
            <Sparkles className="mr-2 h-4 w-4" /> Create with AI
          </Button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <div key={t.id} className="template-card group cursor-pointer">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={t.image}
                  alt={t.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-sans text-base font-semibold text-foreground">{t.name}</h3>
                <p className="text-sm text-muted-foreground">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-2xl border bg-secondary/50 p-10 text-center">
          <h2 className="text-2xl font-serif">Not sure which template to pick?</h2>
          <p className="mt-2 text-muted-foreground">
            Use AI Create Mode — enter your role and skills and we'll suggest the best template for your industry.
          </p>
          <Button className="mt-6" size="lg" onClick={() => setAiDialogOpen(true)}>
            <Sparkles className="mr-2 h-4 w-4" /> Let AI Choose
          </Button>
        </div>
      </div>
      <Footer />

      <CreateWithAIDialog open={aiDialogOpen} onOpenChange={setAiDialogOpen} />
    </div>
  );
};

export default Templates;
