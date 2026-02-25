import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles, FileText, Mail, Globe, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type DocType = "cv" | "cover" | "portfolio";

interface CreateWithAIDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const docTypes: { id: DocType; label: string; desc: string; icon: React.ElementType }[] = [
  { id: "cv", label: "Resume / CV", desc: "Professional CV optimized for ATS", icon: FileText },
  { id: "cover", label: "Cover Letter", desc: "Tailored letter for a specific role", icon: Mail },
  { id: "portfolio", label: "Portfolio", desc: "Showcase your work online", icon: Globe },
];

const CreateWithAIDialog = ({ open, onOpenChange }: CreateWithAIDialogProps) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedType, setSelectedType] = useState<DocType | null>(null);
  const [form, setForm] = useState({ role: "", skills: "", experience: "", jobDescription: "", projectLinks: "" });

  const reset = () => {
    setStep(1);
    setSelectedType(null);
    setForm({ role: "", skills: "", experience: "", jobDescription: "", projectLinks: "" });
  };

  const handleSelect = (type: DocType) => {
    setSelectedType(type);
    setStep(2);
  };

  const handleGenerate = () => {
    if (!form.role.trim()) {
      toast({ title: "Please enter your role", variant: "destructive" });
      return;
    }
    toast({
      title: "AI is generating your " + docTypes.find(d => d.id === selectedType)?.label + "...",
      description: "This feature requires backend integration. Coming soon!",
    });
    onOpenChange(false);
    reset();
  };

  const handleClose = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            {step === 1 ? "Create with AI" : `New ${docTypes.find(d => d.id === selectedType)?.label}`}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "What would you like to create?"
              : "Tell us about yourself and AI will do the rest."}
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="grid gap-3 py-2">
            {docTypes.map((dt) => (
              <button
                key={dt.id}
                onClick={() => handleSelect(dt.id)}
                className="flex items-center gap-4 rounded-xl border p-4 text-left transition-all hover:border-primary hover:bg-primary/5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <dt.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">{dt.label}</div>
                  <div className="text-sm text-muted-foreground">{dt.desc}</div>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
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
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                />
              </div>
            )}

            {selectedType === "cover" && (
              <div className="space-y-2">
                <Label htmlFor="jobDescription">Job Description (paste here)</Label>
                <Textarea
                  id="jobDescription"
                  placeholder="Paste the job description you're applying for..."
                  rows={4}
                  value={form.jobDescription}
                  onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
                />
              </div>
            )}

            {selectedType === "portfolio" && (
              <div className="space-y-2">
                <Label htmlFor="projectLinks">Project Links or Descriptions</Label>
                <Textarea
                  id="projectLinks"
                  placeholder="List your projects, GitHub repos, or describe your work..."
                  rows={4}
                  value={form.projectLinks}
                  onChange={(e) => setForm({ ...form, projectLinks: e.target.value })}
                />
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setStep(1)} className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button className="flex-1 gap-2" onClick={handleGenerate}>
                <Sparkles className="h-4 w-4" /> Generate with AI
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateWithAIDialog;
