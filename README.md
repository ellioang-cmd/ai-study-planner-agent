
# AI Study Planner Agent

**Author:** Angel Elliott
**University:** Kean University
**Major:** Information Technology
**Course:** TECH 3500
**Semester:** Fall 2026

## Project Overview

The AI Study Planner Agent is an AI-powered academic productivity web application designed to help students analyze real assignments, manage academic deadlines, generate personalized study schedules, and prepare required software environments.

The application uses four specialized AI agents powered by Google Gemini. These agents collaborate to analyze assignment requirements, generate study plans, validate recommendations, and revise schedules when necessary.

The upgraded application extends traditional study planning by supporting real PDF assignment documents, an interactive academic calendar, assignment-specific checklists, AI permission detection, and controlled local software installation.

## Live Application

- Live Website: https://ai-study-planner-agent-eight.vercel.app/
- GitHub Repository: https://github.com/ellioang-cmd/ai-study-planner-agent

## Key Features

### Intelligent Assignment Analysis

- Upload real PDF assignment documents
- Extract assignment titles and course information
- Identify assignment deadlines and due times
- Extract assignment requirements and deliverables
- Identify required software and development tools
- Estimate assignment difficulty and workload
- Generate assignment-specific checklists
- Identify documented AI usage permissions
- Review and edit extracted assignment information
- Save analyzed assignments directly to the dashboard

### Interactive Academic Calendar

- Canvas-inspired monthly calendar
- Assignment deadlines displayed on calendar dates
- Interactive assignment details
- Course information and assignment summaries
- Assignment requirements and deliverables
- Interactive task checklists
- Individual assignment progress tracking
- Assignment completion management
- Browser-based persistence

### Automated Software Preparation

- Identify supported software requirements
- Generate controlled software installation plans
- Check documented AI assistance permissions
- Require explicit user confirmation
- Require a local security token
- Install supported npm packages locally
- Verify installed package versions
- Display installation results and execution activity
- Create separate software installation workspaces

### AI Study Planning

- Automatic assignment prioritization
- Overdue assignment detection
- Deadline and difficulty tracking
- Assignment-specific study recommendations
- Four-agent collaborative AI system
- Automated study schedule generation
- Agent feedback and revision loop
- Study Schedule Validator
- Agent Activity Dashboard
- Time-zone-aware deadline interpretation

### Dashboard and Productivity Tools

- Interactive assignment statistics
- Assignment completion progress bar
- Priority distribution donut chart
- AI-powered Study Assistant chatbot
- Configurable Pomodoro study timer
- Hide or show completed assignments
- Delete individual assignments
- Clear completed assignments
- Reset dashboard with confirmation
- Browser-based data persistence
- Responsive futuristic dashboard

## Multi-Agent Architecture

| Agent | Responsibility |
|---|---|
| Intake Agent | Analyzes assignment data, PDF-derived requirements, deadlines, difficulty, workload, and AI permissions. |
| Planning Agent | Generates a personalized study schedule based on available time, assignment priorities, and unfinished requirements. |
| Reviewer Agent | Evaluates generated schedules, checks assignment requirements and restrictions, and requests revisions when necessary. |
| Presenter Agent | Delivers the approved study schedule and explains recommended academic activities. |

## Agent Collaboration Workflow

```mermaid
flowchart TD
    A[Upload Assignment PDF] --> B[PDF Text Extraction]
    B --> C[Gemini Assignment Analysis]
    C --> D[Student Reviews Assignment]
    D --> E[Save to Academic Calendar]
    E --> F[Intake Agent]
    F --> G[Planning Agent]
    G --> H[Reviewer Agent]
    H --> I[Study Schedule Validator]
    I --> J{Plan Approved?}
    J -->|Yes| K[Presenter Agent]
    K --> L[Final Study Schedule]
    J -->|No| M{Revision Limit Reached?}
    M -->|No| G
    M -->|Yes| N[Stop and Return Feedback]
```

The system allows a maximum of two revisions to prevent uncontrolled agent loops. The Presenter Agent delivers the final schedule only after approval.

PDF analysis is performed before the four-agent study planning workflow.

## PDF Assignment Analyzer

The PDF Assignment Analyzer extracts text from uploaded assignment documents and uses Google Gemini to identify relevant academic information.

Extracted information includes:

- Assignment title
- Course name
- Assigned date
- Due date and time
- Assignment difficulty
- Assignment summary
- Estimated completion time
- AI assistance permissions
- AI policy evidence
- Required software
- Assignment requirements
- Expected deliverables
- Setup commands
- Task checklist

Students can review and correct extracted information before saving an assignment.

PDF uploads are limited to 4 MB. The current implementation supports text-based PDFs and does not include OCR for scanned documents.

## Academic Calendar

The interactive academic calendar provides a centralized view of assignment deadlines and academic responsibilities.

Students can select calendar dates, open assignment details, review requirements, complete checklist items, and monitor assignment progress.

Assignment information and checklist progress are stored in the browser using local storage.

The previous manual Add Assignment form has been replaced by the PDF-based assignment workflow.

## AI Permission and Academic Integrity

The application analyzes assignment instructions for documented AI usage policies.

Automatic software installation requires an Allowed permission classification and explicit user confirmation.

Assignments with unknown, restricted, or prohibited AI permissions are not eligible for automatic software execution.

Students remain responsible for verifying their instructor's actual AI usage policy.

An AI-generated permission classification is not a substitute for instructor authorization.

The application is designed to support academic preparation and productivity rather than automatically complete prohibited academic work.

## Automated Local Software Installation

The application includes a controlled software preparation workflow for supported development tools.

| Software | Supported Packages |
|---|---|
| GraphQL | graphql, @apollo/server |
| PostgreSQL connectivity | pg |
| Express.js | express |

PostgreSQL connectivity installs the Node.js PostgreSQL driver. It does not install or configure the PostgreSQL database server.

### Software Preparation Workflow

```mermaid
flowchart TD
    A[Analyze Assignment] --> B[Identify Software Requirements]
    B --> C{AI Assistance Allowed?}
    C -->|No or Unknown| D[Block Automatic Execution]
    C -->|Yes| E[Generate Software Setup Plan]
    E --> F[Validate Supported Packages]
    F --> G{User Approval and Valid Security Token?}
    G -->|No| H[Cancel or Reject Installation]
    G -->|Yes| I[Create Local Workspace]
    I --> J[Install Approved Packages]
    J --> K[Verify Installed Versions]
    K --> L[Display Installation Results]
```

Software preparation and execution use deterministic application logic, controlled package selection, and Node.js process execution rather than additional independent LLM agents.

### Installation Safety Controls

- Supported package allowlist
- Explicit user approval
- AI permission verification
- Local security token authentication
- Local development environment restrictions
- Separate installation directories
- Fixed npm command arguments
- Shell execution disabled
- npm lifecycle scripts disabled during installation
- Installation timeout
- Installed package verification
- Restricted environment variables for the web execution endpoint
- Concurrent installation prevention

Generated installation directories are stored inside the ignored `agent-workspace` directory.

These controls reduce execution risks but do not provide a complete operating-system sandbox.

### Deployment Restriction

Automatic software execution is available only in the configured local development environment.

The public Vercel deployment cannot install software directly onto a student's computer.

Production software execution requests are rejected.

## Study Schedule Validator

The Reviewer Agent uses a programmatic validation tool to verify generated schedules.

The validator performs the following checks:

- Assignment ID verification
- Completed assignment exclusion
- Study duration validation
- Available time verification
- Total scheduled minutes verification

Validation results are displayed in the Agent Activity Dashboard, providing transparency into the agent workflow.

The Reviewer Agent also evaluates assignment-specific requirements, deadlines, and academic integrity restrictions.

## Technologies Used

- Next.js
- React
- JavaScript
- Tailwind CSS
- Google Gemini API
- Node.js
- pdf-parse
- npm
- Node.js Child Process API
- Browser Local Storage
- Git and GitHub
- Vercel
- Mermaid

## Project Structure

```text
ai-study-planner-agent/
├── app/
│   ├── api/
│   │   ├── agents/
│   │   │   └── route.js
│   │   ├── analyze-assignment/
│   │   │   └── route.js
│   │   ├── chat/
│   │   │   └── route.js
│   │   ├── execute-setup/
│   │   │   └── route.js
│   │   └── software-setup/
│   │       └── route.js
│   ├── components/
│   │   ├── AcademicCalendar.js
│   │   └── AssignmentUploader.js
│   └── page.js
├── local-agent/
│   └── setup-agent.mjs
├── public/
├── .gitignore
├── next.config.mjs
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Google Gemini API key
- Internet connection

### 1. Clone the Repository

```bash
git clone https://github.com/ellioang-cmd/ai-study-planner-agent.git
cd ai-study-planner-agent
```

### 2. Install Dependencies

```bash
npm install
```

Windows PowerShell users experiencing script execution restrictions can use:

```powershell
npm.cmd install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root project directory.

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
```

Obtain a Google Gemini API key from:

https://aistudio.google.com/apikey

Replace the placeholder with your own API key.

Never commit actual API keys or environment files to GitHub.

### 4. Start the Application

```bash
npm run dev
```

Open http://localhost:3000 in a web browser.

### 5. Optional Local Software Execution

To enable controlled local software installation, generate a private security token:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Add the following variables to `.env.local`:

```env
ENABLE_LOCAL_SETUP=true
LOCAL_SETUP_TOKEN=your_generated_private_security_token
```

Replace the placeholder with your generated token.

Start the development server using the loopback address:

```bash
npm run dev -- --hostname 127.0.0.1
```

For Windows PowerShell:

```powershell
npm.cmd run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000.

Upload an eligible assignment, prepare its software installation plan, confirm instructor permission, and provide the local security token when prompted.

Never share or commit the security token.

Do not enable local software execution on public deployments.

### 6. Optional Command-Line Software Setup

A separate interactive command-line utility is included:

```bash
node local-agent/setup-agent.mjs
```

The utility supports controlled package installation with permission and approval prompts.

### 7. Production Build

```bash
npm run build
npm start
```

Windows PowerShell:

```powershell
npm.cmd run build
npm.cmd start
```

Local software execution is disabled in production mode.

## API Endpoints

| Endpoint | Purpose |
|---|---|
| POST /api/agents | Executes the collaborative multi-agent study planning workflow. |
| POST /api/chat | Provides AI-powered study assistance. |
| POST /api/analyze-assignment | Extracts and analyzes uploaded PDF assignment documents. |
| POST /api/software-setup | Generates controlled software preparation plans in the local development environment. |
| POST /api/execute-setup | Executes approved local software installation requests. |

## Testing and Evaluation

The application was tested using normal inputs, invalid inputs, real academic assignments, simulated API failures, revision requests, software installation requests, and termination conditions.

### Core Application Testing

| Test Scenario | Result |
|---|---|
| Valid assignment submission | Passed |
| Empty assignment input | Passed |
| Invalid study hours | Passed |
| Invalid assignment deadline | Passed |
| Invalid assignment difficulty | Passed |
| Duplicate assignment IDs | Passed |
| All assignments completed | Passed |
| Agent collaboration | Passed |
| Agent feedback and revision | Passed |
| Revision limit enforcement | Passed |
| Simulated temporary API failure recovery | Passed |
| Simulated persistent API failure handling | Passed |
| Study Schedule Validator | Passed |
| Local storage persistence | Passed |
| Hide or show completed assignments | Passed |
| Delete individual assignment | Passed |
| Clear completed assignments | Passed |
| Reset dashboard | Passed |
| Production build | Passed |
| Previous live Vercel backend validation | Passed |

### Academic Assistant Upgrade Testing

| Test Scenario | Result |
|---|---|
| Real PDF assignment upload | Passed |
| PDF text extraction and AI analysis | Passed |
| Assignment information editing and saving | Passed |
| Multiple course assignment management | Passed |
| Academic calendar navigation | Passed |
| Assignment detail display | Passed |
| Interactive checklist completion | Passed |
| Checklist progress persistence | Passed |
| Assignment completion status updates | Passed |
| PDF-based AI study plan generation | Passed |
| Multi-assignment agent collaboration | Passed |
| Reviewer rejection and revision | Passed |
| Corrected deadline interpretation retest | Passed |
| Unknown AI permission rejection | Passed |
| Unsupported software plan rejection | Passed |
| Invalid local security token rejection | Passed |
| GraphQL command-line installation | Passed |
| PostgreSQL driver command-line installation | Passed |
| GraphQL web-based local installation | Passed |
| Independent installed package verification | Passed |
| Installation cancellation | Passed |
| Unauthorized execution rejection | Passed |
| Restricted-environment installation retest | Passed |
| Production software execution rejection | Passed |
| Removal of legacy manual assignment form | Passed |
| Upgraded production build | Passed |

The results represent observed development tests and do not guarantee that every future AI response or installation will succeed.

## Real Academic Assignment Evaluation

The upgraded application was evaluated using academic assignment documents involving:

- Roblox project development and Trello documentation
- Basic router configuration and subnetting
- OpenStego installation and steganography
- GraphQL setup and development

The application extracted assignment requirements and generated study recommendations based on the uploaded documents.

A separate synthetic GraphQL practice assignment containing explicit AI assistance permission was used to test automatic software installation without assuming instructor authorization.

## Multi-Assignment Agent Evaluation

A local evaluation was conducted using multiple academic assignments and four available study hours.

| Evaluation Metric | Observed Result |
|---|---|
| Available study time | 240 minutes |
| Scheduled study time | 240 minutes |
| Remaining study time | 0 minutes |
| Active assignments included | 3 |
| Total agent actions | 6 |
| Revisions completed | 1 |
| Final validator status | Passed |
| Final plan status | Approved |

### Approved Study Schedule

| Assignment | Study Duration |
|---|---|
| Roblox Project 2 | 90 minutes |
| Basic Router Configuration and Subnetting | 90 minutes |
| OpenStego Installation and Steganography Lab | 60 minutes |
| Total | 240 minutes |

During testing, an incorrect deadline interpretation was identified. The agent instructions were improved to provide the current date and America/New_York time zone explicitly.

A subsequent test produced an approved schedule with corrected deadline interpretation.

## Software Installation Evaluation

### GraphQL Local Web Installation

| Evaluation Metric | Observed Result |
|---|---|
| GraphQL version | 17.1.0 |
| Apollo Server version | 6.0.0 |
| Packages added | 106 |
| Installation duration | 18.68 seconds |
| npm-reported vulnerabilities | 0 |
| Installation status | Successful |
| Independent package verification | Passed |

A subsequent installation test using restricted inherited environment variables also completed successfully in 90.61 seconds.

### PostgreSQL Driver Installation

| Evaluation Metric | Observed Result |
|---|---|
| Package | pg |
| Installed version | 8.23.1 |
| Packages added | 14 |
| npm-reported vulnerabilities | 0 |
| Installation status | Successful |

The PostgreSQL test installed the Node.js database connectivity driver, not the PostgreSQL database server.

Package versions and installation times may vary depending on the environment and package availability.

## Previous Live Deployment Test

The previously deployed application successfully processed a study planning request with the following results:

| Evaluation Metric | Result |
|---|---|
| Total agent actions | 4 |
| Revisions required | 0 |
| Available study time | 120 minutes |
| Scheduled study time | 120 minutes |
| Remaining study time | 0 minutes |
| Assignments checked | 1 |
| Sessions checked | 1 |
| Validation issues | 0 |
| Validator status | Passed |

The upgraded application successfully passed local production build testing and was deployed to Vercel through GitHub pull request #1 (merge commit 7832921). Live testing confirmed PDF assignment analysis, academic calendar functionality, interactive checklists, multi-agent study planning, and browser data persistence. These live testing results were developer-reported. Automated software installation remains restricted to the local development environment. A separate production-mode security test returned HTTP 403 Forbidden, confirming that local software execution was disabled.

## Error Handling and Recovery

The application includes input validation, bounded API retries, error handling, and revision termination rules.

Temporary API failures can trigger a retry. Persistent failures return an error instead of allowing uncontrolled execution.

Unsupported software requests, invalid security tokens, missing approval, and unauthorized production execution requests are rejected.

## Improvements Over the Midterm Project

The final project significantly expands the original application through:

| Capability | Final Project Improvement |
|---|---|
| Assignment input | Real PDF assignment analysis |
| Academic organization | Interactive academic calendar |
| Assignment information | Extracted requirements and deliverables |
| Progress tracking | Interactive assignment checklists |
| AI architecture | Four specialized collaborating agents |
| Schedule accuracy | Programmatic validation |
| Agent collaboration | Feedback and bounded revision loops |
| Academic integrity | AI permission detection and restrictions |
| Tool execution | Controlled local software installation |
| Software verification | Installed package and version checks |
| Error recovery | Bounded retries and termination rules |
| Transparency | Agent and software execution activity |
| Productivity | Configurable Pomodoro timer |
| Persistence | Browser-based assignment and progress storage |
| Deployment | Cloud-hosted web application |

These improvements demonstrate a substantial expansion in functionality, academic usefulness, agent collaboration, and practical tool execution.

The comparison is qualitative rather than a measured fivefold performance benchmark.

## Security and Privacy

- API requests are handled through server-side endpoints.
- Private API credentials are stored in environment variables.
- Assignment inputs are validated before processing.
- Agent revisions and API retries are bounded.
- Assignment data is stored locally in the user's browser.
- Extracted assignment information is sent to the Gemini API for AI processing.
- PDF uploads are subject to file validation and size limits.
- Assignment document instructions are treated as untrusted content.
- Software installation uses a controlled package allowlist.
- Local software execution requires explicit approval and authentication.
- Generated installation directories are excluded from GitHub.
- Production software execution is disabled.
- Targeted staged-file checks were performed for accidental credential exposure.

These controls reduce risk but do not constitute a comprehensive security audit.

Users should avoid uploading confidential academic or personal information without appropriate authorization.

## Current Limitations

- Internet access is required for AI functionality.
- AI-generated recommendations and extracted information require human review.
- AI permission classifications require independent instructor verification.
- API availability and usage limits may affect performance.
- Browser-based storage does not synchronize across devices.
- Agent activity is displayed after processing rather than streamed in real time.
- PDF analysis currently requires extractable document text.
- Scanned PDFs without extractable text are not supported.
- PDF uploads are limited to 4 MB.
- Software installation is limited to supported npm packages.
- Software installation requires a configured local development environment.
- Local software execution is not a complete security sandbox.
- Public endpoints do not currently provide user authentication or comprehensive rate limiting.
- The public Vercel deployment cannot directly install software onto a student's computer.

## Future Improvements

- User authentication
- Cloud database integration
- Cross-device synchronization
- Canvas learning management system integration
- Assignment deadline notifications
- Real-time agent activity streaming
- OCR support for scanned assignments
- Additional supported software environments
- Stronger software execution isolation
- API rate limiting
- Improved AI permission verification
- Additional AI-powered academic productivity tools

## AI Usage Disclosure

Google Gemini powers assignment analysis, collaborative study planning, and AI study assistance.

AI development assistance was also used during application development, debugging, testing preparation, and documentation.

Application functionality was evaluated through development testing, real academic assignment analysis, simulated failure scenarios, and local software installation verification.

## Conclusion


The AI Study Planner Agent demonstrates how specialized AI agents can collaborate to solve an academic productivity problem.

The upgraded application combines real assignment document analysis, intelligent study planning, automated validation, academic calendar management, interactive checklists, and controlled local software installation.

By incorporating academic integrity restrictions, user approval, execution verification, and bounded agent workflows, the system provides a structured approach to academic preparation while maintaining student oversight.

## Author

Angel Elliott
Information Technology
Kean University
Fall 2026

Developed as an academic AI agentic system project for TECH 3500.
