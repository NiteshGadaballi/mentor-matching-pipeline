# Automated Mentor Matching Pipeline 🚀

A full-stack, event-driven user intake and business rule routing engine. This architecture captures candidate records, dynamically processes mentorship assignments based on sector metrics, and triggers an automated notification pipeline entirely in the background.

## 🛠️ System Architecture

- **Frontend:** React.js, TailwindCSS (Vite SPA Structure)
- **Backend Core:** FastAPI (Python) asynchronous microservice
- **Database Layer:** Supabase PostgreSQL connection pool
- **Workflow Automation:** n8n Workflow Engine (Production webhooks)
- **Email Delivery:** Mailtrap SMTP Sandbox integration

---

## 📡 API Testing & Validation Strategy (Thunder Client)

To guarantee the integration boundary between the backend and the automation webhook remained completely isolated from UI dependencies, **Thunder Client** was utilized as a core part of the engineering process.

- **Sandbox Profiling:** Mock JSON streams were passed via post payloads to validate edge-case values for the tracking logic parameters.
- **Webhook Target Verification:** Used to systematically isolate, identify, and debug network issues (such as `404 Not Found` path structures and data caching blocks) prior to binding the live React form.