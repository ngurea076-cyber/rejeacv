import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

type DocType = "cv" | "cover" | "portfolio";

interface CreateWithAIDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: DocType;
}

const typeLabels: Record<DocType, string> = {
  cv: "Resume / CV",
  cover: "Cover Letter",
  portfolio: "Portfolio",
};

const CreateWithAIDialog = ({
  open,
  onOpenChange,
  defaultType = "cv",
}: CreateWithAIDialogProps) => {
  const [selectedType, setSelectedType] = useState<DocType>(defaultType);
  const [form, setForm] = useState({
    role: "",
    skills: "",
    experience: "",
    jobDescription: "",
    projectLinks: "",
  });
  const navigate = useNavigate();

  // When dialog opens, set the type based on defaultType prop
  useEffect(() => {
    if (open) {
      setSelectedType(defaultType);
    }
  }, [open, defaultType]);

  const reset = () => {
    setForm({
      role: "",
      skills: "",
      experience: "",
      jobDescription: "",
      projectLinks: "",
    });
  };

  const handleGenerate = () => {
    if (!form.role.trim()) {
      toast({ title: "Please enter your role", variant: "destructive" });
      return;
    }
    // Navigate to builder with the form data
    const typeParam =
      selectedType === "cv"
        ? "resume"
        : selectedType === "cover"
          ? "cover"
          : "portfolio";
    const params = new URLSearchParams({
      type: typeParam,
      role: form.role,
      skills: form.skills,
      experience: form.experience,
      jobDescription: form.jobDescription,
      projectLinks: form.projectLinks,
    });
    navigate(`/builder?${params.toString()}`);
    onOpenChange(false);
    reset();
  };

  const handleClose = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg w-[90%] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            New {typeLabels[selectedType]}
          </DialogTitle>
          <DialogDescription>
            Tell us about yourself and AI will do the rest.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="role">Professional Title / Target Role *</Label>
            <Input
              id="role"
              placeholder="e.g. Senior Software Developer"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills">Key Skills</Label>
            <Input
              id="skills"
              placeholder="e.g. React, Node.js, Python, Leadership"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
            />
          </div>

          {selectedType === "cv" && (
            <div className="space-y-2">
              <Label htmlFor="experience">Years of Experience</Label>
              <Input
                id="experience"
                placeholder="e.g. 5 years"
                value={form.experience}
                onChange={(e) =>
                  setForm({ ...form, experience: e.target.value })
                }
              />
            </div>
          )}

          {selectedType === "cover" && (
            <div className="space-y-2">
              <Label htmlFor="jobDescription">
                Job Description (paste here)
              </Label>
              <Textarea
                id="jobDescription"
                placeholder="Paste the job description you're applying for..."
                rows={4}
                value={form.jobDescription}
                onChange={(e) =>
                  setForm({ ...form, jobDescription: e.target.value })
                }
              />
            </div>
          )}

          {selectedType === "portfolio" && (
            <div className="space-y-2">
              <Label htmlFor="projectLinks">
                Project Links or Descriptions
              </Label>
              <Textarea
                id="projectLinks"
                placeholder="List your projects, GitHub repos, or describe your work..."
                rows={4}
                value={form.projectLinks}
                onChange={(e) =>
                  setForm({ ...form, projectLinks: e.target.value })
                }
              />
            </div>
          )}

          <div className="flex gap-3 pt-2 justify-end">
            <Button className="gap-2" onClick={handleGenerate}>
              <Sparkles className="h-4 w-4" /> Generate
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateWithAIDialog;
