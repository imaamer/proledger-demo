Bookkeeping Software – Demo Version

A full-stack bookkeeping platform designed to handle multi-file accounting, subscription management, ledger templates, tax configuration, automated setup files, and structured financial record entry.
This public repo serves as a demo version to showcase clean architecture, component organization, and overall engineering approach.

⚠️ Note: All data, API URLs, and configurations in this demo are mocked or simplified.
No commercial logic or client-specific features are included.

🚀 Features
User & Subscription Flow

User sign-up & login (mocked)

Subscription selection (Basic / Premium)

Access control based on active subscription

File Management

Create and manage multiple bookkeeping files

Each file stores:

Ledger Type (General Business, Landlords, Truckers, Freelancers, etc.)

Tax Type (1-Tax or 2-Tax)

Auto-Generated Setup File

Each bookkeeping file automatically creates a Setup File containing:

Default income categories

Default expense categories

Account metadata

Ledger-type presets

Tax-based settings
Users can later modify/customize the setup.

Record Management

Add income, expenses, or general transactions

Auto-populate form fields based on setup file

Clean separation between setup metadata & entry records

Architecture

Clearly separated UI, state management, services, and data layer

Modular, scalable code structure

Easy to extend (reports, analytics, exports, filters, etc.)

🧩 Tech Stack (Demo Version)

Adjust this section with your actual stack. Here is the clean version generalized for portfolio:

Frontend

React

React Router

Context API / Zustand (optional)

Axios / Fetch

Tailwind / Material UI (optional)

Backend (Mocked or Optional)

Node.js / NestJS (conceptual)

REST API structure

Mock JSON server or local mocks for demo

Database (Conceptual)

PostgreSQL / MySQL schema design

Demo uses mocked responses

🏗️ System Architecture (Conceptual Diagram)
User
  ↓
Subscription Flow (Basic/Premium)
  ↓
File Creation
  ├─ Select Ledger Type
  └─ Select Tax Type
       ↓
Automated Setup File
  ↓
Record Management (Income/Expenses)
  ↓
Database (Files, Setup, Records)



This structure demonstrates a clean separation of concerns suitable for scalable apps.

📦 Installation & Setup (Demo)
1. Clone Repo
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

2. Install Dependencies
npm install

3. Start Development Server
npm start

4. View App

Open:

http://localhost:3000

🧪 Mock API Setup (Optional for Demo)

If you're using a mock server:

npm run mock


Or include a /mocks folder with JSON files.

📘 Core Modules Explained
1. Subscription Module

Handles:

Plan selection

Access restrictions

UI gating

2. File Module

Each bookkeeping file is independent and maintains its own:

Ledger category

Tax strategy

Setup file

3. Setup File Module

Created automatically after file creation.
Contains:

Preloaded income/expense categories

Ledger defaults

Tax rules

4. Records Module

Handles:

Creating income/expense entries

Displaying list of entries

Editing/updating entries

Linking with setup file defaults

🔮 Future Enhancements (Planned)

PDF & Excel export

Reporting dashboard

Multi-currency support

Recurring transactions

User permissions (Team mode)

Cloud sync & real backend integration (NestJS)

Stripe or Paddle payments

Real authentication (JWT / Firebase Auth)

📄 License
This demo is for educational and portfolio purposes only.
Commercial use is not permitted without permission.

❤️ About This Demo

This repository demonstrates my approach to:

scalable architecture

clean code structure

real-world product modeling

thoughtful UX for financial tools

full-stack design thinking

If you're a potential client or collaborator, feel free to explore the project structure or contact me for more details.