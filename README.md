<div align="center">

# PlanForm.AI

**Turn a 2D floor plan image into a 3D model, material recommendations and an AI-written report.**

[Live Demo](https://YOUR-APP.vercel.app)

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

A floor plan is usually just an image, with no data a program can work with. PlanForm.AI extracts its structure, builds a 3D view, compares construction materials and explains the trade-offs in plain English.

## Features

### Analysis

- **Floor plan parsing:** detects walls, doors, windows and openings from an uploaded image.
- **3D viewer:** rotate and zoom an interactive model, with each wall labelled by ID and length.
- **Material comparison:** ranks suitable options for every element from a catalog of 47 materials.
- **Trade-off charts:** compares cost and strength side by side.
- **AI report and chat:** summarizes the results and answers follow-up questions about your plan.

### Workspace

- **Google sign-in:** keeps each user's saved plans private.
- **Live progress:** shows each stage while a plan is processed, with the option to cancel.
- **Saved plans:** search, rename, reopen and delete past analyses.
- **PDF export:** downloads the plan, materials and AI insights as a report.
- **Blockchain record:** optionally registers a hash of the materials and a cost estimate on Stellar Testnet.

## Pipeline

```mermaid
flowchart LR
    A[Floor plan image] --> B[Wall and symbol detection]
    B --> C[Element classification]
    C --> D[Material scoring]
    D --> E[AI explanation]
    E --> F[Results and 3D view]
```

**1. Image processing.** The image is converted to grayscale and thresholded. Wall thickness is estimated, then thick wall strokes are separated from thin lines such as door arcs and window markers.

**2. Wall detection.** A Hough transform finds line segments on the wall layer. Only horizontal and vertical lines are kept, duplicates and double edges are merged into centerlines, and broken junctions are joined.

**3. Openings.** Gaps between aligned walls are classified as doors, windows or plain openings, using nearby symbols and their position in the plan.

**4. Element classification.** Outer walls are treated as load-bearing and inner walls as partitions. Slab and column elements are then added using simple assumptions.

**5. Material scoring.** Each metric is normalized across the candidate materials and weighted by element type:

| Element | Cost | Strength | Durability | Thermal |
|---|:---:|:---:|:---:|:---:|
| Load-bearing wall | 20% | 40% | 30% | 10% |
| Partition wall | 30% | 20% | 20% | 30% |
| Slab | 15% | 45% | 35% | 5% |
| Column | 10% | 50% | 35% | 5% |

A lower cost and lower thermal conductivity score higher.

**6. AI explanation.** The ranked results are sent to Groq, which writes the report. The chat uses that report and the top options as context.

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

The computer vision work runs as a separate Python service, while the Node API handles authentication, scoring, storage and AI requests.

## Engineering Highlights

- **Rule-based computer vision:** an OpenCV pipeline separates thick wall strokes from thin symbol lines, detects segments and merges wall edges into centerlines.
- **Explainable recommendations:** materials are ranked by weighted scores for cost, strength, durability and thermal performance. The LLM explains the ranking but does not decide it.
- **Live progress:** the API streams each pipeline stage as NDJSON, and the client falls back to a standard request if streaming is unavailable.
- **LLM error handling:** large prompts are trimmed, rate-limited calls are retried with backoff and a second model serves as fallback.
- **Access control:** Google ID tokens are verified on the server, and saved plans are restricted to their owner.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Three Fiber, Framer Motion, jsPDF |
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

- Results are automated estimates, not engineering advice.
- Lengths and areas assume a fixed scale of 1 pixel = 0.02 m.
- Room counting is not implemented yet.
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