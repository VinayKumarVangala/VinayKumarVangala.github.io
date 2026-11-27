# Data Sources — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

## 1. Verification Statuses

Every profile field carries one of: **Verified** (from docx), **Derived** (computed from a source), **Manually Configured** (owner set), or **Awaiting Owner Confirmation** (needs review). No missing information is fabricated.

## 2. Identity & Contact

| Field | Value | Source | Status |
|---|---|---|---|
| Name | Vangala Vinay Kumar | docx | Verified |
| Email | vinaykumarvangala05@gmail.com | docx | Verified |
| LinkedIn | linkedin.com/in/vinay-kumar-vangala | docx | Verified |
| GitHub | github.com/VinayKumarVangala | docx | Verified |
| Portfolio | vinaykumarvangala.github.io | docx | Verified |
| Mobile | Not recorded here; never published | docx | Withheld |

## 3. Education

| Field | Value | Source | Status |
|---|---|---|---|
| Degree | Bachelor of Technology in AI & ML | docx | Verified |
| Degree date | May 2028 | docx | Verified |
| Institution | Sreenidhi Institute of Science and Technology, Hyderabad, Telangana | docx | Verified |
| Diploma | Diploma in Cloud Computing and Big Data | docx | Verified |
| Diploma date | April 2025 | docx | Verified |
| Diploma institution | Government Institute of Electronics, Secunderabad, Telangana | docx | Verified |
| High School | ICSE | docx | Verified |
| High School date | May 2022 | docx | Verified |
| High School institution | St. Patrick's High School, Secunderabad, Telangana | docx | Verified |

## 4. Professional Experience

Type values: Employment, Internship, Volunteering, Leadership, Community. No dates/responsibilities/metrics fabricated.

### 4.1 Hyderabad City Police — IT Cell
- Role: Software Infrastructure Engineer
- Type: Employment
- Period: September 2026 – Present
- Description: Developed software solutions to automate field operations and digitize manual workflows. Built, maintained, and secured IT infrastructure supporting applications across Telangana State Police (TSP), Hyderabad City Police (HCP), and Hyderabad City Security Council (HCSC). Supported application infrastructure operations, troubleshooting, and maintenance to ensure service reliability and operational continuity.
- Source: docx | Status: Verified

### 4.2 Medapati Technologies Pvt. Ltd.
- Role: Infrastructure & Systems Engineering Intern
- Type: Internship
- Period: June 2026 – September 2026
- Description: Worked on microservices-based distributed systems, event-driven communication, service integration, and testing across cloud reliability workflows. Contributed to database migration workflows, schema versioning, rollback strategies, and automated migration execution using CI/CD pipelines. Worked on incident detection, event correlation, and recovery workflows involving telemetry collection, log analysis, state restoration, and event replay using NATS-based communication.
- Source: docx | Status: Verified

### 4.3 Swecha Telangana
- Role: Community and Open-Source Contributor
- Type: Volunteering / Community
- Period: August 2025 – Present
- Description: Collaborating on Linux and open-source projects focused on real-world use cases. Practicing software lifecycle management, CI/CD pipelines, and version control with Git. Contributing to modular backend service structures and secure API designs.
- Source: docx | Status: Verified

### 4.4 VISWAM.ai
- Role: AI and DevOps Tech Lead
- Type: Employment (short-term)
- Period: May 2025 – July 2025
- Description: Led backend integration for AI models using Python and Flask-based APIs. Trained and fine-tuned transformer models (BERT, GPT) for Indic languages. Coordinated with cross-functional teams to deploy models on cloud infrastructure. Mentored junior developers in model deployment and service orchestration.
- Source: docx | Status: Verified

### 4.5 SV Global Services Pvt. Ltd.
- Role: Trainee
- Type: Internship / Training
- Period: May 2024 – November 2024
- Description: Hands-on training in DevOps pipelines and cybersecurity practices. Gained practical exposure to AWS-based infrastructure and scalable service design. Worked on backend system monitoring and debugging in a cloud environment.
- Source: docx | Status: Verified

### 4.6 Leadership & Community Roles (from AGENTS.md — awaiting confirmation)

These roles are referenced in AGENTS.md but NOT present in the docx. They are marked **Awaiting Owner Confirmation** and must not be displayed until verified.

| Role | Organization | Type | Status |
|---|---|---|---|
| Vice President | Cloud Community Club (C³) | Leadership | Awaiting owner confirmation |
| Member | Student Developers Community (SDC) | Community | Awaiting owner confirmation |
| Student Coordinator | Sree GLUG | Community | Awaiting owner confirmation |

## 5. Technical Skills (categorized)

| Category | Items | Source | Status |
|---|---|---|---|
| Programming Languages | Java, Python, R, C, C++, C# | docx | Verified |
| Web Development | HTML, CSS, JavaScript, PHP, XML | docx | Verified |
| Backend & APIs | Node.js, Express.js, Flask, FastAPI, REST APIs, WebSocket | docx | Verified |
| Query Languages | SQL, NoSQL (MongoDB), PL/SQL | docx | Verified |
| AI/ML | ML (preprocessing, training, evaluation), NLP (text/image), NumPy, Pandas, Scikit-learn, LangChain, Ollama, Hugging Face | docx | Verified |
| DevOps & Cloud | Cloud Computing, AWS, GCP, CI/CD, Linux | docx | Verified |
| Security | Cyber & Network Security, YARA Rules, cURL, Web Log Analysis, Web Attack Forensics | docx | Verified |
| Core Concepts | DSA, Operating Systems, Computer Architecture, Distributed DBMS, Big Data & Hadoop | docx | Verified |
| Other Tools | Git, GitHub, GitLab, Docker, Postman, Wireshark, Autopsy, Android Studio, n8n | docx | Verified |

No misleading proficiency scores are assigned.

## 6. Projects (from docx)

Each project: name, description, tech stack. Projects come from `src/data/projects.ts`; the build-time sync (`scripts/sync-github.ts`) adds repository links, stars and README HTML when a repository name matches a project.

| # | Project | Description | Tech Stack | Suggested Category |
|---|---|---|---|---|
| 1 | Facial Attendance System | Face recognition attendance system integrated with AWS for secure cloud-based verification. Optimized OpenCV preprocessing and AWS S3 storage access. | Python, OpenCV, AWS (IAM, EC2, S3), Flask | AI/ML, Cloud |
| 2 | Remote Desktop Controller and File Transfer | Real-time web app for remote desktop control and peer-to-peer file transfer. Optimized socket event management. | Node.js, Express.js, WebRTC, WebSocket, ReactJS, Python | Developer Tools, Networking |
| 3 | Corpus Collection Engine | Open-source Streamlit app for multilingual, community-driven corpus collection. MVP in 1 week; multilingual support and real-time contribution metrics. | Streamlit, Python, SQLite, JSON, Hugging Face NLP Models, Hugging Face Spaces | AI/ML, Open Source, Web Applications |
| 4 | Jeevan Setu | AI emergency response system for real-time coordination between ambulance, hospital, and traffic authorities. Intelligent routing and dynamic rerouting using map APIs. | Node.js, FastAPI, PostgreSQL, Supabase, Leaflet, Zustand, Socket.io | Backend, Web Applications |
| 5 | setLedger | AI-powered business management suite for billing, inventory, analytics. Modules: authentication, billing, AI stock prediction, dashboard. | ReactJS, Node.js, Express, MongoDB, Flask, TensorFlow, Firebase, Chart.js, NLP Models | AI/ML, Web Applications |
| 6 | Scout.io | Pluggable AI chatbot embeddable in web apps with multi-tenant data isolation. AES-256 encryption for tenant data. | Node.js, Express.js, MongoDB, Redis, TypeScript, AES-256 Encryption | AI/ML, Cybersecurity, Developer Tools |
| 7 | Gatekeeper | Simulated environment where an AI agent learns to defend web services against DDoS attacks. Deployed/evaluated on Hugging Face Spaces with containers. | Python, OpenEnv, Hugging Face Spaces, Pydantic, NumPy, Pandas, Docker, OpenAI API | AI/ML, Cybersecurity, DevOps |

Projects are never automatically presented as production-ready. Owner curates featured list and visibility.

## 7. Certifications

Cloud & DevOps: AWS Cloud Quest Cloud Practitioner (AWS); OCI 2024 Data Science Certified Associate (Oracle); Cloud Bootcamp (GeeksforGeeks); Deploy a Serverless App for Image Processing (Cognitive Class, IBM).

AI/ML: Google Cloud Big Data and ML Fundamentals (Google Cloud); Prompt Design with Vertex AI (Google Cloud); Develop GenAI Apps with Gemini and Streamlit (Google Cloud); Build Real World AI Applications with Gemini and Imagen (Google Cloud).

Cybersecurity: Foundations of Cybersecurity (Google); Advent of Cyber (TryHackMe); Pre Security (TryHackMe). Understanding Basics of SQL (Coursera) is listed under Cloud & DevOps.

Programming & Development: Crash Course on Python (Google); HTML, JavaScript and Bootstrap (Udemy); DSA with Java (LetsUpgrade).

All certifications sourced from docx; status Verified.

## 8. Generated Content (build-time, distinguishable from curated)

| File | Source | Status |
|---|---|---|
| `src/generated/github-profile.json` | GitHub public API | Generated |
| `src/generated/repositories.json` | GitHub public API | Generated |
| `src/generated/project-details.json` | GitHub README + targeted file inspection | Generated |

Generated content is never overwritten by machine text without owner review. Cached data used if GitHub API rate-limited; clear message shown.

## 9. Content Storage

- Curated data: `src/data/` (TypeScript).
- Knowledge base articles: `content/knowledge/` (Markdown).
- Static assets: `public/assets/` (including local wallpaper), `public/resume/`.
- No database required.

## 10. Pending Owner Decisions

- Confirm leadership/community roles (C³ VP, SDC, Sree GLUG) before display.
- Confirm featured project list and custom titles/descriptions/categories.
- Confirm resume PDF presence at `public/resume/`; provide placeholder if absent.
- Confirm availability status (only display if owner explicitly configures).
- Confirm wallpaper asset selection/optimization.
