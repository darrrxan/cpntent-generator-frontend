import { useState, useEffect } from "react";
import { Plus, Upload, Download, Image as ImageIcon, Sparkles, X, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { collection, getDocs, addDoc, query, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { uploadFile } from "../lib/projectService";

interface Asset {
  id: string;
  name: string;
  url: string;
  prompt?: string;
  createdAt: number;
  type: "uploaded" | "generated";
}

export function MyAssets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState("");

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    setIsLoading(true);
    try {
      const assetsQuery = query(
        collection(db, "globalAssets"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(assetsQuery);
      
      const loadedAssets: Asset[] = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as Asset));
      
      setAssets(loadedAssets);
    } catch (error) {
      console.error("Error loading assets:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAsset = () => {
    setShowCreateModal(true);
  };

  const handleUploadAsset = () => {
    setShowUploadModal(true);
  };

  const handleAssetClick = (asset: Asset) => {
    setSelectedAsset(asset);
  };

  const handleDownload = (asset: Asset) => {
    // Direct download using Firebase Storage URL (no CORS issues)
    const a = document.createElement('a');
    a.href = asset.url;
    a.download = asset.name;
    a.target = '_blank'; // Open in new tab as fallback
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-semibold">My Assets</h1>
            <p className="text-sm text-muted-foreground">
              Create or upload assets to use across all your projects
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="gemini-key-assets" className="text-sm text-muted-foreground">
              Gemini API Key:
            </Label>
            <Input
              id="gemini-key-assets"
              type="password"
              placeholder="For image generation"
              className="w-64"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleCreateAsset}>
            <Sparkles className="w-4 h-4 mr-2" />
            Create Asset
          </Button>
          <Button variant="outline" onClick={handleUploadAsset}>
            <Upload className="w-4 h-4 mr-2" />
            Upload Asset
          </Button>
        </div>
      </div>

      {/* Assets Grid */}
      <ScrollArea className="flex-1">
        <div className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
                <p className="text-muted-foreground">Loading assets...</p>
              </div>
            </div>
          ) : assets.length === 0 ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No assets yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create or upload your first asset to get started
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={handleCreateAsset}>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Create Asset
                  </Button>
                  <Button variant="outline" onClick={handleUploadAsset}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Asset
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {assets.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onClick={() => handleAssetClick(asset)}
                />
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Create Asset Modal */}
      {showCreateModal && (
        <CreateAssetModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          geminiApiKey={geminiApiKey}
          onAssetCreated={loadAssets}
        />
      )}

      {/* Upload Asset Modal */}
      {showUploadModal && (
        <UploadAssetModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onAssetUploaded={loadAssets}
        />
      )}

      {/* Asset Detail Modal */}
      {selectedAsset && (
        <AssetDetailModal
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
          onDownload={() => handleDownload(selectedAsset)}
        />
      )}
    </div>
  );
}

// Asset Card Component (Polaroid Style)
function AssetCard({ asset, onClick }: { asset: Asset; onClick: () => void }) {
  return (
    <Card
      className="cursor-pointer hover:shadow-xl transition-all transform hover:-translate-y-1 bg-white dark:bg-slate-900"
      onClick={onClick}
    >
      <CardContent className="p-3">
        {/* Polaroid Photo */}
        <div className="bg-white dark:bg-slate-800 p-2 shadow-inner">
          <div className="aspect-square bg-muted rounded overflow-hidden">
            <img
              src={asset.url}
              alt={asset.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        {/* Polaroid Caption */}
        <div className="mt-3 text-center">
          <p className="text-sm font-medium truncate px-2">{asset.name}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// Create Asset Modal
function CreateAssetModal({
  isOpen,
  onClose,
  geminiApiKey,
  onAssetCreated,
}: {
  isOpen: boolean;
  onClose: () => void;
  geminiApiKey: string;
  onAssetCreated: () => void;
}) {
  const [assetName, setAssetName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleGenerate = async () => {
    if (!geminiApiKey) {
      alert("Please enter your Gemini API key first");
      return;
    }

    if (!prompt.trim()) {
      alert("Please enter a prompt");
      return;
    }

    setIsGenerating(true);
    setGeneratedImageUrl(null);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${geminiApiKey}`,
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
          }),
        }
      );

      const data = await response.json();
      console.log("Gemini Image Response:", data);

      if (data.error) {
        throw new Error(`Gemini API Error: ${data.error.message || JSON.stringify(data.error)}`);
      }

      // Look through all parts for inlineData (image) - note: API uses camelCase
      if (data.candidates && data.candidates[0]?.content?.parts) {
        const parts = data.candidates[0].content.parts;
        
        for (const part of parts) {
          // Check for both camelCase (inlineData) and snake_case (inline_data)
          const inlineData = part.inlineData || part.inline_data;
          if (inlineData) {
            const base64Image = inlineData.data;
            const mimeType = inlineData.mimeType || inlineData.mime_type;
            const imageUrl = `data:${mimeType};base64,${base64Image}`;
            setGeneratedImageUrl(imageUrl);
            return; // Exit after finding the image
          }
        }
        
        throw new Error("No image data in response");
      } else {
        throw new Error("No image data in response");
      }
    } catch (error) {
      console.error("Error generating image:", error);
      alert(`Failed to generate image: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedImageUrl) {
      alert("Please generate an image first");
      return;
    }

    if (!assetName.trim()) {
      alert("Please enter an asset name");
      return;
    }

    setIsSaving(true);

    try {
      // Convert base64 to blob
      const base64Data = generatedImageUrl.split(",")[1];
      const mimeType = generatedImageUrl.match(/data:([^;]+);/)?.[1] || "image/jpeg";
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });

      // Create a file from blob
      const file = new File([blob], `${assetName}.jpg`, { type: mimeType });

      // Upload to Firebase Storage (we'll use a special "global-assets" project ID)
      const uploadedUrl = await uploadFile("global-assets", file, "asset");

      // Save to Firestore global assets collection
      await addDoc(collection(db, "globalAssets"), {
        name: assetName,
        url: uploadedUrl,
        prompt: prompt,
        createdAt: Date.now(),
        type: "generated",
      });

      alert("Asset saved successfully!");
      onAssetCreated();
      onClose();
    } catch (error) {
      console.error("Error saving asset:", error);
      alert("Failed to save asset. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Asset</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Asset Name */}
          <div className="space-y-2">
            <Label>Asset Name</Label>
            <Input
              placeholder="e.g., Product Hero Image"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
            />
          </div>

          {/* Prompt */}
          <div className="space-y-2">
            <Label>Image Prompt</Label>
            <Textarea
              placeholder="Describe the image you want to generate..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
            />
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Image
              </>
            )}
          </Button>

          {/* Image Preview - Polaroid Style */}
          <div className="bg-white dark:bg-slate-900 p-4 shadow-lg">
            <div className="bg-gray-100 dark:bg-slate-800 p-3">
              <div className="aspect-square bg-muted rounded flex items-center justify-center overflow-hidden">
                {generatedImageUrl ? (
                  <img
                    src={generatedImageUrl}
                    alt="Generated"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <ImageIcon className="w-16 h-16 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Your generated image will appear here</p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                {assetName || "Untitled Asset"}
              </p>
            </div>
          </div>

          {/* Save Button */}
          {generatedImageUrl && (
            <Button
              onClick={handleSave}
              disabled={isSaving || !assetName.trim()}
              className="w-full"
              variant="default"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Asset"
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Upload Asset Modal
function UploadAssetModal({
  isOpen,
  onClose,
  onAssetUploaded,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAssetUploaded: () => void;
}) {
  const [assetName, setAssetName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      if (!assetName) {
        setAssetName(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please select a file");
      return;
    }

    if (!assetName.trim()) {
      alert("Please enter an asset name");
      return;
    }

    setIsUploading(true);

    try {
      // Upload to Firebase Storage
      const uploadedUrl = await uploadFile("global-assets", selectedFile, "asset");

      // Save to Firestore global assets collection
      await addDoc(collection(db, "globalAssets"), {
        name: assetName,
        url: uploadedUrl,
        createdAt: Date.now(),
        type: "uploaded",
      });

      alert("Asset uploaded successfully!");
      onAssetUploaded();
      onClose();
    } catch (error) {
      console.error("Error uploading asset:", error);
      alert("Failed to upload asset. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Asset</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Asset Name */}
          <div className="space-y-2">
            <Label>Asset Name</Label>
            <Input
              placeholder="e.g., Company Logo"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label>Select Image</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
            />
          </div>

          {/* Image Preview - Polaroid Style */}
          {previewUrl && (
            <div className="bg-white dark:bg-slate-900 p-4 shadow-lg">
              <div className="bg-gray-100 dark:bg-slate-800 p-3">
                <div className="aspect-square bg-muted rounded flex items-center justify-center overflow-hidden">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="mt-3 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {assetName || "Untitled Asset"}
                </p>
              </div>
            </div>
          )}

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={isUploading || !selectedFile || !assetName.trim()}
            className="w-full"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Upload Asset
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Asset Detail Modal
function AssetDetailModal({
  asset,
  onClose,
  onDownload,
}: {
  asset: Asset;
  onClose: () => void;
  onDownload: () => void;
}) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{asset.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Large Image - Polaroid Style */}
          <div className="bg-white dark:bg-slate-900 p-6 shadow-xl">
            <div className="bg-gray-100 dark:bg-slate-800 p-4">
              <div className="aspect-square bg-muted rounded overflow-hidden">
                <img
                  src={asset.url}
                  alt={asset.name}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className="text-lg font-semibold">{asset.name}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {asset.type === "generated" ? "Generated" : "Uploaded"} •{" "}
                {new Date(asset.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Prompt (if generated) */}
          {asset.prompt && (
            <div className="space-y-2">
              <Label>Generation Prompt</Label>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm">{asset.prompt}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={onDownload} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" onClick={onClose} className="flex-1">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
