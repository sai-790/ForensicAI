# ForensicAI

### AI-Powered Digital Forensics and Malware Analysis Platform

ForensicAI is a full-stack digital forensic investigation platform designed to manage digital evidence, verify file integrity, analyze metadata, identify potential malware, and maintain authenticated chain-of-custody records.

## Key Features

- Secure investigator and administrator authentication
- JWT-based authentication
- Role-Based Access Control (RBAC)
- Digital investigation case management
- Digital evidence vault
- MD5, SHA-1 and SHA-256 hashing
- Evidence integrity verification
- File signature analysis
- Shannon entropy analysis
- Image and PDF metadata extraction
- AI-powered Windows PE malware classification
- Rule-based forensic risk assessment
- Authenticated chain-of-custody tracking
- PDF forensic report generation
- Closed-case evidence upload protection
- Permanent case deletion protection
- Real-time service health monitoring
- One-click Windows startup

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Forensic Engine | Python, FastAPI |
| Machine Learning | Random Forest, Scikit-learn |
| Authentication | JWT, bcrypt |
| Visualization | Recharts |
| PDF Reports | jsPDF |
| Dataset | EMBER 2018 |

## System Architecture

React Frontend
    |
    v
Node.js / Express REST API
    |
    +---- MongoDB Atlas
    |
    +---- Digital Evidence Storage
    |
    v
Python FastAPI Forensic Engine
    |
    +---- Hash Verification
    +---- Metadata Extraction
    +---- File Signature Analysis
    +---- Entropy Analysis
    +---- Machine Learning Classification
    +---- Risk Assessment

## Machine Learning Performance

Algorithm: Random Forest

Dataset: EMBER 2018

Independent test dataset: 200,000 samples

| Evaluation Metric | Result |
|---|---|
| Accuracy | 91.02% |
| Precision | 91.75% |
| Recall | 90.16% |
| F1 Score | 90.94% |
| ROC AUC | 97.32% |

These results represent offline dataset evaluation.
Real-world detection accuracy has not been established.

## Project Structure

    ForensicAI/
    ├── backend/
    ├── frontend/
    ├── forensic-engine/
    ├── START_FORENSICAI.bat
    ├── .gitignore
    └── README.md

## Installation

### Prerequisites

- Node.js and npm
- Python 3.13
- MongoDB Atlas account
- Git

### Backend Setup

    cd backend
    npm install
    copy .env.example .env

Configure MONGO_URI and JWT_SECRET in the .env file.

Generate a secure JWT secret using:

    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

Configure MongoDB Atlas network access for your current IP address.

### Frontend Setup

    cd frontend
    npm install

### Forensic Engine Setup

    cd forensic-engine
    py -3.13 -m venv .venv
    .venv\Scripts\python.exe -m pip install -r requirements.txt

## Machine Learning Setup

Download the EMBER 2018 version 2 dataset from:

https://github.com/elastic/ember

Extract the dataset into the expected data directory.

Review the paths in the training scripts before running:

    .venv\Scripts\python.exe training\prepare_dataset.py
    .venv\Scripts\python.exe training\train_model.py
    .venv\Scripts\python.exe training\test_model.py

The dataset and trained model are excluded from GitHub because of their size.

## Account Setup

Use the account creation scripts in backend/scripts.

Provide ADMIN_PASSWORD or INVESTIGATOR_PASSWORD securely through the local environment when running the corresponding script.

Do not commit account passwords or database credentials.

## Running the Application

After completing configuration, account creation and model setup, double-click:

    START_FORENSICAI.bat

Alternatively, start each service manually in separate terminals.

Backend:

    cd backend
    npm run dev

Forensic Engine:

    cd forensic-engine
    .venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload

Frontend:

    cd frontend
    npm run dev

## Local Service URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Health API | http://localhost:5000/api/health |
| Forensic Engine | http://127.0.0.1:8000 |
| FastAPI Documentation | http://127.0.0.1:8000/docs |

## Security Validation

The following functional security tests were completed:

- Administrator authentication
- Investigator authentication
- Role-based authorization
- Unauthorized API rejection with HTTP 401
- Unauthorized role rejection with HTTP 403
- SHA-256 evidence integrity verification
- Authenticated chain-of-custody recording
- Administrator case closure
- Closed-case evidence upload rejection
- Permanent case deletion rejection with HTTP 409

## Limitations

- Designed as an academic and research prototype.
- Malware predictions are experimental, not definitive.
- Static analysis only; uploaded executables are not executed.
- Chain-of-custody records are not cryptographically tamper-proof.
- Concurrent database operations require additional safeguards.
- Per-case authorization and stronger parser isolation are future improvements.
- Not certified for legal evidence handling or production deployment.
- MongoDB Atlas requires internet connectivity and authorized network access.

## Future Enhancements

- Cryptographically protected audit logs
- Advanced malware analysis
- Isolated forensic processing
- Granular investigator permissions
- Automated security testing
- Secure cloud deployment
- Enhanced forensic reporting

## Developer

Gondu Sai Santhosh

Computer Science and Engineering - Artificial Intelligence

Interests: Cybersecurity, Digital Forensics, Artificial Intelligence and Machine Learning.

GitHub: https://github.com/sai-790

## License

MIT License. See the LICENSE file for details.

## Disclaimer

ForensicAI is intended for authorized educational, research and defensive cybersecurity purposes. Use only authorized digital evidence and trusted test files.

