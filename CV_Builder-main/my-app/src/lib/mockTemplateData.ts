import { Template } from "@/types/template";

/**
 * Mock template data for development/testing
 * Use this when backend is not available
 */

export const mockTemplates: Template[] = [
  {
    id: 1,
    name: "Modern Professional",
    description: "Clean and modern design perfect for IT professionals and tech roles",
    category: "IT",
    style: "modern",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=600&fit=crop",
    isPremium: false,
    templateConfig: {
      layout: {
        type: "single-column",
        sections: ["header", "summary", "experience", "education", "skills"],
      },
      colors: {
        primary: "#3498db",
        secondary: "#2c3e50",
        accent: "#e74c3c",
        text: "#333333",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Roboto",
        bodyFont: "Open Sans",
        headingSize: "24px",
        bodySize: "14px",
      },
      spacing: {
        sectionGap: "20px",
      },
    },
    createdAt: "2025-11-10T10:00:00Z",
    updatedAt: "2025-11-10T10:00:00Z",
  },
  {
    id: 2,
    name: "Classic Elegant",
    description: "Traditional professional look suitable for business and corporate roles",
    category: "Business",
    style: "classic",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380117-5a60ae2050cc?w=400&h=600&fit=crop",
    isPremium: true,
    templateConfig: {
      layout: {
        type: "two-column",
        sections: ["header", "summary", "experience", "education", "skills"],
        sidebar: {
          position: "left",
          width: "30%",
        },
      },
      colors: {
        primary: "#1a1a1a",
        secondary: "#4a4a4a",
        accent: "#d4af37",
        text: "#2c2c2c",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Playfair Display",
        bodyFont: "Lora",
        headingSize: "22px",
        bodySize: "13px",
      },
      spacing: {
        sectionGap: "24px",
      },
    },
    createdAt: "2025-11-08T14:30:00Z",
    updatedAt: "2025-11-08T14:30:00Z",
  },
  {
    id: 3,
    name: "Minimal Clean",
    description: "Minimalist design with focus on content and readability",
    category: "Creative",
    style: "minimal",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380897-93bbcb532149?w=400&h=600&fit=crop",
    isPremium: false,
    templateConfig: {
      layout: {
        type: "single-column",
        sections: ["header", "experience", "education", "skills"],
      },
      colors: {
        primary: "#000000",
        secondary: "#666666",
        accent: "#000000",
        text: "#333333",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Helvetica",
        bodyFont: "Arial",
        headingSize: "20px",
        bodySize: "12px",
      },
      spacing: {
        sectionGap: "16px",
      },
    },
    createdAt: "2025-11-15T09:00:00Z",
    updatedAt: "2025-11-15T09:00:00Z",
  },
  {
    id: 4,
    name: "Creative Colorful",
    description: "Bold and creative design for designers and creative professionals",
    category: "Creative",
    style: "creative",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380614-67eb5c0776a2?w=400&h=600&fit=crop",
    isPremium: true,
    templateConfig: {
      layout: {
        type: "two-column",
        sections: ["header", "summary", "experience", "skills", "education"],
        sidebar: {
          position: "right",
          width: "35%",
        },
      },
      colors: {
        primary: "#ff6b6b",
        secondary: "#4ecdc4",
        accent: "#ffe66d",
        text: "#2d3436",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Montserrat",
        bodyFont: "Nunito",
        headingSize: "26px",
        bodySize: "14px",
      },
      spacing: {
        sectionGap: "22px",
      },
    },
    createdAt: "2025-11-12T16:45:00Z",
    updatedAt: "2025-11-12T16:45:00Z",
  },
  {
    id: 5,
    name: "Executive Premium",
    description: "High-end professional template for senior executives and managers",
    category: "Business",
    style: "modern",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380923-93e93df0f71a?w=400&h=600&fit=crop",
    isPremium: true,
    templateConfig: {
      layout: {
        type: "single-column",
        sections: ["header", "summary", "experience", "education", "skills"],
      },
      colors: {
        primary: "#2c3e50",
        secondary: "#34495e",
        accent: "#95a5a6",
        text: "#2c3e50",
        background: "#ecf0f1",
      },
      typography: {
        headingFont: "Georgia",
        bodyFont: "Times New Roman",
        headingSize: "24px",
        bodySize: "14px",
      },
      spacing: {
        sectionGap: "28px",
      },
    },
    createdAt: "2025-11-05T11:20:00Z",
    updatedAt: "2025-11-05T11:20:00Z",
  },
  {
    id: 6,
    name: "Tech Startup",
    description: "Dynamic and modern template perfect for startup and tech roles",
    category: "IT",
    style: "modern",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=600&fit=crop",
    isPremium: false,
    templateConfig: {
      layout: {
        type: "two-column",
        sections: ["header", "skills", "experience", "education"],
        sidebar: {
          position: "left",
          width: "30%",
        },
      },
      colors: {
        primary: "#667eea",
        secondary: "#764ba2",
        accent: "#f093fb",
        text: "#2d3748",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Inter",
        bodyFont: "Inter",
        headingSize: "22px",
        bodySize: "13px",
      },
      spacing: {
        sectionGap: "20px",
      },
    },
    createdAt: "2025-11-18T08:15:00Z",
    updatedAt: "2025-11-18T08:15:00Z",
  },
  {
    id: 7,
    name: "Healthcare Professional",
    description: "Clean and trustworthy design for healthcare and medical professionals",
    category: "Healthcare",
    style: "classic",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380117-5a60ae2050cc?w=400&h=600&fit=crop",
    isPremium: false,
    templateConfig: {
      layout: {
        type: "single-column",
        sections: ["header", "summary", "experience", "education", "certifications"],
      },
      colors: {
        primary: "#2ecc71",
        secondary: "#27ae60",
        accent: "#3498db",
        text: "#34495e",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Lato",
        bodyFont: "Lato",
        headingSize: "23px",
        bodySize: "13px",
      },
      spacing: {
        sectionGap: "22px",
      },
    },
    createdAt: "2025-11-07T13:40:00Z",
    updatedAt: "2025-11-07T13:40:00Z",
  },
  {
    id: 8,
    name: "Education Academic",
    description: "Academic-focused template for teachers, professors, and researchers",
    category: "Education",
    style: "classic",
    thumbnailUrl: "https://images.unsplash.com/photo-1586281380897-93bbcb532149?w=400&h=600&fit=crop",
    isPremium: false,
    templateConfig: {
      layout: {
        type: "single-column",
        sections: ["header", "education", "experience", "publications", "skills"],
      },
      colors: {
        primary: "#8e44ad",
        secondary: "#9b59b6",
        accent: "#e74c3c",
        text: "#2c3e50",
        background: "#ffffff",
      },
      typography: {
        headingFont: "Merriweather",
        bodyFont: "Source Sans Pro",
        headingSize: "24px",
        bodySize: "14px",
      },
      spacing: {
        sectionGap: "24px",
      },
    },
    createdAt: "2025-11-03T10:00:00Z",
    updatedAt: "2025-11-03T10:00:00Z",
  },
];

export const mockPreviewHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CV Preview</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 40px;
            background: #f5f5f5;
        }
        .cv-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #3498db;
            margin-bottom: 10px;
        }
        h2 {
            color: #2c3e50;
            border-bottom: 2px solid #3498db;
            padding-bottom: 8px;
            margin-top: 30px;
        }
        .contact-info {
            color: #666;
            margin-bottom: 30px;
        }
        .section {
            margin-bottom: 25px;
        }
        .job-title {
            font-weight: bold;
            color: #2c3e50;
        }
        .company {
            color: #666;
            font-style: italic;
        }
        .date {
            color: #999;
            font-size: 0.9em;
        }
        ul {
            margin: 10px 0;
            padding-left: 20px;
        }
        .skills {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }
        .skill-tag {
            background: #e3f2fd;
            color: #1976d2;
            padding: 5px 12px;
            border-radius: 15px;
            font-size: 0.9em;
        }
    </style>
</head>
<body>
    <div class="cv-container">
        <h1>John Doe</h1>
        <div class="contact-info">
            <p>Email: john.doe@example.com | Phone: +1 (555) 123-4567</p>
            <p>LinkedIn: linkedin.com/in/johndoe | Portfolio: johndoe.com</p>
        </div>

        <h2>Professional Summary</h2>
        <p>Experienced software engineer with 5+ years of expertise in full-stack development. 
        Specialized in React, Node.js, and cloud technologies. Proven track record of delivering 
        high-quality applications and leading development teams.</p>

        <h2>Work Experience</h2>
        <div class="section">
            <div class="job-title">Senior Software Engineer</div>
            <div class="company">Tech Company Inc. | <span class="date">Jan 2020 - Present</span></div>
            <ul>
                <li>Led development of microservices architecture serving 1M+ users</li>
                <li>Implemented CI/CD pipelines reducing deployment time by 60%</li>
                <li>Mentored junior developers and conducted code reviews</li>
            </ul>
        </div>
        
        <div class="section">
            <div class="job-title">Software Engineer</div>
            <div class="company">Startup XYZ | <span class="date">Jun 2018 - Dec 2019</span></div>
            <ul>
                <li>Built responsive web applications using React and TypeScript</li>
                <li>Developed RESTful APIs with Node.js and Express</li>
                <li>Collaborated with designers to implement pixel-perfect UIs</li>
            </ul>
        </div>

        <h2>Education</h2>
        <div class="section">
            <div class="job-title">Bachelor of Science in Computer Science</div>
            <div class="company">University Name | <span class="date">2014 - 2018</span></div>
            <p>GPA: 3.8/4.0, Dean's List</p>
        </div>

        <h2>Skills</h2>
        <div class="skills">
            <span class="skill-tag">JavaScript</span>
            <span class="skill-tag">TypeScript</span>
            <span class="skill-tag">React</span>
            <span class="skill-tag">Node.js</span>
            <span class="skill-tag">Python</span>
            <span class="skill-tag">AWS</span>
            <span class="skill-tag">Docker</span>
            <span class="skill-tag">Git</span>
        </div>
    </div>
</body>
</html>
`;
