// Type definitions for the CV template configuration

export interface LayoutConfig {
  type: "two-column" | "single-column" | "three-column"
  leftWidth?: string
  rightWidth?: string
  gutter?: string
}

export interface ColorConfig {
  primary: string
  secondary: string
  text: string
  background: string
  accent: string
}

export interface FontSizeConfig {
  title: string
  subtitle: string
  normal: string
  small: string
}

export interface FontConfig {
  title: string
  body: string
  size: FontSizeConfig
}

export interface ProfileContent {
  fullName: string
  jobTitle: string
  summary: string
  avatarUrl?: string
}

export interface ContactContent {
  email: string
  phone: string
  address: string
  website?: string
  linkedin?: string
}

export interface SkillItem {
  name: string
  description?: string
}

export interface ExperienceItem {
  company: string
  role: string
  period: string
  details: string[]
}

export interface EducationItem {
  school: string
  degree: string
  period: string
}

export type SectionContent = 
  | ProfileContent 
  | ContactContent 
  | SkillItem[] 
  | ExperienceItem[] 
  | EducationItem[]
  | Record<string, unknown>

export interface TemplateSection {
  id: string
  label: string
  position: "left" | "right"
  order: number
  content: SectionContent
}

export interface HeaderConfig {
  alignment: "left" | "center" | "right"
  showPhoto: boolean
  photoShape: "round" | "square"
  photoSize: string
}

export interface SectionTitleConfig {
  uppercase: boolean
  color: string
  lineBelow: boolean
}

export interface SkillBarConfig {
  height: string
  background: string
  fillColor: string
}

export interface ComponentsConfig {
  header: HeaderConfig
  sectionTitle: SectionTitleConfig
  skillBar: SkillBarConfig
}

export interface MetadataConfig {
  version: string
  lastUpdated: string
  author: string
  type: string
}

export interface TemplateConfig {
  layout: LayoutConfig
  colors: ColorConfig
  fonts: FontConfig
  sections: TemplateSection[]
  components: ComponentsConfig
  metadata: MetadataConfig
}

export interface Template {
  id: number
  name: string
  category: string
  style: string
  thumbnailUrl: string
  avatarUrl?: string
  templateConfig: TemplateConfig
  isPremium: boolean
  createdAt: string
}

export interface TemplateApiResponse {
  result: Template
  message: string
  code: number
}

// CV Section API types
export interface CVSection {
  id?: number
  cvId?: number
  sectionId: string
  label: string
  position: "left" | "right"
  order: number
  content: SectionContent
}

export interface CVSectionReorderRequest {
  sectionId: string
  order: number
}

export interface CVSectionsApiResponse {
  result: CVSection[]
  message: string
  code?: number
}
