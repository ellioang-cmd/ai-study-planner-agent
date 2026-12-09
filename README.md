
# AI Study Planner Agent

**Author:** Angel Elliott  
**University:** Kean University  
**Major:** Information Technology  
**Course:** TECH 3500  
**Semester:** Fall 2026

## Project Overview

The AI Study Planner Agent is an AI-powered web application designed to help students manage academic assignments, prioritize deadlines, and generate personalized study schedules.

The application uses four specialized AI agents powered by Google Gemini. These agents collaborate to analyze assignments, generate study plans, validate recommendations, and revise schedules when necessary.

## Live Application

- Live Website: https://ai-study-planner-agent-eight.vercel.app/
- GitHub Repository: https://github.com/ellioang-cmd/ai-study-planner-agent

## Key Features

- Assignment creation and management
- Assignment difficulty and deadline tracking
- Automatic assignment prioritization
- Overdue assignment detection
- Interactive assignment statistics
- Assignment completion progress bar
- Priority distribution donut chart
- Four-agent collaborative AI system
- Automated study schedule generation
- Agent feedback and revision loop
- Study Schedule Validator
- Agent Activity Dashboard
- AI-powered Study Assistant chatbot
- Pomodoro study timer
- Browser-based data persistence
- Responsive futuristic dashboard

## Multi-Agent Architecture

| Agent | Responsibility |
|---|---|
| Intake Agent | Analyzes assignment data, deadlines, difficulty, and workload. |
| Planning Agent | Generates a personalized study schedule based on available time and assignment priorities. |
| Reviewer Agent | Evaluates the generated schedule, validates its accuracy, and requests revisions when necessary. |
| Presenter Agent | Delivers the approved study schedule to the student. |

## Agent Collaboration Workflow

```mermaid
flowchart TD
    A[Student Input] --> B[Intake Agent]
    B --> C[Planning Agent]
    C --> D[Reviewer Agent]
    D --> E[Study Schedule Validator]
    E --> F{Plan Approved?}
    F -->|Yes| G[Presenter Agent]
    G --> H[Final Study Schedule]
    F -->|No| I{Revision Limit Reached?}
    I -->|No| C
    I -->|Yes| J[Stop and Return Feedback]
```

The system allows a maximum of two revisions to prevent uncontrolled agent loops. The Presenter Agent delivers the final schedule only after approval.

## Study Schedule Validator

The Reviewer Agent uses a programmatic validation tool to verify generated schedules.

The validator performs the following checks:

- Assignment ID verification
- Completed assignment exclusion
- Study duration validation
- Available time verification
- Total scheduled minutes verification

Validation results are displayed in the Agent Activity Dashboard, providing transparency into the agent workflow.

## Technologies Used

- Next.js
- React
- JavaScript
- Tailwind CSS
- Google Gemini API
- Node.js
- Browser Local Storage
- Git and GitHub
- Vercel

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/ellioang-cmd/ai-study-planner-agent.git
cd ai-study-planner-agent
```

### 2. Install Dependencies

```bash
npm install
```


### 3. Configure Environment Variables

Create a `.env.local` file in the root project directory.

Add the following environment variable:

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
```

Obtain a Google Gemini API key from:
https://aistudio.google.com/apikey

Replace the placeholder with your own API key.

Never commit your actual API key or `.env.local` file to GitHub.


### 4. Start the Application

```bash
npm run dev
```

Open http://localhost:3000 in a web browser.

### 5. Production Build

```bash
npm run build
npm start
```

## API Endpoints

| Endpoint | Purpose |
|---|---|
| POST /api/agents | Executes the collaborative multi-agent study planning workflow. |
| POST /api/chat | Provides AI-powered study assistance. |

## Testing and Evaluation

The application was tested using normal inputs, invalid inputs, simulated API failures, revision requests, and termination conditions.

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
| Production build | Passed |
| Live Vercel backend validation | Passed |

## Live Deployment Test

The deployed application successfully processed a study planning request with the following results:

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

## Error Handling and Recovery

The application includes input validation, bounded API retries, error handling, and revision termination rules.

Temporary API failures can trigger a retry. Persistent failures return an error instead of allowing uncontrolled execution.

## Improvements Over the Midterm Project

The final project expands the original application through:

- Specialized multi-agent collaboration
- Automated schedule validation
- Agent feedback and revision capabilities
- Improved error handling
- Agent execution transparency
- Interactive data visualizations
- Persistent assignment management
- Pomodoro productivity tools
- Enhanced user interface
- Cloud deployment

## Security and Privacy

- API requests are handled through server-side endpoints.
- Private API credentials are stored in environment variables.
- Assignment inputs are validated before processing.
- Agent revisions and API retries are bounded.
- Assignment data is stored locally in the user's browser.
- Assignment information used for AI processing is sent to the Gemini API.

## Current Limitations

- Internet access is required for AI functionality.
- AI-generated recommendations may require human review.
- API availability and usage limits may affect performance.
- Browser-based storage does not synchronize across devices.
- Agent activity is displayed after processing rather than streamed in real time.

## Future Improvements

- User authentication
- Cloud database integration
- Cross-device synchronization
- Calendar integration
- Assignment deadline notifications
- Real-time agent activity streaming
- Additional AI-powered productivity tools

## Conclusion

The AI Study Planner Agent demonstrates how multiple specialized AI agents can collaborate to solve an academic productivity problem. By combining intelligent planning, automated validation, feedback loops, and interactive visualization, the application provides students with a structured approach to managing academic responsibilities.

## Author

Angel Elliott  
Information Technology  
Kean University  
Fall 2026

Developed as an academic AI agentic system project.

## Additional Dashboard Improvements

The final application includes four additional
assignment management features:

- **Hide/Show Completed:** Toggles the visibility
  of completed assignments without deleting them
  or changing progress statistics.

- **Delete Assignment:** Removes an individual
  assignment after user confirmation.

- **Clear Completed:** Removes all completed
  assignments while preserving pending assignments.

- **Reset Dashboard:** Clears saved assignments,
  AI-generated study plans, agent activity logs,
  and dashboard statistics after user confirmation.

All four features were successfully tested locally.
The updated application passed the production build
and was successfully deployed to Vercel.

These improvements enhance usability, assignment
management, and presentation readiness without
modifying the existing multi-agent architecture.