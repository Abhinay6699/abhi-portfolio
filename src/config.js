// Central configuration. All personal details and project content live here.
// Leave `email` empty to hide email + inquiry form. Leave a project `link` empty to hide its button.

export const config = {
  name: 'Abhinay Sucharith Nannapaneni',
  title: 'AI/ML Engineer',
  siteUrl: 'https://abhinay7.netlify.app',
  timezone: 'Asia/Kolkata',

  eyebrow: 'Abhinay Sucharith Nannapaneni · AI/ML Engineer · Software Developer',

  education: {
    degree: 'B.Tech in Artificial Intelligence and Machine Learning',
    degreeShort: 'B.Tech Artificial Intelligence & Machine Learning',
    institution: 'Vasireddy Venkatadri Institute of Technology (VVIT), Guntur',
    abbr: 'VVIT',
    year: '2027',
    cgpa: '8.36 / 10',
  },

  links: {
    github: 'https://github.com/Abhinay6699',
    linkedin: 'https://www.linkedin.com/in/abhinay-sucharith-0bb787296',
    email: '', // not supplied: email and the inquiry form stay hidden until set
  },

  experience: [
    {
      company: 'Codec Technologies Pvt. Ltd.',
      role: 'Artificial Intelligence Intern',
      period: '12 September – 12 November 2026',
      project: 'AI-Powered Customer Support and Workflow Automation Agent',
      summary:
        'Internship project: an AI customer support agent that classifies support queries and retrieves relevant answers, with an analytics view over the results.',
      stack: ['Streamlit', 'FastAPI', 'scikit-learn', 'TF-IDF retrieval', 'SQLite', 'Plotly'],
    },
  ],

  // status.key: 'implemented' | 'research' | 'development'
  // link: verified repository URL only. Empty string = no external-link button.
  projects: [
    {
      n: '01',
      name: 'Servly',
      title: 'On-Demand Local Services & Roadside Assistance',
      text: 'A service marketplace designed to connect customers with nearby service professionals for roadside assistance, electrical work, HVAC, plumbing and other local support.',
      facts: [
        'Team Lead: coordinating the product direction and implementation across the project.',
        'Includes customer-facing service discovery and a dedicated helper portal for service professionals.',
        'Uses Supabase and Firebase for application data and supporting services, with WebSocket-based real-time updates.',
        'Explores machine-learning-based ETA estimation to improve service coordination.',
      ],
      tech: ['Supabase', 'Firebase', 'WebSockets', 'Machine Learning', 'Real-Time Systems'],
      status: { key: 'development', label: 'In development' },
      stages: 'A full-stack marketplace project. The current portfolio description reflects the implemented product direction and core system components; deployment and production readiness are not claimed.',
      link: 'https://github.com/Abhinay6699/servly',
      visual: 'servly',
      featured: true,
    },
    {
      n: '02',
      name: 'LLM-WatermarkSec',
      title: 'A Security Benchmark for LLM Watermark Robustness',
      text: 'A research-oriented benchmark designed to evaluate how robust existing large language model watermarking techniques remain under text manipulation attacks.',
      facts: [
        'Built on the MarkLLM toolkit; KGW, Unigram and TextSeal are the algorithms under study.',
        'Targets text manipulation attacks: deletion, paraphrasing and back-translation.',
        'Measures detectability, robustness, linguistic quality and semantic similarity.',
      ],
      tech: ['Python', 'MarkLLM', 'KGW', 'Unigram', 'TextSeal'],
      status: { key: 'research', label: 'Research in progress' },
      stages: 'Current: MarkLLM integration and initial compatibility checks. Available in the framework: attack transformations and quality metrics. Planned: batch experiment runner, systematic attack evaluation and results aggregation. Benchmark results are not yet available.',
      link: 'https://github.com/Abhinay6699/LLM-WatermarkSec',
      visual: 'watermark',
    },
    {
      n: '03',
      name: 'AI Job Intelligence System',
      title: 'Automated AI Job Intelligence',
      text: 'An automated job discovery workflow that collects listings, scores them against a candidate profile, prepares tailored application material and delivers a structured email digest.',
      facts: [
        'Three decoupled n8n workflows sharing state through a JSON file in GitHub.',
        'Hash-based deduplication; relevance scoring with an LLM through the Groq API.',
        'The README documents its failure handling and its known gaps.',
      ],
      tech: ['n8n', 'Docker', 'Groq', 'GitHub'],
      status: { key: 'implemented', label: 'Implemented' },
      link: 'https://github.com/Abhinay6699/ai-job-intelligence',
      visual: 'jobs',
    },
    {
      n: '04',
      name: 'RAG Document QA',
      title: 'Retrieval-Augmented Question Answering',
      text: 'A document question-answering application combining semantic and keyword-based retrieval to help users query information from supplied documents.',
      facts: [
        'Ingests PDF, TXT and DOCX files, chunks them and embeds them with a MiniLM sentence transformer.',
        'FAISS dense search and BM25 keyword search are merged with Reciprocal Rank Fusion.',
        'A Groq-hosted LLM answers from a prompt restricted to the retrieved context; exposed through a Flask API.',
      ],
      tech: ['Python', 'Flask', 'FAISS', 'BM25', 'Groq API'],
      status: { key: 'implemented', label: 'Implemented' },
      link: 'https://github.com/Abhinay6699/RAG-pipeline', // verified: public repository
      visual: 'rag',
    },
    {
      n: '05',
      name: 'Emerald',
      title: 'Emerald: GPT-Style Transformer',
      text: 'An ongoing implementation of a GPT-style transformer in PyTorch, focused on understanding and building the underlying components of modern language models.',
      facts: [
        'Decoder-only transformer with a custom BPE tokenizer and a Wikipedia data pipeline.',
        'Default configuration: 6 layers, 6 heads, roughly 10M parameters.',
      ],
      tech: ['Python', 'PyTorch', 'Deep Learning', 'Transformers'],
      status: { key: 'development', label: 'In development' },
      link: 'https://github.com/Abhinay6699/Emerald',
      visual: 'emerald',
    },
  ],

  process: [
    { n: '01', title: 'Understand', text: 'Identify the problem, users, constraints, and expected outcome.' },
    { n: '02', title: 'Architect', text: 'Choose the right technologies, design the system structure, and establish the development approach.' },
    { n: '03', title: 'Develop', text: 'Implement the core functionality through focused development cycles.' },
    { n: '04', title: 'Validate', text: 'Test the system, examine edge cases, and improve the implementation.' },
    { n: '05', title: 'Refine', text: 'Improve usability, maintainability, and reliability.' },
  ],
};
