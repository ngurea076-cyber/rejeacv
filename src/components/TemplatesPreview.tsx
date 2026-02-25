import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

import templateModernGreen from "@/assets/template-modern-green.jpg";
import templateClassicBlue from "@/assets/template-classic-blue.jpg";
import templateExecutive from "@/assets/template-executive.jpg";
import templateMinimal from "@/assets/template-minimal.jpg";
import templateBoldNavy from "@/assets/template-bold-navy.jpg";
import templateSoftSage from "@/assets/template-soft-sage.jpg";

export const templates = [
  { id: "modern-green", name: "Modern Green", desc: "Dark, bold - ideal for tech roles", image: templateModernGreen, category: "Modern" },
  { id: "classic-blue", name: "Classic Blue", desc: "Traditional layout, trusted by HR", image: templateClassicBlue, category: "ATS" },
  { id: "executive", name: "Executive", desc: "Two-column, great for senior roles", image: templateExecutive, category: "Modern" },
  { id: "minimal", name: "Minimal", desc: "Clean, universal, every industry", image: templateMinimal, category: "Simple" },
  { id: "bold-navy", name: "Bold Navy", desc: "Corporate, finance & law roles", image: templateBoldNavy, category: "ATS" },
  { id: "soft-sage", name: "Soft Sage", desc: "Fresh, modern - NGO & education", image: templateSoftSage, category: "Creative" },
];

const TemplatesPreview = () => (
  <section className="bg-secondary/30 py-20">
    <div className="container">
      <div className="text-center">
        <p className="section-label">Templates</p>
        <h2 className="mt-2 text-3xl md:text-4xl">
          Professional templates<br />designed to get noticed
        </h2>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.slice(0, 6).map((t) => (
          <div key={t.id} className="template-card group">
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

      <div className="mt-10 text-center">
        <Button variant="outline" size="lg" asChild>
          <Link to="/templates">
            View All Templates <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  </section>
);

export default TemplatesPreview;
