import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  MessageSquare,
  Image,
  DollarSign,
  Settings,
  Menu,
  Plus,
  Edit,
  Trash2,
  Download,
  Eye,
  Users,
  TrendingUp,
  CreditCard,
  FileCheck,
  ChevronDown,
  Bell,
  Search,
  LogOut,
  Home,
  Palette,
  Type,
  Star,
  X,
  Copy,
  Camera,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type {
  Template,
  Testimonial,
  Banner,
  Pricing,
} from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";

// Analytics data - will be computed from database
const analyticsData = {
  totalUsers: 12458,
  totalRevenue: 458920,
  totalCVs: 8934,
  totalPortfolios: 2341,
  monthlyGrowth: 12.5,
  revenueGrowth: 8.3,
  recentActivity: [
    {
      id: 1,
      user: "John Doe",
      action: "Created CV",
      time: "2 min ago",
      type: "cv",
    },
    {
      id: 2,
      user: "Sarah Smith",
      action: "Purchased Portfolio",
      time: "15 min ago",
      type: "purchase",
    },
    {
      id: 3,
      user: "Mike Johnson",
      action: "Downloaded Template",
      time: "1 hour ago",
      type: "download",
    },
    {
      id: 4,
      user: "Emily Brown",
      action: "Created Cover Letter",
      time: "2 hours ago",
      type: "cover",
    },
    {
      id: 5,
      user: "David Wilson",
      action: "Upgraded Plan",
      time: "3 hours ago",
      type: "upgrade",
    },
  ],
  revenueByMonth: [
    { month: "Jan", revenue: 32000 },
    { month: "Feb", revenue: 38000 },
    { month: "Mar", revenue: 41000 },
    { month: "Apr", revenue: 35000 },
    { month: "May", revenue: 48000 },
    { month: "Jun", revenue: 52000 },
  ],
  topTemplates: [
    { name: "Executive Pro", sales: 1234, revenue: 61700 },
    { name: "Modern Minimal", sales: 987, revenue: 39500 },
    { name: "Creative Portfolio", sales: 756, revenue: 37800 },
    { name: "Classic Blue", sales: 654, revenue: 26160 },
    { name: "Tech Resume", sales: 543, revenue: 21720 },
  ],
};

// Sidebar menu items
const menuItems = [
  { title: "Overview", icon: LayoutDashboard, value: "overview" },
  { title: "Templates", icon: FileText, value: "templates" },
  { title: "Builder", icon: Palette, value: "builder" },
  { title: "Reports", icon: BarChart3, value: "reports" },
  { title: "Testimonials", icon: MessageSquare, value: "testimonials" },
  { title: "Banners", icon: Image, value: "banners" },
  { title: "Pricing", icon: DollarSign, value: "pricing" },
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [pricing, setPricing] = useState<{
    cv: number;
    portfolio: number;
  }>({
    cv: 100,
    portfolio: 200,
  });
  const [loading, setLoading] = useState(true);
  const [templateFilter, setTemplateFilter] = useState<
    "all" | "resume" | "portfolio" | "coverletter"
  >("all");

  // Fetch data from Supabase
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [templatesRes, testimonialsRes, bannersRes, pricingRes] =
          await Promise.all([
            supabase.from("templates").select("*"),
            supabase.from("testimonials").select("*"),
            supabase.from("banners").select("*"),
            supabase.from("pricing").select("*"),
          ]);

        if (templatesRes.data) setTemplates(templatesRes.data);
        if (testimonialsRes.data) setTestimonials(testimonialsRes.data);
        if (bannersRes.data) setBanners(bannersRes.data);
        if (pricingRes.data && pricingRes.data.length > 0) {
          // Transform pricing array to object with cv and portfolio keys (cover is free)
          const pricingObj = { cv: 100, portfolio: 200 };
          pricingRes.data.forEach((p: any) => {
            if (p.category === "cv") {
              pricingObj.cv = Number(p.basic);
            } else if (p.category === "portfolio") {
              pricingObj.portfolio = Number(p.basic);
            }
          });
          setPricing(pricingObj);
        } else {
          // Set default prices if no data in database
          setPricing({ cv: 100, portfolio: 200 });
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Dialog states
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [testimonialDialogOpen, setTestimonialDialogOpen] = useState(false);
  const [bannerDialogOpen, setBannerDialogOpen] = useState(false);
  const [pricingDialogOpen, setPricingDialogOpen] = useState(false);

  // Form states
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [editingTestimonial, setEditingTestimonial] =
    useState<Testimonial | null>(null);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const [newTemplate, setNewTemplate] = useState({
    name: "",
    category: "resume" as "resume" | "portfolio" | "coverletter",
    subcategory: "modern" as "ats" | "modern" | "simple" | "creative",
    image: "template-executive.jpg",
    description: "",
    templateCode: "",
    status: "active",
  });
  const [newTestimonial, setNewTestimonial] = useState({
    name: "",
    role: "",
    company: "",
    content: "",
    featured: false,
  });
  const [newBanner, setNewBanner] = useState({
    title: "",
    description: "",
    link: "",
    image: "",
    active: true,
    condition: "everyone" as "first_order" | "everyone" | "third_order",
    button_name: "",
    offer_price: 0,
  });

  // Template handlers
  const handleSaveTemplate = async () => {
    try {
      const templateData = {
        name: newTemplate.name,
        category: newTemplate.category,
        subcategory:
          newTemplate.category === "resume" ? newTemplate.subcategory : null,
        image: newTemplate.image || "template-executive.jpg",
        description: newTemplate.description,
        template_code: newTemplate.templateCode,
        status: newTemplate.status as "active" | "inactive",
      };

      if (editingTemplate) {
        // Update existing template
        const { error } = await (
          supabase.from("templates").update({
            ...templateData,
            updated_at: new Date().toISOString(),
          }) as any
        ).eq("id", editingTemplate.id);

        if (error) throw error;

        setTemplates(
          templates.map((t) =>
            t.id === editingTemplate.id
              ? {
                  ...t,
                  name: newTemplate.name,
                  category: newTemplate.category,
                  subcategory:
                    newTemplate.category === "resume"
                      ? newTemplate.subcategory
                      : null,
                  image: newTemplate.image,
                  description: newTemplate.description,
                  template_code: newTemplate.templateCode,
                  status: newTemplate.status as "active" | "inactive",
                }
              : t,
          ),
        );
      } else {
        // Create new template
        const { data, error } = await supabase
          .from("templates")
          .insert({
            ...templateData,
            price: 0,
            downloads: 0,
            rating: 0,
          })
          .select()
          .single();

        if (error) throw error;

        if (data) {
          setTemplates([...templates, data as Template]);
        }
      }
      setTemplateDialogOpen(false);
      setEditingTemplate(null);
      setNewTemplate({
        name: "",
        category: "resume",
        subcategory: "modern",
        image: "template-executive.jpg",
        description: "",
        templateCode: "",
        status: "active",
      });
    } catch (error) {
      console.error("Error saving template:", error);
    }
  };

  const handleDeleteTemplate = async (id: number) => {
    try {
      const { error } = await supabase.from("templates").delete().eq("id", id);

      if (error) throw error;

      setTemplates(templates.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Error deleting template:", error);
    }
  };

  // Testimonial handlers
  const handleSaveTestimonial = async () => {
    try {
      // Validate required fields
      if (!newTestimonial.name.trim()) {
        alert("Please enter a name");
        return;
      }

      // Generate avatar from name initials
      const nameParts = newTestimonial.name.trim().split(/\s+/);
      const avatar =
        nameParts.length > 0
          ? nameParts
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
          : "?";

      const testimonialPayload = {
        name: newTestimonial.name.trim(),
        role: newTestimonial.role?.trim() || null,
        company: newTestimonial.company?.trim() || null,
        content: newTestimonial.content?.trim() || null,
        featured: newTestimonial.featured,
        rating: 5,
        avatar: avatar,
      };

      if (editingTestimonial) {
        // Update existing testimonial
        const { error } = await supabase
          .from("testimonials")
          .update({
            ...testimonialPayload,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingTestimonial.id);

        if (error) {
          console.error("Update error:", error);
          alert(`Error updating testimonial: ${error.message}`);
          return;
        }

        // Update local state
        setTestimonials(
          testimonials.map((t) =>
            t.id === editingTestimonial.id
              ? { ...t, ...testimonialPayload }
              : t,
          ),
        );
      } else {
        // Create new testimonial - don't use .single() to avoid errors
        const { data, error } = await supabase
          .from("testimonials")
          .insert(testimonialPayload)
          .select();

        if (error) {
          console.error("Insert error:", error);
          alert(`Error saving testimonial: ${error.message}`);
          return;
        }

        if (data && data.length > 0) {
          setTestimonials([...testimonials, data[0] as Testimonial]);
        }
      }
      setTestimonialDialogOpen(false);
      setEditingTestimonial(null);
      setNewTestimonial({
        name: "",
        role: "",
        company: "",
        content: "",
        featured: false,
      });
    } catch (error: any) {
      console.error("Error saving testimonial:", error);
      alert(`Error: ${error?.message || "Unknown error"}`);
    }
  };

  const handleDeleteTestimonial = async (id: number) => {
    try {
      const { error } = await supabase
        .from("testimonials")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setTestimonials(testimonials.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Error deleting testimonial:", error);
    }
  };

  const handleToggleFeatured = async (id: number) => {
    const testimonial = testimonials.find((t) => t.id === id);
    if (!testimonial) return;

    try {
      const { error } = await supabase
        .from("testimonials")
        .update({ featured: !testimonial.featured })
        .eq("id", id);

      if (error) throw error;

      setTestimonials(
        testimonials.map((t) =>
          t.id === id ? { ...t, featured: !t.featured } : t,
        ),
      );
    } catch (error) {
      console.error("Error toggling featured:", error);
    }
  };

  // Banner handlers
  const handleSaveBanner = async () => {
    try {
      if (editingBanner) {
        // Update existing banner
        const { error } = await supabase
          .from("banners")
          .update({
            title: newBanner.title,
            description: newBanner.description,
            link: newBanner.link,
            image: newBanner.image,
            active: newBanner.active,
            condition: newBanner.condition,
            button_name: newBanner.button_name,
            offer_price: newBanner.offer_price,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingBanner.id);

        if (error) throw error;

        setBanners(
          banners.map((b) =>
            b.id === editingBanner.id ? { ...b, ...newBanner } : b,
          ),
        );
      } else {
        // Create new banner
        const { data, error } = await supabase
          .from("banners")
          .insert({
            title: newBanner.title,
            description: newBanner.description,
            link: newBanner.link,
            active: newBanner.active,
            position: banners.length + 1,
            image: newBanner.image || "new-banner.jpg",
            condition: newBanner.condition,
            button_name: newBanner.button_name,
            offer_price: newBanner.offer_price,
          } as any)
          .select()
          .single();

        if (error) throw error;

        if (data) {
          setBanners([...banners, data as Banner]);
        }
      }
      setBannerDialogOpen(false);
      setEditingBanner(null);
      setNewBanner({
        title: "",
        description: "",
        link: "",
        image: "",
        active: true,
        condition: "everyone",
        button_name: "",
        offer_price: 0,
      });
    } catch (error) {
      console.error("Error saving banner:", error);
    }
  };

  const handleDeleteBanner = async (id: number) => {
    try {
      const { error } = await supabase.from("banners").delete().eq("id", id);

      if (error) throw error;

      setBanners(banners.filter((b) => b.id !== id));
    } catch (error) {
      console.error("Error deleting banner:", error);
    }
  };

  const handleToggleBanner = async (id: number) => {
    const banner = banners.find((b) => b.id === id);
    if (!banner) return;

    try {
      const { error } = await supabase
        .from("banners")
        .update({ active: !banner.active })
        .eq("id", id);

      if (error) throw error;

      setBanners(
        banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
      );
    } catch (error) {
      console.error("Error toggling banner:", error);
    }
  };

  // Pricing handlers
  const handleSavePricing = async () => {
    try {
      // Update CV price
      const { error: cvError } = await supabase
        .from("pricing")
        .update({
          basic: pricing.cv,
          standard: pricing.cv,
          premium: pricing.cv,
          updated_at: new Date().toISOString(),
        })
        .eq("category", "cv");

      if (cvError) {
        console.error("CV pricing error:", cvError);
        // Try to insert if update failed (no row exists)
        await supabase.from("pricing").insert({
          category: "cv",
          basic: pricing.cv,
          standard: pricing.cv,
          premium: pricing.cv,
        });
      }

      // Update Portfolio price
      const { error: portfolioError } = await supabase
        .from("pricing")
        .update({
          basic: pricing.portfolio,
          standard: pricing.portfolio,
          premium: pricing.portfolio,
          updated_at: new Date().toISOString(),
        })
        .eq("category", "portfolio");

      if (portfolioError) {
        console.error("Portfolio pricing error:", portfolioError);
        // Try to insert if update failed (no row exists)
        await supabase.from("pricing").insert({
          category: "portfolio",
          basic: pricing.portfolio,
          standard: pricing.portfolio,
          premium: pricing.portfolio,
        });
      }

      setPricingDialogOpen(false);
      alert("Prices saved successfully!");
    } catch (error) {
      console.error("Error saving pricing:", error);
      alert("Error saving prices. Please try again.");
    }
  };

  // Template Builder Component
  const TemplateBuilder = () => {
    const [builderTab, setBuilderTab] = useState<"code" | "preview">("code");
    const [copied, setCopied] = useState(false);
    const previewRef = useRef<HTMLDivElement>(null);
    const [templateCode, setTemplateCode] = useState(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Resume Template</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 800px; margin: 0 auto; padding: 40px; }
    .header { text-align: center; margin-bottom: 30px; }
    .header h1 { font-size: 28px; color: #1e40af; margin-bottom: 5px; }
    .header .title { font-size: 16px; color: #666; }
    .header .contact { font-size: 12px; color: #888; margin-top: 8px; }
    .section { margin-bottom: 25px; }
    .section-title { font-size: 14px; text-transform: uppercase; color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 5px; margin-bottom: 15px; }
    .content { font-size: 13px; }
    .job-title { font-weight: bold; }
    .company { color: #666; }
    .date { float: right; font-size: 12px; color: #888; }
    .skills { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill { background: #f3f4f6; padding: 4px 12px; border-radius: 15px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>John Doe</h1>
      <div class="title">Software Engineer</div>
      <div class="contact">john.doe@email.com | +1 234 567 890 | Nairobi, Kenya</div>
    </div>
    
    <div class="section">
      <div class="section-title">Professional Summary</div>
      <div class="content">
        Experienced software engineer with 5+ years of expertise in building scalable web applications. Passionate about clean code and innovative solutions.
      </div>
    </div>
    
    <div class="section">
      <div class="section-title">Work Experience</div>
      <div class="content">
        <div style="margin-bottom: 15px;">
          <span class="job-title">Senior Developer</span>
          <span class="date">2020 - Present</span>
          <div class="company">Tech Company Inc.</div>
          <div>Led development of key features, mentored junior developers</div>
        </div>
      </div>
    </div>
    
    <div class="section">
      <div class="section-title">Education</div>
      <div class="content">
        <div class="job-title">BSc Computer Science</div>
        <div>University of Nairobi | 2018</div>
      </div>
    </div>
    
    <div class="section">
      <div class="section-title">Skills</div>
      <div class="skills">
        <span class="skill">JavaScript</span>
        <span class="skill">React</span>
        <span class="skill">TypeScript</span>
        <span class="skill">Node.js</span>
        <span class="skill">Python</span>
      </div>
    </div>
  </div>
</body>
</html>`);
    const [selectedLayout, setSelectedLayout] = useState("classic");
    const [selectedColor, setSelectedColor] = useState("#1e40af");
    const [selectedFont, setSelectedFont] = useState("inter");

    const layouts = [
      { id: "classic", name: "Classic", preview: "text-left" },
      { id: "modern", name: "Modern", preview: "text-left border-l-4" },
      { id: "minimal", name: "Minimal", preview: "text-center" },
      { id: "creative", name: "Creative", preview: "bg-gradient" },
    ];

    const colors = [
      { id: "#1e40af", name: "Blue" },
      { id: "#059669", name: "Green" },
      { id: "#7c3aed", name: "Purple" },
      { id: "#dc2626", name: "Red" },
      { id: "#ea580c", name: "Orange" },
      { id: "#0891b2", name: "Cyan" },
      { id: "#1f2937", name: "Dark" },
      { id: "#6b7280", name: "Gray" },
    ];

    const fonts = [
      { id: "inter", name: "Inter" },
      { id: "georgia", name: "Georgia" },
      { id: "arial", name: "Arial" },
      { id: "times", name: "Times New Roman" },
      { id: "courier", name: "Courier" },
    ];

    const templateSections = [
      { id: "header", label: "Header / Contact", enabled: true },
      { id: "summary", label: "Professional Summary", enabled: true },
      { id: "experience", label: "Work Experience", enabled: true },
      { id: "education", label: "Education", enabled: true },
      { id: "skills", label: "Skills", enabled: true },
      { id: "projects", label: "Projects", enabled: false },
      { id: "certifications", label: "Certifications", enabled: false },
      { id: "languages", label: "Languages", enabled: false },
    ];

    const [enabledSections, setEnabledSections] = useState(
      templateSections.reduce(
        (acc, s) => ({ ...acc, [s.id]: s.enabled }),
        {} as Record<string, boolean>,
      ),
    );

    const toggleSection = (id: string) => {
      setEnabledSections({ ...enabledSections, [id]: !enabledSections[id] });
    };

    const handleCopyCode = () => {
      navigator.clipboard.writeText(templateCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadThumbnail = () => {
      // Create a canvas to capture the preview
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // A4 size at 96 DPI (standard screen resolution)
      const a4Width = 595;
      const a4Height = 842;

      canvas.width = a4Width;
      canvas.height = a4Height;

      // Fill with white background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, a4Width, a4Height);

      // Draw the content
      ctx.fillStyle = "#333333";
      ctx.font = "12px Arial, sans-serif";

      // Simulated template preview text
      ctx.fillStyle = selectedColor;
      ctx.font = "bold 24px Arial, sans-serif";
      ctx.fillText("John Doe", 40, 60);

      ctx.fillStyle = "#666666";
      ctx.font = "14px Arial, sans-serif";
      ctx.fillText("Software Engineer", 40, 85);

      ctx.fillStyle = "#888888";
      ctx.font = "11px Arial, sans-serif";
      ctx.fillText(
        "john.doe@email.com | +1 234 567 890 | Nairobi, Kenya",
        40,
        105,
      );

      // Section titles
      const sections = [
        { title: "PROFESSIONAL SUMMARY", y: 150 },
        { title: "WORK EXPERIENCE", y: 250 },
        { title: "EDUCATION", y: 380 },
        { title: "SKILLS", y: 480 },
      ];

      sections.forEach((section) => {
        ctx.fillStyle = selectedColor;
        ctx.font = "bold 11px Arial, sans-serif";
        ctx.fillText(section.title, 40, section.y);
        ctx.strokeStyle = selectedColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, section.y + 3);
        ctx.lineTo(200, section.y + 3);
        ctx.stroke();
      });

      // Sample content
      ctx.fillStyle = "#333333";
      ctx.font = "11px Arial, sans-serif";
      ctx.fillText(
        "Experienced software engineer with 5+ years of expertise",
        40,
        170,
      );
      ctx.fillText("in building scalable web applications.", 40, 185);

      ctx.fillText("Senior Developer", 40, 270);
      ctx.fillStyle = "#666666";
      ctx.fillText("Tech Company Inc. | 2020 - Present", 40, 288);
      ctx.fillStyle = "#333333";
      ctx.fillText(
        "Led development of key features, mentored junior developers",
        40,
        310,
      );

      ctx.fillText("BSc Computer Science", 40, 400);
      ctx.fillStyle = "#666666";
      ctx.fillText("University of Nairobi | 2018", 40, 418);

      // Skills
      const skills = ["JavaScript", "React", "TypeScript", "Node.js", "Python"];
      const skillColors = [
        "#1e40af",
        "#059669",
        "#7c3aed",
        "#dc2626",
        "#ea580c",
      ];
      let xPos = 40;
      skills.forEach((skill, index) => {
        ctx.fillStyle = skillColors[index] + "30";
        ctx.fillRect(xPos, 500, 70, 22);
        ctx.fillStyle = skillColors[index];
        ctx.font = "10px Arial, sans-serif";
        ctx.fillText(skill, xPos + 8, 514);
        xPos += 80;
      });

      // Download as PNG
      const link = document.createElement("a");
      link.download = "template-thumbnail.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    return (
      <div className="flex flex-col h-[calc(100vh-200px)] min-h-[600px] border rounded-lg overflow-hidden bg-white">
        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setBuilderTab("code")}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              builderTab === "code"
                ? "bg-white text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Type className="h-4 w-4 inline mr-2" />
            Code
          </button>
          <button
            onClick={() => setBuilderTab("preview")}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              builderTab === "preview"
                ? "bg-white text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Eye className="h-4 w-4 inline mr-2" />
            Preview
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden">
          {builderTab === "code" ? (
            <div className="h-full p-4 flex flex-col">
              <div className="flex justify-end mb-2">
                <Button
                  variant={copied ? "default" : "outline"}
                  size="sm"
                  onClick={handleCopyCode}
                >
                  <Copy className="h-4 w-4 mr-1" />
                  {copied ? "Copied!" : "Copy Code"}
                </Button>
              </div>
              <Textarea
                value={templateCode}
                onChange={(e) => setTemplateCode(e.target.value)}
                className="flex-1 font-mono text-sm"
                placeholder="Paste your template HTML/CSS code here..."
              />
            </div>
          ) : (
            <div className="h-full flex flex-col bg-gray-100">
              {/* Preview Toolbar */}
              <div className="h-12 border-b bg-white px-4 flex items-center justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadThumbnail}
                >
                  <Camera className="h-4 w-4 mr-1" /> Download Thumbnail
                </Button>
              </div>

              {/* Preview Canvas - Renders the code from Code tab */}
              <div className="flex-1 overflow-auto p-8 flex justify-center">
                <iframe
                  srcDoc={templateCode}
                  className="bg-white shadow-lg"
                  style={{
                    width: "210mm",
                    minHeight: "297mm",
                    border: "none",
                  }}
                  title="Template Preview"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const openEditTemplate = (template: Template) => {
    setEditingTemplate(template);
    setNewTemplate({
      name: template.name,
      category: template.category as "resume" | "portfolio" | "coverletter",
      subcategory: template.subcategory || "modern",
      image: template.image || "template-executive.jpg",
      description: template.description || "",
      templateCode:
        (template as any).template_code || (template as any).templateCode || "",
      status: template.status,
    });
    setTemplateDialogOpen(true);
  };

  const openEditTestimonial = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setNewTestimonial({
      name: testimonial.name,
      role: testimonial.role,
      company: testimonial.company,
      content: testimonial.content,
      featured: testimonial.featured,
    });
    setTestimonialDialogOpen(true);
  };

  const openEditBanner = (banner: Banner) => {
    setEditingBanner(banner);
    setNewBanner({
      title: banner.title,
      description: banner.description || "",
      link: banner.link || "",
      image: banner.image || "",
      active: banner.active,
      condition: (banner as any).condition || "everyone",
      button_name: (banner as any).button_name || "",
      offer_price: (banner as any).offer_price || 0,
    });
    setBannerDialogOpen(true);
  };

  // Top Banner Section
  const TopBannerSection = () => (
    <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Image className="h-5 w-5" />
            <h2 className="text-base font-semibold">Active Banner Offers</h2>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setEditingBanner(null);
              setNewBanner({
                title: "",
                description: "",
                link: "",
                image: "",
                active: true,
                condition: "everyone",
                button_name: "",
                offer_price: 0,
              });
              setBannerDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-1" /> Add Banner
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {banners
            .filter((b) => b.active)
            .map((banner) => (
              <div
                key={banner.id}
                className="bg-white/10 backdrop-blur rounded-lg p-3 flex flex-col gap-2"
              >
                {(banner as any).image && (
                  <div className="h-24 w-full rounded overflow-hidden bg-black/20">
                    <img
                      src={`/src/assets/${(banner as any).image}`}
                      alt={banner.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                      }}
                    />
                  </div>
                )}
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-sm truncate">
                      {banner.title}
                    </h3>
                    <p className="text-xs text-white/80 truncate">
                      {banner.description}
                    </p>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white hover:bg-white/20 h-8 w-8"
                      onClick={() => openEditBanner(banner)}
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white hover:bg-white/20 h-8 w-8"
                      onClick={() => handleToggleBanner(banner.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs mt-1">
                  <span className="bg-white/20 px-2 py-0.5 rounded">
                    {(banner as any).condition === "first_order" &&
                      "First Order"}
                    {(banner as any).condition === "everyone" && "Everyone"}
                    {(banner as any).condition === "third_order" &&
                      "Third Order"}
                  </span>
                  <span className="font-bold text-yellow-300">
                    KES {((banner as any).offer_price || 0).toLocaleString()}
                  </span>
                </div>
                {(banner as any).button_name && (
                  <Button
                    size="sm"
                    className="w-full mt-1 bg-white text-green-700 hover:bg-white/90"
                  >
                    {(banner as any).button_name}
                  </Button>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Users
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analyticsData.totalUsers.toLocaleString()}
                  </div>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingUp className="h-3 w-3 mr-1" /> +
                    {analyticsData.monthlyGrowth}% from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Revenue
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${analyticsData.totalRevenue.toLocaleString()}
                  </div>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingUp className="h-3 w-3 mr-1" /> +
                    {analyticsData.revenueGrowth}% from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    CVs Created
                  </CardTitle>
                  <FileCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analyticsData.totalCVs.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    This month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Portfolios
                  </CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analyticsData.totalPortfolios.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Total created
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity & Top Templates */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>
                    Latest user actions on the platform
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableBody>
                      {analyticsData.recentActivity.map((activity) => (
                        <TableRow key={activity.id}>
                          <TableCell className="font-medium">
                            {activity.user}
                          </TableCell>
                          <TableCell>{activity.action}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {activity.time}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                activity.type === "purchase" ||
                                activity.type === "upgrade"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {activity.type}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Templates</CardTitle>
                  <CardDescription>
                    Best selling templates by revenue
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Template</TableHead>
                        <TableHead>Sales</TableHead>
                        <TableHead>Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analyticsData.topTemplates.map((template, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">
                            {template.name}
                          </TableCell>
                          <TableCell>
                            {template.sales.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            ${template.revenue.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case "templates": {
        // Filter templates based on selected category
        const filteredTemplates =
          templateFilter === "all"
            ? templates
            : templates.filter((t) => t.category === templateFilter);

        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div className="flex gap-2">
                <Button
                  variant={templateFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTemplateFilter("all")}
                >
                  All ({templates.length})
                </Button>
                <Button
                  variant={templateFilter === "resume" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTemplateFilter("resume")}
                >
                  Resume (
                  {templates.filter((t) => t.category === "resume").length})
                </Button>
                <Button
                  variant={
                    templateFilter === "portfolio" ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => setTemplateFilter("portfolio")}
                >
                  Portfolio (
                  {templates.filter((t) => t.category === "portfolio").length})
                </Button>
                <Button
                  variant={
                    templateFilter === "coverletter" ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => setTemplateFilter("coverletter")}
                >
                  Cover Letter (
                  {templates.filter((t) => t.category === "coverletter").length}
                  )
                </Button>
              </div>
              <Button
                onClick={() => {
                  setEditingTemplate(null);
                  setNewTemplate({
                    name: "",
                    category: "resume" as
                      | "resume"
                      | "portfolio"
                      | "coverletter",
                    subcategory: "modern" as
                      | "ats"
                      | "modern"
                      | "simple"
                      | "creative",
                    image: "template-executive.jpg",
                    description: "",
                    templateCode: "",
                    status: "active",
                  });
                  setTemplateDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" /> Add Template
              </Button>
            </div>

            {/* Template Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{templates.length}</div>
                  <div className="text-sm text-muted-foreground">
                    Total Templates
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">
                    {templates.filter((t) => t.status === "active").length}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Active Templates
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">
                    {templates
                      .reduce((sum, t) => sum + (t.downloads || 0), 0)
                      .toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Downloads
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredTemplates.map((template) => (
                <Card
                  key={template.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => openEditTemplate(template)}
                >
                  <div className="aspect-[3/4] bg-muted flex items-center justify-center relative group">
                    <img
                      src={`/src/assets/${template.image}`}
                      alt={template.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        target.parentElement?.classList.add(
                          "flex",
                          "items-center",
                          "justify-center",
                        );
                        const icon = document.createElement("div");
                        icon.className = "h-12 w-12 text-muted-foreground";
                        icon.innerHTML =
                          '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>';
                        target.parentElement?.appendChild(icon);
                      }}
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button size="sm" variant="secondary">
                        <Eye className="h-4 w-4 mr-1" /> Preview
                      </Button>
                    </div>
                    <Badge
                      className="absolute top-2 right-2"
                      variant={
                        template.status === "active" ? "default" : "secondary"
                      }
                    >
                      {template.status}
                    </Badge>
                  </div>
                  <CardHeader className="pb-2 px-3">
                    <CardTitle className="text-sm">{template.name}</CardTitle>
                    <CardDescription className="flex items-center justify-between">
                      <span className="capitalize">
                        {template.category === "coverletter"
                          ? "Cover Letter"
                          : template.category}
                        {template.subcategory &&
                          template.category === "resume" && (
                            <span className="ml-1 text-xs">
                              ({template.subcategory})
                            </span>
                          )}
                      </span>
                      <span className="flex items-center gap-1 text-xs">
                        <Download className="h-3 w-3" />{" "}
                        {template.downloads || 0}
                      </span>
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>

            {filteredTemplates.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No templates found in this category.
                </p>
              </div>
            )}

            {/* Template Dialog */}
            <Dialog
              open={templateDialogOpen}
              onOpenChange={setTemplateDialogOpen}
            >
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingTemplate ? "Edit Template" : "Add New Template"}
                  </DialogTitle>
                  <DialogDescription>
                    Fill in the template details below.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Template Name</Label>
                    <Input
                      value={newTemplate.name}
                      onChange={(e) =>
                        setNewTemplate({ ...newTemplate, name: e.target.value })
                      }
                      placeholder="Enter template name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Template Type</Label>
                    <Select
                      value={newTemplate.category}
                      onValueChange={(value) =>
                        setNewTemplate({
                          ...newTemplate,
                          category: value as
                            | "resume"
                            | "portfolio"
                            | "coverletter",
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="resume">CV</SelectItem>
                        <SelectItem value="coverletter">
                          Cover Letter
                        </SelectItem>
                        <SelectItem value="portfolio">Portfolio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {newTemplate.category === "resume" && (
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select
                        value={newTemplate.subcategory}
                        onValueChange={(value) =>
                          setNewTemplate({
                            ...newTemplate,
                            subcategory: value as
                              | "ats"
                              | "modern"
                              | "simple"
                              | "creative",
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ats">ATS</SelectItem>
                          <SelectItem value="modern">Modern</SelectItem>
                          <SelectItem value="simple">Simple</SelectItem>
                          <SelectItem value="creative">Creative</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label>Thumbnail</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setNewTemplate({
                            ...newTemplate,
                            image: file.name,
                          });
                        }
                      }}
                    />
                    <Input
                      value={newTemplate.image}
                      onChange={(e) =>
                        setNewTemplate({
                          ...newTemplate,
                          image: e.target.value,
                        })
                      }
                      placeholder="Or enter image filename (e.g., template-executive.jpg)"
                    />
                  </div>
                  <Tabs defaultValue="description" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="description">Description</TabsTrigger>
                      <TabsTrigger value="code">Template Code</TabsTrigger>
                    </TabsList>
                    <TabsContent value="description">
                      <div className="space-y-2 pt-4">
                        <Label>Description</Label>
                        <Textarea
                          value={newTemplate.description}
                          onChange={(e) =>
                            setNewTemplate({
                              ...newTemplate,
                              description: e.target.value,
                            })
                          }
                          placeholder="Enter template description"
                          rows={5}
                        />
                      </div>
                    </TabsContent>
                    <TabsContent value="code">
                      <div className="space-y-2 pt-4">
                        <Label>Template Code</Label>
                        <Textarea
                          value={newTemplate.templateCode}
                          onChange={(e) =>
                            setNewTemplate({
                              ...newTemplate,
                              templateCode: e.target.value,
                            })
                          }
                          placeholder="Enter template code here..."
                          rows={10}
                          className="font-mono text-sm"
                        />
                      </div>
                    </TabsContent>
                  </Tabs>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={newTemplate.status}
                      onValueChange={(value) =>
                        setNewTemplate({ ...newTemplate, status: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setTemplateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSaveTemplate}>Save Template</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        );
      }

      case "builder":
        return <TemplateBuilder />;

      case "reports":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Reports & Analytics</h2>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" /> Export Report
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Report</CardTitle>
                  <CardDescription>Monthly revenue breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month</TableHead>
                        <TableHead>Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analyticsData.revenueByMonth.map((row) => (
                        <TableRow key={row.month}>
                          <TableCell>{row.month}</TableCell>
                          <TableCell>${row.revenue.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Template Performance</CardTitle>
                  <CardDescription>
                    Sales and revenue by template
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Template</TableHead>
                        <TableHead>Sales</TableHead>
                        <TableHead>Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analyticsData.topTemplates.map((template) => (
                        <TableRow key={template.name}>
                          <TableCell className="font-medium">
                            {template.name}
                          </TableCell>
                          <TableCell>{template.sales}</TableCell>
                          <TableCell>
                            ${template.revenue.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Summary Statistics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl font-bold">
                      {analyticsData.totalUsers.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Total Users
                    </div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl font-bold">
                      ${(analyticsData.totalRevenue / 1000).toFixed(1)}K
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Total Revenue
                    </div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl font-bold">
                      {analyticsData.totalCVs.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      CVs Created
                    </div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-3xl font-bold">{templates.length}</div>
                    <div className="text-sm text-muted-foreground">
                      Active Templates
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case "testimonials":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Testimonial Management</h2>
              <Button
                onClick={() => {
                  setEditingTestimonial(null);
                  setNewTestimonial({
                    name: "",
                    role: "",
                    company: "",
                    content: "",
                    featured: false,
                  });
                  setTestimonialDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" /> Add Testimonial
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testimonials.map((testimonial) => (
                <Card
                  key={testimonial.id}
                  className={testimonial.featured ? "border-primary" : ""}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                          {testimonial.avatar}
                        </div>
                        <div>
                          <CardTitle className="text-base">
                            {testimonial.name}
                          </CardTitle>
                          <CardDescription>
                            {testimonial.role} at {testimonial.company}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {testimonial.featured && <Badge>Featured</Badge>}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {testimonial.content}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Click to{" "}
                        {testimonial.featured ? "remove from" : "add to"}{" "}
                        featured
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleFeatured(testimonial.id)}
                        >
                          {testimonial.featured ? "Unfeature" : "Feature"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditTestimonial(testimonial)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            handleDeleteTestimonial(testimonial.id)
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Testimonial Dialog */}
            <Dialog
              open={testimonialDialogOpen}
              onOpenChange={setTestimonialDialogOpen}
            >
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>
                    {editingTestimonial
                      ? "Edit Testimonial"
                      : "Add New Testimonial"}
                  </DialogTitle>
                  <DialogDescription>
                    Add a customer testimonial to display on the site.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={newTestimonial.name}
                      onChange={(e) =>
                        setNewTestimonial({
                          ...newTestimonial,
                          name: e.target.value,
                        })
                      }
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Role</Label>
                      <Input
                        value={newTestimonial.role}
                        onChange={(e) =>
                          setNewTestimonial({
                            ...newTestimonial,
                            role: e.target.value,
                          })
                        }
                        placeholder="Software Engineer"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Company</Label>
                      <Input
                        value={newTestimonial.company}
                        onChange={(e) =>
                          setNewTestimonial({
                            ...newTestimonial,
                            company: e.target.value,
                          })
                        }
                        placeholder="Google"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Content</Label>
                    <Textarea
                      value={newTestimonial.content}
                      onChange={(e) =>
                        setNewTestimonial({
                          ...newTestimonial,
                          content: e.target.value,
                        })
                      }
                      placeholder="Write the testimonial content here..."
                      rows={4}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newTestimonial.featured}
                      onCheckedChange={(checked) =>
                        setNewTestimonial({
                          ...newTestimonial,
                          featured: checked,
                        })
                      }
                    />
                    <Label>Featured (Show on Home Page)</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setTestimonialDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSaveTestimonial}>
                    Save Testimonial
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        );

      case "banners":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Banner & Offer Management</h2>
              <Button
                onClick={() => {
                  setEditingBanner(null);
                  setNewBanner({
                    title: "",
                    description: "",
                    link: "",
                    image: "",
                    active: true,
                    condition: "everyone",
                    button_name: "",
                    offer_price: 0,
                  });
                  setBannerDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" /> Add Banner
              </Button>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>All Banners</CardTitle>
                <CardDescription>
                  Manage promotional banners and offers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Link</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {banners.map((banner) => (
                      <TableRow key={banner.id}>
                        <TableCell className="font-medium">
                          {banner.title}
                        </TableCell>
                        <TableCell>{banner.description}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {banner.link}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={banner.active ? "default" : "secondary"}
                          >
                            {banner.active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleBanner(banner.id)}
                            >
                              {banner.active ? "Disable" : "Enable"}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditBanner(banner)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteBanner(banner.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Banner Dialog */}
            <Dialog open={bannerDialogOpen} onOpenChange={setBannerDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingBanner ? "Edit Banner" : "Add New Banner"}
                  </DialogTitle>
                  <DialogDescription>
                    Create a promotional banner for the dashboard.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Banner Title</Label>
                    <Input
                      value={newBanner.title}
                      onChange={(e) =>
                        setNewBanner({ ...newBanner, title: e.target.value })
                      }
                      placeholder="e.g., Summer Sale - 30% Off"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newBanner.description}
                      onChange={(e) =>
                        setNewBanner({
                          ...newBanner,
                          description: e.target.value,
                        })
                      }
                      placeholder="Describe the offer..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Banner Image</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setNewBanner({
                            ...newBanner,
                            image: file.name,
                          });
                        }
                      }}
                    />
                    <Input
                      value={newBanner.image || ""}
                      onChange={(e) =>
                        setNewBanner({
                          ...newBanner,
                          image: e.target.value,
                        })
                      }
                      placeholder="Or enter image filename (e.g., banner-sale.jpg)"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Condition</Label>
                    <Select
                      value={newBanner.condition}
                      onValueChange={(value) =>
                        setNewBanner({
                          ...newBanner,
                          condition: value as
                            | "first_order"
                            | "everyone"
                            | "third_order",
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="everyone">
                          Valid to Everyone
                        </SelectItem>
                        <SelectItem value="first_order">
                          First Time Order Only
                        </SelectItem>
                        <SelectItem value="third_order">
                          Third Order Only
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      The offer will only apply if this condition is met
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Button Name</Label>
                    <Input
                      value={newBanner.button_name}
                      onChange={(e) =>
                        setNewBanner({
                          ...newBanner,
                          button_name: e.target.value,
                        })
                      }
                      placeholder="e.g., Get Offer Now"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Offer Price (KES)</Label>
                    <Input
                      type="number"
                      value={newBanner.offer_price}
                      onChange={(e) =>
                        setNewBanner({
                          ...newBanner,
                          offer_price: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="Enter offer price in KES"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newBanner.active}
                      onCheckedChange={(checked) =>
                        setNewBanner({ ...newBanner, active: checked })
                      }
                    />
                    <Label>Active</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setBannerDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSaveBanner}>Save Banner</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        );

      case "pricing":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">CV & Portfolio Pricing</h2>
              <Button onClick={() => setPricingDialogOpen(true)}>
                <Edit className="h-4 w-4 mr-2" /> Edit Prices
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CV Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" /> CV Templates
                  </CardTitle>
                  <CardDescription>
                    Price for CV templates (in KES)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">Price</span>
                    <span className="text-2xl font-bold text-green-600">
                      KES {pricing.cv.toLocaleString()}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Portfolio Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LayoutDashboard className="h-5 w-5" /> Portfolios
                  </CardTitle>
                  <CardDescription>
                    Price for portfolio websites (in KES)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">Price</span>
                    <span className="text-2xl font-bold text-green-600">
                      KES {pricing.portfolio.toLocaleString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Note about Cover Letters being free */}
            <Card className="bg-green-50 border-green-200">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-green-800">
                      Cover Letters are FREE
                    </p>
                    <p className="text-sm text-green-600">
                      All cover letter templates are available at no cost to
                      users.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pricing Dialog */}
            <Dialog
              open={pricingDialogOpen}
              onOpenChange={setPricingDialogOpen}
            >
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Pricing</DialogTitle>
                  <DialogDescription>
                    Update prices for CV and Portfolio templates.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  {/* CV Pricing */}
                  <div>
                    <h4 className="font-semibold mb-3">CV Templates (KES)</h4>
                    <div className="space-y-2">
                      <Label>Price</Label>
                      <Input
                        type="number"
                        value={pricing.cv}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            cv: parseFloat(e.target.value) || 0,
                          })
                        }
                        placeholder="Enter price in KES"
                      />
                    </div>
                  </div>

                  {/* Portfolio Pricing */}
                  <div>
                    <h4 className="font-semibold mb-3">Portfolios (KES)</h4>
                    <div className="space-y-2">
                      <Label>Price</Label>
                      <Input
                        type="number"
                        value={pricing.portfolio}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            portfolio: parseFloat(e.target.value) || 0,
                          })
                        }
                        placeholder="Enter price in KES"
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setPricingDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSavePricing}>Save Pricing</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <SidebarProvider defaultOpen>
      <div className="flex min-h-screen w-full">
        {/* Sidebar */}
        <Sidebar variant="sidebar" className="border-r">
          <SidebarHeader className="border-b">
            <div className="flex items-center gap-2 px-4 py-3">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">
                  CA
                </span>
              </div>
              <span className="font-semibold">CareerAI</span>
            </div>
          </SidebarHeader>
          <SidebarContent className="py-4">
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.value}>
                  <SidebarMenuButton
                    isActive={activeTab === item.value}
                    onClick={() => setActiveTab(item.value)}
                    className="flex items-center gap-3 px-4"
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="border-t">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton className="flex items-center gap-3 px-4">
                  <Settings className="h-5 w-5" />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link to="/">
                  <SidebarMenuButton className="flex items-center gap-3 px-4">
                    <Home className="h-5 w-5" />
                    <span>Back to Home</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen">
          {/* Header */}
          <header className="border-b bg-background sticky top-0 z-10">
            <div className="flex items-center justify-between px-6 py-3">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
                </Button>
                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
                  AD
                </div>
              </div>
            </div>
          </header>

          {/* Banner Section at Top - Removed */}
          {/* <TopBannerSection /> */}

          {/* Main Content Area */}
          <main className="flex-1 p-6 bg-gray-50/50">{renderContent()}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
