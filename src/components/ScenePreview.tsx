import { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Scene } from "./SceneCard";
import { Progress } from "./ui/progress";

interface ScenePreviewProps {
  scenes: Scene[];
  selectedSceneId: string | null;
}

export function ScenePreview({ scenes, selectedSceneId }: ScenePreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (selectedSceneId) {
      const index = scenes.findIndex(s => s.id === selectedSceneId);
      if (index !== -1) {
        setCurrentSceneIndex(index);
        setIsPlaying(false);
      }
    }
  }, [selectedSceneId, scenes]);

  const currentScene = scenes[currentSceneIndex];

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handlePrevious = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex(currentSceneIndex - 1);
      setIsPlaying(false);
      setProgress(0);
    }
  };

  const handleNext = () => {
    if (currentSceneIndex < scenes.length - 1) {
      setCurrentSceneIndex(currentSceneIndex + 1);
      setIsPlaying(false);
      setProgress(0);
    }
  };

  const handleVideoEnded = () => {
    // Move to next scene if available
    if (currentSceneIndex < scenes.length - 1) {
      setCurrentSceneIndex(currentSceneIndex + 1);
      setProgress(0);
    } else {
      setIsPlaying(false);
      setProgress(100);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const percent = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(percent);
    }
  };

  const playAllScenes = () => {
    setCurrentSceneIndex(0);
    setIsPlaying(true);
    setProgress(0);
  };

  if (scenes.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-2xl">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center text-muted-foreground">
              <p className="text-lg mb-2">No scenes to preview</p>
              <p className="text-sm">Add scenes to start building your video</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6">
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 flex flex-col p-6">
          {/* Preview Area */}
          <div className="flex-1 flex items-center justify-center bg-muted rounded-lg mb-4">
            {currentScene?.status === "generated" && currentScene.generatedVideoUrl ? (
              <video
                ref={videoRef}
                src={currentScene.generatedVideoUrl}
                className="max-w-full max-h-full rounded"
                onEnded={handleVideoEnded}
                onTimeUpdate={handleTimeUpdate}
              />
            ) : (
              <div className="text-center p-8">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-lg font-medium mb-2">
                  Scene {currentSceneIndex + 1} hasn't been generated
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload a video or generate this scene to preview
                </p>
                {currentScene?.prompt && (
                  <div className="max-w-md mx-auto p-4 bg-background rounded-lg">
                    <p className="text-sm text-left">{currentScene.prompt}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <Progress value={progress} className="mb-4" />

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePrevious}
                disabled={currentSceneIndex === 0}
              >
                <SkipBack className="w-4 h-4" />
              </Button>
              
              <Button
                variant="outline"
                size="icon"
                onClick={handlePlayPause}
                disabled={!currentScene?.generatedVideoUrl}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={handleNext}
                disabled={currentSceneIndex === scenes.length - 1}
              >
                <SkipForward className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                Scene {currentSceneIndex + 1} of {scenes.length}
              </span>
              <Button variant="outline" onClick={playAllScenes}>
                Play All Scenes
              </Button>
            </div>
          </div>

          {/* Scene Info */}
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Scene {currentSceneIndex + 1}</span>
              <span className="text-sm text-muted-foreground">
                {currentScene?.duration}s
              </span>
            </div>
            {currentScene?.prompt && (
              <p className="text-sm text-muted-foreground">
                {currentScene.prompt}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
