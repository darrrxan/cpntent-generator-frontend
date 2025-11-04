import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { X } from "lucide-react";
import { Scene } from "./SceneCard";

interface SceneEditorProps {
  scene: Scene;
  onSave: (scene: Scene) => void;
  onCancel: () => void;
}

export function SceneEditor({ scene, onSave, onCancel }: SceneEditorProps) {
  const [editedScene, setEditedScene] = useState<Scene>(scene);
  const [newAsset, setNewAsset] = useState("");
  const [newColor, setNewColor] = useState("");

  const durationOptions = [8, 16, 24, 32, 40, 48, 56, 64];

  const handleAddAsset = () => {
    if (newAsset.trim()) {
      setEditedScene({
        ...editedScene,
        assets: [...editedScene.assets, newAsset.trim()],
      });
      setNewAsset("");
    }
  };

  const handleRemoveAsset = (index: number) => {
    setEditedScene({
      ...editedScene,
      assets: editedScene.assets.filter((_, i) => i !== index),
    });
  };

  const handleAddColor = () => {
    if (newColor.trim()) {
      setEditedScene({
        ...editedScene,
        brandColors: [...editedScene.brandColors, newColor.trim()],
      });
      setNewColor("");
    }
  };

  const handleRemoveColor = (index: number) => {
    setEditedScene({
      ...editedScene,
      brandColors: editedScene.brandColors.filter((_, i) => i !== index),
    });
  };

  const handleSave = () => {
    onSave(editedScene);
  };

  return (
    <div className="flex-1 overflow-auto p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Edit Scene</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                Save Scene
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Duration */}
          <div className="space-y-2">
            <Label>Scene Duration (seconds)</Label>
            <Select
              value={editedScene.duration.toString()}
              onValueChange={(value: string) =>
                setEditedScene({ ...editedScene, duration: parseInt(value) })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {durationOptions.map((duration) => (
                  <SelectItem key={duration} value={duration.toString()}>
                    {duration} seconds
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Each scene must be a multiple of 8 seconds
            </p>
          </div>

          {/* Prompt */}
          <div className="space-y-2">
            <Label>Scene Prompt</Label>
            <Textarea
              placeholder="Describe what should happen in this scene..."
              value={editedScene.prompt}
              onChange={(e) =>
                setEditedScene({ ...editedScene, prompt: e.target.value })
              }
              className="min-h-[120px]"
            />
          </div>

          {/* Assets */}
          <div className="space-y-2">
            <Label>Assets</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add asset name or URL"
                value={newAsset}
                onChange={(e) => setNewAsset(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddAsset()}
              />
              <Button type="button" onClick={handleAddAsset}>
                Add
              </Button>
            </div>
            {editedScene.assets.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {editedScene.assets.map((asset, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {asset}
                    <X
                      className="w-3 h-3 cursor-pointer"
                      onClick={() => handleRemoveAsset(index)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Animation Style */}
          <div className="space-y-2">
            <Label>Animation Style</Label>
            <Select
              value={editedScene.animationStyle}
              onValueChange={(value: string) =>
                setEditedScene({ ...editedScene, animationStyle: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select animation style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="smooth">Smooth & Flowing</SelectItem>
                <SelectItem value="dynamic">Dynamic & Energetic</SelectItem>
                <SelectItem value="cinematic">Cinematic</SelectItem>
                <SelectItem value="minimal">Minimal & Clean</SelectItem>
                <SelectItem value="bold">Bold & Vibrant</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Brand Colors */}
          <div className="space-y-2">
            <Label>Brand Colors</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter hex color (e.g., #FF5733)"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddColor()}
              />
              <Button type="button" onClick={handleAddColor}>
                Add
              </Button>
            </div>
            {editedScene.brandColors.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {editedScene.brandColors.map((color, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    <div
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: color }}
                    />
                    {color}
                    <X
                      className="w-3 h-3 cursor-pointer"
                      onClick={() => handleRemoveColor(index)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Music Theme */}
          <div className="space-y-2">
            <Label>Music Theme</Label>
            <Select
              value={editedScene.musicTheme}
              onValueChange={(value: string) =>
                setEditedScene({ ...editedScene, musicTheme: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select music theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upbeat">Upbeat & Energetic</SelectItem>
                <SelectItem value="calm">Calm & Relaxing</SelectItem>
                <SelectItem value="corporate">Corporate & Professional</SelectItem>
                <SelectItem value="epic">Epic & Dramatic</SelectItem>
                <SelectItem value="modern">Modern & Electronic</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
