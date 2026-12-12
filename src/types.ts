import type { FC } from "react";
import { LucideIcon } from "lucide-react";

export interface Tool {
  id: string;
  name: string;
  description: string;
  longDescription?: string;
  usageExamples?: { title: string; description: string }[];
  icon: LucideIcon;
  category: "Image" | "Text" | "Code" | "AI" | "Tool" | "Vision & Forensics";
  component: FC<any>;
  isLarge?: boolean;
}
