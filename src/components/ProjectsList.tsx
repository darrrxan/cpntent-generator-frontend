import { useState, useEffect } from "react";
import { Plus, Film, Clock, Calendar, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";

export interface Project {
  id: string;
  name: string;
  templateFormat: string;
  sceneCount: number;
  totalDuration: number;
  createdAt: string;
  lastModified: string;
}

interface ProjectsListProps {
  onSelectProject: (project: Project) => void;
  onCreateNew: () => void;
}

export function ProjectsList({ onSelectProject, onCreateNew }: ProjectsListProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const projectsQuery = query(
        collection(db, "projects"),
        orderBy("lastUpdated", "desc")
      );
      const querySnapshot = await getDocs(projectsQuery);
      
      const loadedProjects: Project[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.config?.name || "Untitled Project",
          templateFormat: data.config?.templateFormat || "unknown",
          sceneCount: data.scenes?.length || 0,
          totalDuration: data.scenes?.reduce((sum: number, scene: any) => sum + (scene.duration || 0), 0) || 0,
          createdAt: data.createdAt ? new Date(data.createdAt).toISOString() : new Date().toISOString(),
          lastModified: data.lastUpdated ? new Date(data.lastUpdated).toISOString() : new Date().toISOString(),
        };
      });
      
      setProjects(loadedProjects);
    } catch (error) {
      console.error("Error loading projects:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTemplateName = (format: string) => {
    const names: Record<string, string> = {
      "instagram-story": "Instagram Story (9:16)",
      "instagram-feed": "Instagram Feed (1:1)",
      "youtube-short": "YouTube Short (9:16)",
      "youtube-video": "YouTube Video (16:9)",
      "tiktok": "TikTok (9:16)",
      "facebook-ad": "Facebook Ad (16:9)",
    };
    return names[format] || format;
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">Your Projects</h1>
          <p className="text-muted-foreground">
            Select a project to continue editing or create a new one
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Loading projects...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Create New Project Card */}
            <Card
              className="border-dashed border-2 cursor-pointer hover:border-primary hover:bg-accent/50 transition-all"
              onClick={onCreateNew}
            >
              <CardContent className="flex flex-col items-center justify-center min-h-[200px] p-6">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Plus className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Create New Project</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Start building a new video ad from scratch
                </p>
              </CardContent>
            </Card>

            {/* Existing Projects */}
            {projects.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-muted-foreground">
                <Film className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No projects yet. Create your first project to get started!</p>
              </div>
            ) : (
              projects.map((project) => (
                <Card
                  key={project.id}
                  className="cursor-pointer hover:shadow-lg transition-all hover:border-primary"
                  onClick={() => onSelectProject(project)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{project.name}</CardTitle>
                        <CardDescription className="text-xs">
                          {formatTemplateName(project.templateFormat)}
                        </CardDescription>
                      </div>
                      <Film className="w-5 h-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">
                        <Film className="w-3 h-3 mr-1" />
                        {project.sceneCount} scenes
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        {project.totalDuration}s
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Modified: {new Date(project.lastModified).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
