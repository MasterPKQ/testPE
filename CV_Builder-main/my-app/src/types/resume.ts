export interface Resume {
  id: string;
  userId?: string;
  title: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone?: string;
    address?: string;
    linkedIn?: string;
    website?: string;
  };
  education?: Array<{
    school?: string;
    degree?: string;
    field?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  experience?: Array<{
    company?: string;
    position?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  skills?: Array<{
    name: string;
    level?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  }>;
  projects?: Array<{
    name?: string;
    description?: string;
    technologies?: string[];
    link?: string;
  }>;
  certifications?: Array<{
    name?: string;
    issuer?: string;
    date?: string;
    link?: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}