# PatientCore Management System

A full-stack patient management system featuring a modern UI, a robust .NET backend, and an event-driven email notification system powered by Azure.

## Project Structure

- **PatientApi**: .NET 10 Web API built with C# and Entity Framework Core. Handles CRUD operations and publishes events to Azure Queue Storage.
- **PatientFunction**: Azure Function (isolated worker) that listens to the `patient-created` queue and simulates sending welcome emails.
- **PatientUI**: Next.js 16 frontend styled with Tailwind CSS, featuring a responsive, premium dashboard.

## Key Features

- **Full CRUD Registry**: Manage patients with Name, Age, Gender, and Email.
- **Event-Driven Architecture**: Uses Azure Queue Storage for asynchronous email notifications.
- **Modern Dashboard**: 
  - Real-time registry updates.
  - Interactive modal-based forms.
  - Toast notifications for user feedback.
  - Fallback mechanisms for offline API states.
- **Database**: SQL Server integration with automatic EF Core migrations.

## Getting Started

### Prerequisites
- .NET 10 SDK
- Node.js (v18+)
- Azure Functions Core Tools (for local testing)
- SQL Server

### Installation & Setup

1. **Backend (API)**
   ```bash
   cd PatientApi
   dotnet restore
   dotnet ef database update
   dotnet run
   ```

2. **Azure Function**
   ```bash
   cd PatientFunction
   func start
   ```

3. **Frontend (UI)**
   ```bash
   cd PatientUI
   npm install
   npm run dev
   ```

## Architecture Overview

The system follows a microservices-lite pattern where the API remains decoupled from the notification logic. When a patient registers, the API commits the record to SQL Server and pushes a lightweight JSON payload to an Azure Queue. The Azure Function independently consumes this message, allowing the system to scale and remain resilient.

## SMTP Configuration (Email)

To receive real emails in your inbox, update the following values in `PatientFunction/local.settings.json`:

- `SMTP_HOST`: Your SMTP server (e.g., `smtp.gmail.com`)
- `SMTP_PORT`: Usually `587`
- `SMTP_USER`: Your email address
- `SMTP_PASS`: Your email app password (for Gmail, use App Passwords)
- `SMTP_FROM`: The email address to show in the "From" field

If not configured, the system will fallback to logging the email content in the Azure Function console.

---
*Assignment Submission - Patient Management System*

