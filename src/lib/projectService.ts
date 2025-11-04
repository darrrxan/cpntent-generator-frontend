import { doc, setDoc, getDoc, collection, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import { Scene } from "../components/SceneCard";
import { ProjectConfig } from "../components/ProjectSetupDialog";

export interface ProjectData {
  id: string;
  config: ProjectConfig;
  scenes: Scene[];
  assets: Array<{ id: string; name: string; url: string }>;
  geminiApiKey?: string;
  aiGeneratorState?: {
    projectDescription: string;
    targetDuration: string;
    theme: string;
    style: string;
    selectedAssets: string[];
  };
  lastUpdated: number;
}

/**
 * Save complete project data to Firebase
 */
export async function saveProject(projectId: string, data: Omit<ProjectData, "id" | "lastUpdated">): Promise<void> {
  try {
    const projectRef = doc(db, "projects", projectId);
    const existingProject = await getDoc(projectRef);
    
    await setDoc(projectRef, {
      ...data,
      id: projectId,
      createdAt: existingProject.exists() ? existingProject.data().createdAt : Date.now(),
      lastUpdated: Date.now(),
    });
    console.log("Project saved successfully:", projectId);
  } catch (error) {
    console.error("Error saving project:", error);
    throw error;
  }
}

/**
 * Load project data from Firebase
 */
export async function loadProject(projectId: string): Promise<ProjectData | null> {
  try {
    const projectRef = doc(db, "projects", projectId);
    const projectSnap = await getDoc(projectRef);

    if (projectSnap.exists()) {
      return projectSnap.data() as ProjectData;
    } else {
      console.log("No project found with ID:", projectId);
      return null;
    }
  } catch (error) {
    console.error("Error loading project:", error);
    throw error;
  }
}

/**
 * Upload file to Firebase Storage and return download URL
 */
export async function uploadFile(
  projectId: string,
  file: File,
  type: "asset" | "video"
): Promise<string> {
  try {
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const filePath = `projects/${projectId}/${type}s/${fileName}`;
    const storageRef = ref(storage, filePath);

    // Upload file
    await uploadBytes(storageRef, file);

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    console.log(`${type} uploaded successfully:`, downloadURL);
    
    return downloadURL;
  } catch (error) {
    console.error(`Error uploading ${type}:`, error);
    throw error;
  }
}

/**
 * Update specific scene in project
 */
export async function updateScene(
  projectId: string,
  sceneId: string,
  sceneData: Partial<Scene>
): Promise<void> {
  try {
    const projectRef = doc(db, "projects", projectId);
    const projectSnap = await getDoc(projectRef);

    if (projectSnap.exists()) {
      const project = projectSnap.data() as ProjectData;
      const updatedScenes = project.scenes.map((scene) =>
        scene.id === sceneId ? { ...scene, ...sceneData } : scene
      );

      await updateDoc(projectRef, {
        scenes: updatedScenes,
        lastUpdated: Date.now(),
      });
      console.log("Scene updated successfully:", sceneId);
    }
  } catch (error) {
    console.error("Error updating scene:", error);
    throw error;
  }
}

/**
 * Save AI generator state
 */
export async function saveAIGeneratorState(
  projectId: string,
  state: {
    projectDescription: string;
    targetDuration: string;
    theme: string;
    style: string;
    selectedAssets: string[];
  }
): Promise<void> {
  try {
    const projectRef = doc(db, "projects", projectId);
    await updateDoc(projectRef, {
      aiGeneratorState: state,
      lastUpdated: Date.now(),
    });
    console.log("AI generator state saved");
  } catch (error) {
    console.error("Error saving AI generator state:", error);
    throw error;
  }
}
