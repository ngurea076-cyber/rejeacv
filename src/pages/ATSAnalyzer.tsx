import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import {
  Upload,
  FileText,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  ArrowLeft,
  Loader2,
  Target,
  TrendingUp,
  Award,
  Lightbulb,
  Check,
  AlertCircle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface AnalysisResult {
  overallScore: number;
  sections: {
    keywordMatch: {
      score: number;
      feedback: string;
      matchedKeywords: string[];
      missingKeywords: string[];
    };
    formatting: { score: number; feedback: string; issues: string[] };
    experience: { score: number; feedback: string; suggestions: string[] };
    skills: { score: number; feedback: string; suggestions: string[] };
    education: { score: number; feedback: string };
    summary: { score: number; feedback: string; suggestedSummary: string };
  };
  topRecommendations: string[];
  strengths: string[];
  improvementAreas: string[];
}

const getScoreColor = (score: number) => {
  if (score >= 80) return "text-primary";
  if (score >= 60) return "text-yellow-600";
  return "text-destructive";
};

const getScoreIcon = (score: number) => {
  if (score >= 80) return <CheckCircle2 className="h-5 w-5 text-primary" />;
  if (score >= 60) return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
  return <XCircle className="h-5 w-5 text-destructive" />;
};

const getScoreBg = (score: number) => {
  if (score >= 80) return "bg-primary/10";
  if (score >= 60) return "bg-yellow-50";
  return "bg-destructive/10";
};

const ATSAnalyzer = () => {
  const [cvText, setCvText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === "text/plain") {
      const text = await file.text();
      setCvText(text);
      toast({ title: "CV loaded successfully!" });
    } else if (file.type === "application/pdf") {
      toast({
        title: "PDF detected",
        description:
          "Please paste your CV text content for now. PDF parsing coming soon!",
      });
    } else {
      toast({
        title: "Unsupported format",
        description: "Please use .txt or paste your CV text.",
        variant: "destructive",
      });
    }
  };

  const handleAnalyze = async () => {
    if (!cvText.trim()) {
      toast({ title: "Please add your CV content", variant: "destructive" });
      return;
    }
    if (!jobDescription.trim()) {
      toast({
        title: "Please paste the job description",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-cv", {
        body: { cvText: cvText.trim(), jobDescription: jobDescription.trim() },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setResult(data);
      toast({ title: "Analysis complete!" });
    } catch (err: unknown) {
      console.error("Analysis error:", err);
      const message = err instanceof Error ? err.message : "Please try again.";
      toast({
        title: "Analysis failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const sectionLabels: Record<
    string,
    { label: string; icon: React.ReactNode }
  > = {
    keywordMatch: {
      label: "Keyword Match",
      icon: <Target className="h-4 w-4" />,
    },
    formatting: {
      label: "Formatting & Structure",
      icon: <FileText className="h-4 w-4" />,
    },
    experience: {
      label: "Experience Relevance",
      icon: <TrendingUp className="h-4 w-4" />,
    },
    skills: { label: "Skills Alignment", icon: <Award className="h-4 w-4" /> },
    education: { label: "Education", icon: <Award className="h-4 w-4" /> },
    summary: {
      label: "Professional Summary",
      icon: <Lightbulb className="h-4 w-4" />,
    },
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background px-4 py-3 sm:px-6">
        <Link to="/" className="text-xl font-serif font-bold text-foreground">
          Career<span className="text-primary">AI</span>
        </Link>
        <Link to="/dashboard">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Button>
        </Link>
      </header>

      <div className="container max-w-5xl py-10">
        <div className="text-center mb-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <Search className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground">
            ATS Score Analyzer
          </h1>
          <p className="mt-2 text-muted-foreground max-w-lg mx-auto">
            Upload your CV and paste the job description. Our AI will analyze
            how well your CV matches and give you actionable recommendations.
          </p>
        </div>

        {!result ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* CV Input */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-bold uppercase tracking-wider text-foreground">
                  Your CV / Resume
                </Label>
                <label className="flex cursor-pointer items-center gap-1 text-sm font-medium text-primary hover:underline">
                  <Upload className="h-4 w-4" /> Upload .txt
                  <input
                    type="file"
                    accept=".txt"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
              <Textarea
                placeholder="Paste your CV/resume text here, or upload a .txt file above..."
                rows={16}
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                {cvText.length} characters
              </p>
            </div>

            {/* Job Description Input */}
            <div className="space-y-4">
              <Label className="text-sm font-bold uppercase tracking-wider text-foreground">
                Job Description
              </Label>
              <Textarea
                placeholder="Paste the full job description here — include requirements, responsibilities, qualifications..."
                rows={16}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                {jobDescription.length} characters
              </p>
            </div>

            {/* Analyze Button */}
            <div className="lg:col-span-2 flex justify-center pt-2">
              <Button
                size="lg"
                className="gap-2 px-10"
                onClick={handleAnalyze}
                disabled={
                  isAnalyzing || !cvText.trim() || !jobDescription.trim()
                }
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Analyze My CV
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Overall Score */}
            <div className="text-center rounded-2xl border p-8">
              <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Overall ATS Score
              </p>
              <p
                className={`text-6xl font-bold font-serif ${getScoreColor(result.overallScore)}`}
              >
                {result.overallScore}%
              </p>
              <div className="mt-4 mx-auto max-w-md">
                <Progress value={result.overallScore} className="h-3" />
              </div>
              <p className="mt-3 text-muted-foreground">
                {result.overallScore >= 80
                  ? "Great match! Your CV is well-optimized for this role."
                  : result.overallScore >= 60
                    ? "Good start, but there's room for improvement."
                    : "Needs work — follow the recommendations below to boost your score."}
              </p>
            </div>

            {/* Top Recommendations */}
            <div className="rounded-2xl border bg-primary/5 p-6">
              <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground mb-4">
                <Lightbulb className="h-5 w-5 text-primary" /> Top
                Recommendations
              </h3>
              <ul className="space-y-3">
                {result.topRecommendations.map((rec, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="text-foreground">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border p-5">
                <h4 className="flex items-center gap-2 font-semibold text-foreground mb-3">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Strengths
                </h4>
                <ul className="space-y-2">
                  {result.strengths.map((s, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex gap-2"
                    >
                      <Check className="h-4 w-4 text-primary flex-shrink-0" />{" "}
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border p-5">
                <h4 className="flex items-center gap-2 font-semibold text-foreground mb-3">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" /> Areas to
                  Improve
                </h4>
                <ul className="space-y-2">
                  {result.improvementAreas.map((a, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex gap-2"
                    >
                      <AlertCircle className="h-4 w-4 text-yellow-600 flex-shrink-0" />{" "}
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Section Scores */}
            <div className="space-y-4">
              <h3 className="font-serif text-lg font-bold text-foreground">
                Detailed Breakdown
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(result.sections).map(([key, section]) => (
                  <div
                    key={key}
                    className={`rounded-xl border p-5 ${getScoreBg(section.score)}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {sectionLabels[key]?.icon}
                        <h4 className="font-semibold text-foreground text-sm">
                          {sectionLabels[key]?.label}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1">
                        {getScoreIcon(section.score)}
                        <span
                          className={`font-bold text-sm ${getScoreColor(section.score)}`}
                        >
                          {section.score}%
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {section.feedback}
                    </p>

                    {/* Keywords */}
                    {"matchedKeywords" in section &&
                      section.matchedKeywords?.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-semibold text-foreground mb-1">
                            Matched:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {section.matchedKeywords.map((kw, i) => (
                              <span
                                key={i}
                                className="rounded-full bg-primary/20 px-2 py-0.5 text-xs text-primary font-medium"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    {"missingKeywords" in section &&
                      section.missingKeywords?.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-semibold text-foreground mb-1">
                            Missing:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {section.missingKeywords.map((kw, i) => (
                              <span
                                key={i}
                                className="rounded-full bg-destructive/20 px-2 py-0.5 text-xs text-destructive font-medium"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Suggestions */}
                    {"suggestions" in section &&
                      section.suggestions?.length > 0 && (
                        <ul className="mt-3 space-y-1">
                          {section.suggestions.map((s, i) => (
                            <li
                              key={i}
                              className="text-xs text-muted-foreground"
                            >
                              • {s}
                            </li>
                          ))}
                        </ul>
                      )}

                    {/* Suggested Summary */}
                    {"suggestedSummary" in section &&
                      section.suggestedSummary && (
                        <div className="mt-3 rounded-lg bg-background p-3 text-xs text-foreground border">
                          <p className="font-semibold mb-1">
                            Suggested Summary:
                          </p>
                          <p className="italic">{section.suggestedSummary}</p>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Button
                onClick={() => setResult(null)}
                variant="outline"
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" /> Analyze Another
              </Button>
              <Link to="/builder?type=cv">
                <Button className="gap-2 w-full sm:w-auto">
                  <Sparkles className="h-4 w-4" /> Build Optimized CV
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ATSAnalyzer;
