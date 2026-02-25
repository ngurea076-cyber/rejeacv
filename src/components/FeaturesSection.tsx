import { Sparkles, BarChart3, Upload, FileText, Globe, Smartphone } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI Create Mode",
    desc: "Enter your role, let AI generate a complete, professional CV in seconds. Edit it to perfection.",
    link: "AI-Powered advantage",
    color: "text-primary",
  },
  {
    icon: BarChart3,
    title: "ATS Score Analyzer",
    desc: "Check exactly why your CV is being rejected. Get actionable suggestions to score 85%+ every time.",
    link: "See 90%+ pass accuracy",
    color: "text-primary",
  },
  {
    icon: Upload,
    title: "Upload & Improve",
    desc: "Already have a CV? Upload it, AI restructures and improves language and optimizes it for ATS.",
    link: "PDF & DOCX supported",
    color: "text-primary",
  },
  {
    icon: FileText,
    title: "Cover Letter Generator",
    desc: "Get a tailored cover letter for every job application — comparing your CV to the job description.",
    link: "Free, always",
    color: "text-primary",
  },
  {
    icon: Globe,
    title: "Portfolio Builder",
    desc: "Showcase your work with a personalized portfolio — generate your link. Share it with recruiters.",
    link: "Shareable instant link",
    color: "text-primary",
  },
  {
    icon: Smartphone,
    title: "M-Pesa Payments",
    desc: "No credit card or bank account needed. Pay via M-Pesa and download your CV in 30 seconds.",
    link: "Powered by Safaricom Daraja",
    color: "text-primary",
  },
];

const FeaturesSection = () => (
  <section className="py-20">
    <div className="container">
      <div className="text-center">
        <p className="section-label">Features</p>
        <h2 className="mt-2 text-3xl md:text-4xl">
          Everything you need<br />to get hired faster
        </h2>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          Built specifically for Kenyan job seekers — every feature has a purpose.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="feature-card flex flex-col">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <f.icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-sans text-lg font-semibold text-foreground">{f.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            <p className="mt-3 text-xs font-medium text-primary">{f.link}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
