import { Home, Sparkles, BarChart3, Settings, Upload, Activity, FileText, Film, Image, Share2 } from "lucide-react";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Navigation({ activeTab, setActiveTab }: NavigationProps) {
  const mainNavItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "scene-builder", label: "Scene Builder", icon: Film },
    { id: "my-assets", label: "My Assets", icon: Image },
    { id: "posts", label: "Posts", icon: Share2 },
    { id: "content-studio", label: "Content Studio", icon: Sparkles },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
  ];

  const adminNavItems = [
    { id: "datasets", label: "Dataset Upload", icon: Upload },
    { id: "training", label: "Training Jobs", icon: Activity },
    { id: "logs", label: "Usage Logs", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav className="w-64 bg-card border-r border-border p-6 flex flex-col h-full">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-medium">AI Video Ads</h1>
        </div>
        <p className="text-sm text-muted-foreground">Create engaging video ads with AI</p>
      </div>

      <div className="space-y-2 mb-8">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "default" : "ghost"}
              className="w-full justify-start gap-3"
              onClick={() => setActiveTab(item.id)}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Button>
          );
        })}
      </div>

      <Separator className="mb-4" />
      
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground mb-2 px-3">ADMIN</p>
        {adminNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "default" : "ghost"}
              className="w-full justify-start gap-3"
              onClick={() => setActiveTab(item.id)}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Button>
          );
        })}
      </div>

      <div className="mt-auto pt-6">
        <div className="bg-accent p-4 rounded-lg">
          <p className="text-sm font-medium mb-1">Need Help?</p>
          <p className="text-xs text-muted-foreground mb-3">Check our documentation and tutorials</p>
          <Button size="sm" variant="outline" className="w-full">
            View Docs
          </Button>
        </div>
      </div>
    </nav>
  );
}