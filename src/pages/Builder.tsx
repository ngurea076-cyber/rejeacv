import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Eye, Download, Lightbulb, Upload, Plus, Trash2, ArrowLeft, ArrowRight,
  Sparkles, GripVertical, ChevronRight
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

type BuilderType = "cv" | "cover" | "portfolio";

interface StepDef {
  label: string;
  key: string;
}

const cvSteps: StepDef[] = [
  { label: "Info", key: "info" },
  { label: "Experience", key: "experience" },
  { label: "Education", key: "education" },
  { label: "Skills", key: "skills" },
  { label: "Finish", key: "finish" },
];

const coverSteps: StepDef[] = [
  { label: "Info", key: "info" },
  { label: "Recipient", key: "recipient" },
  { label: "Content", key: "content" },
  { label: "Closing", key: "closing" },
  { label: "Finish", key: "finish" },
];

const portfolioSteps: StepDef[] = [
  { label: "Info", key: "info" },
  { label: "Projects", key: "projects" },
  { label: "Skills", key: "skills" },
  { label: "About", key: "about" },
  { label: "Finish", key: "finish" },
];

const getSteps = (type: BuilderType) => {
  if (type === "cover") return coverSteps;
  if (type === "portfolio") return portfolioSteps;
  return cvSteps;
};

const getTitle = (type: BuilderType) => {
  if (type === "cover") return "Cover Letter";
  if (type === "portfolio") return "Portfolio";
  return "CV";
};

// ─── Experience Entry ───
interface ExperienceEntry {
  id: string; title: string; company: string; startDate: string; endDate: string; description: string;
}

// ─── Education Entry ───
interface EducationEntry {
  id: string; degree: string; school: string; year: string; description: string;
}

// ─── Project Entry ───
interface ProjectEntry {
  id: string; name: string; url: string; description: string;
}

const Builder = () => {
  const [searchParams] = useSearchParams();
  const type = (searchParams.get("type") as BuilderType) || "cv";
  const steps = getSteps(type);

  const [currentStep, setCurrentStep] = useState(0);
  const [showTips, setShowTips] = useState(false);

  // Personal Info
  const [info, setInfo] = useState({
    firstName: "", lastName: "", title: "", email: "", phone: "",
    city: "", linkedin: "", summary: "", photo: null as string | null,
  });

  // CV-specific
  const [experiences, setExperiences] = useState<ExperienceEntry[]>([
    { id: "1", title: "", company: "", startDate: "", endDate: "", description: "" },
  ]);
  const [educations, setEducations] = useState<EducationEntry[]>([
    { id: "1", degree: "", school: "", year: "", description: "" },
  ]);
  const [skills, setSkills] = useState<string[]>([""]);

  // Cover Letter-specific
  const [recipient, setRecipient] = useState({
    name: "", company: "", position: "", address: "",
  });
  const [coverContent, setCoverContent] = useState({
    opening: "", body: "", whyCompany: "",
  });
  const [closing, setClosing] = useState({ closing: "", callToAction: "" });

  // Portfolio-specific
  const [projects, setProjects] = useState<ProjectEntry[]>([
    { id: "1", name: "", url: "", description: "" },
  ]);
  const [aboutMe, setAboutMe] = useState({ bio: "", interests: "", contact: "" });

  const completionScore = () => {
    const filled = [info.firstName, info.lastName, info.title, info.email, info.phone].filter(Boolean).length;
    return Math.round((filled / 5) * 100);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ title: "File too large. Max 2MB.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setInfo({ ...info, photo: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const next = () => currentStep < steps.length - 1 && setCurrentStep(currentStep + 1);
  const prev = () => currentStep > 0 && setCurrentStep(currentStep - 1);

  // ─── Step Renderers ───

  const renderInfoStep = () => (
    <div className="space-y-6">
      {/* Photo Upload */}
      <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-border p-6">
        {info.photo ? (
          <div className="relative">
            <img src={info.photo} alt="Photo" className="h-24 w-24 rounded-full object-cover" />
            <button onClick={() => setInfo({ ...info, photo: null })} className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground">
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <>
            <p className="font-medium text-foreground">Add Photo</p>
            <label className="cursor-pointer font-semibold text-primary hover:underline">
              Upload
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
            <p className="text-xs text-muted-foreground">JPG, PNG. Max 2MB.</p>
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">First Name *</Label>
          <Input placeholder="e.g. Amina" value={info.firstName} onChange={(e) => setInfo({ ...info, firstName: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">Last Name *</Label>
          <Input placeholder="e.g. Mwangi" value={info.lastName} onChange={(e) => setInfo({ ...info, lastName: e.target.value })} />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider text-foreground">Professional Title / Target Role *</Label>
        <Input placeholder="e.g. Senior Software Developer" value={info.title} onChange={(e) => setInfo({ ...info, title: e.target.value })} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">Email Address *</Label>
          <Input type="email" placeholder="your@email.com" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">Phone Number *</Label>
          <Input placeholder="+254 7XX XXX XXX" value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">City / Location</Label>
          <Input placeholder="Nairobi, Kenya" value={info.city} onChange={(e) => setInfo({ ...info, city: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">LinkedIn URL</Label>
          <Input placeholder="linkedin.com/in/yourname" value={info.linkedin} onChange={(e) => setInfo({ ...info, linkedin: e.target.value })} />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
          Professional Summary <span className="font-normal normal-case text-muted-foreground">(or let AI write this)</span>
        </Label>
        <Textarea
          placeholder="A brief 2-3 sentence overview of who you are, your experience, and what you bring to the role..."
          rows={4}
          value={info.summary}
          onChange={(e) => setInfo({ ...info, summary: e.target.value })}
        />
      </div>

      {/* AI Summary CTA */}
      <div className="flex items-center justify-between rounded-xl bg-primary/5 border border-primary/20 p-4">
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-primary" />
          <div>
            <p className="font-semibold text-foreground">Let AI write your summary</p>
            <p className="text-sm text-muted-foreground">Based on your role and experience, AI will generate a compelling professional summary.</p>
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => toast({ title: "AI Summary", description: "This feature requires backend integration. Coming soon!" })}
        >
          Generate Summary
        </Button>
      </div>
    </div>
  );

  const renderExperienceStep = () => (
    <div className="space-y-6">
      {experiences.map((exp, i) => (
        <div key={exp.id} className="space-y-4 rounded-xl border p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-semibold text-foreground">Experience {i + 1}</h4>
            </div>
            {experiences.length > 1 && (
              <button onClick={() => setExperiences(experiences.filter((_, j) => j !== i))} className="text-destructive hover:text-destructive/80">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider">Job Title *</Label>
              <Input placeholder="e.g. Software Engineer" value={exp.title} onChange={(e) => {
                const u = [...experiences]; u[i].title = e.target.value; setExperiences(u);
              }} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider">Company *</Label>
              <Input placeholder="e.g. Safaricom PLC" value={exp.company} onChange={(e) => {
                const u = [...experiences]; u[i].company = e.target.value; setExperiences(u);
              }} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider">Start Date</Label>
              <Input placeholder="e.g. Jan 2022" value={exp.startDate} onChange={(e) => {
                const u = [...experiences]; u[i].startDate = e.target.value; setExperiences(u);
              }} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider">End Date</Label>
              <Input placeholder="e.g. Present" value={exp.endDate} onChange={(e) => {
                const u = [...experiences]; u[i].endDate = e.target.value; setExperiences(u);
              }} />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider">Key Responsibilities & Achievements</Label>
            <Textarea placeholder="Describe your responsibilities, achievements, impact..." rows={3} value={exp.description} onChange={(e) => {
              const u = [...experiences]; u[i].description = e.target.value; setExperiences(u);
            }} />
          </div>
        </div>
      ))}
      <Button variant="outline" onClick={() => setExperiences([...experiences, { id: Date.now().toString(), title: "", company: "", startDate: "", endDate: "", description: "" }])} className="w-full gap-2">
        <Plus className="h-4 w-4" /> Add Experience
      </Button>
    </div>
  );

  const renderEducationStep = () => (
    <div className="space-y-6">
      {educations.map((edu, i) => (
        <div key={edu.id} className="space-y-4 rounded-xl border p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-semibold text-foreground">Education {i + 1}</h4>
            </div>
            {educations.length > 1 && (
              <button onClick={() => setEducations(educations.filter((_, j) => j !== i))} className="text-destructive hover:text-destructive/80">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider">Degree / Certification *</Label>
              <Input placeholder="e.g. BSc. Computer Science" value={edu.degree} onChange={(e) => {
                const u = [...educations]; u[i].degree = e.target.value; setEducations(u);
              }} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider">School / Institution *</Label>
              <Input placeholder="e.g. University of Nairobi" value={edu.school} onChange={(e) => {
                const u = [...educations]; u[i].school = e.target.value; setEducations(u);
              }} />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider">Year</Label>
            <Input placeholder="e.g. 2018 – 2022" value={edu.year} onChange={(e) => {
              const u = [...educations]; u[i].year = e.target.value; setEducations(u);
            }} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider">Relevant Courses / Achievements</Label>
            <Textarea placeholder="Notable achievements, GPA, awards..." rows={2} value={edu.description} onChange={(e) => {
              const u = [...educations]; u[i].description = e.target.value; setEducations(u);
            }} />
          </div>
        </div>
      ))}
      <Button variant="outline" onClick={() => setEducations([...educations, { id: Date.now().toString(), degree: "", school: "", year: "", description: "" }])} className="w-full gap-2">
        <Plus className="h-4 w-4" /> Add Education
      </Button>
    </div>
  );

  const renderSkillsStep = () => (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">Add your key skills. These help ATS systems match you to roles.</p>
      <div className="space-y-3">
        {skills.map((skill, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder={`Skill ${i + 1}, e.g. React, Project Management`}
              value={skill}
              onChange={(e) => { const u = [...skills]; u[i] = e.target.value; setSkills(u); }}
            />
            {skills.length > 1 && (
              <button onClick={() => setSkills(skills.filter((_, j) => j !== i))} className="text-destructive hover:text-destructive/80 px-2">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
      <Button variant="outline" onClick={() => setSkills([...skills, ""])} className="w-full gap-2">
        <Plus className="h-4 w-4" /> Add Skill
      </Button>

      <div className="flex items-center justify-between rounded-xl bg-primary/5 border border-primary/20 p-4">
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-primary" />
          <div>
            <p className="font-semibold text-foreground">AI Skill Suggestions</p>
            <p className="text-sm text-muted-foreground">Based on your role, AI can suggest relevant skills.</p>
          </div>
        </div>
        <Button size="sm" onClick={() => toast({ title: "Coming soon!", description: "AI skill suggestions require backend integration." })}>
          Suggest Skills
        </Button>
      </div>
    </div>
  );

  // Cover Letter Steps
  const renderRecipientStep = () => (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider">Hiring Manager's Name</Label>
          <Input placeholder="e.g. John Kamau" value={recipient.name} onChange={(e) => setRecipient({ ...recipient, name: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider">Their Position</Label>
          <Input placeholder="e.g. HR Manager" value={recipient.position} onChange={(e) => setRecipient({ ...recipient, position: e.target.value })} />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Company Name *</Label>
        <Input placeholder="e.g. Equity Bank" value={recipient.company} onChange={(e) => setRecipient({ ...recipient, company: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Company Address</Label>
        <Input placeholder="e.g. Nairobi, Kenya" value={recipient.address} onChange={(e) => setRecipient({ ...recipient, address: e.target.value })} />
      </div>
    </div>
  );

  const renderCoverContentStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Opening Paragraph *</Label>
        <Textarea placeholder="Why are you writing? Which position are you applying for?" rows={3} value={coverContent.opening} onChange={(e) => setCoverContent({ ...coverContent, opening: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Body – Your Qualifications *</Label>
        <Textarea placeholder="Highlight relevant experience, skills, and achievements..." rows={5} value={coverContent.body} onChange={(e) => setCoverContent({ ...coverContent, body: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Why This Company?</Label>
        <Textarea placeholder="What excites you about this company?" rows={3} value={coverContent.whyCompany} onChange={(e) => setCoverContent({ ...coverContent, whyCompany: e.target.value })} />
      </div>
      <div className="flex items-center justify-between rounded-xl bg-primary/5 border border-primary/20 p-4">
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-primary" />
          <div>
            <p className="font-semibold text-foreground">Let AI write your cover letter</p>
            <p className="text-sm text-muted-foreground">Paste the job description and AI will draft a tailored letter.</p>
          </div>
        </div>
        <Button size="sm" onClick={() => toast({ title: "Coming soon!", description: "AI cover letter requires backend integration." })}>
          Generate
        </Button>
      </div>
    </div>
  );

  const renderClosingStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Closing Paragraph</Label>
        <Textarea placeholder="Thank them and express enthusiasm..." rows={3} value={closing.closing} onChange={(e) => setClosing({ ...closing, closing: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Call to Action</Label>
        <Textarea placeholder="e.g. I look forward to the opportunity to discuss..." rows={2} value={closing.callToAction} onChange={(e) => setClosing({ ...closing, callToAction: e.target.value })} />
      </div>
    </div>
  );

  // Portfolio Steps
  const renderProjectsStep = () => (
    <div className="space-y-6">
      {projects.map((proj, i) => (
        <div key={proj.id} className="space-y-4 rounded-xl border p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-foreground">Project {i + 1}</h4>
            {projects.length > 1 && (
              <button onClick={() => setProjects(projects.filter((_, j) => j !== i))} className="text-destructive hover:text-destructive/80">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider">Project Name *</Label>
            <Input placeholder="e.g. E-Commerce Platform" value={proj.name} onChange={(e) => {
              const u = [...projects]; u[i].name = e.target.value; setProjects(u);
            }} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider">URL / Link</Label>
            <Input placeholder="e.g. https://github.com/..." value={proj.url} onChange={(e) => {
              const u = [...projects]; u[i].url = e.target.value; setProjects(u);
            }} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider">Description</Label>
            <Textarea placeholder="What you built, technologies used, impact..." rows={3} value={proj.description} onChange={(e) => {
              const u = [...projects]; u[i].description = e.target.value; setProjects(u);
            }} />
          </div>
        </div>
      ))}
      <Button variant="outline" onClick={() => setProjects([...projects, { id: Date.now().toString(), name: "", url: "", description: "" }])} className="w-full gap-2">
        <Plus className="h-4 w-4" /> Add Project
      </Button>
    </div>
  );

  const renderAboutStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Bio / About Me *</Label>
        <Textarea placeholder="Tell people about yourself, your journey, and what drives you..." rows={5} value={aboutMe.bio} onChange={(e) => setAboutMe({ ...aboutMe, bio: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Interests / Hobbies</Label>
        <Input placeholder="e.g. Open source, Photography, AI" value={aboutMe.interests} onChange={(e) => setAboutMe({ ...aboutMe, interests: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">Contact Info</Label>
        <Input placeholder="e.g. hello@yoursite.com" value={aboutMe.contact} onChange={(e) => setAboutMe({ ...aboutMe, contact: e.target.value })} />
      </div>
    </div>
  );

  const renderFinishStep = () => (
    <div className="space-y-6 text-center py-8">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>
      <h3 className="text-2xl font-serif text-foreground">Your {getTitle(type)} is Ready!</h3>
      <p className="text-muted-foreground max-w-md mx-auto">
        Review your {getTitle(type).toLowerCase()} and download it. You can also go back to edit any section.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <Button size="lg" className="gap-2">
          <Download className="h-4 w-4" /> Download PDF
        </Button>
        <Button size="lg" variant="outline" className="gap-2">
          <Eye className="h-4 w-4" /> Preview
        </Button>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    const stepKey = steps[currentStep].key;

    // Shared info step
    if (stepKey === "info") return renderInfoStep();
    if (stepKey === "finish") return renderFinishStep();

    // CV steps
    if (type === "cv") {
      if (stepKey === "experience") return renderExperienceStep();
      if (stepKey === "education") return renderEducationStep();
      if (stepKey === "skills") return renderSkillsStep();
    }

    // Cover letter steps
    if (type === "cover") {
      if (stepKey === "recipient") return renderRecipientStep();
      if (stepKey === "content") return renderCoverContentStep();
      if (stepKey === "closing") return renderClosingStep();
    }

    // Portfolio steps
    if (type === "portfolio") {
      if (stepKey === "projects") return renderProjectsStep();
      if (stepKey === "skills") return renderSkillsStep();
      if (stepKey === "about") return renderAboutStep();
    }

    return null;
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background px-4 py-3 sm:px-6">
        <Link to="/dashboard" className="text-xl font-serif font-bold text-foreground">
          Career<span className="text-primary">AI</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Eye className="h-4 w-4" /> Preview
          </Button>
          <Button size="sm" className="gap-2">
            <Download className="h-4 w-4" /> Download Thumbnail
          </Button>
        </div>
      </header>

      {/* Stepper */}
      <div className="border-b bg-background px-4 py-4">
        <div className="mx-auto flex max-w-md items-center justify-center">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center">
              <button
                onClick={() => setCurrentStep(i)}
                className="flex flex-col items-center gap-1"
              >
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  i === currentStep
                    ? "bg-primary text-primary-foreground"
                    : i < currentStep
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {i + 1}
                </div>
                <span className={`text-xs ${i === currentStep ? "font-semibold text-primary" : "text-muted-foreground"}`}>
                  {s.label}
                </span>
              </button>
              {i < steps.length - 1 && (
                <div className={`mx-2 h-px w-8 sm:w-12 ${i < currentStep ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Score Bar */}
      <div className="flex items-center justify-between border-b px-4 py-2 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Score</span>
          <span className="text-sm font-bold text-primary">{completionScore()}%</span>
        </div>
        <Button variant="outline" size="sm" className="gap-1 text-xs" onClick={() => setShowTips(!showTips)}>
          <Lightbulb className="h-3 w-3" /> Tips
        </Button>
      </div>

      {showTips && (
        <div className="border-b bg-accent/50 px-4 py-3 text-sm text-accent-foreground sm:px-6">
          <p><strong>💡 Tips:</strong> Fill all required fields for a higher score. Use action verbs in descriptions. Tailor your content for each application.</p>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
          {currentStep < steps.length - 1 && (
            <>
              <p className="text-sm font-bold uppercase tracking-wider text-primary">
                Step {currentStep + 1} of {steps.length}
              </p>
              <h2 className="mt-1 text-2xl font-serif font-bold text-foreground">
                {steps[currentStep].label === "Info" ? "Personal Information" : steps[currentStep].label}
              </h2>
              <p className="mt-1 text-muted-foreground">
                {steps[currentStep].key === "info" && `This is the header of your ${getTitle(type)} – make sure your details are accurate and professional.`}
                {steps[currentStep].key === "experience" && "Add your work experience, starting with the most recent."}
                {steps[currentStep].key === "education" && "Add your educational background and certifications."}
                {steps[currentStep].key === "skills" && "List the skills that make you stand out."}
                {steps[currentStep].key === "recipient" && "Who is this cover letter addressed to?"}
                {steps[currentStep].key === "content" && "Write the main body of your cover letter."}
                {steps[currentStep].key === "closing" && "Wrap up your letter with a strong closing."}
                {steps[currentStep].key === "projects" && "Showcase your best work and projects."}
                {steps[currentStep].key === "about" && "Tell people about yourself."}
              </p>
            </>
          )}
          <div className="mt-8">{renderCurrentStep()}</div>
        </div>
      </main>

      {/* Bottom Nav */}
      <footer className="sticky bottom-0 flex items-center justify-between border-t bg-background px-4 py-3 sm:px-6">
        <span className="text-sm text-muted-foreground">Step {currentStep + 1} of {steps.length}</span>
        <div className="flex gap-2">
          {currentStep > 0 && (
            <Button variant="outline" onClick={prev} className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}
          {currentStep < steps.length - 1 && (
            <Button onClick={next} className="gap-2">
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
};

export default Builder;
