import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  Play,
  Instagram,
  Youtube,
  Facebook,
  Twitter,
  Linkedin,
  Sparkles,
  Upload,
  X,
  Plus,
  Loader2,
  Check,
} from "lucide-react";
import { db } from "../lib/firebase";
import { collection, getDocs, query, orderBy, addDoc } from "firebase/firestore";
import { uploadFile } from "../lib/projectService";

interface ExportedVideo {
  id: string;
  name: string;
  url: string;
  projectId?: string;
  projectName?: string;
  duration: number;
  createdAt: number;
}

interface Post {
  id: string;
  videoName: string;
  videoUrl: string;
  platform: string;
  title?: string;
  description: string;
  hashtags: string;
  createdAt: number;
  status: "draft" | "scheduled" | "published";
}

const SOCIAL_PLATFORMS = [
  { id: "instagram-feed", name: "Instagram Feed", icon: Instagram, color: "bg-gradient-to-br from-purple-500 to-pink-500" },
  { id: "instagram-reels", name: "Instagram Reels", icon: Instagram, color: "bg-gradient-to-br from-purple-600 to-pink-600" },
  { id: "instagram-stories", name: "Instagram Stories", icon: Instagram, color: "bg-gradient-to-br from-purple-400 to-pink-400" },
  { id: "youtube", name: "YouTube", icon: Youtube, color: "bg-red-600" },
  { id: "youtube-shorts", name: "YouTube Shorts", icon: Youtube, color: "bg-red-500" },
  { id: "facebook", name: "Facebook", icon: Facebook, color: "bg-blue-600" },
  { id: "twitter", name: "Twitter/X", icon: Twitter, color: "bg-black" },
  { id: "linkedin", name: "LinkedIn", icon: Linkedin, color: "bg-blue-700" },
  { id: "tiktok", name: "TikTok", icon: Play, color: "bg-black" },
];

export default function Posts({
  geminiApiKey,
  onApiKeyChange,
}: {
  geminiApiKey: string;
  onApiKeyChange: (key: string) => void;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const postsQuery = query(
        collection(db, "posts"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(postsQuery);
      
      const loadedPosts = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Post[];
      
      setPosts(loadedPosts);
    } catch (error) {
      console.error("Error loading posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePost = () => {
    setShowCreateModal(true);
  };

  const handlePostCreated = () => {
    loadPosts();
    setShowCreateModal(false);
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Posts</h1>
            <p className="text-sm text-muted-foreground">
              Create and manage social media posts for your videos
            </p>
          </div>
          <Button onClick={handleCreatePost}>
            <Plus className="w-4 h-4 mr-2" />
            Create Post
          </Button>
        </div>

        {/* API Key Input */}
        <div className="flex gap-2">
          <Input
            type="password"
            placeholder="Enter Gemini API Key for AI content generation"
            value={geminiApiKey}
            onChange={(e) => onApiKeyChange(e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      {/* Posts Grid */}
      <ScrollArea className="flex-1 p-6">
        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Loading posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <Play className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first post by selecting a video and adding content
            </p>
            <Button onClick={handleCreatePost}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Post
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Card
                key={post.id}
                className="overflow-hidden cursor-pointer hover:ring-2 ring-primary transition-all group"
              >
                <div className="aspect-video bg-black relative">
                  <video
                    src={post.videoUrl}
                    className="w-full h-full object-cover"
                    preload="metadata"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className={
                      post.status === "published" ? "bg-green-500" :
                      post.status === "scheduled" ? "bg-blue-500" :
                      "bg-gray-500"
                    }>
                      {post.status}
                    </Badge>
                  </div>
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="w-12 h-12 text-white" />
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold truncate">{post.videoName}</h3>
                    {getPlatformIcon(post.platform)}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                    {post.description}
                  </p>
                  <Badge variant="secondary" className="text-xs">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Create Post Modal */}
      {showCreateModal && (
        <CreatePostModal
          geminiApiKey={geminiApiKey}
          onClose={() => setShowCreateModal(false)}
          onPostCreated={handlePostCreated}
        />
      )}
    </div>
  );
}

function getPlatformIcon(platform: string) {
  const iconClass = "w-4 h-4";
  switch (platform) {
    case "instagram-feed":
    case "instagram-reels":
    case "instagram-stories":
      return <Instagram className={iconClass} />;
    case "youtube":
    case "youtube-shorts":
      return <Youtube className={iconClass} />;
    case "facebook":
      return <Facebook className={iconClass} />;
    case "twitter":
      return <Twitter className={iconClass} />;
    case "linkedin":
      return <Linkedin className={iconClass} />;
    default:
      return <Play className={iconClass} />;
  }
}

function CreatePostModal({
  geminiApiKey,
  onClose,
  onPostCreated,
}: {
  geminiApiKey: string;
  onClose: () => void;
  onPostCreated: () => void;
}) {
  const [step, setStep] = useState<"select-video" | "create-content">("select-video");
  const [selectedVideo, setSelectedVideo] = useState<ExportedVideo | null>(null);
  const [exportedVideos, setExportedVideos] = useState<ExportedVideo[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (step === "select-video") {
      loadExportedVideos();
    }
  }, [step]);

  const loadExportedVideos = async () => {
    setIsLoadingVideos(true);
    try {
      const projectsQuery = query(collection(db, "projects"));
      const projectsSnapshot = await getDocs(projectsQuery);

      const allVideos: ExportedVideo[] = [];

      for (const projectDoc of projectsSnapshot.docs) {
        const projectData = projectDoc.data();
        
        if (projectData.scenes) {
          projectData.scenes.forEach((scene: any, index: number) => {
            if (scene.videoUrl) {
              allVideos.push({
                id: `${projectDoc.id}-scene-${index}`,
                name: `${projectData.name || "Untitled"} - Scene ${index + 1}`,
                url: scene.videoUrl,
                projectId: projectDoc.id,
                projectName: projectData.name || "Untitled",
                duration: scene.duration || 8,
                createdAt: projectData.lastUpdated || Date.now(),
              });
            }
          });
        }

        if (projectData.finalVideoUrl) {
          allVideos.push({
            id: `${projectDoc.id}-final`,
            name: `${projectData.name || "Untitled"} - Final Export`,
            url: projectData.finalVideoUrl,
            projectId: projectDoc.id,
            projectName: projectData.name || "Untitled",
            duration: projectData.scenes?.reduce((sum: number, s: any) => sum + (s.duration || 8), 0) || 0,
            createdAt: projectData.lastUpdated || Date.now(),
          });
        }
      }

      allVideos.sort((a, b) => b.createdAt - a.createdAt);
      setExportedVideos(allVideos);
    } catch (error) {
      console.error("Error loading exported videos:", error);
    } finally {
      setIsLoadingVideos(false);
    }
  };

  const handleVideoSelect = (video: ExportedVideo) => {
    setSelectedVideo(video);
    setStep("create-content");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      alert("Please upload a video file");
      return;
    }

    setIsUploading(true);
    try {
      const uploadedUrl = await uploadFile("posts", file, "video");
      
      const customVideo: ExportedVideo = {
        id: `custom-${Date.now()}`,
        name: file.name,
        url: uploadedUrl,
        duration: 0, // Will be determined by video element
        createdAt: Date.now(),
      };

      setSelectedVideo(customVideo);
      setStep("create-content");
    } catch (error) {
      console.error("Error uploading video:", error);
      alert("Failed to upload video");
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerateWithAI = async () => {
    if (!geminiApiKey) {
      alert("Please enter your Gemini API key first");
      return;
    }

    if (!selectedPlatform || !selectedVideo) {
      alert("Please select a platform first");
      return;
    }

    setIsGenerating(true);

    try {
      const platformInfo = SOCIAL_PLATFORMS.find((p) => p.id === selectedPlatform);
      const prompt = `Analyze this video and create engaging social media content for ${platformInfo?.name}.

Video Name: ${selectedVideo.name}
Video Duration: ${selectedVideo.duration || "Unknown"} seconds
${selectedVideo.projectName ? `Project: ${selectedVideo.projectName}` : ""}

Based on the video name and context, generate:
1. A catchy title (if applicable for the platform)
2. An engaging description/caption (2-3 sentences, optimized for ${platformInfo?.name})
3. 8-12 relevant hashtags

Format the response as JSON:
{
  "title": "...",
  "description": "...",
  "hashtags": ["tag1", "tag2", ...]
}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
            generationConfig: {
              response_mime_type: "application/json",
            },
          }),
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(`Gemini API Error: ${data.error.message || JSON.stringify(data.error)}`);
      }

      if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
        const generatedContent = JSON.parse(data.candidates[0].content.parts[0].text);
        setTitle(generatedContent.title || "");
        setDescription(generatedContent.description || "");
        setHashtags(generatedContent.hashtags?.join(" ") || "");
      } else {
        throw new Error("No content generated");
      }
    } catch (error) {
      console.error("Error generating content:", error);
      alert(`Failed to generate content: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSavePost = async () => {
    if (!selectedVideo || !selectedPlatform) {
      alert("Please select a video and platform");
      return;
    }

    setIsSaving(true);
    try {
      await addDoc(collection(db, "posts"), {
        videoName: selectedVideo.name,
        videoUrl: selectedVideo.url,
        platform: selectedPlatform,
        title: title,
        description: description,
        hashtags: hashtags,
        createdAt: Date.now(),
        status: "draft",
      });

      alert("Post saved successfully!");
      onPostCreated();
    } catch (error) {
      console.error("Error saving post:", error);
      alert("Failed to save post");
    } finally {
      setIsSaving(false);
    }
  };

  const needsTitle = selectedPlatform === "youtube" || selectedPlatform === "youtube-shorts";

  if (step === "select-video") {
    return (
      <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-background border rounded-lg shadow-lg w-full max-w-6xl max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between p-6 border-b">
            <div>
              <h2 className="text-xl font-bold">Select Video</h2>
              <p className="text-sm text-muted-foreground">
                Choose from exported videos or upload your own
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-6">
            {/* Upload Section */}
            <div className="mb-6">
              <label htmlFor="video-upload" className="cursor-pointer">
                <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors">
                  {isUploading ? (
                    <>
                      <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">Uploading video...</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="font-medium mb-1">Upload Your Own Video</p>
                      <p className="text-sm text-muted-foreground">Click to browse</p>
                    </>
                  )}
                </div>
              </label>
              <input
                id="video-upload"
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
            </div>

            {/* Exported Videos */}
            <div>
              <h3 className="font-semibold mb-3">Exported Videos</h3>
              {isLoadingVideos ? (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">Loading videos...</p>
                </div>
              ) : exportedVideos.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No exported videos found</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {exportedVideos.map((video) => (
                    <Card
                      key={video.id}
                      className="overflow-hidden cursor-pointer hover:ring-2 ring-primary transition-all group"
                      onClick={() => handleVideoSelect(video)}
                    >
                      <div className="aspect-video bg-black relative">
                        <video
                          src={video.url}
                          className="w-full h-full object-cover"
                          preload="metadata"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Check className="w-8 h-8 text-white" />
                        </div>
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-medium truncate">{video.name}</p>
                        {video.projectName && (
                          <p className="text-xs text-muted-foreground truncate">
                            {video.projectName}
                          </p>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    );
  }

  // Content creation step
  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-background border rounded-lg shadow-lg w-full max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-bold">{selectedVideo?.name}</h2>
            <p className="text-sm text-muted-foreground">Create social media post</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Left: Video Preview */}
          <div className="w-1/2 border-r p-6 flex flex-col">
            <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
              <video src={selectedVideo?.url} controls className="w-full h-full" />
            </div>
            <div className="space-y-2">
              {selectedVideo?.duration && selectedVideo.duration > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="font-medium">{selectedVideo.duration}s</span>
                </div>
              )}
              {selectedVideo?.projectName && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Project:</span>
                  <span className="font-medium">{selectedVideo.projectName}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Platform Selection & Content */}
          <ScrollArea className="w-1/2 p-6">
            <div className="space-y-6">
              {/* Platform Selection */}
              <div>
                <h3 className="font-semibold mb-3">Select Platform</h3>
                <div className="grid grid-cols-2 gap-2">
                  {SOCIAL_PLATFORMS.map((platform) => {
                    const Icon = platform.icon;
                    const isSelected = selectedPlatform === platform.id;
                    return (
                      <Button
                        key={platform.id}
                        variant={isSelected ? "default" : "outline"}
                        className={`justify-start gap-2 ${isSelected ? platform.color + " text-white" : ""}`}
                        onClick={() => setSelectedPlatform(platform.id)}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs">{platform.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* AI Generate Button */}
              {selectedPlatform && (
                <>
                  <Button
                    className="w-full"
                    onClick={handleGenerateWithAI}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate with AI
                      </>
                    )}
                  </Button>

                  {/* Content Fields */}
                  <div className="space-y-4">
                    {needsTitle && (
                      <div>
                        <label className="text-sm font-medium mb-2 block">Title</label>
                        <Input
                          placeholder="Enter video title..."
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Description / Caption
                      </label>
                      <Textarea
                        placeholder="Enter description..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={6}
                        className="resize-none"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Hashtags</label>
                      <Textarea
                        placeholder="#hashtag1 #hashtag2 #hashtag3"
                        value={hashtags}
                        onChange={(e) => setHashtags(e.target.value)}
                        rows={3}
                        className="resize-none"
                      />
                    </div>

                    {/* Save and Upload Buttons */}
                    <div className="space-y-2">
                      <Button
                        className="w-full"
                        size="lg"
                        onClick={handleSavePost}
                        disabled={isSaving || !description}
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          "Save Post"
                        )}
                      </Button>
                      <Button className="w-full" size="lg" variant="outline" disabled>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload to {SOCIAL_PLATFORMS.find((p) => p.id === selectedPlatform)?.name} (Coming Soon)
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
