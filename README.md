<div align="center">

# PlanForm.AI

**Turn a 2D floor plan into a walkable 3D home, with material recommendations and an AI-written report.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Stellar](https://img.shields.io/badge/Stellar-Soroban_Testnet-000000?logo=stellar&logoColor=white)

<img src="docs/screenshots/home.png" alt="PlanForm.AI home page" width="750">

</div>

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Pipeline](#pipeline)
- [Architecture](#architecture)
- [Engineering Highlights](#engineering-highlights)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Limitations](#limitations)
- [Team](#team)

## Overview

A floor plan is usually just an image, with no data a program can work with. PlanForm.AI finds its walls, rooms, doors and windows, builds a 3D model you can walk through and furnish, and compares construction materials in plain English.

## Features

### Floor plan analysis

- **Detection:** walls, rooms, doors, windows and open passages.
- **Layout view:** detected walls and rooms drawn over your original plan.

### 3D experience

- **Model:** closed corners, tiled floors, coloured outer and inner walls, door swings and glazed windows.
- **Inspection:** numbered walls with length and thickness, room areas, top view and low-wall view.
- **Walk mode:** move through the house with the keyboard and open or close doors.
- **Furniture:** add beds, sofas, tables, chairs and wardrobes, then drag, rotate, resize or remove them.

### Materials and reporting

- **Material priority:** rank 47 materials for Budget, Balanced or Strength.
- **Trade-off charts:** compare cost and strength, with a live cost estimate.
- **AI report and chat:** explains the results and answers follow-up questions.
- **PDF export:** downloads the plan, materials and AI insights.

### Workspace

- **Google sign-in and saved plans:** search, rename, reopen and delete.
- **Live progress:** shows each analysis stage, with the option to cancel.
- **Blockchain record:** optionally registers the cost estimate, floor area, room count and a materials hash on Stellar Testnet.

## Pipeline

```mermaid
flowchart LR
    A[Floor plan] --> B[Walls and openings]
    B --> C[Rooms]
    C --> D[Material scoring]
    D --> E[AI report]
    E --> F[3D and results]
```

1. **Wall extraction.** A distance transform estimates wall thickness. Morphological operations separate thick walls from thin symbol lines and extract horizontal and vertical walls.
2. **Openings.** The parser scans for gaps between wall ends. A quarter-circle swing marks a door, thin lines across a gap mark a window, and other valid gaps become passages.
3. **Rooms.** Doors, windows and door-sized passages are sealed, and each enclosed region becomes a room. Wide passages stay open-plan.
4. **Classification.** Walls facing the area outside the building are marked as outer, including on L- and U-shaped plans. The same label sets the wall colour in 3D and its material type: outer walls are treated as load-bearing and inner walls as partitions. Slab and column elements are added using simple assumptions.
5. **Material scoring.** Metrics are normalized and weighted by element type.
6. **AI report.** Groq explains the ranked results.

**Balanced weights**

| Element | Cost | Strength | Durability | Thermal |
|---|:---:|:---:|:---:|:---:|
| Load-bearing wall | 20% | 40% | 30% | 10% |
| Partition wall | 30% | 20% | 20% | 30% |
| Slab | 15% | 45% | 35% | 5% |
| Column | 10% | 50% | 35% | 5% |

**Priority weights** (applied to every element)

| Priority | Cost | Strength | Durability | Thermal |
|---|:---:|:---:|:---:|:---:|
| Budget | 65% | 15% | 15% | 5% |
| Strength | 5% | 65% | 25% | 5% |

## Architecture

```mermaid
flowchart LR
    U[React client] -->|REST and NDJSON stream| S[Express API]
    S -->|image| C[FastAPI CV service]
    C -->|layout JSON| S
    S --> G[Groq LLM]
    S --> M[(MongoDB)]
    S --> I[Cloudinary]
    U --> F[Freighter wallet]
    U --> B[Soroban contract]
    F -.signs transactions.-> B
```

The computer vision work runs as a separate Python service. The Node API handles authentication, scoring, storage and AI requests. The 3D model, walk mode, furniture and priority re-ranking run in the browser.

## Engineering Highlights

- **Rule-based computer vision:** wall, opening and room detection with OpenCV and no trained model.
- **Custom collision handling:** walls, closed doors and furniture block movement, and you slide along surfaces instead of passing through them.
- **Instant re-ranking:** changing the material priority updates rankings and cost without another server request.
- **Explainable recommendations:** weighted scores rank the materials. The LLM explains results but does not choose them.
- **Abuse protection:** each user is limited to 10 analyses and 30 chat messages per hour.
- **Resilient AI calls:** large prompts are trimmed, rate limits are retried and a second model serves as fallback.

## Screenshots

<table>
  <tr>
    <th width="50%">Upload and Analysis<br><sub>Live progress through each stage</sub></th>
    <th width="50%">Layout Detection<br><sub>Walls and rooms traced on the original plan</sub></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/upload.png" alt="Upload page with analysis progress" width="100%"></td>
    <td><img src="docs/screenshots/layout.png" alt="Detected walls and rooms" width="100%"></td>
  </tr>
  <tr>
    <th>3D Model<br><sub>Room inspection and furniture placement</sub></th>
    <th>Walk Mode<br><sub>First-person exploration of the home</sub></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/model-3d.png" alt="3D model with furniture" width="100%"></td>
    <td><img src="docs/screenshots/walk-mode.png" alt="View from inside the model" width="100%"></td>
  </tr>
  <tr>
    <th>Material Recommendations<br><sub>Ranking by budget, balance or strength</sub></th>
    <th>AI Report<br><sub>Plain-English explanation of the results</sub></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/materials.png" alt="Material recommendations table" width="100%"></td>
    <td><img src="docs/screenshots/report.png" alt="AI explanation report" width="100%"></td>
  </tr>
  <tr>
    <th>AI Assistant<br><sub>Follow-up questions about the plan</sub></th>
    <th>Saved Plans<br><sub>Search, rename and reopen analyses</sub></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/chatbot.png" alt="Chat assistant answering a question" width="100%"></td>
    <td><img src="docs/screenshots/profile.png" alt="Saved plans page" width="100%"></td>
  </tr>
</table>

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, jsPDF |
| Backend | Node.js, Express 5, JWT, Mongoose, Multer |
| Computer vision | Python, FastAPI, OpenCV, NumPy |
| AI | Groq (`gpt-oss-120b`, with `gpt-oss-20b` as fallback) |
| Services | Google OAuth, MongoDB, Cloudinary, Vercel, Render |
| Blockchain | Soroban (Rust), Stellar Testnet, Freighter |

## Getting Started

**Requirements:** Node.js 20.19+ or 22.12+, Python 3.10+, MongoDB, and accounts for Groq, Google OAuth and Cloudinary.

```bash
git clone https://github.com/SambhavBalki-codes/PlanForm.AI.git
cd PlanForm.AI

(cd server && npm install)
(cd client && npm install)
(cd cv-service && pip install -r requirements.txt)
```

<details>
<summary><b>Environment variables</b></summary>

`server/.env`

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=
JWT_SECRET=
GOOGLE_CLIENT_ID=
GROQ_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CV_SERVICE_URL=http://localhost:8000
CV_API_KEY=
```

`client/.env`

```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=
VITE_CONTRACT_ID=
VITE_STELLAR_NETWORK=testnet
```

Set the same `CV_API_KEY` in the CV service's environment.

</details>

Run each service in its own terminal, then open http://localhost:5173.

```bash
cd cv-service && uvicorn app:app --reload --port 8000
cd server && npm run dev
cd client && npm run dev
```

### Walk mode controls

| Key | Action |
|---|---|
| Click | Look around |
| W A S D or arrow keys | Move |
| E | Open or close the nearest door |
| Esc | Release the mouse |

## API Reference

All routes except Google sign-in require a bearer token.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/google` | Sign in |
| GET | `/api/auth/me` | Current user |
| POST | `/api/pipeline/analyze` | Analyze a floor plan |
| POST | `/api/pipeline/analyze/stream` | Analyze with live progress |
| POST | `/api/pipeline/chat` | Ask about an analysis |
| GET, POST | `/api/analyses` | List or save analyses |
| GET, PATCH, DELETE | `/api/analyses/:id` | Open, rename or delete |

## Limitations

- Works best on clean plans with dark solid walls, a light background and only horizontal or vertical walls.
- Lengths and areas assume a fixed scale of 1 pixel = 0.02 m.
- Walk mode needs a keyboard and mouse.
- Furniture placement is not saved.
- The AI report is written for the Balanced ranking.
- Results are automated estimates, not engineering advice.
- Testnet records are public and may be erased when the network resets.

## Team

<table align="center">
  <tr>
    <td align="center"><a href="https://github.com/Pranav-Savant"><img src="https://github.com/Pranav-Savant.png?size=200" alt="Pranav Savant" width="120"><br><b>Pranav Savant</b></a></td>
    <td align="center"><a href="https://github.com/SambhavBalki-codes"><img src="https://github.com/SambhavBalki-codes.png?size=200" alt="Sambhav Balki" width="120"><br><b>Sambhav Balki</b></a></td>
    <td align="center"><a href="https://github.com/shubhAgrawal666"><img src="https://github.com/shubhAgrawal666.png?size=200" alt="Shubh Agrawal" width="120"><br><b>Shubh Agrawal</b></a></td>
    <td align="center"><a href="https://github.com/SoumilSoni"><img src="https://github.com/SoumilSoni.png?size=200" alt="Soumil Soni" width="120"><br><b>Soumil Soni</b></a></td>
  </tr>
</table>

<p align="center">CSE, NIT Raipur</p>