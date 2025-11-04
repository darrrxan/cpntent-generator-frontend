import React from "react";
import { Copy, Download, Upload, Trash2, GripVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";

export interface Scene {
  id: string;
  duration: number;
  prompt: string;
  assets: string[];
  animationStyle: string;
  brandColors: string[];
  musicTheme: string;
  generatedVideoUrl?: string;
  status: "pending" | "generated";
}

interface SceneCardProps {
  scene: Scene;
  index: number;
  onEdit: (sceneId: string) => void;
  onDelete: (sceneId: string) => void;
  onCopyPrompt: (prompt: string) => void;
  onUploadVideo: (sceneId: string, file: File) => void;
  onMoveUp: (sceneId: string) => void;
  onMoveDown: (sceneId: string) => void;
  isFirst: boolean;
  isLast: boolean;
}

export function SceneCard({
  scene,
  index,
  onEdit,
  onDelete,
  onCopyPrompt,
  onUploadVideo,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: SceneCardProps) {
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadVideo(scene.id, file);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
            Scene {index + 1}
            <Badge variant="secondary">{scene.duration}s</Badge>
            {scene.status === "generated" && (
              <Badge variant="default" className="bg-green-500">
                Generated
              </Badge>
            )}
          </CardTitle>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onMoveUp(scene.id)}
              disabled={isFirst}
            >
              ↑
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onMoveDown(scene.id)}
              disabled={isLast}
            >
              ↓
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onDelete(scene.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm text-muted-foreground line-clamp-2">
          {scene.prompt || "No prompt set"}
        </div>

        {scene.assets.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {scene.assets.map((asset, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {asset}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onEdit(scene.id)}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopyPrompt(scene.prompt)}
          >
            <Copy className="w-4 h-4 mr-1" />
            Copy
          </Button>
          <label htmlFor={`upload-${scene.id}`}>
            <Button variant="outline" size="sm" asChild>
              <span>
                <Upload className="w-4 h-4 mr-1" />
                Upload
              </span>
            </Button>
            <input
              id={`upload-${scene.id}`}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>
          {scene.generatedVideoUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(scene.generatedVideoUrl, "_blank")}
            >
              <Download className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
