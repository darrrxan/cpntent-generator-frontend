import React, { useState, useEffect, useCallback } from "react";
import { Plus, Upload, Play, ArrowLeft, Copy, Download, Trash2, ChevronDown, ChevronUp, X, Save, Cloud } from "lucide-react";
import { Button } from "./ui/button";
import { ProjectSetupDialog, ProjectConfig } from "./ProjectSetupDialog";
import { ProjectsList, Project } from "./ProjectsList";
import { Scene } from "./SceneCard";
import { AISceneGenerator } from "./AISceneGenerator";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { Separator } from "./ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { saveProject, loadProject, uploadFile } from "../lib/projectService";

export function SceneBuilder() {
  const [showProjectsList, setShowProjectsList] = useState(true);
  const [showProjectSetup, setShowProjectSetup] = useState(false);
  const [projectConfig, setProjectConfig] = useState<ProjectConfig | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [expandedSceneId, setExpandedSceneId] = useState<string | null>(null);
  const [playingSceneId, setPlayingSceneId] = useState<string | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [projectAssets, setProjectAssets] = useState<Array<{ id: string; name: string; url: string }>>([]);
  const [showAssetPicker, setShowAssetPicker] = useState(false);
  const [assetPickerCallback, setAssetPickerCallback] = useState<((assetId: string) => void) | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [aiGeneratorState, setAIGeneratorState] = useState<{
    projectDescription: string;
    targetDuration: string;
    theme: string;
    style: string;
    selectedAssets: string[];
  } | null>(null);

  // Auto-save function
  const saveToFirebase = useCallback(async () => {
    if (!projectId || !projectConfig) return;

    setIsSaving(true);
    try {
      await saveProject(projectId, {
        config: projectConfig,
        scenes,
        assets: projectAssets,
        geminiApiKey,
        aiGeneratorState: aiGeneratorState || undefined,
      });
      setLastSaved(new Date());
    } catch (error) {
      console.error("Failed to save project:", error);
      alert("Failed to save project. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [projectId, projectConfig, scenes, projectAssets, geminiApiKey, aiGeneratorState]);

  // Auto-save whenever data changes (debounced)
  useEffect(() => {
    if (!projectId) return;

    const timer = setTimeout(() => {
      saveToFirebase();
    }, 2000); // Save 2 seconds after last change

    return () => clearTimeout(timer);
  }, [scenes, projectAssets, geminiApiKey, aiGeneratorState, saveToFirebase, projectId]);

  const handleSelectProject = async (project: Project) => {
    // Try to load existing project data from Firebase
    try {
      const projectData = await loadProject(project.id);
      
      if (projectData) {
        setProjectConfig(projectData.config);
        setScenes(projectData.scenes || []);
        setProjectAssets(projectData.assets || []);
        setGeminiApiKey(projectData.geminiApiKey || "");
        setAIGeneratorState(projectData.aiGeneratorState || null);
        setProjectId(project.id);
        setShowProjectsList(false);
        alert("Project loaded successfully!");
      } else {
        // Project doesn't exist in Firebase yet, create new
        setProjectConfig({
          name: project.name,
          templateFormat: project.templateFormat,
        });
        setProjectId(project.id);
        setShowProjectsList(false);
      }
    } catch (error) {
      console.error("Error loading project:", error);
      alert("Failed to load project. Starting with empty project.");
      setProjectConfig({
        name: project.name,
        templateFormat: project.templateFormat,
      });
      setProjectId(project.id);
      setShowProjectsList(false);
    }
  };

  const handleCreateNewProject = () => {
    setShowProjectsList(false);
    setShowProjectSetup(true);
  };

  const handleProjectSetup = (config: ProjectConfig) => {
    const newProjectId = crypto.randomUUID();
    setProjectId(newProjectId);
    setProjectConfig(config);
    setShowProjectSetup(false);
    // Initial save will happen automatically via useEffect
  };

  const handleBackToProjects = () => {
    setShowProjectsList(true);
    setProjectConfig(null);
    setProjectId(null);
    setScenes([]);
    setProjectAssets([]);
    setGeminiApiKey("");
    setAIGeneratorState(null);
    setLastSaved(null);
  };

  const handleAddScene = () => {
    const newScene: Scene = {
      id: crypto.randomUUID(),
      duration: 8,
      prompt: "",
      assets: [],
      animationStyle: "",
      brandColors: [],
      musicTheme: "",
      status: "pending",
    };
    setScenes([...scenes, newScene]);
    setExpandedSceneId(newScene.id);
  };

  const handleToggleExpand = (sceneId: string) => {
    setExpandedSceneId(expandedSceneId === sceneId ? null : sceneId);
  };

  const handleUpdateScene = (sceneId: string, updates: Partial<Scene>) => {
    setScenes(scenes.map(s => s.id === sceneId ? { ...s, ...updates } : s));
  };

  const handleScenesGenerated = (generatedScenes: Scene[]) => {
    setScenes([...scenes, ...generatedScenes]);
  };

  const handleDeleteScene = (sceneId: string) => {
    setScenes(scenes.filter(s => s.id !== sceneId));
    if (expandedSceneId === sceneId) {
      setExpandedSceneId(null);
    }
  };

  const handleCopyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    // You could add a toast notification here
    alert("Prompt copied to clipboard!");
  };

  const handleUploadVideo = async (sceneId: string, file: File) => {
    if (!projectId) {
      alert("Project ID is missing. Please try reloading the project.");
      return;
    }

    try {
      // Upload video to Firebase Storage
      const videoUrl = await uploadFile(projectId, file, "video");
      
      // Update scene with the Firebase URL
      setScenes(scenes.map(s => 
        s.id === sceneId 
          ? { ...s, generatedVideoUrl: videoUrl, status: "generated" as const }
          : s
      ));
      
      alert("Video uploaded successfully!");
    } catch (error) {
      console.error("Error uploading video:", error);
      alert("Failed to upload video. Please try again.");
    }
  };

  const handleMoveSceneUp = (sceneId: string) => {
    const index = scenes.findIndex(s => s.id === sceneId);
    if (index > 0) {
      const newScenes = [...scenes];
      [newScenes[index - 1], newScenes[index]] = [newScenes[index], newScenes[index - 1]];
      setScenes(newScenes);
    }
  };

  const handleMoveSceneDown = (sceneId: string) => {
    const index = scenes.findIndex(s => s.id === sceneId);
    if (index < scenes.length - 1) {
      const newScenes = [...scenes];
      [newScenes[index], newScenes[index + 1]] = [newScenes[index + 1], newScenes[index]];
      setScenes(newScenes);
    }
  };

  const handleAssetUpload = async (file: File) => {
    // Only allow images
    if (!file.type.startsWith("image/")) {
      alert("Only image files are allowed");
      return;
    }

    if (!projectId) {
      alert("Project ID is missing. Please try reloading the project.");
      return;
    }

    try {
      // Upload asset to Firebase Storage
      const url = await uploadFile(projectId, file, "asset");
      
      const newAsset = {
        id: crypto.randomUUID(),
        name: file.name,
        url: url,
      };
      setProjectAssets([...projectAssets, newAsset]);
      
      alert("Asset uploaded successfully!");
    } catch (error) {
      console.error("Error uploading asset:", error);
      alert("Failed to upload asset. Please try again.");
    }
  };

  const handleOpenAssetPicker = (callback: (assetId: string) => void) => {
    setAssetPickerCallback(() => callback);
    setShowAssetPicker(true);
  };

  const handleExportVideo = async () => {
    const generatedScenes = scenes.filter(s => s.status === "generated" && s.generatedVideoUrl);
    
    if (generatedScenes.length === 0) {
      alert("No generated videos to export. Please upload videos for your scenes first.");
      return;
    }

    if (generatedScenes.length < scenes.length) {
      const proceed = confirm(
        `Only ${generatedScenes.length} out of ${scenes.length} scenes have videos. Do you want to export with the available videos?`
      );
      if (!proceed) return;
    }

    setIsExporting(true);

    try {
      console.log("Starting video export for scenes:", generatedScenes);
      
      // Create a canvas to merge videos
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error("Could not create canvas context");
      }

      // Create audio context for merging audio
      const audioContext = new AudioContext();

      // Load all videos with timeout and retry
      const videoElements = await Promise.all(
        generatedScenes.map((scene, index) => {
          return new Promise<HTMLVideoElement>((resolve, reject) => {
            const video = document.createElement('video');
            // Don't use crossOrigin to avoid CORS issues with Firebase Storage
            
            const timeout = setTimeout(() => {
              reject(new Error(`Timeout loading video ${index + 1}`));
            }, 30000); // 30 second timeout
            
            video.onloadedmetadata = () => {
              clearTimeout(timeout);
              console.log(`Video ${index + 1} loaded:`, video.videoWidth, 'x', video.videoHeight);
              resolve(video);
            };
            
            video.onerror = (e) => {
              clearTimeout(timeout);
              console.error(`Error loading video ${index + 1}:`, scene.generatedVideoUrl, e);
              reject(new Error(`Failed to load video ${index + 1}. Please check that the video URL is accessible.`));
            };
            
            // Set src last to trigger load
            video.src = scene.generatedVideoUrl!;
            video.load();
          });
        })
      );

      // Set canvas size based on first video
      const firstVideo = videoElements[0];
      canvas.width = firstVideo.videoWidth;
      canvas.height = firstVideo.videoHeight;

      // Capture video stream from canvas
      const canvasStream = canvas.captureStream(30); // 30 FPS
      
      // Note: Audio merging from multiple sources is complex in browser
      // We'll record video-only and user can add audio in post-processing
      const combinedStream = canvasStream;

      // Find the best supported format with compatible audio codec
      let mimeType = 'video/webm';
      let fileExtension = 'webm';
      
      // Try different codec combinations for better compatibility
      const codecOptions = [
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9,opus', 
        'video/webm;codecs=h264,opus',
        'video/webm',
      ];

      for (const codec of codecOptions) {
        if (MediaRecorder.isTypeSupported(codec)) {
          mimeType = codec;
          break;
        }
      }

      console.log('Using MIME type:', mimeType);

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: mimeType,
        videoBitsPerSecond: 5000000, // 5 Mbps for better quality
        audioBitsPerSecond: 128000, // 128 kbps for audio
      });

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        // Create download link
        const a = document.createElement('a');
        a.href = url;
        a.download = `${projectConfig?.name || 'video'}-export.${fileExtension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        audioContext.close();
        setIsExporting(false);
        
        alert(
          `Video exported successfully as WebM!\n\n` +
          `Note: The export combines all scene videos visually. Audio from individual scenes is not included due to browser limitations.\n\n` +
          `To convert to MP4 or add audio:\n` +
          `1. Use online converters like CloudConvert or FreeConvert\n` +
          `2. Use VLC Media Player (Media > Convert/Save)\n` +
          `3. Use video editing software to add background music\n` +
          `4. Use FFmpeg command line tool`
        );
      };

      // Start recording
      mediaRecorder.start();

      // Play and draw each video sequentially
      for (const video of videoElements) {
        await new Promise<void>((resolve) => {
          video.currentTime = 0;
          video.muted = true; // Mute to avoid audio context issues
          video.play();

          const drawFrame = () => {
            if (!video.paused && !video.ended) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              requestAnimationFrame(drawFrame);
            }
          };

          video.onended = () => {
            video.pause();
            resolve();
          };

          drawFrame();
        });
      }

      // Stop recording
      mediaRecorder.stop();
    } catch (error) {
      console.error("Error exporting video:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      alert(
        `Failed to export video.\n\n` +
        `Error: ${errorMessage}\n\n` +
        `Common issues:\n` +
        `1. Videos may still be processing - wait a moment and try again\n` +
        `2. Network connection issues\n` +
        `3. Browser security restrictions\n\n` +
        `Try refreshing the page and exporting again.`
      );
      setIsExporting(false);
    }
  };

  // Show projects list
  if (showProjectsList) {
    return (
      <ProjectsList
        onSelectProject={handleSelectProject}
        onCreateNew={handleCreateNewProject}
      />
    );
  }

  // Show project setup dialog
  if (showProjectSetup) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <ProjectSetupDialog 
          open={true} 
          onComplete={handleProjectSetup}
        />
      </div>
    );
  }

  // Main Scene Builder Interface
  return (
    <div className="h-full flex flex-col bg-background">
      {projectConfig && (
        <>
          {/* Header */}
          <div className="border-b p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={handleBackToProjects}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Projects
                </Button>
                <Separator orientation="vertical" className="h-6" />
                <div>
                  <h1 className="text-xl font-semibold">{projectConfig.name}</h1>
                  <p className="text-sm text-muted-foreground">
                    {projectConfig.templateFormat}
                  </p>
                </div>
                <Separator orientation="vertical" className="h-6" />
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={saveToFirebase}
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <Cloud className="w-4 h-4 mr-2 animate-pulse" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save
                      </>
                    )}
                  </Button>
                  {lastSaved && (
                    <span className="text-xs text-muted-foreground">
                      Last saved: {lastSaved.toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleExportVideo}
                  disabled={isExporting || scenes.filter(s => s.status === "generated").length === 0}
                  variant="default"
                  size="sm"
                >
                  {isExporting ? (
                    <>
                      <Download className="w-4 h-4 mr-2 animate-pulse" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Export Final Video
                    </>
                  )}
                </Button>
                <Separator orientation="vertical" className="h-6" />
                <Label htmlFor="gemini-key" className="text-sm text-muted-foreground">
                  Gemini API Key:
                </Label>
                <Input
                  id="gemini-key"
                  type="password"
                  placeholder="Enter your Gemini API key"
                  className="w-64"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex overflow-scroll">
            {/* Left Side - Scenes (Takes most space) */}
            <div className="flex-1 flex flex-col border-r">
              {/* AI Generator */}
              <div className="p-4 border-b">
                <AISceneGenerator 
                  onScenesGenerated={handleScenesGenerated}
                  geminiApiKey={geminiApiKey}
                  projectConfig={projectConfig}
                  projectAssets={projectAssets}
                  onStateChange={setAIGeneratorState}
                  initialState={aiGeneratorState}
                />
              </div>

              {/* Scenes Header */}
              <div className="p-4 border-b bg-muted/30">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-medium">Scenes</h2>
                  <Button onClick={handleAddScene} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Scene
                  </Button>
                </div>
              </div>

              {/* Scenes List */}
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-3">
                  {scenes.length === 0 ? (
                    <div className="text-center text-muted-foreground py-12">
                      <p className="mb-2">No scenes yet</p>
                      <p className="text-sm">Use AI generator or add scenes manually</p>
                    </div>
                  ) : (
                    scenes.map((scene, index) => (
                      <SceneCardInline
                        key={scene.id}
                        scene={scene}
                        index={index}
                        isExpanded={expandedSceneId === scene.id}
                        onToggleExpand={() => handleToggleExpand(scene.id)}
                        onUpdate={(updates) => handleUpdateScene(scene.id, updates)}
                        onDelete={() => handleDeleteScene(scene.id)}
                        onCopyPrompt={() => handleCopyPrompt(scene.prompt)}
                        onUploadVideo={(file) => handleUploadVideo(scene.id, file)}
                        onMoveUp={() => handleMoveSceneUp(scene.id)}
                        onMoveDown={() => handleMoveSceneDown(scene.id)}
                        isFirst={index === 0}
                        isLast={index === scenes.length - 1}
                        onPlayPreview={() => setPlayingSceneId(scene.id)}
                        onOpenAssetPicker={handleOpenAssetPicker}
                        projectAssets={projectAssets}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Right Sidebar - Preview, Assets, Examples (Always Visible) */}
            <div className="w-96 flex flex-col overflow-y-auto">
              {/* Preview */}
              <div className="border-b p-4">
                <h3 className="font-medium mb-3">Preview</h3>
                <PreviewPanel scenes={scenes} playingSceneId={playingSceneId} />
              </div>

              {/* Assets */}
              <div className="border-b p-4">
                <h3 className="font-medium mb-3">Assets</h3>
                <AssetsPanel 
                  assets={projectAssets}
                  onUpload={handleAssetUpload}
                />
              </div>

              {/* Examples */}
              <div className="flex-1 p-4">
                <h3 className="font-medium mb-3">Example Prompts</h3>
                <ExamplesPanel onCopyPrompt={handleCopyPrompt} />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Asset Picker Modal */}
      {showAssetPicker && (
        <AssetPickerModal
          assets={projectAssets}
          onSelect={(assetId) => {
            if (assetPickerCallback) {
              assetPickerCallback(assetId);
            }
            setShowAssetPicker(false);
            setAssetPickerCallback(null);
          }}
          onClose={() => {
            setShowAssetPicker(false);
            setAssetPickerCallback(null);
          }}
        />
      )}
    </div>
  );
}

// Scene Card with Inline Editing
interface SceneCardInlineProps {
  scene: Scene;
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (updates: Partial<Scene>) => void;
  onDelete: () => void;
  onCopyPrompt: () => void;
  onUploadVideo: (file: File) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
  onPlayPreview: () => void;
  onOpenAssetPicker: (callback: (assetId: string) => void) => void;
  projectAssets: Array<{ id: string; name: string; url: string }>;
}

function SceneCardInline({
  scene,
  index,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onDelete,
  onCopyPrompt,
  onUploadVideo,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  onPlayPreview,
  onOpenAssetPicker,
  projectAssets,
}: SceneCardInlineProps) {
  const [newColor, setNewColor] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadVideo(file);
    }
  };

  const handleAddAsset = () => {
    onOpenAssetPicker((assetId) => {
      onUpdate({ assets: [...scene.assets, assetId] });
    });
  };

  const handleRemoveAsset = (assetIndex: number) => {
    onUpdate({ assets: scene.assets.filter((_, i) => i !== assetIndex) });
  };

  const handleCopy = async (type: string) => {
    if (type === "prompt") {
      // Copy prompt as text
      await navigator.clipboard.writeText(scene.prompt);
      alert("Prompt copied to clipboard!");
    } else if (type.startsWith("asset-")) {
      // Copy image to clipboard
      const assetIndex = parseInt(type.replace("asset-", ""));
      const asset = projectAssets.find(a => a.id === scene.assets[assetIndex]);
      
      if (asset) {
        try {
          // Fetch the image as a blob
          const response = await fetch(asset.url);
          const blob = await response.blob();
          
          // Copy image to clipboard
          await navigator.clipboard.write([
            new ClipboardItem({
              [blob.type]: blob
            })
          ]);
          
          alert(`Image "${asset.name}" copied to clipboard!`);
        } catch (error) {
          console.error("Failed to copy image:", error);
          // Fallback: copy the image URL as text
          await navigator.clipboard.writeText(asset.url);
          alert("Image URL copied to clipboard (image copy not supported)");
        }
      }
    }
  };

  const handleAddColor = () => {
    if (newColor.trim()) {
      onUpdate({ brandColors: [...scene.brandColors, newColor.trim()] });
      setNewColor("");
    }
  };

  const handleRemoveColor = (colorIndex: number) => {
    onUpdate({ brandColors: scene.brandColors.filter((_, i) => i !== colorIndex) });
  };

  const durationOptions = [8, 16, 24, 32, 40, 48, 56, 64];

  return (
    <Card className="w-full">
      {/* Header */}
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleExpand}>
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Scene {index + 1}
              <Badge variant="secondary">{scene.duration}s</Badge>
              {scene.status === "generated" && (
                <Badge variant="default" className="bg-green-500">Generated</Badge>
              )}
            </CardTitle>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onMoveUp} disabled={isFirst}>
              ↑
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onMoveDown} disabled={isLast}>
              ↓
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onDelete}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Collapsed View */}
        {!isExpanded && (
          <>
            <div className="text-sm text-muted-foreground line-clamp-2">
              {scene.prompt || "No prompt set - click to edit"}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onCopyPrompt}>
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
                <Button variant="outline" size="sm" onClick={onPlayPreview}>
                  <Play className="w-4 h-4 mr-1" />
                  Play
                </Button>
              )}
            </div>
          </>
        )}

        {/* Expanded Edit View */}
        {isExpanded && (
          <div className="space-y-4 pt-2">
            {/* Duration */}
            <div className="space-y-2">
              <Label className="text-xs">Duration</Label>
              <Select
                value={scene.duration.toString()}
                onValueChange={(value: string) => onUpdate({ duration: parseInt(value) })}
              >
                <SelectTrigger className="h-9">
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
            </div>

            {/* Prompt */}
            <div className="space-y-2">
              <Label className="text-xs">Scene Prompt</Label>
              <Textarea
                placeholder="Describe this scene..."
                value={scene.prompt}
                onChange={(e) => onUpdate({ prompt: e.target.value })}
                className="min-h-[80px] text-sm"
              />
            </div>

            {/* Assets */}
            <div className="space-y-2">
              <Label className="text-xs">Assets</Label>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleAddAsset} 
                className="h-8 w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Select from Project Assets
              </Button>
              {scene.assets.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {scene.assets.map((assetId, i) => {
                    const asset = projectAssets.find(a => a.id === assetId);
                    return (
                      <Badge key={i} variant="secondary" className="text-xs gap-1">
                        {asset ? asset.name : `Asset ${i + 1}`}
                        <X className="w-3 h-3 cursor-pointer" onClick={() => handleRemoveAsset(i)} />
                      </Badge>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Animation Style */}
            <div className="space-y-2">
              <Label className="text-xs">Animation Style</Label>
              <Select
                value={scene.animationStyle}
                onValueChange={(value: string) => onUpdate({ animationStyle: value })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select style" />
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
              <Label className="text-xs">Brand Colors</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="#FF5733"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddColor()}
                  className="h-8 text-sm"
                />
                <Button size="sm" onClick={handleAddColor} className="h-8">
                  Add
                </Button>
              </div>
              {scene.brandColors.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {scene.brandColors.map((color, i) => (
                    <Badge key={i} variant="secondary" className="text-xs gap-1">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
                      {color}
                      <X className="w-3 h-3 cursor-pointer" onClick={() => handleRemoveColor(i)} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Music Theme */}
            <div className="space-y-2">
              <Label className="text-xs">Music Theme</Label>
              <Select
                value={scene.musicTheme}
                onValueChange={(value: string) => onUpdate({ musicTheme: value })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select theme" />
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

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              {/* Copy Buttons */}
              <div className="flex flex-col gap-1">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleCopy("prompt")}
                  className="w-full justify-start"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Prompt
                </Button>
                {scene.assets.map((assetId, idx) => {
                  const asset = projectAssets.find(a => a.id === assetId);
                  return asset ? (
                    <Button 
                      key={idx}
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleCopy(`asset-${idx}`)}
                      className="w-full justify-start"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy {asset.name}
                    </Button>
                  ) : null;
                })}
              </div>
              
              {/* Upload Button */}
              <label htmlFor={`upload-expanded-${scene.id}`} className="w-full">
                <Button variant="default" size="sm" className="w-full" asChild>
                  <span>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Video
                  </span>
                </Button>
                <input
                  id={`upload-expanded-${scene.id}`}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Preview Panel
function PreviewPanel({ scenes, playingSceneId }: { scenes: Scene[]; playingSceneId: string | null }) {
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [currentPlayAllIndex, setCurrentPlayAllIndex] = useState(0);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  
  const playingScene = scenes.find(s => s.id === playingSceneId);
  const generatedScenes = scenes.filter(s => s.status === "generated" && s.generatedVideoUrl);
  const hasGeneratedVideos = generatedScenes.length > 0;

  const handlePlayAll = () => {
    setIsPlayingAll(true);
    setCurrentPlayAllIndex(0);
  };

  const handleVideoEnded = () => {
    if (isPlayingAll && currentPlayAllIndex < generatedScenes.length - 1) {
      setCurrentPlayAllIndex(currentPlayAllIndex + 1);
    } else {
      setIsPlayingAll(false);
      setCurrentPlayAllIndex(0);
    }
  };

  React.useEffect(() => {
    if (videoRef.current && isPlayingAll) {
      videoRef.current.play();
    }
  }, [currentPlayAllIndex, isPlayingAll]);

  const displayScene = isPlayingAll ? generatedScenes[currentPlayAllIndex] : playingScene;

  return (
    <div className="space-y-3">
      <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
        {displayScene?.generatedVideoUrl ? (
          <video
            ref={videoRef}
            src={displayScene.generatedVideoUrl}
            controls
            autoPlay={isPlayingAll || !!playingSceneId}
            onEnded={handleVideoEnded}
            className="w-full h-full rounded-lg"
          />
        ) : (
          <div className="text-center p-4">
            <Play className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">
              Select a generated scene to preview
            </p>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
          {scenes.filter(s => s.status === "generated").length} of {scenes.length} scenes generated
        </div>
        {hasGeneratedVideos && (
          <Button 
            size="sm" 
            variant="outline"
            onClick={handlePlayAll}
            disabled={isPlayingAll}
          >
            <Play className="w-3 h-3 mr-1" />
            Play All
          </Button>
        )}
      </div>
    </div>
  );
}

// Assets Panel
function AssetsPanel({ 
  assets, 
  onUpload 
}: { 
  assets: Array<{ id: string; name: string; url: string }>;
  onUpload: (file: File) => void;
}) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [globalAssets, setGlobalAssets] = React.useState<Array<{ id: string; name: string; url: string }>>([]);
  const [isLoadingGlobal, setIsLoadingGlobal] = React.useState(false);

  React.useEffect(() => {
    loadGlobalAssets();
  }, []);

  const loadGlobalAssets = async () => {
    setIsLoadingGlobal(true);
    try {
      const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
      const { db } = await import("../lib/firebase");
      
      const assetsQuery = query(
        collection(db, "globalAssets"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(assetsQuery);
      
      const loaded = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
        url: doc.data().url,
      }));
      
      setGlobalAssets(loaded);
    } catch (error) {
      console.error("Error loading global assets:", error);
    } finally {
      setIsLoadingGlobal(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  const allAssets = [...assets, ...globalAssets];

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <Button 
        variant="outline" 
        size="sm" 
        className="w-full"
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="w-4 h-4 mr-2" />
        Upload to Project
      </Button>
      <Separator />
      <ScrollArea className="h-40">
        <div className="space-y-2">
          {allAssets.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              {isLoadingGlobal ? "Loading assets..." : "No assets available. Go to My Assets to create some!"}
            </p>
          ) : (
            <>
              {assets.length > 0 && (
                <>
                  <p className="text-[10px] font-semibold text-muted-foreground px-2">PROJECT ASSETS</p>
                  {assets.map((asset) => (
                    <div key={asset.id} className="flex items-center gap-2 p-2 bg-muted rounded text-xs">
                      <img src={asset.url} alt={asset.name} className="w-8 h-8 object-cover rounded" />
                      <span className="truncate flex-1">{asset.name}</span>
                    </div>
                  ))}
                </>
              )}
              {globalAssets.length > 0 && (
                <>
                  <p className="text-[10px] font-semibold text-muted-foreground px-2 mt-3">MY ASSETS (GLOBAL)</p>
                  {globalAssets.map((asset) => (
                    <div key={asset.id} className="flex items-center gap-2 p-2 bg-primary/10 rounded text-xs border border-primary/20">
                      <img src={asset.url} alt={asset.name} className="w-8 h-8 object-cover rounded" />
                      <span className="truncate flex-1">{asset.name}</span>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// Examples Panel
function ExamplesPanel({ onCopyPrompt }: { onCopyPrompt: (prompt: string) => void }) {
  const examples = [
    "Dynamic product showcase with smooth camera movements",
    "Energetic text animations with brand colors",
    "Professional testimonial with overlay graphics",
    "Bold call-to-action with typography",
  ];

  return (
    <ScrollArea className="h-60">
      <div className="space-y-2">
        {examples.map((example, i) => (
          <div
            key={i}
            className="p-2 bg-muted rounded text-xs cursor-pointer hover:bg-accent transition-colors"
            onClick={() => onCopyPrompt(example)}
          >
            {example}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

// Asset Picker Modal
function AssetPickerModal({
  assets,
  onSelect,
  onClose,
}: {
  assets: Array<{ id: string; name: string; url: string }>;
  onSelect: (assetId: string) => void;
  onClose: () => void;
}) {
  const [globalAssets, setGlobalAssets] = React.useState<Array<{ id: string; name: string; url: string }>>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    loadGlobalAssets();
  }, []);

  const loadGlobalAssets = async () => {
    setIsLoading(true);
    try {
      const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
      const { db } = await import("../lib/firebase");
      
      const assetsQuery = query(
        collection(db, "globalAssets"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(assetsQuery);
      
      const loaded = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
        url: doc.data().url,
      }));
      
      console.log("AssetPickerModal - Loaded global assets:", loaded);
      setGlobalAssets(loaded);
    } catch (error) {
      console.error("Error loading global assets:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const allAssets = [...assets, ...globalAssets];
  
  console.log("AssetPickerModal - Render state:", {
    isLoading,
    projectAssets: assets.length,
    globalAssets: globalAssets.length,
    allAssets: allAssets.length
  });

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-background border rounded-lg shadow-lg w-[800px] max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Select Asset</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <ScrollArea className="flex-1 p-4">
          {isLoading ? (
            <p className="text-center text-muted-foreground py-8">Loading assets...</p>
          ) : allAssets.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No assets available. Upload some assets or go to My Assets to create some.
            </p>
          ) : (
            <div className="space-y-4">
              {assets.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-3 text-muted-foreground">PROJECT ASSETS</h4>
                  <div className="grid grid-cols-4 gap-4">
                    {assets.map((asset) => (
                      <div
                        key={asset.id}
                        className="cursor-pointer group"
                        onClick={() => onSelect(asset.id)}
                      >
                        <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-2 group-hover:ring-2 ring-primary transition-all">
                          <img
                            src={asset.url}
                            alt={asset.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-xs truncate">{asset.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {globalAssets.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-3 text-muted-foreground">MY ASSETS (GLOBAL)</h4>
                  <div className="grid grid-cols-4 gap-4">
                    {globalAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="cursor-pointer group"
                        onClick={() => onSelect(asset.id)}
                      >
                        <div className="aspect-square bg-primary/10 border border-primary/20 rounded-lg overflow-hidden mb-2 group-hover:ring-2 ring-primary transition-all">
                          <img
                            src={asset.url}
                            alt={asset.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-xs truncate">{asset.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}
