import { useState } from "react";
import { Navigation } from "./components/Navigation";
import { Dashboard } from "./components/Dashboard";
import { ContentStudio } from "./components/ContentStudio";
import { SceneBuilder } from "./components/SceneBuilder";
import { MyAssets } from "./components/MyAssets";
import Posts from "./components/Posts";
import { Analytics } from "./components/Analytics";
import { AdminPages } from "./components/AdminPages";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [geminiApiKey, setGeminiApiKey] = useState("");

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard setActiveTab={setActiveTab} />;
      case "scene-builder":
        return <SceneBuilder />;
      case "my-assets":
        return <MyAssets />;
      case "posts":
        return <Posts geminiApiKey={geminiApiKey} onApiKeyChange={setGeminiApiKey} />;
      case "content-studio":
        return <ContentStudio />;
      case "analytics":
        return <Analytics />;
      case "datasets":
      case "training":
      case "logs":
      case "settings":
        return <AdminPages activeTab={activeTab} />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
}