# Data Engine // Questions DB

A lightweight, zero-backend, multi-tenant evaluation engine engineered to review, audit, and practice high-fidelity multiple-choice questions (MCQs). This system serves as the rapid data-validation foundation for a long-term, scalable educational portal targetting exams like NEET (UG/PG), JEE (Mains/Advanced), TGT/PGT, GATE, and NET.

Built exclusively as a Single Page Application (SPA), it runs natively on **GitHub Pages** by dynamically fetching, parsing, and filtering modular database partitions stored as static CSV files.

---

## 🛠️ Tech Architecture

*   **Frontend Engine:** HTML5, Vanilla JavaScript (ES6+)
*   **Style Layer:** Tailwind CSS (via Dynamic CDN Deployment)
*   **Data Parsing Matrix:** PapaParse Engine (Streamed asynchronously via CDN)
*   **Data Layout:** Modular static CSV partitions structured by `Subject/Chapter.csv`

---

## 📁 Repository Directory Structure

Maintain this exact casing and folder convention to avoid resource resolution breaks:

```text
├── index.html                  # Core dashboard UI and theme wrapper
├── README.md                   # System documentation
├── js/
│   └── app.js                  # Dynamic filter routers, themes, and input mechanics
└── data/                       # Production question-bank repository
    ├── Physics/
    │   ├── Kinematics.csv
    │   └── Thermodynamics.csv
    ├── Computer_Science/
    ├── Biology/
    │   └── Body_Fluids_and_Circulation.csv
    └── Indian Polity/
        └── Historical_Background.csv