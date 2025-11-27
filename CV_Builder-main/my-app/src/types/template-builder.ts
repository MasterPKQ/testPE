/**
 * Template Builder Types
 * Định nghĩa các types cho hệ thống drag & drop template builder
 */

// Section types that can be added to template
export type SectionType =
  | "header"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "awards"
  | "languages"
  | "certifications";

// Template section in canvas
export interface TemplateSection {
  id: string;
  type: SectionType;
  order: number;
  visible: boolean;
  config: SectionConfig;
}

// Section-specific configuration
export interface SectionConfig {
  alignment?: "left" | "center" | "right";
  showPhoto?: boolean;
  maxLines?: number;
  showCompanyLogo?: boolean;
  showLogo?: boolean;
  layout?: "vertical" | "horizontal" | "grid" | "list" | "tags";
  columns?: number;
  showLevel?: boolean;
  showThumbnail?: boolean;
  // Text content templates (mẫu text có thể chỉnh sửa)
  sampleData?: {
    name?: string;
    title?: string;
    email?: string;
    phone?: string;
    location?: string;
    summary?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

// Template configuration (colors, fonts, layout)
export interface TemplateConfig {
  layout: LayoutConfig;
  colors: ColorConfig;
  typography: TypographyConfig;
  spacing: SpacingConfig;
}

export interface LayoutConfig {
  type: "single-column" | "two-column" | "three-column";
  maxWidth: string;
  sections: string[];
}

export interface ColorConfig {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  textLight: string;
  background: string;
  border: string;
}

export interface TypographyConfig {
  headingFont: string;
  bodyFont: string;
  headingSize: string;
  bodySize: string;
  lineHeight: string;
  letterSpacing: string;
}

export interface SpacingConfig {
  sectionGap: string;
  padding: string;
  margin: string;
}

// Available component definition
export interface AvailableComponent {
  id: string;
  type: SectionType;
  name: string;
  icon: string;
  description: string;
  fields: string[];
}

// Template save payload
export interface SaveTemplatePayload {
  name: string;
  description: string;
  category: string;
  style: string;
  isPremium: boolean;
  thumbnailUrl?: string;
  htmlStructure: string;
  templateConfig: TemplateConfig;
}
