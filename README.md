# HelpDesk Tracker

A full-stack Help Desk app (ASP.NET Core 8 API + Angular 19 + SQLite) to manage **Tickets**, **Assets**, and **Users**.

---

## 0) Prerequisites

1. **.NET SDK 8+**  
   - Check: `dotnet --version`
2. **Node.js 20+** and **npm**  
   - Check: `node -v` and `npm -v`
3. **Angular CLI** (global)  
   - Install: `npm i -g @angular/cli`
   - Check: `ng version`
4. (Optional) **Git**  
   - `git --version`

---

## 1) Clone the Repository

```bash
git clone https://github.com/ananyapawar601/helpdesk-tracker-pawar.git
cd helpdesk-tracker-pawar
```
## 2) Run the Backend (ASP.NET Core API)

Go to the API folder - Restore, build, and run::
```bash
cd HelpDesk.Api
dotnet restore
dotnet build
dotnet run
```
The API starts at:

Swagger: https://localhost:5062/swagger

Base URL: https://localhost:5062

## 3) Run the Frontend (Angular)

Open a new terminal (keep API running), then:
```bash
cd ClientApp
npm install
ng serve
```
Open http://localhost:4200
 in your browser.

CORS is already enabled in Program.cs for http://localhost:4200.

## 4) Database Schema (SQLite)

Users(UserID PK, FullName, Email)

Assets(AssetID PK, AssetName, AssetType, Description?)

Tickets(TicketID PK, Title, Description, Priority, Status,
UserID FK→Users, AssetID FK→Assets, CreatedDate, LastUpdatedDate)

Relationships:
User (1) → (many) Tickets
Asset (1) → (many) Tickets

## 5) Design Rationale (Short)

Separation of Concerns: API and UI run independently for faster dev, realistic CORS, easy scaling

DTOs: Clean API contracts; prevent over-posting

SQLite: Zero-config local DB, fast and portable

Angular Standalone Components: Simpler structure and modular features

Right-Panel Forms: Smooth create/edit UX without page navigation

