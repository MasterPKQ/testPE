// Template Configuration Types
export interface TemplateLayout {
  type: 'single-column' | 'two-column' | 'three-column';
  sections: string[];
  sidebar?: {
    position: 'left' | 'right';
    width: string;
  };
}

export interface TemplateColors {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  textLight?: string;
  background: string;
  border?: string;
}

export interface TemplateTypography {
  headingFont: string;
  bodyFont: string;
  headingSize: string;
  bodySize: string;
  lineHeight?: string;
  letterSpacing?: string;
}

export interface TemplateSpacing {
  sectionGap: string;
  padding?: string;
  margin?: string;
}

export interface TemplateAdvanced {
  showPhoto?: boolean;
  showIcons?: boolean;
  iconStyle?: 'solid' | 'outline';
  borderRadius?: string;
  shadowLevel?: 'none' | 'light' | 'medium' | 'heavy';
}

export interface TemplateConfig {
  layout: TemplateLayout;
  colors: TemplateColors;
  typography: TemplateTypography;
  spacing: TemplateSpacing;
  advanced?: TemplateAdvanced;
}

// Main Template Entity
export interface Template {
  id: number;
  name: string;
  description: string;
  category: 'IT' | 'Business' | 'Creative' | 'Education' | 'Healthcare';
  style: 'modern' | 'classic' | 'minimal' | 'creative';
  thumbnailUrl: string;
  compiledFilePath?: string;
  isPremium: boolean;
  templateConfig?: TemplateConfig;
  createdAt?: string;
  updatedAt?: string;
}

// API Response Types
export interface TemplateListResponse {
  message: string;
  result: Template[];
}

export interface TemplateDetailResponse {
  message: string;
  result: Template;
}

// Filter Options
export interface TemplateFilters {
  category?: string;
  style?: string;
  isPremium?: boolean;
  searchQuery?: string;
}

export const TEMPLATES_STORAGE_KEY = "myapp_templates_v1"

// Categories and Styles
export const TEMPLATE_CATEGORIES = ['IT', 'Business', 'Creative', 'Education', 'Healthcare'] as const;
export const TEMPLATE_STYLES = ['modern', 'classic', 'minimal', 'creative'] as const;
