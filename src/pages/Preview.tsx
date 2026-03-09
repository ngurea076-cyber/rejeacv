import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft } from "lucide-react";

type BuilderType = "cv" | "cover" | "portfolio";

interface ExperienceEntry {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface EducationEntry {
  id: string;
  degree: string;
  school: string;
  year: string;
  description: string;
}

interface ProjectEntry {
  id: string;
  name: string;
  url: string;
  description: string;
}

const Preview = () => {
  const [searchParams] = useSearchParams();
  const type = (searchParams.get("type") as BuilderType) || "cv";

  // Get data from localStorage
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

  const [experiences, setExperiences] = useState<ExperienceEntry[]>([]);
  const [educations, setEducations] = useState<EducationEntry[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [projects, setProjects] = useState<ProjectEntry[]>([]);
  const [aboutMe, setAboutMe] = useState({
    bio: "",
    interests: "",
    contact: "",
  });

  useEffect(() => {
    const savedInfo = localStorage.getItem("cv_info");
    const savedExperiences = localStorage.getItem("cv_experiences");
    const savedEducations = localStorage.getItem("cv_educations");
    const savedSkills = localStorage.getItem("cv_skills");
    const savedProjects = localStorage.getItem("cv_projects");
    const savedAboutMe = localStorage.getItem("cv_aboutMe");

    if (savedInfo) setInfo(JSON.parse(savedInfo));
    if (savedExperiences) setExperiences(JSON.parse(savedExperiences));
    if (savedEducations) setEducations(JSON.parse(savedEducations));
    if (savedSkills) setSkills(JSON.parse(savedSkills));
    if (savedProjects) setProjects(JSON.parse(savedProjects));
    if (savedAboutMe) setAboutMe(JSON.parse(savedAboutMe));
  }, []);

  const handleDownload = () => {
    // Simple PDF download simulation
    const content = `
${info.firstName} ${info.lastName}
${info.title}

Email: ${info.email} | Phone: ${info.phone} | Location: ${info.city}
${info.linkedin ? `LinkedIn: ${info.linkedin}` : ""}

${info.summary ? `Summary: ${info.summary}` : ""}

Experience:
${experiences
  .map(
    (e) => `${e.title} at ${e.company} (${e.startDate} - ${e.endDate})
${e.description}`,
  )
  .join("\n\n")}

Education:
${educations.map((e) => `${e.degree} at ${e.school} (${e.year})`).join("\n\n")}

Skills:
${skills.filter(Boolean).join(", ")}
    `;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${info.firstName}_${info.lastName}_CV.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getTitle = () => {
    if (type === "cover") return "Cover Letter";
    if (type === "portfolio") return "Portfolio";
    return "CV";
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Toolbar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b bg-white px-4 py-3">
        <Link
          to="/builder"
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Editor
        </Link>
        <Button onClick={handleDownload} className="gap-2">
          <Download className="h-4 w-4" /> Download {getTitle()}
        </Button>
      </div>

      {/* Preview Content */}
      <div className="mx-auto max-w-3xl p-8">
        <div className="bg-white shadow-lg p-8 min-h-[297mm]">
          {type === "cv" && (
            <>
              {/* Header */}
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

              {/* Summary */}
              {info.summary && (
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-2">
                    Summary
                  </h2>
                  <p className="text-gray-700">{info.summary}</p>
                </div>
              )}

              {/* Experience */}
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

              {/* Education */}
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

              {/* Skills */}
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

          {type === "cover" && (
            <div className="space-y-4">
              <p className="text-gray-900">
                {info.summary || "Cover Letter Content"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Preview;
