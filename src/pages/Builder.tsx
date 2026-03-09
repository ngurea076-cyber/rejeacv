import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Eye,
  Download,
  Lightbulb,
  Upload,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  GripVertical,
  ChevronRight,
  FileSearch,
  CheckCircle,
  AlertCircle,
  XCircle,
  ChevronDown,
  ImagePlus,
  Shuffle,
  X,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import ATSAnalyzerDialog from "@/components/ATSAnalyzerDialog";
import JobCard from "@/components/JobCard";
import {
  generateSummary,
  generateJobDescription,
  generateAchievement,
  generateSkills,
  generateCoverLetter,
} from "@/lib/ai-generators";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type BuilderType = "cv" | "cover" | "portfolio" | "resume";

interface StepDef {
  label: string;
  key: string;
}

const cvSteps: StepDef[] = [
  { label: "Info", key: "info" },
  { label: "Experience", key: "experience" },
  { label: "Education", key: "education" },
  { label: "Skills", key: "skills" },
  { label: "Optional", key: "optional" },
  { label: "Finish", key: "finish" },
];

const coverSteps: StepDef[] = [
  { label: "Personal Info", key: "info" },
  { label: "Recipient Info", key: "recipient" },
  { label: "Content", key: "content" },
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
  return cvSteps; // handles both cv and resume
};

const getTitle = (type: BuilderType) => {
  if (type === "cover") return "Cover Letter";
  if (type === "portfolio") return "Portfolio";
  return "CV"; // handles both cv and resume
};

// Tips data for each step
const stepTips: Record<
  string,
  { title: string; dos: string[]; donts: string[] }
> = {
  info: {
    title: "Personal Information Tips",
    dos: [
      "Use a professional email address",
      "Include your full name as you want it on your CV",
      "Add a professional photo if culturally appropriate",
      "Include your LinkedIn profile URL",
      "Use a phone number you can answer professionally",
    ],
    donts: [
      "Don't use informal email addresses (e.g., coolguy@email.com)",
      "Don't include irrelevant personal details like age or marital status",
      "Don't use a selfie or casual photo",
      "Don't list multiple phone numbers",
    ],
  },
  experience: {
    title: "Work Experience Tips",
    dos: [
      "Start with your most recent job",
      "Use action verbs to describe your achievements",
      "Quantify your accomplishments (e.g., 'Increased sales by 25%')",
      "Include relevant keywords from the job description",
      "Focus on accomplishments, not just duties",
    ],
    donts: [
      "Don't list every job you've ever had",
      "Don't use generic descriptions like 'responsible for...'",
      "Don't include salary information",
      "Don't use first person ('I did this...')",
      "Don't leave gaps unexplained",
    ],
  },
  education: {
    title: "Education Tips",
    dos: [
      "List your highest qualification first",
      "Include relevant coursework if you're a fresh graduate",
      "Add certifications and professional development",
      "Mention honors or awards received",
      "Include relevant extracurricular activities",
    ],
    donts: [
      "Don't list high school if you have a university degree",
      "Don't include your GPA unless it's exceptional",
      "Don't list every module or subject",
      "Don't exaggerate your qualifications",
    ],
  },
  skills: {
    title: "Skills Tips",
    dos: [
      "Include both technical and soft skills",
      "List skills relevant to the job you're applying for",
      "Include proficiency levels where appropriate",
      "Add industry-specific certifications",
      "List languages you speak",
    ],
    donts: [
      "Don't list basic skills everyone has (e.g., 'Microsoft Word')",
      "Don't overstate your skill levels",
      "Don't include skills you don't actually have",
      "Don't list too many skills - focus on relevant ones",
    ],
  },
  recipient: {
    title: "Cover Letter Recipient Tips",
    dos: [
      "Find the hiring manager's name if possible",
      "Research the company before addressing",
      "Use the correct company address",
      "Avoid generic greetings like 'To Whom It May Concern'",
    ],
    donts: [
      "Don't guess the recipient's name incorrectly",
      "Don't use the wrong company name",
      "Don't leave it blank if you can avoid it",
    ],
  },
  content: {
    title: "Cover Letter Content Tips",
    dos: [
      "Tailor your letter to the specific job",
      "Explain why you're interested in this company",
      "Highlight relevant achievements",
      "Show enthusiasm and personality",
      "Keep it to one page",
    ],
    donts: [
      "Don't repeat your CV verbatim",
      "Don't use generic templates without customization",
      "Don't focus only on what you want, but what you offer",
      "Don't use the same letter for all applications",
    ],
  },
  projects: {
    title: "Portfolio Projects Tips",
    dos: [
      "Showcase your best and most relevant work",
      "Include live links when possible",
      "Describe your role and contributions",
      "Include metrics and results where possible",
      "Keep your portfolio updated",
    ],
    donts: [
      "Don't include unfinished or low-quality work",
      "Don't make it too crowded - quality over quantity",
      "Don't forget to test your links",
      "Don't use stock images of your work",
    ],
  },
  about: {
    title: "About Me Tips",
    dos: [
      "Write in first person but professionally",
      "Include your professional background and goals",
      "Show your personality authentically",
      "Keep it concise and engaging",
    ],
    donts: [
      "Don't write an autobiography",
      "Don't include controversial opinions",
      "Don't be too formal or stiff",
    ],
  },
};

// ─── Experience Entry ───
interface ExperienceEntry {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

// ─── Education Entry ───
interface EducationEntry {
  id: string;
  degree: string;
  school: string;
  year: string;
  description: string;
}

// ─── Project Entry ───
interface ProjectEntry {
  id: string;
  name: string;
  url: string;
  description: string;
  images: string[]; // base64 encoded images
}

// ─── Referee Entry ───
interface RefereeEntry {
  id: string;
  name: string;
  position: string;
  company: string;
  email: string;
  phone: string;
}

// ─── Language Entry ───
interface LanguageEntry {
  id: string;
  name: string;
  proficiency: string; // e.g., Native, Fluent, Intermediate, Basic
}

// ─── Award Entry ───
interface AwardEntry {
  id: string;
  title: string;
  issuer: string;
  year: string;
}

// ─── Custom Section Entry ───
interface CustomSectionEntry {
  id: string;
  title: string;
  content: string;
}

// ─── Optional Sections ───
interface OptionalSections {
  hobbiesInterests: string;
  referees: RefereeEntry[];
  languages: LanguageEntry[];
  awardsHonors: AwardEntry[];
  customSections: CustomSectionEntry[];
}

const Builder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = (searchParams.get("type") as BuilderType) || "cv";
  const steps = getSteps(type);

  const [currentStep, setCurrentStep] = useState(0);
  const [showTips, setShowTips] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showATSDialog, setShowATSDialog] = useState(false);
  const [showTipsModal, setShowTipsModal] = useState(false);

  // Personal Info
  const [info, setInfo] = useState({
    firstName: "",
    lastName: "",
    title: "",
    email: "",
    phone: "",
    city: "",
    linkedin: "",
    summary: "",
    photo: null as string | null,
  });

  // CV-specific
  const [experiences, setExperiences] = useState<ExperienceEntry[]>([
    {
      id: "1",
      title: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  ]);
  const [educations, setEducations] = useState<EducationEntry[]>([
    { id: "1", degree: "", school: "", year: "", description: "" },
  ]);
  const [skills, setSkills] = useState<string[]>([""]);

  // Cover Letter-specific
  const [recipient, setRecipient] = useState({
    name: "",
    company: "",
    position: "",
    address: "",
  });
  const [coverContent, setCoverContent] = useState({
    opening: "",
    body: "",
    whyCompany: "",
  });
  const [closing, setClosing] = useState({ closing: "", callToAction: "" });

  // Portfolio-specific
  const [projects, setProjects] = useState<ProjectEntry[]>([
    { id: "1", name: "", url: "", description: "", images: [] },
  ]);
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set(["1"]));
  const [aboutMe, setAboutMe] = useState({
    bio: "",
    interests: "",
    contact: "",
  });

  // Optional Sections (CV/Resume)
  const [optionalSections, setOptionalSections] = useState<OptionalSections>({
    hobbiesInterests: "",
    referees: [
      { id: "1", name: "", position: "", company: "", email: "", phone: "" },
    ],
    languages: [{ id: "1", name: "", proficiency: "" }],
    awardsHonors: [{ id: "1", title: "", issuer: "", year: "" }],
    customSections: [],
  });

  const completionScore = () => {
    const filled = [
      info.firstName,
      info.lastName,
      info.title,
      info.email,
      info.phone,
    ].filter(Boolean).length;
    return Math.round((filled / 5) * 100);
  };

  // Save to localStorage for preview (excluding large image data)
  useEffect(() => {
    localStorage.setItem("cv_info", JSON.stringify(info));
    localStorage.setItem("cv_experiences", JSON.stringify(experiences));
    localStorage.setItem("cv_educations", JSON.stringify(educations));
    localStorage.setItem("cv_skills", JSON.stringify(skills));
    // Strip out images before saving to localStorage (they're too large for quota)
    const projectsWithoutImages = projects.map((p) => ({
      ...p,
      images: [],
    }));
    localStorage.setItem("cv_projects", JSON.stringify(projectsWithoutImages));
    localStorage.setItem("cv_aboutMe", JSON.stringify(aboutMe));
    localStorage.setItem(
      "cv_optionalSections",
      JSON.stringify(optionalSections),
    );
  }, [
    info,
    experiences,
    educations,
    skills,
    projects,
    aboutMe,
    optionalSections,
  ]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ title: "File too large. Max 2MB.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = () =>
        setInfo({ ...info, photo: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const next = () =>
    currentStep < steps.length - 1 && setCurrentStep(currentStep + 1);
  const prev = () => currentStep > 0 && setCurrentStep(currentStep - 1);

  // ─── Step Renderers ───

  const renderInfoStep = () => (
    <div className="space-y-6">
      {/* Photo Upload */}
      <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-border p-6">
        {info.photo ? (
          <div className="relative">
            <img
              src={info.photo}
              alt="Photo"
              className="h-24 w-24 rounded-full object-cover"
            />
            <button
              onClick={() => setInfo({ ...info, photo: null })}
              className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <>
            <p className="font-medium text-foreground">Add Photo</p>
            <label className="cursor-pointer font-semibold text-primary hover:underline">
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </label>
            <p className="text-xs text-muted-foreground">JPG, PNG. Max 2MB.</p>
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
            First Name *
          </Label>
          <Input
            placeholder="e.g. Amina"
            value={info.firstName}
            onChange={(e) => setInfo({ ...info, firstName: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
            Last Name *
          </Label>
          <Input
            placeholder="e.g. Mwangi"
            value={info.lastName}
            onChange={(e) => setInfo({ ...info, lastName: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
          Professional Title / Target Role *
        </Label>
        <Input
          placeholder="e.g. Senior Software Developer"
          value={info.title}
          onChange={(e) => setInfo({ ...info, title: e.target.value })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
            Email Address *
          </Label>
          <Input
            type="email"
            placeholder="your@email.com"
            value={info.email}
            onChange={(e) => setInfo({ ...info, email: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
            Phone Number *
          </Label>
          <Input
            placeholder="+254 7XX XXX XXX"
            value={info.phone}
            onChange={(e) => setInfo({ ...info, phone: e.target.value })}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
            City / Location
          </Label>
          <Input
            placeholder="Nairobi, Kenya"
            value={info.city}
            onChange={(e) => setInfo({ ...info, city: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
            LinkedIn URL
          </Label>
          <Input
            placeholder="linkedin.com/in/yourname"
            value={info.linkedin}
            onChange={(e) => setInfo({ ...info, linkedin: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-bold uppercase tracking-wider text-foreground">
            Professional Summary
          </Label>
          <Button
            size="sm"
            className="h-7 text-xs gap-1 bg-green-600 hover:bg-green-700"
            onClick={async () => {
              // Validate required fields with detailed feedback
              const firstName = (info.firstName || "").trim();
              const lastName = (info.lastName || "").trim();
              const title = (info.title || "").trim();

              if (!firstName) {
                toast({
                  title: "Missing: First Name",
                  description: "Please enter your first name.",
                  variant: "destructive",
                });
                return;
              }

              if (!lastName) {
                toast({
                  title: "Missing: Last Name",
                  description: "Please enter your last name.",
                  variant: "destructive",
                });
                return;
              }

              if (!title) {
                toast({
                  title: "Missing: Job Title",
                  description: "Please enter your job title.",
                  variant: "destructive",
                });
                return;
              }

              const toastId = toast({
                description: "Generating professional summary...",
              }).id;
              try {
                const summary = await generateSummary(
                  firstName,
                  lastName,
                  title,
                  experiences,
                );
                setInfo({ ...info, summary });
                toast({
                  title: "Success!",
                  description: "Professional summary generated successfully.",
                });
              } catch (error) {
                console.error("Error generating summary:", error);
                toast({
                  title: "Error",
                  description:
                    error instanceof Error
                      ? error.message
                      : "Failed to generate summary. Please try again.",
                  variant: "destructive",
                });
              }
            }}
          >
            <Sparkles className="h-3 w-3" /> Generate with AI
          </Button>
        </div>
        <Textarea
          placeholder="A brief 2-3 sentence overview of who you are, your experience, and what you bring to the role..."
          rows={4}
          value={info.summary}
          onChange={(e) => setInfo({ ...info, summary: e.target.value })}
        />
      </div>
    </div>
  );

  const [collapsedExperiences, setCollapsedExperiences] = useState<
    Record<string, boolean>
  >({
    "1": false, // First job expanded by default
  });

  const [collapsedEducations, setCollapsedEducations] = useState<
    Record<string, boolean>
  >({
    "1": false, // First education expanded by default
  });

  const [collapsedOptionalSections, setCollapsedOptionalSections] = useState({
    hobbiesInterests: true,
    languages: true,
    awards: true,
    referees: true,
    customSections: true,
  });

  const renderExperienceStep = () => (
    <div className="space-y-4">
      {experiences.map((exp, i) => (
        <JobCard
          key={exp.id}
          index={i}
          title={exp.title}
          company={exp.company}
          location={exp.location}
          startDate={exp.startDate}
          endDate={exp.endDate}
          description={exp.description}
          isExpanded={!collapsedExperiences[exp.id]}
          onToggleExpand={() =>
            setCollapsedExperiences({
              ...collapsedExperiences,
              [exp.id]: !collapsedExperiences[exp.id],
            })
          }
          onDelete={() => setExperiences(experiences.filter((_, j) => j !== i))}
          onGenerateAI={async () => {
            const toastId = toast({
              description: "Generating job description...",
            }).id;
            try {
              const description = await generateJobDescription(
                exp.title,
                exp.company,
                exp.description,
              );
              const u = [...experiences];
              u[i].description = description;
              setExperiences(u);
              toast({
                title: "Success!",
                description: "Job description generated successfully.",
              });
            } catch (error) {
              console.error("Error generating job description:", error);
              toast({
                title: "Error",
                description:
                  error instanceof Error
                    ? error.message
                    : "Failed to generate job description. Please try again.",
                variant: "destructive",
              });
            }
          }}
          onTitleChange={(value) => {
            const u = [...experiences];
            u[i].title = value;
            setExperiences(u);
          }}
          onCompanyChange={(value) => {
            const u = [...experiences];
            u[i].company = value;
            setExperiences(u);
          }}
          onLocationChange={(value) => {
            const u = [...experiences];
            u[i].location = value;
            setExperiences(u);
          }}
          onStartDateChange={(value) => {
            const u = [...experiences];
            u[i].startDate = value;
            setExperiences(u);
          }}
          onEndDateChange={(value) => {
            const u = [...experiences];
            u[i].endDate = value;
            setExperiences(u);
          }}
          onDescriptionChange={(value) => {
            const u = [...experiences];
            u[i].description = value;
            setExperiences(u);
          }}
        />
      ))}
      <Button
        variant="outline"
        onClick={() => {
          const newId = Date.now().toString();
          setExperiences([
            ...experiences,
            {
              id: newId,
              title: "",
              company: "",
              location: "",
              startDate: "",
              endDate: "",
              description: "",
            },
          ]);
          setCollapsedExperiences({
            ...collapsedExperiences,
            [newId]: true, // New jobs are collapsed by default
          });
        }}
        className="w-full gap-2"
      >
        <Plus className="h-4 w-4" /> Add Experience
      </Button>
    </div>
  );

  const renderEducationStep = () => (
    <div className="space-y-4">
      {educations.map((edu, i) => (
        <div
          key={edu.id}
          className="rounded-xl border bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        >
          {/* Card Header - Always Visible */}
          <button
            onClick={() =>
              setCollapsedEducations({
                ...collapsedEducations,
                [edu.id]: !collapsedEducations[edu.id],
              })
            }
            className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center justify-between"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-600">
                  {i + 1}
                </div>
                <h3 className="font-semibold text-foreground text-lg">
                  {edu.degree || `Education ${i + 1}`}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                <span className="font-medium">{edu.school || "School"}</span>
                {edu.year && (
                  <>
                    <span className="text-muted-foreground/50">•</span>
                    <span>{edu.year}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <ChevronDown
                className={`h-5 w-5 text-muted-foreground transition-transform ${
                  collapsedEducations[edu.id] ? "" : "rotate-180"
                }`}
              />
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={(e) => {
                  e.stopPropagation();
                  setEducations(educations.filter((_, j) => j !== i));
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </button>

          {/* Card Content - Expandable */}
          {!collapsedEducations[edu.id] && (
            <div className="border-t bg-white p-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    Degree / Certification *
                  </Label>
                  <Input
                    placeholder="e.g. BSc. Computer Science"
                    value={edu.degree}
                    onChange={(e) => {
                      const u = [...educations];
                      u[i].degree = e.target.value;
                      setEducations(u);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    School / Institution *
                  </Label>
                  <Input
                    placeholder="e.g. University of Nairobi"
                    value={edu.school}
                    onChange={(e) => {
                      const u = [...educations];
                      u[i].school = e.target.value;
                      setEducations(u);
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">
                  Year
                </Label>
                <Input
                  placeholder="e.g. 2018 – 2022"
                  value={edu.year}
                  onChange={(e) => {
                    const u = [...educations];
                    u[i].year = e.target.value;
                    setEducations(u);
                  }}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    Relevant Courses / Achievements
                  </Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs gap-1 bg-green-600 hover:bg-green-700 text-white border-0"
                    onClick={async () => {
                      const toastId = toast({
                        description: "Generating achievements...",
                      }).id;
                      try {
                        const achievements = await generateAchievement(
                          edu.degree,
                          edu.school,
                          edu.description,
                        );
                        const u = [...educations];
                        u[i].description = achievements;
                        setEducations(u);
                        toast({
                          title: "Success!",
                          description: "Achievements generated successfully.",
                        });
                      } catch (error) {
                        console.error("Error generating achievements:", error);
                        toast({
                          title: "Error",
                          description:
                            error instanceof Error
                              ? error.message
                              : "Failed to generate achievements. Please try again.",
                          variant: "destructive",
                        });
                      }
                    }}
                  >
                    <Sparkles className="h-3 w-3" /> Generate with AI
                  </Button>
                </div>
                <Textarea
                  placeholder="Notable achievements, GPA, awards..."
                  rows={2}
                  value={edu.description}
                  onChange={(e) => {
                    const u = [...educations];
                    u[i].description = e.target.value;
                    setEducations(u);
                  }}
                />
              </div>
            </div>
          )}
        </div>
      ))}
      <Button
        variant="outline"
        onClick={() => {
          const newId = Date.now().toString();
          setEducations([
            ...educations,
            {
              id: newId,
              degree: "",
              school: "",
              year: "",
              description: "",
            },
          ]);
          setCollapsedEducations({
            ...collapsedEducations,
            [newId]: true, // New educations are collapsed by default
          });
        }}
        className="w-full gap-2"
      >
        <Plus className="h-4 w-4" /> Add Education
      </Button>
    </div>
  );

  const renderSkillsStep = () => (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Add your key skills. These help ATS systems match you to roles.
      </p>
      <div className="space-y-3">
        {skills.map((skill, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder={`Skill ${i + 1}, e.g. React, Project Management`}
              value={skill}
              onChange={(e) => {
                const u = [...skills];
                u[i] = e.target.value;
                setSkills(u);
              }}
            />
            {skills.length > 1 && (
              <button
                onClick={() => setSkills(skills.filter((_, j) => j !== i))}
                className="text-destructive hover:text-destructive/80 px-2"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
      <Button
        variant="outline"
        onClick={() => setSkills([...skills, ""])}
        className="w-full gap-2"
      >
        <Plus className="h-4 w-4" /> Add Skill
      </Button>

      <Button
        className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white"
        onClick={async () => {
          if (!info.title || !info.title.trim()) {
            toast({
              title: "Missing Information",
              description: "Please fill in your job title before generating skills.",
              variant: "destructive",
            });
            return;
          }

          const toastId = toast({
            description: "Generating skills...",
          }).id;
          try {
            const generatedSkills = await generateSkills(
              info.title,
              experiences,
            );
            setSkills([...skills.filter((s) => s.trim()), ...generatedSkills]);
            toast({
              title: "Success!",
              description: "Skills generated successfully.",
            });
          } catch (error) {
            console.error("Error generating skills:", error);
            toast({
              title: "Error",
              description:
                error instanceof Error
                  ? error.message
                  : "Failed to generate skills. Please try again.",
              variant: "destructive",
            });
          }
        }}
      >
        <Sparkles className="h-4 w-4" /> Generate with AI
      </Button>
    </div>
  );

  const renderOptionalStep = () => (
    <div className="space-y-4">
      {/* Hobbies & Interests */}
      <div className="rounded-xl border bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <button
          onClick={() =>
            setCollapsedOptionalSections({
              ...collapsedOptionalSections,
              hobbiesInterests: !collapsedOptionalSections.hobbiesInterests,
            })
          }
          className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center justify-between"
        >
          <h3 className="text-lg font-semibold text-foreground">
            Hobbies & Interests
          </h3>
          <ChevronDown
            className={`h-5 w-5 text-muted-foreground transition-transform ${
              collapsedOptionalSections.hobbiesInterests ? "" : "rotate-180"
            }`}
          />
        </button>
        {!collapsedOptionalSections.hobbiesInterests && (
          <div className="border-t bg-white p-4">
            <Textarea
              placeholder="Share your hobbies and interests that might be relevant to employers..."
              rows={3}
              value={optionalSections.hobbiesInterests}
              onChange={(e) =>
                setOptionalSections({
                  ...optionalSections,
                  hobbiesInterests: e.target.value,
                })
              }
            />
          </div>
        )}
      </div>

      {/* Languages */}
      <div className="rounded-xl border bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <button
          onClick={() =>
            setCollapsedOptionalSections({
              ...collapsedOptionalSections,
              languages: !collapsedOptionalSections.languages,
            })
          }
          className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center justify-between"
        >
          <h3 className="text-lg font-semibold text-foreground">Languages</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const newId = Date.now().toString();
                setOptionalSections({
                  ...optionalSections,
                  languages: [
                    ...optionalSections.languages,
                    { id: newId, name: "", proficiency: "" },
                  ],
                });
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
            <ChevronDown
              className={`h-5 w-5 text-muted-foreground transition-transform ${
                collapsedOptionalSections.languages ? "" : "rotate-180"
              }`}
            />
          </div>
        </button>
        {!collapsedOptionalSections.languages && (
          <div className="border-t bg-white p-4 space-y-3">
            {optionalSections.languages.map((lang, i) => (
              <div
                key={lang.id}
                className="grid gap-4 sm:grid-cols-2 p-4 border rounded-lg bg-slate-50"
              >
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    Language
                  </Label>
                  <Input
                    placeholder="e.g. English, Swahili"
                    value={lang.name}
                    onChange={(e) => {
                      const u = [...optionalSections.languages];
                      u[i].name = e.target.value;
                      setOptionalSections({
                        ...optionalSections,
                        languages: u,
                      });
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider">
                      Proficiency
                    </Label>
                    {optionalSections.languages.length > 1 && (
                      <button
                        onClick={() => {
                          setOptionalSections({
                            ...optionalSections,
                            languages: optionalSections.languages.filter(
                              (_, j) => j !== i,
                            ),
                          });
                        }}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <Input
                    placeholder="e.g. Native, Fluent, Intermediate, Basic"
                    value={lang.proficiency}
                    onChange={(e) => {
                      const u = [...optionalSections.languages];
                      u[i].proficiency = e.target.value;
                      setOptionalSections({
                        ...optionalSections,
                        languages: u,
                      });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Awards & Honors */}
      <div className="rounded-xl border bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <button
          onClick={() =>
            setCollapsedOptionalSections({
              ...collapsedOptionalSections,
              awards: !collapsedOptionalSections.awards,
            })
          }
          className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center justify-between"
        >
          <h3 className="text-lg font-semibold text-foreground">
            Awards & Honors
          </h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const newId = Date.now().toString();
                setOptionalSections({
                  ...optionalSections,
                  awardsHonors: [
                    ...optionalSections.awardsHonors,
                    { id: newId, title: "", issuer: "", year: "" },
                  ],
                });
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
            <ChevronDown
              className={`h-5 w-5 text-muted-foreground transition-transform ${
                collapsedOptionalSections.awards ? "" : "rotate-180"
              }`}
            />
          </div>
        </button>
        {!collapsedOptionalSections.awards && (
          <div className="border-t bg-white p-4 space-y-3">
            {optionalSections.awardsHonors.map((award, i) => (
              <div
                key={award.id}
                className="grid gap-4 sm:grid-cols-3 p-4 border rounded-lg bg-slate-50"
              >
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    Award/Honor Title
                  </Label>
                  <Input
                    placeholder="e.g. Employee of the Year"
                    value={award.title}
                    onChange={(e) => {
                      const u = [...optionalSections.awardsHonors];
                      u[i].title = e.target.value;
                      setOptionalSections({
                        ...optionalSections,
                        awardsHonors: u,
                      });
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    Issuer / Organization
                  </Label>
                  <Input
                    placeholder="e.g. Acme Corp"
                    value={award.issuer}
                    onChange={(e) => {
                      const u = [...optionalSections.awardsHonors];
                      u[i].issuer = e.target.value;
                      setOptionalSections({
                        ...optionalSections,
                        awardsHonors: u,
                      });
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider">
                      Year
                    </Label>
                    {optionalSections.awardsHonors.length > 1 && (
                      <button
                        onClick={() => {
                          setOptionalSections({
                            ...optionalSections,
                            awardsHonors: optionalSections.awardsHonors.filter(
                              (_, j) => j !== i,
                            ),
                          });
                        }}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <Input
                    placeholder="e.g. 2023"
                    value={award.year}
                    onChange={(e) => {
                      const u = [...optionalSections.awardsHonors];
                      u[i].year = e.target.value;
                      setOptionalSections({
                        ...optionalSections,
                        awardsHonors: u,
                      });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Referees */}
      <div className="rounded-xl border bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <button
          onClick={() =>
            setCollapsedOptionalSections({
              ...collapsedOptionalSections,
              referees: !collapsedOptionalSections.referees,
            })
          }
          className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center justify-between"
        >
          <h3 className="text-lg font-semibold text-foreground">Referees</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const newId = Date.now().toString();
                setOptionalSections({
                  ...optionalSections,
                  referees: [
                    ...optionalSections.referees,
                    {
                      id: newId,
                      name: "",
                      position: "",
                      company: "",
                      email: "",
                      phone: "",
                    },
                  ],
                });
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
            <ChevronDown
              className={`h-5 w-5 text-muted-foreground transition-transform ${
                collapsedOptionalSections.referees ? "" : "rotate-180"
              }`}
            />
          </div>
        </button>
        {!collapsedOptionalSections.referees && (
          <div className="border-t bg-white p-4 space-y-3">
            {optionalSections.referees.map((referee, i) => (
              <div
                key={referee.id}
                className="p-4 border rounded-lg bg-slate-50"
              >
                <div className="grid gap-4 sm:grid-cols-2 mb-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">
                      Name
                    </Label>
                    <Input
                      placeholder="e.g. John Doe"
                      value={referee.name}
                      onChange={(e) => {
                        const u = [...optionalSections.referees];
                        u[i].name = e.target.value;
                        setOptionalSections({
                          ...optionalSections,
                          referees: u,
                        });
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">
                      Position
                    </Label>
                    <Input
                      placeholder="e.g. Manager"
                      value={referee.position}
                      onChange={(e) => {
                        const u = [...optionalSections.referees];
                        u[i].position = e.target.value;
                        setOptionalSections({
                          ...optionalSections,
                          referees: u,
                        });
                      }}
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">
                      Company
                    </Label>
                    <Input
                      placeholder="e.g. Acme Corp"
                      value={referee.company}
                      onChange={(e) => {
                        const u = [...optionalSections.referees];
                        u[i].company = e.target.value;
                        setOptionalSections({
                          ...optionalSections,
                          referees: u,
                        });
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">
                      Email
                    </Label>
                    <Input
                      type="email"
                      placeholder="e.g. john@example.com"
                      value={referee.email}
                      onChange={(e) => {
                        const u = [...optionalSections.referees];
                        u[i].email = e.target.value;
                        setOptionalSections({
                          ...optionalSections,
                          referees: u,
                        });
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-bold uppercase tracking-wider">
                        Phone
                      </Label>
                      {optionalSections.referees.length > 1 && (
                        <button
                          onClick={() => {
                            setOptionalSections({
                              ...optionalSections,
                              referees: optionalSections.referees.filter(
                                (_, j) => j !== i,
                              ),
                            });
                          }}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <Input
                      type="tel"
                      placeholder="e.g. +254 712 345 678"
                      value={referee.phone}
                      onChange={(e) => {
                        const u = [...optionalSections.referees];
                        u[i].phone = e.target.value;
                        setOptionalSections({
                          ...optionalSections,
                          referees: u,
                        });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom Sections */}
      <div className="rounded-xl border bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <button
          onClick={() =>
            setCollapsedOptionalSections({
              ...collapsedOptionalSections,
              customSections: !collapsedOptionalSections.customSections,
            })
          }
          className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center justify-between"
        >
          <h3 className="text-lg font-semibold text-foreground">
            Custom Sections
          </h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const newId = Date.now().toString();
                setOptionalSections({
                  ...optionalSections,
                  customSections: [
                    ...optionalSections.customSections,
                    { id: newId, title: "", content: "" },
                  ],
                });
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
            <ChevronDown
              className={`h-5 w-5 text-muted-foreground transition-transform ${
                collapsedOptionalSections.customSections ? "" : "rotate-180"
              }`}
            />
          </div>
        </button>
        {!collapsedOptionalSections.customSections && (
          <div className="border-t bg-white p-4 space-y-3">
            {optionalSections.customSections.map((section, i) => (
              <div
                key={section.id}
                className="p-4 border rounded-lg bg-slate-50"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Input
                      placeholder="Section Title (e.g., Publications, Certifications)"
                      value={section.title}
                      onChange={(e) => {
                        const u = [...optionalSections.customSections];
                        u[i].title = e.target.value;
                        setOptionalSections({
                          ...optionalSections,
                          customSections: u,
                        });
                      }}
                      className="flex-1 font-semibold"
                    />
                    <button
                      onClick={() => {
                        setOptionalSections({
                          ...optionalSections,
                          customSections:
                            optionalSections.customSections.filter(
                              (_, j) => j !== i,
                            ),
                        });
                      }}
                      className="text-destructive hover:text-destructive/80 ml-2"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <Textarea
                    placeholder="Section content..."
                    rows={3}
                    value={section.content}
                    onChange={(e) => {
                      const u = [...optionalSections.customSections];
                      u[i].content = e.target.value;
                      setOptionalSections({
                        ...optionalSections,
                        customSections: u,
                      });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Cover Letter Steps
  const renderRecipientStep = () => (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider">
            Hiring Manager's Name
          </Label>
          <Input
            placeholder="e.g. John Kamau"
            value={recipient.name}
            onChange={(e) =>
              setRecipient({ ...recipient, name: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider">
            Their Position
          </Label>
          <Input
            placeholder="e.g. HR Manager"
            value={recipient.position}
            onChange={(e) =>
              setRecipient({ ...recipient, position: e.target.value })
            }
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Company Name *
        </Label>
        <Input
          placeholder="e.g. Equity Bank"
          value={recipient.company}
          onChange={(e) =>
            setRecipient({ ...recipient, company: e.target.value })
          }
        />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Company Address
        </Label>
        <Input
          placeholder="e.g. Nairobi, Kenya"
          value={recipient.address}
          onChange={(e) =>
            setRecipient({ ...recipient, address: e.target.value })
          }
        />
      </div>
    </div>
  );

  const renderCoverContentStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-bold uppercase tracking-wider">
            Opening Paragraph *
          </Label>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={async () => {
              const toastId = toast({
                description: "Generating opening paragraph...",
              }).id;
              try {
                const result = await generateCoverLetter(
                  info.firstName,
                  info.lastName,
                  info.title,
                  recipient.company,
                  "",
                  experiences,
                );
                if (result.coverLetter) {
                  setCoverContent({
                    ...coverContent,
                    opening: result.coverLetter,
                  });
                }
                toast({
                  title: "Success!",
                  description: "Opening paragraph generated successfully.",
                });
              } catch (error) {
                console.error("Error generating opening paragraph:", error);
                toast({
                  title: "Error",
                  description:
                    "Failed to generate opening paragraph. Please try again.",
                  variant: "destructive",
                });
              }
            }}
          >
            <Sparkles className="h-3.5 w-3.5" /> Generate with AI
          </Button>
        </div>
        <Textarea
          placeholder="Why are you writing? Which position are you applying for?"
          rows={3}
          value={coverContent.opening}
          onChange={(e) =>
            setCoverContent({ ...coverContent, opening: e.target.value })
          }
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-bold uppercase tracking-wider">
            Body – Your Qualifications *
          </Label>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={async () => {
              const toastId = toast({
                description: "Generating body paragraph...",
              }).id;
              try {
                const result = await generateCoverLetter(
                  info.firstName,
                  info.lastName,
                  info.title,
                  recipient.company,
                  "",
                  experiences,
                );
                if (result.coverLetter) {
                  setCoverContent({
                    ...coverContent,
                    body: result.coverLetter,
                  });
                }
                toast({
                  title: "Success!",
                  description: "Body paragraph generated successfully.",
                });
              } catch (error) {
                console.error("Error generating body paragraph:", error);
                toast({
                  title: "Error",
                  description:
                    "Failed to generate body paragraph. Please try again.",
                  variant: "destructive",
                });
              }
            }}
          >
            <Sparkles className="h-3.5 w-3.5" /> Generate with AI
          </Button>
        </div>
        <Textarea
          placeholder="Highlight relevant experience, skills, and achievements..."
          rows={5}
          value={coverContent.body}
          onChange={(e) =>
            setCoverContent({ ...coverContent, body: e.target.value })
          }
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-bold uppercase tracking-wider">
            Why This Company?
          </Label>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={async () => {
              const toastId = toast({
                description: "Generating company paragraph...",
              }).id;
              try {
                const result = await generateCoverLetter(
                  info.firstName,
                  info.lastName,
                  info.title,
                  recipient.company,
                  "",
                  experiences,
                );
                if (result.coverLetter) {
                  setCoverContent({
                    ...coverContent,
                    whyCompany: result.coverLetter,
                  });
                }
                toast({
                  title: "Success!",
                  description: "Company paragraph generated successfully.",
                });
              } catch (error) {
                console.error("Error generating company paragraph:", error);
                toast({
                  title: "Error",
                  description:
                    "Failed to generate company paragraph. Please try again.",
                  variant: "destructive",
                });
              }
            }}
          >
            <Sparkles className="h-3.5 w-3.5" /> Generate with AI
          </Button>
        </div>
        <Textarea
          placeholder="What excites you about this company?"
          rows={3}
          value={coverContent.whyCompany}
          onChange={(e) =>
            setCoverContent({ ...coverContent, whyCompany: e.target.value })
          }
        />
      </div>
    </div>
  );

  const renderClosingStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Closing Paragraph
        </Label>
        <Textarea
          placeholder="Thank them and express enthusiasm..."
          rows={3}
          value={closing.closing}
          onChange={(e) => setClosing({ ...closing, closing: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Call to Action
        </Label>
        <Textarea
          placeholder="e.g. I look forward to the opportunity to discuss..."
          rows={2}
          value={closing.callToAction}
          onChange={(e) =>
            setClosing({ ...closing, callToAction: e.target.value })
          }
        />
      </div>
    </div>
  );

  // Helper function to generate random bento grid - creates random sizes
  const generateRandomBentoGrid = (imageCount: number) => {
    const layouts: number[][] = [
      [2, 1, 1, 2, 1, 1], // 6 items
      [2, 2, 1, 1, 1, 1], // 6 items
      [1, 1, 1, 1, 2, 2], // 6 items
      [2, 1, 1, 1, 2],    // 5 items
      [1, 1, 2, 1, 1],    // 5 items
      [1, 2, 1, 1, 1],    // 5 items
      [2, 2, 1, 1],       // 4 items
      [1, 1, 2, 2],       // 4 items
      [1, 2, 1, 2],       // 4 items
      [2, 1, 1],          // 3 items
      [1, 2, 1],          // 3 items
      [1, 1, 1, 1],       // 4 items
    ];

    // Pick a layout based on image count
    if (imageCount <= 3) {
      return [2, 1, ...Array(imageCount - 2).fill(1)].slice(0, imageCount);
    } else if (imageCount === 4) {
      return layouts.filter((l) => l.length === 4)[
        Math.floor(Math.random() * layouts.filter((l) => l.length === 4).length)
      ];
    } else if (imageCount === 5) {
      return layouts.filter((l) => l.length === 5)[
        Math.floor(Math.random() * layouts.filter((l) => l.length === 5).length)
      ];
    } else {
      return layouts.filter((l) => l.length === 6)[
        Math.floor(Math.random() * layouts.filter((l) => l.length === 6).length)
      ];
    }
  };

  // Portfolio Steps
  const renderProjectsStep = () => (
    <div className="space-y-6">
      {projects.map((proj, i) => {
        const isExpanded = expandedProjects.has(proj.id);
        return (
          <div key={proj.id} className="space-y-4 rounded-xl border p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const newSet = new Set(expandedProjects);
                    if (newSet.has(proj.id)) {
                      newSet.delete(proj.id);
                    } else {
                      newSet.add(proj.id);
                    }
                    setExpandedProjects(newSet);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      isExpanded ? "" : "-rotate-90"
                    }`}
                  />
                </button>
                <h4 className="font-semibold text-foreground">Project {i + 1}</h4>
              </div>
              {projects.length > 1 && (
                <button
                  onClick={() => setProjects(projects.filter((_, j) => j !== i))}
                  className="text-destructive hover:text-destructive/80"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            {isExpanded && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    Project Name *
                  </Label>
                  <Input
                    placeholder="e.g. E-Commerce Platform"
                    value={proj.name}
                    onChange={(e) => {
                      const u = [...projects];
                      u[i].name = e.target.value;
                      setProjects(u);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    URL / Link
                  </Label>
                  <Input
                    placeholder="e.g. https://github.com/..."
                    value={proj.url}
                    onChange={(e) => {
                      const u = [...projects];
                      u[i].url = e.target.value;
                      setProjects(u);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">
                    Description
                  </Label>
                  <Textarea
                    placeholder="What you built, technologies used, impact..."
                    rows={3}
                    value={proj.description}
                    onChange={(e) => {
                      const u = [...projects];
                      u[i].description = e.target.value;
                      setProjects(u);
                    }}
                  />
                </div>

                {/* Images Section */}
                <div className="space-y-2 border-t pt-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider">
                      Project Images ({proj.images.length})
                    </Label>
                    {proj.images.length > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1 text-xs"
                        onClick={() => {
                          const u = [...projects];
                          u[i].images = [...u[i].images].sort(() => Math.random() - 0.5);
                          setProjects(u);
                        }}
                      >
                        <Shuffle className="h-3 w-3" /> Randomize Grid
                      </Button>
                    )}
                  </div>

                  {/* Image Upload */}
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.currentTarget.files || []);
                        files.forEach((file) => {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const u = [...projects];
                            u[i].images.push(event.target?.result as string);
                            setProjects(u);
                          };
                          reader.readAsDataURL(file);
                        });
                      }}
                      className="hidden"
                      id={`project-images-${proj.id}`}
                    />
                    <label
                      htmlFor={`project-images-${proj.id}`}
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/50 bg-muted/30 p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                      <ImagePlus className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Click to add images
                      </span>
                    </label>
                  </div>

                  {/* Image Preview */}
                  {proj.images.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs font-semibold text-muted-foreground">
                        Preview
                      </p>
                      <div className="max-w-full">
                        <div className="flex flex-wrap gap-1">
                          {proj.images.map((img, imgIdx) => (
                            <div
                              key={imgIdx}
                              className="group relative overflow-hidden rounded bg-muted"
                              style={{
                                height: "100px",
                                width: "auto",
                                maxWidth: "150px",
                              }}
                            >
                              <img
                                src={img}
                                alt={`Project ${i + 1} - Image ${imgIdx + 1}`}
                                className="h-full w-auto object-contain"
                              />
                              <button
                                onClick={() => {
                                  const u = [...projects];
                                  u[i].images.splice(imgIdx, 1);
                                  setProjects(u);
                                }}
                                className="absolute right-0.5 top-0.5 rounded bg-black/50 p-0.5 opacity-0 transition-opacity group-hover:opacity-100"
                              >
                                <X className="h-3 w-3 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
      <Button
        variant="outline"
        onClick={() =>
          setProjects([
            ...projects,
            { id: Date.now().toString(), name: "", url: "", description: "", images: [] },
          ])
        }
        className="w-full gap-2"
      >
        <Plus className="h-4 w-4" /> Add Project
      </Button>
    </div>
  );

  const renderAboutStep = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Bio / About Me *
        </Label>
        <Textarea
          placeholder="Tell people about yourself, your journey, and what drives you..."
          rows={5}
          value={aboutMe.bio}
          onChange={(e) => setAboutMe({ ...aboutMe, bio: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Interests / Hobbies
        </Label>
        <Input
          placeholder="e.g. Open source, Photography, AI"
          value={aboutMe.interests}
          onChange={(e) =>
            setAboutMe({ ...aboutMe, interests: e.target.value })
          }
        />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Contact Info
        </Label>
        <Input
          placeholder="e.g. hello@yoursite.com"
          value={aboutMe.contact}
          onChange={(e) => setAboutMe({ ...aboutMe, contact: e.target.value })}
        />
      </div>
    </div>
  );

  const renderPreviewContent = () => (
    <>
      <div className="mx-auto max-w-3xl p-8">
        <div className="mx-auto max-w-3xl text-center mb-4">
          <p className="text-lg font-medium text-foreground">
            Congratulations! Your {getTitle(type).toLowerCase()} is ready for
            download.
          </p>
        </div>
        <div className="mx-auto max-w-3xl flex flex-col sm:flex-row gap-2 justify-center items-center">
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs py-1.5 px-3 w-full sm:w-auto"
            onClick={navigateToATSAnalyzer}
          >
            <FileSearch className="h-3.5 w-3.5" /> Run ATS Analyzer
          </Button>
          <Button
            size="sm"
            className="gap-1.5 bg-green-600 hover:bg-green-700 text-xs py-1.5 px-3 w-full sm:w-auto"
          >
            <Download className="h-3.5 w-3.5" /> Download my CV
          </Button>
        </div>
      </div>
      <div className="flex justify-center p-8">
        <div
          className="bg-white shadow-lg p-8 w-[210mm] h-[297mm] flex flex-col overflow-y-auto"
          style={{ pageBreakAfter: "always" }}
        >
          {type === "cv" && (
            <>
              <div className="text-center border-b pb-6 mb-6">
                {info.photo && (
                  <img
                    src={info.photo}
                    alt="Photo"
                    className="h-24 w-24 rounded-full mx-auto mb-4 object-cover"
                  />
                )}
                <h1 className="text-3xl font-bold text-gray-900">
                  {info.firstName} {info.lastName}
                </h1>
                <p className="text-xl text-green-600 mt-1">{info.title}</p>
                <div className="mt-3 text-sm text-gray-600">
                  {info.email} {info.phone && `| ${info.phone}`}{" "}
                  {info.city && `| ${info.city}`}
                  {info.linkedin && <div>{info.linkedin}</div>}
                </div>
              </div>
              {info.summary && (
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-2">
                    Summary
                  </h2>
                  <p className="text-gray-700">{info.summary}</p>
                </div>
              )}
              {experiences.length > 0 && experiences[0].title && (
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-3">
                    Experience
                  </h2>
                  {experiences
                    .filter((e) => e.title)
                    .map((exp) => (
                      <div key={exp.id} className="mb-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {exp.title}
                            </h3>
                            <p className="text-gray-600">{exp.company}</p>
                          </div>
                          <span className="text-sm text-gray-500">
                            {exp.startDate} - {exp.endDate || "Present"}
                          </span>
                        </div>
                        <p className="text-gray-700 mt-2 text-sm">
                          {exp.description}
                        </p>
                      </div>
                    ))}
                </div>
              )}
              {educations.length > 0 && educations[0].degree && (
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-3">
                    Education
                  </h2>
                  {educations
                    .filter((e) => e.degree)
                    .map((edu) => (
                      <div key={edu.id} className="mb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {edu.degree}
                            </h3>
                            <p className="text-gray-600">{edu.school}</p>
                          </div>
                          <span className="text-sm text-gray-500">
                            {edu.year}
                          </span>
                        </div>
                        {edu.description && (
                          <p className="text-gray-700 mt-1 text-sm">
                            {edu.description}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              )}
              {skills.filter(Boolean).length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-3">
                    Skills
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {skills.filter(Boolean).map((skill, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
          {type === "portfolio" && (
            <>
              <div className="text-center border-b pb-6 mb-6">
                <h1 className="text-3xl font-bold text-gray-900">
                  {info.firstName} {info.lastName}
                </h1>
                <p className="text-xl text-green-600 mt-1">{info.title}</p>
                {aboutMe.contact && (
                  <p className="text-gray-600 mt-2">{aboutMe.contact}</p>
                )}
              </div>
              {aboutMe.bio && (
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-2">
                    About Me
                  </h2>
                  <p className="text-gray-700">{aboutMe.bio}</p>
                </div>
              )}
              {projects.length > 0 && projects[0].name && (
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-3">
                    Projects
                  </h2>
                  {projects
                    .filter((p) => p.name)
                    .map((proj) => (
                      <div key={proj.id} className="mb-4">
                        <h3 className="font-semibold text-gray-900">
                          {proj.name}
                        </h3>
                        {proj.url && (
                          <a href={proj.url} className="text-green-600 text-sm">
                            {proj.url}
                          </a>
                        )}
                        <p className="text-gray-700 mt-1 text-sm">
                          {proj.description}
                        </p>
                      </div>
                    ))}
                </div>
              )}
              {aboutMe.interests && (
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-2">
                    Interests
                  </h2>
                  <p className="text-gray-700">{aboutMe.interests}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );

  const renderFinishStep = () => renderPreviewContent();

  const renderCurrentStep = () => {
    const stepKey = steps[currentStep].key;

    // Shared info step
    if (stepKey === "info") return renderInfoStep();
    if (stepKey === "finish") return renderFinishStep();

    // CV/Resume steps
    if (type === "cv" || type === "resume") {
      if (stepKey === "experience") return renderExperienceStep();
      if (stepKey === "education") return renderEducationStep();
      if (stepKey === "skills") return renderSkillsStep();
      if (stepKey === "optional") return renderOptionalStep();
    }

    // Cover letter steps
    if (type === "cover") {
      if (stepKey === "recipient") return renderRecipientStep();
      if (stepKey === "content") return renderCoverContentStep();
    }

    // Portfolio steps
    if (type === "portfolio") {
      if (stepKey === "projects") return renderProjectsStep();
      if (stepKey === "skills") return renderSkillsStep();
      if (stepKey === "about") return renderAboutStep();
    }

    return null;
  };

  // Handle ATS suggestion application
  interface ATSSuggestion {
    id: string;
    type: "add" | "improve" | "remove" | "match";
    title: string;
    description: string;
    currentValue?: string;
    suggestedValue?: string;
  }

  // Handle ATS analysis - redirect to ATS page with CV data
  const handleATSAnalysis = (jobDesc: string) => {
    // Convert CV data to text format for ATS analyzer
    const cvText = `${info.firstName} ${info.lastName}\n${info.title}\n${info.email}\n${info.phone}\n${info.city}\n${info.linkedin}\n\nSummary:\n${info.summary}\n\nExperience:\n${experiences
      .filter((e) => e.title)
      .map(
        (e) =>
          `${e.title} at ${e.company}\n${e.startDate} - ${e.endDate}\n${e.description}`,
      )
      .join("\n\n")}\n\nEducation:\n${educations
      .filter((e) => e.degree)
      .map((e) => `${e.degree} at ${e.school}\n${e.year}`)
      .join("\n\n")}\n\nSkills:\n${skills.filter(Boolean).join(", ")}`;

    // Save to localStorage for ATS page to use
    localStorage.setItem("ats_cvText", cvText);
    localStorage.setItem("ats_jobDescription", jobDesc);

    // Close dialog and navigate to ATS page
    setShowATSDialog(false);
    navigate("/ats");
  };

  // Navigate directly to ATS analyzer page with CV data
  const navigateToATSAnalyzer = () => {
    // Convert CV data to text format for ATS analyzer
    const cvText = `${info.firstName} ${info.lastName}\n${info.title}\n${info.email}\n${info.phone}\n${info.city}\n${info.linkedin}\n\nSummary:\n${info.summary}\n\nExperience:\n${experiences
      .filter((e) => e.title)
      .map(
        (e) =>
          `${e.title} at ${e.company}\n${e.startDate} - ${e.endDate}\n${e.description}`,
      )
      .join("\n\n")}\n\nEducation:\n${educations
      .filter((e) => e.degree)
      .map((e) => `${e.degree} at ${e.school}\n${e.year}`)
      .join("\n\n")}\n\nSkills:\n${skills.filter(Boolean).join(", ")}`;

    // Save to localStorage for ATS page to use
    localStorage.setItem("ats_cvText", cvText);
    localStorage.setItem("ats_jobDescription", "");

    // Navigate to ATS page
    navigate("/ats");
  };

  const handleATSSuggestion = (suggestion: ATSSuggestion) => {
    // Close the ATS dialog
    setShowATSDialog(false);

    if (
      suggestion.type === "add" &&
      (suggestion.title.includes("Keywords") ||
        suggestion.title.includes("Skills"))
    ) {
      const skillsStepIndex = steps.findIndex((s) => s.key === "skills");
      if (skillsStepIndex !== -1) {
        setCurrentStep(skillsStepIndex);
        setShowPreview(false);
        toast({
          title: "Go to Skills Step",
          description: "Add the suggested skills in the Skills section.",
        });
      }
    } else if (
      suggestion.type === "improve" &&
      (suggestion.title.includes("Summary") ||
        suggestion.title.includes("Enhance"))
    ) {
      setCurrentStep(0);
      setShowPreview(false);
      toast({
        title: "Go to Personal Info",
        description: "Update your summary in the Personal Information section.",
      });
    } else if (suggestion.title.includes("Experience")) {
      const expStepIndex = steps.findIndex((s) => s.key === "experience");
      if (expStepIndex !== -1) {
        setCurrentStep(expStepIndex);
        setShowPreview(false);
        toast({
          title: "Go to Experience Step",
          description: "Improve your experience descriptions.",
        });
      }
    } else if (suggestion.title.includes("Education")) {
      const eduStepIndex = steps.findIndex((s) => s.key === "education");
      if (eduStepIndex !== -1) {
        setCurrentStep(eduStepIndex);
        setShowPreview(false);
        toast({
          title: "Go to Education Step",
          description: "Add your education details.",
        });
      }
    } else {
      toast({
        title: "Suggestion Applied",
        description: suggestion.description,
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background w-full overflow-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background px-4 py-3 sm:px-6 gap-2 overflow-x-hidden w-full flex-wrap">
        <Link
          to="/dashboard"
          className="text-xl font-serif font-bold text-foreground"
        >
          Career<span className="text-primary">AI</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant={showPreview ? "default" : "outline"}
            size="sm"
            className={
              showPreview ? "gap-2 bg-green-600 hover:bg-green-700" : "gap-2"
            }
            onClick={() => {
              localStorage.setItem("cv_info", JSON.stringify(info));
              localStorage.setItem(
                "cv_experiences",
                JSON.stringify(experiences),
              );
              localStorage.setItem("cv_educations", JSON.stringify(educations));
              localStorage.setItem("cv_skills", JSON.stringify(skills));
              // Strip out images before saving to localStorage (they're too large for quota)
              const projectsWithoutImages = projects.map((p) => ({
                ...p,
                images: [],
              }));
              localStorage.setItem("cv_projects", JSON.stringify(projectsWithoutImages));
              localStorage.setItem("cv_aboutMe", JSON.stringify(aboutMe));
              toast({
                title: "Saved!",
                description: "Your changes have been saved.",
              });
            }}
          >
            Save
          </Button>
          {currentStep < steps.length - 1 && (
            <Button
              size="sm"
              className="gap-2 bg-green-600 hover:bg-green-700"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? "Edit" : "Preview"}
            </Button>
          )}
        </div>
      </header>

      {/* Stepper */}
      {!showPreview && currentStep < steps.length - 1 && (
        <div className="border-b bg-background px-3 py-3 overflow-x-auto w-full">
          <div className="mx-auto flex items-center justify-center gap-1 md:gap-2 min-w-min">
            {steps.map((s, i) => (
              <div key={s.key} className="flex items-center">
                <button
                  onClick={() => setCurrentStep(i)}
                  className="flex flex-col items-center gap-1"
                >
                  <div
                    className={`flex h-6 w-6 md:h-8 md:w-8 items-center justify-center rounded-full text-xs md:text-sm font-semibold transition-colors ${
                      i === currentStep
                        ? "bg-primary text-primary-foreground"
                        : i < currentStep
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span
                    className={`text-xs hidden md:inline ${i === currentStep ? "font-semibold text-primary" : "text-muted-foreground"}`}
                  >
                    {s.label}
                  </span>
                </button>
                {i < steps.length - 1 && (
                  <div
                    className={`mx-0.5 md:mx-2 h-px w-4 md:w-8 lg:w-12 ${i < currentStep ? "bg-primary" : "bg-border"}`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Score Bar & Tips */}
      {!showPreview && currentStep < steps.length - 1 && (
        <div className="flex items-center justify-center border-b px-4 py-2 sm:px-6 gap-4 sm:gap-8 overflow-x-hidden w-full flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Score
            </span>
            <span className="text-sm font-bold text-primary">
              {completionScore()}%
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-xs"
            onClick={() => setShowTipsModal(true)}
          >
            <Lightbulb className="h-3 w-3" /> Tips
          </Button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden pb-24">
        {showPreview ? (
          renderPreviewContent()
        ) : (
          <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 w-full">
            {currentStep < steps.length - 1 && (
              <>
                <div className="text-center">
                  <p className="text-sm font-bold uppercase tracking-wider text-primary">
                    Step {currentStep + 1} of {steps.length}
                  </p>
                  <h2 className="mt-1 text-2xl font-serif font-bold text-foreground">
                    {steps[currentStep].label === "Info"
                      ? "Personal Information"
                      : steps[currentStep].label}
                  </h2>
                  <p className="mt-1 text-muted-foreground">
                    {steps[currentStep].key === "info" &&
                      `This is the header of your ${getTitle(type)} – make sure your details are accurate and professional.`}
                    {steps[currentStep].key === "experience" &&
                      "Add your work experience, starting with the most recent."}
                    {steps[currentStep].key === "education" &&
                      "Add your educational background and certifications."}
                    {steps[currentStep].key === "skills" &&
                      "List the skills that make you stand out."}
                    {steps[currentStep].key === "recipient" &&
                      "Who is this cover letter addressed to?"}
                    {steps[currentStep].key === "content" &&
                      "Write the main body of your cover letter."}
                    {steps[currentStep].key === "projects" &&
                      "Showcase your best work and projects."}
                    {steps[currentStep].key === "about" &&
                      "Tell people about yourself."}
                  </p>
                </div>
              </>
            )}
            <div className="mt-8">{renderCurrentStep()}</div>
          </div>
        )}
      </main>

      {/* Bottom Nav - Hidden in Preview */}
      {!showPreview && (
        <footer className="fixed bottom-0 left-0 right-0 flex items-center justify-between border-t bg-background px-4 py-3 sm:px-6 gap-2 overflow-x-hidden flex-wrap z-20">
          <span className="text-sm text-muted-foreground">
            Step {currentStep + 1} of {steps.length}
          </span>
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
      )}

      {/* ATS Analyzer Dialog */}
      <ATSAnalyzerDialog
        open={showATSDialog}
        onOpenChange={setShowATSDialog}
        cvData={{
          info,
          experiences: experiences.filter((e) => e.title),
          skills: skills.filter(Boolean),
          educations: educations.filter((e) => e.degree),
        }}
        onApplySuggestion={handleATSSuggestion}
        onAnalyze={handleATSAnalysis}
      />

      {/* Tips Modal */}
      <Dialog open={showTipsModal} onOpenChange={setShowTipsModal}>
        <DialogContent className="w-[90%] md:max-w-md max-h-[80vh] overflow-y-auto rounded-lg">
          <DialogHeader>
            <DialogTitle>
              {stepTips[steps[currentStep]?.key || "info"]?.title || "Tips"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            {/* DOs */}
            <div>
              <h4 className="font-semibold text-green-600 flex items-center gap-2 mb-3">
                <CheckCircle className="h-4 w-4" /> Do's
              </h4>
              <ul className="space-y-2">
                {stepTips[steps[currentStep]?.key || "info"]?.dos.map(
                  (tip, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                      <span className="text-green-500 mt-0.5">✓</span>
                      {tip}
                    </li>
                  ),
                )}
              </ul>
            </div>
            {/* DON'Ts */}
            <div>
              <h4 className="font-semibold text-red-600 flex items-center gap-2 mb-3">
                <XCircle className="h-4 w-4" /> Don'ts
              </h4>
              <ul className="space-y-2">
                {stepTips[steps[currentStep]?.key || "info"]?.donts.map(
                  (tip, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                      <span className="text-red-500 mt-0.5">✗</span>
                      {tip}
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Builder;
