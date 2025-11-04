import { useState, useEffect } from "react";
import { Sparkles, X, Image as ImageIcon } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Scene } from "./SceneCard";
import { ProjectConfig } from "./ProjectSetupDialog";

export interface AIGeneratorState {
  projectDescription: string;
  targetDuration: string;
  theme: string;
  style: string;
  selectedAssets: string[];
}

interface AISceneGeneratorProps {
  onScenesGenerated: (scenes: Scene[]) => void;
  geminiApiKey: string;
  projectConfig: ProjectConfig | null;
  projectAssets: Array<{ id: string; name: string; url: string }>;
  onStateChange?: (state: AIGeneratorState) => void;
  initialState?: AIGeneratorState | null;
}

export function AISceneGenerator({ 
  onScenesGenerated, 
  geminiApiKey, 
  projectConfig, 
  projectAssets,
  onStateChange,
  initialState 
}: AISceneGeneratorProps) {
  const [projectDescription, setProjectDescription] = useState(initialState?.projectDescription || "");
  const [targetDuration, setTargetDuration] = useState(initialState?.targetDuration || "16");
  const [theme, setTheme] = useState(initialState?.theme || "");
  const [style, setStyle] = useState(initialState?.style || "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedAssets, setSelectedAssets] = useState<string[]>(initialState?.selectedAssets || []);
  const [showAssetSelector, setShowAssetSelector] = useState(false);

  // Notify parent component of state changes
  useEffect(() => {
    if (onStateChange) {
      onStateChange({
        projectDescription,
        targetDuration,
        theme,
        style,
        selectedAssets,
      });
    }
  }, [projectDescription, targetDuration, theme, style, selectedAssets, onStateChange]);

  const handleToggleAsset = (assetId: string) => {
    if (selectedAssets.includes(assetId)) {
      setSelectedAssets(selectedAssets.filter(id => id !== assetId));
    } else {
      setSelectedAssets([...selectedAssets, assetId]);
    }
  };

  const handleRemoveAsset = (assetId: string) => {
    setSelectedAssets(selectedAssets.filter(id => id !== assetId));
  };

  const handleGenerateScenes = async () => {
    if (!geminiApiKey) {
      alert("Please enter your Gemini API key first");
      return;
    }
    
    if (!projectDescription.trim()) {
      alert("Please describe what you want for your video ad");
      return;
    }

    setIsGenerating(true);

    try {
      // Call Gemini API
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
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
                    text: `You are a professional video ad scene generator and cinematographer. Based on the following requirements, generate an extremely detailed, comprehensive scene-by-scene breakdown for a video ad.

Project Configuration:
- Project Name: ${projectConfig?.name || "Untitled"}
- Template Format: ${projectConfig?.templateFormat || "Not specified"}
- Total Duration: ${targetDuration} seconds (must be divided into 8-second scenes)
- Theme: ${theme || "Not specified"}
- Style: ${style || "Not specified"}

Available Assets (to be used in scenes):
${selectedAssets.length > 0 ? selectedAssets.map(id => {
  const asset = projectAssets.find(a => a.id === id);
  return asset ? `- ${asset.name}` : '';
}).filter(Boolean).join('\n') : '- No assets selected'}

User Description: ${projectDescription}

Generate scenes in the following JSON format (respond ONLY with valid JSON, no other text):
{
  "scenes": [
    {
      "duration": 8,
      "prompt": "EXTREMELY DETAILED description of what should happen in this scene.",
      "suggestedAssets": ["exact asset name from available assets list"],
      "colors": {
        "primary": "#hexcode",
        "secondary": "#hexcode"
      },
      "music": "music style suggestion"
    }
  ]
}

CRITICAL REQUIREMENTS FOR PROMPTS:
1. **Cover ALL items mentioned** in the user description - if they mention tomatoes, carrots, watermelons, etc., create scenes that showcase EACH item explicitly
2. **Extreme detail**: Each prompt must be 3-5 sentences minimum with:
   - Specific camera angles (close-up, wide shot, overhead, tracking shot, etc.)
   - Lighting details (natural light, soft lighting, dramatic shadows, golden hour, studio lighting, etc.)
   - Movement/motion (slow zoom, pan left, dolly in, static shot, rotating camera, etc.)
   - Visual details (texture, colors, reflections, depth of field, focus points, etc.)
   - Composition (rule of thirds, centered, foreground/background elements, etc.)
   - Atmosphere/mood (vibrant, moody, fresh, appetizing, energetic, etc.)
3. **Asset integration - CRITICAL**: 
   - When the user mentions logos, images, screenshots, or any visual assets, you MUST include them in the appropriate scene
   - In the prompt, explicitly state: "Use the [EXACT FILENAME] from the provided assets"
   - Add the exact filename to the "suggestedAssets" array
   - For logos mentioned at the end, place them in the final scene
   - For product images/screenshots, use them in the relevant scenes where those items are shown
   - DO NOT just describe what should appear - explicitly reference the asset file by name
4. **NO text overlays**: Do not include any text, titles, or overlays in the prompts - focus purely on visual cinematography
5. **Scene distribution**: If multiple items are mentioned, distribute them across different scenes or show multiple items per scene
6. **Continuity**: Ensure scenes flow logically and tell a cohesive story

Example of GOOD detailed prompts with asset usage:

WITHOUT assets:
"Open with an extreme close-up shot of glistening, ruby-red tomatoes arranged on a rustic wooden surface. Natural window light streams from the left, creating soft highlights on the water droplets covering the tomatoes' smooth skin. Camera slowly pushes in (dolly) to reveal the intricate texture and vibrant color saturation. Background is intentionally blurred (shallow depth of field, f/2.8) to keep focus on the tomatoes' appetizing appearance. The tomatoes should appear incredibly fresh with visible shine and natural imperfections that add authenticity."

WITH assets (PREFERRED when assets are available):
"Open with an extreme close-up shot of glistening, ruby-red tomatoes. Use the tomato_product.jpg from the provided assets as the main subject. Natural window light streams from the left, creating soft highlights on the water droplets covering the tomatoes' smooth skin. Camera slowly pushes in (dolly) to reveal the intricate texture and vibrant color saturation. Background is intentionally blurred (shallow depth of field, f/2.8) to keep focus on the tomatoes' appetizing appearance."
suggestedAssets: ["tomato_product.jpg"]

WITH logo at end:
"The logo materializes in the center of the screen against the stormy sky. Use the company_logo.png from the provided assets. The logo should be prominently displayed with an ethereal glow effect, centered in the frame. It holds for 2-3 seconds with dramatic lighting from the fire below creating an atmospheric reveal."
suggestedAssets: ["company_logo.png"]

Important:
- Make sure the total duration of all scenes adds up to ${targetDuration} seconds
- Each scene must be exactly 8 seconds
- Reference the project template format (${projectConfig?.templateFormat || "standard"}) when designing scenes
- Use the theme "${theme || "general"}" consistently across all scenes
- **MANDATORY**: If assets are available, you MUST reference them in your prompts and include EXACT filenames in the suggestedAssets array
- When user mentions "logo", "image", "screenshot" or any visual element, check the available assets list and include the matching file
- BE EXTREMELY DETAILED - think like a professional cinematographer writing shot lists
- ALWAYS check if there are available assets that match what the user is describing and include them!`,
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();
      
      // Log the full response for debugging
      console.log("Gemini API Response:", data);
      
      // Check for API errors
      if (data.error) {
        throw new Error(`Gemini API Error: ${data.error.message || JSON.stringify(data.error)}`);
      }
      
      if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
        const responseText = data.candidates[0].content.parts[0].text;
        console.log("Raw response text:", responseText);
        
        // Remove markdown code blocks if present
        const jsonText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        console.log("Cleaned JSON text:", jsonText);
        
        const parsedResponse = JSON.parse(jsonText);
        console.log("Parsed response:", parsedResponse);
        
        if (!parsedResponse.scenes || !Array.isArray(parsedResponse.scenes)) {
          throw new Error("Response does not contain a valid scenes array");
        }
        
        const scenes: Scene[] = parsedResponse.scenes.map((scene: any, index: number) => {
          // Map suggested asset names to actual asset IDs
          const sceneAssets = (scene.suggestedAssets || [])
            .map((assetName: string) => {
              const asset = projectAssets.find(a => a.name === assetName);
              return asset ? asset.id : null;
            })
            .filter(Boolean);
          
          return {
            id: crypto.randomUUID(),
            duration: scene.duration,
            prompt: scene.prompt,
            assets: sceneAssets,
            animationStyle: style || "smooth",
            brandColors: [scene.colors?.primary || "#000000", scene.colors?.secondary || "#ffffff"],
            musicTheme: scene.music || "",
            status: "pending" as const,
          };
        });

        onScenesGenerated(scenes);
      } else {
        console.error("Invalid response structure:", data);
        throw new Error(`Invalid response from Gemini API. Response: ${JSON.stringify(data)}`);
      }
    } catch (error) {
      console.error("Error generating scenes:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Failed to generate scenes: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="w-4 h-4" />
          AI Scene Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-4 pt-0 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="description">What do you want for your video ad?</Label>
          <Textarea
            id="description"
            placeholder="Describe your video ad idea in detail... (e.g., 'A promotional video for a new smartphone showing its key features like camera quality, battery life, and sleek design')"
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            rows={6}
            className="resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="duration">Target Duration (seconds)</Label>
            <Input
              id="duration"
              type="number"
              step="8"
              min="8"
              placeholder="16"
              value={targetDuration}
              onChange={(e) => setTargetDuration(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Must be multiple of 8</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="theme">Theme (optional)</Label>
            <Input
              id="theme"
              placeholder="e.g., Modern, Minimalist"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="style">Style (optional)</Label>
          <Input
            id="style"
            placeholder="e.g., Cinematic, Fast-paced, Professional"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Assets to Use</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setShowAssetSelector(true)}
            disabled={projectAssets.length === 0}
          >
            <ImageIcon className="w-4 h-4 mr-2" />
            {projectAssets.length === 0 ? "No Assets Available" : "Select Assets"}
          </Button>
          {selectedAssets.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {selectedAssets.map((assetId) => {
                const asset = projectAssets.find(a => a.id === assetId);
                return asset ? (
                  <Badge key={assetId} variant="secondary" className="text-xs gap-1">
                    {asset.name}
                    <X 
                      className="w-3 h-3 cursor-pointer" 
                      onClick={() => handleRemoveAsset(assetId)} 
                    />
                  </Badge>
                ) : null;
              })}
            </div>
          )}
        </div>

        <Button
          onClick={handleGenerateScenes}
          disabled={!projectDescription.trim() || !geminiApiKey || isGenerating}
          className="w-full"
          size="lg"
        >
          {isGenerating ? (
            "Generating Scenes..."
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Scenes with AI
            </>
          )}
        </Button>
      </CardContent>

      {/* Asset Selector Modal */}
      {showAssetSelector && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-background border rounded-lg shadow-lg w-[600px] max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold">Select Assets for AI Generation</h3>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setShowAssetSelector(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <ScrollArea className="flex-1 p-4">
              {projectAssets.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No assets available. Upload some assets first.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {projectAssets.map((asset) => {
                    const isSelected = selectedAssets.includes(asset.id);
                    return (
                      <div
                        key={asset.id}
                        className={`cursor-pointer group relative ${
                          isSelected ? 'ring-2 ring-primary' : ''
                        }`}
                        onClick={() => handleToggleAsset(asset.id)}
                      >
                        <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-2 group-hover:ring-2 ring-primary/50 transition-all">
                          <img
                            src={asset.url}
                            alt={asset.name}
                            className="w-full h-full object-cover"
                          />
                          {isSelected && (
                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                                <span className="text-primary-foreground font-bold">✓</span>
                              </div>
                            </div>
                          )}
                        </div>
                        <p className="text-xs truncate">{asset.name}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
            <div className="p-4 border-t flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                {selectedAssets.length} asset{selectedAssets.length !== 1 ? 's' : ''} selected
              </p>
              <Button onClick={() => setShowAssetSelector(false)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
