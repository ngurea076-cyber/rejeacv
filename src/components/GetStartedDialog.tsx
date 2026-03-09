import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, Mail, Globe, Search, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface GetStartedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const options = [
  {
    id: "cv",
    label: "Resume / CV",
    desc: "Create a professional resume",
    icon: FileText,
    href: "/templates",
    color: "bg-green-100 text-green-600",
  },
  {
    id: "cover",
    label: "Cover Letter",
    desc: "Write a compelling cover letter",
    icon: Mail,
    href: "/templates?type=cover",
    color: "bg-green-100 text-green-600",
  },
  {
    id: "portfolio",
    label: "Portfolio",
    desc: "Build an online portfolio",
    icon: Globe,
    href: "/templates?type=portfolio",
    color: "bg-green-100 text-green-600",
  },
  {
    id: "ats",
    label: "ATS Analyzer",
    desc: "Check your CV for ATS compatibility",
    icon: Search,
    href: "/ats",
    color: "bg-green-100 text-green-600",
  },
];

const GetStartedDialog = ({ open, onOpenChange }: GetStartedDialogProps) => {
  const navigate = useNavigate();

  const handleSelect = (option: (typeof options)[0]) => {
    onOpenChange(false);
    navigate(option.href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg w-[90%] rounded-2xl p-0 overflow-hidden">
        <div className="p-6 pb-4">
          <h2 className="text-xl font-semibold text-center mb-1">
            What would you like to create?
          </h2>
          <p className="text-sm text-muted-foreground text-center">
            Choose an option to get started
          </p>
        </div>

        <div className="flex flex-col gap-2 px-6 pb-6">
          {options.map((option) => (
            <button
              key={option.id}
              onClick={() => handleSelect(option)}
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-green-500 hover:bg-green-50 transition-all group"
            >
              <div className={`p-3 rounded-full ${option.color}`}>
                <option.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-gray-900">{option.label}</p>
                <p className="text-xs text-gray-500">{option.desc}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all" />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GetStartedDialog;
