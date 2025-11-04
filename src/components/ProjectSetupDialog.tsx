import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";

interface ProjectSetupDialogProps {
  open: boolean;
  onComplete: (config: ProjectConfig) => void;
}

export interface ProjectConfig {
  name: string;
  templateFormat: string;
}

export function ProjectSetupDialog({ open, onComplete }: ProjectSetupDialogProps) {
  const [projectName, setProjectName] = useState("");
  const [templateFormat, setTemplateFormat] = useState("");

  const templateFormats = [
    { id: "instagram-story", name: "Instagram Story", size: "9:16" },
    { id: "instagram-feed", name: "Instagram Feed", size: "1:1" },
    { id: "youtube-short", name: "YouTube Short", size: "9:16" },
    { id: "youtube-video", name: "YouTube Video", size: "16:9" },
    { id: "tiktok", name: "TikTok", size: "9:16" },
    { id: "facebook-ad", name: "Facebook Ad", size: "16:9" },
  ];

  const handleSubmit = () => {
    if (projectName && templateFormat) {
      onComplete({
        name: projectName,
        templateFormat,
      });
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Set up your project configuration. This cannot be changed later.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="project-name">Project Name</Label>
            <Input
              id="project-name"
              placeholder="My Video Ad Project"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="template-format">Template Format</Label>
            <Select value={templateFormat} onValueChange={setTemplateFormat}>
              <SelectTrigger id="template-format">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                {templateFormats.map((format) => (
                  <SelectItem key={format.id} value={format.id}>
                    {format.name} ({format.size})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={handleSubmit} disabled={!projectName || !templateFormat}>
            Create Project
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
