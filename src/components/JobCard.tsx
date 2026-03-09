import React from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Sparkles, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface JobCardProps {
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string;
  description: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onDelete: () => void;
  onGenerateAI: () => void;
  onTitleChange: (value: string) => void;
  onCompanyChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  index: number;
}

const JobCard: React.FC<JobCardProps> = ({
  title,
  company,
  location,
  startDate,
  endDate,
  description,
  isExpanded,
  onToggleExpand,
  onDelete,
  onGenerateAI,
  onTitleChange,
  onCompanyChange,
  onLocationChange,
  onStartDateChange,
  onEndDateChange,
  onDescriptionChange,
  index,
}) => {
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Card Header - Always Visible */}
      <button
        onClick={onToggleExpand}
        className="w-full p-4 hover:bg-slate-50 transition-colors text-left flex items-center justify-between"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600">
              {index + 1}
            </div>
            <h3 className="font-semibold text-foreground text-lg">
              {title || `Experience ${index + 1}`}
            </h3>
          </div>
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span className="font-medium">{company || "Company name"}</span>
            {location && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>{location}</span>
              </>
            )}
            {(startDate || endDate) && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>
                  {startDate} {endDate ? `- ${endDate}` : ""}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <ChevronDown
            className={`h-5 w-5 text-muted-foreground transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </button>

      {/* Card Content - Expandable */}
      {isExpanded && (
        <div className="border-t bg-white p-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Job Title *
              </label>
              <input
                type="text"
                placeholder="e.g. Software Engineer"
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border border-input bg-background",
                  "text-sm placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                  "transition-colors",
                )}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Company Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Safaricom PLC"
                value={company}
                onChange={(e) => onCompanyChange(e.target.value)}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border border-input bg-background",
                  "text-sm placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                  "transition-colors",
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Location
            </label>
            <input
              type="text"
              placeholder="e.g. Nairobi, Kenya or Remote"
              value={location || ""}
              onChange={(e) => onLocationChange(e.target.value)}
              className={cn(
                "w-full px-3 py-2 rounded-lg border border-input bg-background",
                "text-sm placeholder:text-muted-foreground",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                "transition-colors",
              )}
            />
          </div>

          <div className="grid gap-2 grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Start Date
              </label>
              <input
                type="text"
                placeholder="e.g. Jan 2022"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border border-input bg-background",
                  "text-sm placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                  "transition-colors",
                )}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                End Date
              </label>
              <input
                type="text"
                placeholder="e.g. Present"
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border border-input bg-background",
                  "text-sm placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                  "transition-colors",
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Key Responsibilities & Achievements
              </label>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1 bg-green-600 hover:bg-green-700 text-white"
                onClick={onGenerateAI}
              >
                <Sparkles className="h-3 w-3" /> Generate with AI
              </Button>
            </div>
            <textarea
              placeholder="Describe your responsibilities, achievements, impact..."
              rows={3}
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className={cn(
                "w-full px-3 py-2 rounded-lg border border-input bg-background",
                "text-sm placeholder:text-muted-foreground",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                "transition-colors resize-none",
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default JobCard;
