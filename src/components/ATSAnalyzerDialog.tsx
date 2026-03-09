import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FileSearch,
  CheckCircle,
  XCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ATSSuggestion {
  id: string;
  type: "add" | "improve" | "remove" | "match";
  title: string;
  description: string;
  currentValue?: string;
  suggestedValue?: string;
}

interface ATSAnalyzerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cvData: {
    info: {
      firstName: string;
      lastName: string;
      title: string;
      summary: string;
      email: string;
    };
    experiences: Array<{
      title: string;
      company: string;
      description: string;
    }>;
    skills: string[];
    educations: Array<{
      degree: string;
      school: string;
    }>;
  };
  onApplySuggestion: (suggestion: ATSSuggestion) => void;
  onAnalyze?: (jobDescription: string) => void;
}

const ATSAnalyzerDialog = ({
  open,
  onOpenChange,
  cvData,
  onApplySuggestion,
  onAnalyze,
}: ATSAnalyzerDialogProps) => {
  const [jobDescription, setJobDescription] = useState("");

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setJobDescription("");
    }
  }, [open]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [atsScore, setAtsScore] = useState(0);
  const [suggestions, setSuggestions] = useState<ATSSuggestion[]>([]);

  const analyzeCV = () => {
    setIsAnalyzing(true);

    // Simulate analysis
    setTimeout(() => {
      const newSuggestions: ATSSuggestion[] = [];
      let score = 0;

      if (jobDescription.trim()) {
        // Analysis with job description
        const jobLower = jobDescription.toLowerCase();
        const cvText = [
          cvData.info.title,
          cvData.info.summary,
          ...cvData.experiences.map((e) => `${e.title} ${e.description}`),
          ...cvData.skills,
          ...cvData.educations.map((e) => `${e.degree} ${e.school}`),
        ]
          .join(" ")
          .toLowerCase();

        // Extract keywords from job description
        const jobKeywords = jobLower.match(/\b\w{4,}\b/g) || [];
        const uniqueKeywords = [...new Set(jobKeywords)];

        // Match keywords
        let matches = 0;
        const matchedSkills: string[] = [];
        const missingSkills: string[] = [];

        uniqueKeywords.forEach((keyword) => {
          if (cvText.includes(keyword)) {
            matches++;
            matchedSkills.push(keyword);
          } else if (
            [
              "react",
              "javascript",
              "typescript",
              "python",
              "java",
              "node",
              "sql",
              "html",
              "css",
              "aws",
              "docker",
              "kubernetes",
              "agile",
              "scrum",
              "leadership",
              "communication",
              "problem-solving",
              "teamwork",
            ].some((k) => keyword.includes(k))
          ) {
            missingSkills.push(keyword);
          }
        });

        // Calculate score
        score = Math.min(
          100,
          Math.round((matches / uniqueKeywords.length) * 100 * 2) + 40,
        );

        // Generate suggestions based on job match
        if (missingSkills.length > 0) {
          newSuggestions.push({
            id: "1",
            type: "add",
            title: "Add Missing Keywords",
            description: `Consider adding these skills found in the job description: ${missingSkills.slice(0, 5).join(", ")}`,
          });
        }

        // Check title match
        if (
          cvData.info.title &&
          !jobLower.includes(cvData.info.title.toLowerCase())
        ) {
          newSuggestions.push({
            id: "title",
            type: "match",
            title: "Update Job Title",
            description:
              "Consider updating your job title to better match the position.",
            currentValue: cvData.info.title,
          });
        }
      } else {
        // General analysis without job description - check CV completeness
        const completenessFactors = [
          cvData.info.firstName && cvData.info.lastName,
          cvData.info.title,
          cvData.info.email,
          cvData.skills.length > 0,
          cvData.experiences.length > 0,
          cvData.educations.length > 0,
        ].filter(Boolean).length;

        score = Math.round((completenessFactors / 6) * 100);
      }

      // Common suggestions (always check regardless of job description)

      // Check summary
      if (!cvData.info.summary) {
        newSuggestions.push({
          id: "2",
          type: "improve",
          title: "Add Professional Summary",
          description:
            "Add a professional summary to highlight your key qualifications.",
        });
      } else if (cvData.info.summary.length < 50) {
        newSuggestions.push({
          id: "3",
          type: "improve",
          title: "Enhance Your Summary",
          description:
            "Your summary is quite short. Consider expanding it to better showcase your experience.",
          currentValue: cvData.info.summary,
        });
      }

      // Check experience descriptions
      cvData.experiences.forEach((exp, i) => {
        if (exp.description && exp.description.length < 50) {
          newSuggestions.push({
            id: `exp-${i}`,
            type: "improve",
            title: `Improve Experience ${i + 1} Description`,
            description: `Add more details about your achievements and responsibilities at ${exp.company}.`,
            currentValue: exp.description,
          });
        }
      });

      // Check for quantified achievements
      const hasQuantified = cvData.experiences.some(
        (exp) =>
          exp.description &&
          /\d+%|\d+\s*(year|month|staff|client|project|percent|increase|reduce)/i.test(
            exp.description,
          ),
      );
      if (!hasQuantified && cvData.experiences.length > 0) {
        newSuggestions.push({
          id: "quant",
          type: "improve",
          title: "Add Quantified Achievements",
          description:
            "Include numbers and metrics in your experience descriptions (e.g., 'Increased sales by 25%').",
        });
      }

      // Check skills
      if (cvData.skills.length === 0) {
        newSuggestions.push({
          id: "skills",
          type: "add",
          title: "Add Your Skills",
          description:
            "Add relevant skills to make your CV more discoverable by ATS systems.",
        });
      }

      // Check education
      if (cvData.educations.length === 0) {
        newSuggestions.push({
          id: "edu",
          type: "add",
          title: "Add Education",
          description: "Add your educational background to strengthen your CV.",
        });
      }

      setAtsScore(score);
      setSuggestions(newSuggestions);
      setIsAnalyzing(false);
      setShowResults(true);
    }, 1500);
  };

  const handleApplySuggestion = (suggestion: ATSSuggestion) => {
    onApplySuggestion(suggestion);
    toast({
      title: "Suggestion Applied",
      description: suggestion.description,
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (jobDescription.trim()) {
      if (score >= 80) return "Excellent Match";
      if (score >= 60) return "Good Match";
      if (score >= 40) return "Needs Improvement";
      return "Poor Match";
    } else {
      if (score >= 80) return "Very Complete";
      if (score >= 60) return "Good Progress";
      if (score >= 40) return "Needs Work";
      return "Just Started";
    }
  };

  const resetAnalysis = () => {
    setJobDescription("");
    setShowResults(false);
    setAtsScore(0);
    setSuggestions([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90%] max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSearch className="h-5 w-5 text-primary" />
            ATS Analyzer
          </DialogTitle>
          <DialogDescription>
            Analyze your CV for ATS optimization. Optionally paste a job
            description for targeted feedback.
          </DialogDescription>
        </DialogHeader>

        {!showResults ? (
          <>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="job-desc">
                  Job Description{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <Textarea
                  id="job-desc"
                  placeholder="Paste a job description here for targeted analysis, or leave empty for general CV feedback..."
                  rows={8}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="resize-none"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Tip: Including a job description will provide more targeted
                suggestions for that specific role.
              </p>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              {onAnalyze ? (
                <Button
                  onClick={() => onAnalyze(jobDescription)}
                  className="gap-2"
                >
                  <Sparkles className="h-4 w-4" /> Analyze CV
                </Button>
              ) : (
                <Button
                  onClick={analyzeCV}
                  disabled={isAnalyzing}
                  className="gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Analyze CV
                    </>
                  )}
                </Button>
              )}
            </DialogFooter>
          </>
        ) : (
          <>
            {/* Results */}
            <div className="space-y-6 py-4">
              {/* Score Section */}
              <div className="text-center space-y-2">
                <div className="text-5xl font-bold mb-2">{atsScore}%</div>
                <p className={`font-semibold ${getScoreColor(atsScore)}`}>
                  {getScoreLabel(atsScore)}
                </p>
                <Progress value={atsScore} className="h-2" />
                {!jobDescription.trim() && (
                  <p className="text-xs text-muted-foreground mt-2">
                    General CV completeness score
                  </p>
                )}
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="font-semibold">Suggestions to Improve:</h4>
                  {suggestions.map((suggestion) => (
                    <div
                      key={suggestion.id}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-start gap-3">
                        {suggestion.type === "add" && (
                          <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                        )}
                        {suggestion.type === "improve" && (
                          <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                        )}
                        {suggestion.type === "remove" && (
                          <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                        )}
                        {suggestion.type === "match" && (
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{suggestion.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {suggestion.description}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full gap-2 mt-2"
                        onClick={() => handleApplySuggestion(suggestion)}
                      >
                        Apply Suggestion <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                  <p className="font-medium">Great job!</p>
                  <p className="text-sm text-muted-foreground">
                    Your CV is well-optimized
                    {jobDescription.trim() ? " for this position" : ""}.
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={resetAnalysis}>
                Analyze Another Job
              </Button>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ATSAnalyzerDialog;
