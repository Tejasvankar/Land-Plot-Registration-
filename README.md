# 🏗️ Blockchain-Based Land Registration System

> A decentralized application (DApp) for transparent, tamper-proof land registration and ownership transfer using **Ethereum Blockchain**, **Solidity Smart Contracts**, **IPFS (Pinata)**, **React.js**, and **Node.js**.

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Problem Statement](#-problem-statement)
3. [Proposed Solution](#-proposed-solution)
4. [System Architecture](#-system-architecture)
5. [Technology Stack](#-technology-stack)
6. [User Roles & Workflows](#-user-roles--workflows)
7. [Smart Contract (Land.sol)](#-smart-contract---landsol)
8. [Backend Server](#-backend-server)
9. [Frontend (React Client)](#-frontend-react-client)
10. [IPFS Document Storage](#-ipfs-document-storage-pinata)
11. [DigiLocker Integration](#-digilocker-integration)
12. [Map & Geolocation Features](#-map--geolocation-features)
13. [3D Land Modelling](#-3d-land-modelling)
14. [Testing](#-testing)
15. [Project Structure](#-project-structure)
16. [Setup & Installation](#-setup--installation)
17. [How to Run](#-how-to-run)
18. [Complete Transaction Flow](#-complete-transaction-flow)
19. [Security Features](#-security-features)
20. [Future Scope](#-future-scope)
21. [License](#-license)

---

## 🌍 Project Overview

This project is a **Blockchain-based Land Registration System** that digitizes the entire land registration lifecycle — from registering buyers/sellers, listing lands, requesting purchases, making payments in Ether (ETH), to transferring ownership — all on the Ethereum blockchain. Every transaction is **immutable, transparent, and verifiable**, eliminating fraud, middlemen, and corruption from the traditional land registry process.

**Key Highlights:**
- 🔗 Smart contract on Ethereum handles all business logic on-chain
- 📄 Land documents & images stored on IPFS via Pinata (decentralized storage)
- 🗺️ Interactive Leaflet maps for geolocation of land parcels
- 🏔️ 3D terrain models (.glb) for land visualization
- 🔐 Role-based access: Land Inspector, Seller, Buyer
- 💰 ETH payments via MetaMask wallet
- 📱 DigiLocker integration for government ID verification

---

## ❌ Problem Statement

Traditional land registration systems suffer from:

| Problem | Impact |
|---------|--------|
| **Paper-based records** | Easily forged, damaged, or lost |
| **Middlemen & corruption** | Bribes, delays, inflated costs |
| **Lack of transparency** | Buyers cannot verify ownership history |
| **Duplicate registrations** | Same land sold to multiple buyers |
| **Slow bureaucracy** | Months of processing time |
| **No digital verification** | Manual identity checks are unreliable |

---

## ✅ Proposed Solution

A **decentralized application** where:

1. **Blockchain** stores all land records immutably — no one can tamper with ownership data
2. **Smart contracts** enforce business rules automatically (verification, approval, payment, transfer)
3. **IPFS** stores documents off-chain in a decentralized manner (images, ID cards)
4. **MetaMask** enables secure cryptocurrency payments
5. **Land Inspector** acts as the government authority who verifies users and approves transfers
6. **Interactive maps** provide geolocation of each land parcel

---

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React.js)                         │
│  Login → Role Selection → Dashboards → Forms → Maps → Payments    │
│  Port: 3000 | Uses Web3.js + MetaMask for blockchain interaction   │
├─────────────────────────────────────────────────────────────────────┤
│                     BACKEND (Node.js/Express)                      │
│  REST API Server | IPFS Upload/Download | DigiLocker API           │
│  Port: 3001 | Handles file uploads via Multer                      │
├─────────────────────────────────────────────────────────────────────┤
│                    BLOCKCHAIN (Ethereum/Ganache)                    │
│  Smart Contract: Land.sol | Deployed via Truffle                   │
│  Port: 7545 (Ganache) | All business logic on-chain                │
├─────────────────────────────────────────────────────────────────────┤
│                   STORAGE (IPFS via Pinata)                        │
│  Decentralized file storage for land images & ID documents         │
│  Gateway: https://gateway.pinata.cloud                             │
└─────────────────────────────────────────────────────────────────────┘
```

**Data Flow:**
```
User (MetaMask) → React Frontend → Web3.js → Smart Contract (Ethereum)
                                 → Express API → Pinata IPFS (documents)
```

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Blockchain** | Ethereum (Ganache local) | Decentralized ledger |
| **Smart Contract** | Solidity (≥0.5.2) | On-chain business logic |
| **Contract Framework** | Truffle | Compile, deploy, test contracts |
| **Frontend** | React.js 17 | User interface |
| **UI Library** | Reactstrap + Bootstrap 4 | Responsive components |
| **Dashboard Theme** | Black Dashboard React | Admin panel UI |
| **Blockchain Interaction** | Web3.js + Drizzle | Read/write to Ethereum |
| **Wallet** | MetaMask | Account management & signing |
| **Backend** | Node.js + Express | REST API server |
| **File Upload** | Multer | Multipart form handling |
| **Decentralized Storage** | IPFS (Pinata Cloud) | Document & image storage |
| **Maps** | Leaflet + React-Leaflet | Interactive land maps |
| **3D Models** | model-viewer + GLB files | Terrain visualization |
| **Routing** | React Router DOM 5 | Client-side navigation |
| **State Management** | Drizzle (Redux-based) | Blockchain state sync |
| **Testing** | Truffle Test (Mocha/Chai) | Smart contract unit tests |

---

## 👥 User Roles & Workflows

### 1. 🏛️ Land Inspector (Admin/Government Authority)
- **Account:** First Ganache account (accounts[0]) — set in constructor
- **Capabilities:**
  - View dashboard with total buyers, sellers, and requests count
  - **Verify/Reject Buyers** — reviews submitted Aadhaar, PAN, documents
  - **Verify/Reject Sellers** — reviews seller identity and documents
  - **Verify Lands** — confirms land details are legitimate
  - **Approve Ownership Transfers** — final step after payment is confirmed
- **Dashboard Pages:** LIDashboard, BuyerInfo, SellerInfo, TransactionInfo

### 2. 🏠 Seller (Land Owner)
- **Capabilities:**
  - Register with name, age, ID number, KRA/PAN, document upload
  - **Add Land** — specify area, city, state, price, PID, survey number, upload image & document, set GPS coordinates via map
  - View own profile, edit/update profile
  - **Approve buyer's purchase requests**
  - View land gallery and images
- **Dashboard Pages:** SellerDashboard, AddLand, ApproveRequest, sellerProfile, updateSeller

### 3. 🛒 Buyer (Land Purchaser)
- **Capabilities:**
  - Register with name, age, city, email, Aadhaar (12 digits), PAN (10 chars), document upload
  - Browse all available lands in table or **interactive map view**
  - **Request to buy** a specific land parcel
  - **Make ETH payment** to the seller after request is approved
  - View owned lands after transfer
  - View land images from IPFS
- **Dashboard Pages:** Dashboard, buyerProfile, LandGallery, MakePayment, OwnedLands, viewImage, updateBuyer

---

## 📜 Smart Contract — `Land.sol`

**Location:** `contracts/Land.sol` (364 lines, Solidity ≥0.5.2)

### Data Structures

| Struct | Fields | Purpose |
|--------|--------|---------|
| `Landreg` | id, area, city, state, landPrice, propertyPID, physicalSurveyNumber, ipfsHash, document, latitude, longitude | Complete land record |
| `Buyer` | id (address), name, age, city, idNo, kraPin, document, email | Buyer profile |
| `Seller` | id (address), name, age, idNo, kraPin, landsOwned, document | Seller profile |
| `LandInspector` | id, name, age, designation | Government authority |
| `LandRequest` | reqId, sellerId, buyerId, landId | Purchase request |

### Key State Variables (Mappings)

| Mapping | Purpose |
|---------|---------|
| `lands` | Land ID → Land record |
| `SellerMapping` / `BuyerMapping` | Address → User profile |
| `RegisteredAddressMapping` | Address → Is registered? |
| `SellerVerification` / `BuyerVerification` | Address → Is verified by inspector? |
| `SellerRejection` / `BuyerRejection` | Address → Is rejected? |
| `LandVerification` | Land ID → Is verified? |
| `LandOwner` | Land ID → Owner address |
| `RequestStatus` | Request ID → Is approved by seller? |
| `PaymentReceived` | Land ID → Is payment done? |

### Key Functions

| Function | Access | Description |
|----------|--------|-------------|
| `registerSeller()` | Anyone (once) | Register as seller with documents |
| `registerBuyer()` | Anyone (once) | Register as buyer with documents |
| `verifySeller()` / `verifyBuyer()` | Inspector only | Approve user identity |
| `rejectSeller()` / `rejectBuyer()` | Inspector only | Reject user identity |
| `addLand()` | Verified seller | List a new land with all details + GPS |
| `verifyLand()` | Inspector only | Verify land authenticity |
| `requestLand()` | Verified buyer | Request to purchase a land |
| `approveRequest()` | Verified seller | Approve a buyer's request |
| `payment()` | Buyer | Send ETH to seller, mark as paid |
| `LandOwnershipTransfer()` | Inspector only | Transfer land to new owner |
| `updateSeller()` / `updateBuyer()` | Registered user | Edit own profile |

### Events Emitted

| Event | Trigger |
|-------|---------|
| `Registration` | New buyer/seller registered |
| `AddingLand` | New land added |
| `Landrequested` | Buyer requests a land |
| `requestApproved` | Seller approves request |
| `Verified` | Inspector verifies user |
| `Rejected` | Inspector rejects user |

### Access Control
- `isLandInspector(msg.sender)` — Only the deployer (accounts[0]) can act as inspector
- `isSeller(msg.sender) && isVerified(msg.sender)` — Only verified sellers can add land
- `isBuyer(msg.sender) && isVerified(msg.sender)` — Only verified buyers can request land
- `!RegisteredAddressMapping[msg.sender]` — Each address can only register once

---

## 🖥️ Backend Server

**Location:** `server.js` (213 lines, Express.js on port 3001)

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/ipfs/upload` | Upload file to IPFS via Pinata |
| POST | `/api/ipfs/upload-test` | Test file upload (no IPFS) |
| GET | `/api/ipfs/url` | Get gateway URL for a CID |
| GET | `/api/ipfs/fetch` | Fetch file from IPFS gateway |
| GET | `/api/ipfs/proxy` | Stream/proxy gateway response |
| GET | `/api/ipfs/open` | Try gateways & redirect to working one |
| GET | `/api/ipfs/diagnostics` | Compare multiple gateways |
| GET | `/api/ipfs/pinata-test` | Test Pinata authentication |
| GET | `/api/ipfs/pinata-add-test` | Test upload to Pinata |

### Backend Services

| Service | File | Description |
|---------|------|-------------|
| `ipfsService.js` | `services/ipfsService.js` | Pinata API integration — upload files, fetch via gateway, diagnostics |
| `digilockerService.js` | `services/digilockerService.js` | DigiLocker OAuth + document fetch |
| `mockDigilockerService.js` | `services/mockDigilockerService.js` | Mock service for dev/testing |

---

## 🎨 Frontend (React Client)

**Location:** `client/` (React 17 + CRACO build)

### Routing Structure

```
/                       → Login (role detection & registration)
/RegisterBuyer          → Buyer registration form
/RegisterSeller         → Seller registration form
/admin/*                → Buyer dashboard layout
  /admin/dashboard      → Buyer main dashboard
  /admin/buyerProfile   → View buyer profile
  /admin/viewImage      → View land images from IPFS
  /admin/LandGallery    → Interactive map + list view of lands
  /admin/OwnedLands     → Lands owned by buyer
  /admin/MakePayment    → Pay for approved land requests
  /admin/updateBuyer    → Edit buyer profile
  /admin/Help           → FAQ / Help page
/Seller/*               → Seller dashboard layout
  /Seller/SellerDashboard → Seller main dashboard
  /Seller/AddLand       → Add new land (with map picker)
  /Seller/sellerProfile → View seller profile
  /Seller/ApproveRequest → Approve/reject purchase requests
  /Seller/viewImage     → View land images
  /Seller/updateSeller  → Edit seller profile
/LI/*                   → Land Inspector dashboard layout
  /LI/LIDashboard       → Inspector main dashboard
  /LI/BuyerInfo         → Verify/reject buyers
  /LI/SellerInfo        → Verify/reject sellers
  /LI/TransactionInfo   → Approve ownership transfers
/Help                   → Help/FAQ page
```

### Key Frontend Components

| Component | Purpose |
|-----------|---------|
| `login.component.js` | Auto-detects user role via MetaMask, shows appropriate dashboard link or registration |
| `getWeb3.js` | Web3 provider — detects MetaMask, falls back to localhost:7545 |
| `ipfs.js` | IPFS client wrapper — uploads via backend API, returns CID |
| `ipfsUtils.js` | Gateway URL builder with Pinata primary + fallback gateways |
| `MapComponent.js` | Reusable Leaflet map — supports clickable markers, location picking, draggable pins |
| `Dashboard.js` | Buyer dashboard — stats cards, lands table, request buttons |
| `LIDashboard.js` | Inspector dashboard — buyer/seller/request counts, verification links |
| `SellerDashboard.js` | Seller dashboard — stats, land management, request handling |
| `AddLand.js` | Land registration form with interactive map for GPS coordinates |
| `LandGallery.js` | Map view + list view of all lands with IPFS images in popups |
| `MakePayment.js` | ETH payment form — shows land owner, price, pay button |
| `ApproveRequest.js` | Seller approves/rejects purchase requests |
| `ApproveTransaction.js` | Inspector approves final ownership transfer (after payment) |
| `RegisterBuyer.js` | Buyer registration with Aadhaar/PAN validation + doc upload |
| `RegisterSeller.js` | Seller registration with ID verification + doc upload |

---

## 📦 IPFS Document Storage (Pinata)

### How It Works

1. **Upload Flow:**
   ```
   User selects file → FileReader converts to Buffer → 
   Frontend calls POST /api/ipfs/upload →
   Backend creates FormData → Pinata API pinFileToIPFS →
   Returns CID (Content Identifier) → CID stored on blockchain
   ```

2. **Download Flow:**
   ```
   Frontend reads CID from smart contract →
   Builds gateway URL: https://gateway.pinata.cloud/ipfs/{CID} →
   Displays image/document in browser
   ```

3. **Authentication:** Pinata JWT token (stored in `.env`)
4. **Fallback Gateways:** ipfs.io, cloudflare-ipfs.com
5. **Diagnostics:** Built-in tools to compare gateway response times

### What Gets Stored on IPFS
- Land images (photographs of the property)
- ID card documents (Aadhaar, PAN — PDF format)
- Seller verification documents

---

## 🔐 DigiLocker Integration

**Purpose:** Verify user identity documents (Aadhaar, PAN) via India's DigiLocker API.

### Architecture
- **Production:** `digilockerService.js` — OAuth2 flow with real DigiLocker API
- **Development:** `mockDigilockerService.js` — Returns mock verified documents
- **Routing:** `routes/digilockerRoutes.js` — Express routes for auth, fetch docs, verify

### API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/digilocker/auth` | Exchange auth code for access token |
| GET | `/api/digilocker/buyer-documents` | Fetch buyer's Aadhaar/PAN |
| GET | `/api/digilocker/seller-documents` | Fetch seller's documents |
| POST | `/api/digilocker/verify` | Verify document authenticity |

---

## 🗺️ Map & Geolocation Features

### MapComponent (Leaflet-based)
- **Interactive map** for selecting land location when adding new land
- **Click-to-select** coordinates — auto-fills latitude/longitude fields
- **Draggable markers** for precise positioning
- **Land Gallery Map** — shows all registered lands as markers on a map
- **Popup info cards** — click a marker to see land details (area, price, status, IPFS image)
- **Map/List toggle** — switch between map view and table view
- Default center: Kenya (0.0236, 37.9062)
- Uses OpenStreetMap tiles (free, no API key needed)

---

## 🏔️ 3D Land Modelling

The project includes **GLB 3D terrain models** for land visualization:

| Model File | Description |
|------------|-------------|
| `City1.glb` | Urban city terrain |
| `Farm1.glb` | Farmland terrain |
| `Farm2.glb` | Agricultural terrain |
| `Rural1.glb` | Rural area terrain |
| `Rocky1.glb` | Rocky terrain |
| `SlopeCity.glb` | Sloped city terrain |
| `hillmap.glb` | Hill terrain |
| `mountain.glb` | Mountain terrain |
| `IMPisland.glb` | Island terrain |

Uses Google's `<model-viewer>` web component for interactive 3D rendering with camera controls.

---

## 🧪 Testing

**Location:** `test/land.js` (153 lines, 10 test cases)

### Test Cases

| # | Test | What It Verifies |
|---|------|-----------------|
| 1 | Initialize Land Inspector | Contract deploys with 1 inspector |
| 2 | Inspector correct values | Name="Inspector 1", Age=45, Designation="Tehsil Manager" |
| 3 | Seller registration | Seller registers successfully, emits Registration event |
| 4 | Buyer registration | Buyer registers with email, Aadhaar, PAN |
| 5 | Verify seller | Inspector verifies seller, emits Verified event |
| 6 | Verify buyer | Inspector verifies buyer |
| 7 | Add land | Verified seller adds land with all details |
| 8 | Request land | Verified buyer requests land from seller |
| 9 | Approve request | Seller approves the purchase request |
| 10 | Make payment | Buyer sends ETH, payment marked as received |
| 11 | Ownership transfer | Inspector transfers land ownership to buyer |
| 12 | Update seller profile | Verified seller edits their profile |

**Run tests:** `truffle test`

---

## 📂 Project Structure

```
land2/
├── contracts/
│   ├── Land.sol                 # Main smart contract (364 lines)
│   └── Migrations.sol           # Truffle migration contract
├── migrations/
│   ├── 1_initial_migration.js   # Deploy Migrations contract
│   └── 2_deploy_contracts.js    # Deploy Land contract
├── test/
│   └── land.js                  # Smart contract unit tests
├── server.js                    # Express backend (port 3001)
├── services/
│   ├── ipfsService.js           # Pinata IPFS upload/download
│   ├── digilockerService.js     # DigiLocker API integration
│   └── mockDigilockerService.js # Mock DigiLocker for testing
├── routes/
│   └── digilockerRoutes.js      # DigiLocker Express routes
├── tools/
│   └── checkIpfs.js             # IPFS diagnostic CLI tool
├── client/                      # React frontend
│   ├── src/
│   │   ├── index.js             # App entry + routing
│   │   ├── App.js               # Root component
│   │   ├── login.component.js   # Login & role detection
│   │   ├── RegisterBuyer.js     # Buyer registration form
│   │   ├── RegisterSeller.js    # Seller registration form
│   │   ├── getWeb3.js           # Web3/MetaMask provider
│   │   ├── ipfs.js              # IPFS client (API calls)
│   │   ├── ipfsUtils.js         # Gateway URL utilities
│   │   ├── routes.js            # Buyer routes config
│   │   ├── routeseller.js       # Seller routes config
│   │   ├── routesLI.js          # Inspector routes config
│   │   ├── components/
│   │   │   ├── MapComponent.js  # Reusable Leaflet map
│   │   │   ├── Sidebar/         # Navigation sidebar
│   │   │   ├── Navbars/         # Top navigation bar
│   │   │   ├── Footer/          # Page footer
│   │   │   └── ThemeWrapper/    # Dark/light theme
│   │   ├── views/
│   │   │   ├── Dashboard.js         # Buyer dashboard
│   │   │   ├── SellerDashboard.js   # Seller dashboard
│   │   │   ├── LIDashboard.js       # Inspector dashboard
│   │   │   ├── AddLand.js           # Add land form + map
│   │   │   ├── LandGallery.js       # Map/list gallery
│   │   │   ├── MakePayment.js       # ETH payment
│   │   │   ├── ApproveRequest.js    # Seller approves
│   │   │   ├── ApproveTransaction.js# Inspector transfers
│   │   │   ├── BuyerInfo.js         # Verify buyers
│   │   │   ├── SellerInfo.js        # Verify sellers
│   │   │   ├── viewImage.js         # IPFS image viewer
│   │   │   ├── OwnedLands.js       # Buyer's lands
│   │   │   ├── buyerProfile.js      # Buyer profile view
│   │   │   ├── sellerProfile.js     # Seller profile view
│   │   │   ├── updateBuyer.js       # Edit buyer info
│   │   │   ├── updateSeller.js      # Edit seller info
│   │   │   ├── 3Dmodelling.js       # 3D terrain viewer
│   │   │   ├── Map.js              # Google Maps view
│   │   │   └── *.glb               # 3D terrain models
│   │   ├── layouts/
│   │   │   └── Admin/              # Dashboard layouts
│   │   ├── contexts/
│   │   │   ├── ThemeContext.js      # Theme state
│   │   │   └── BackgroundColorContext.js
│   │   └── assets/                 # SCSS, CSS, icons
│   └── package.json
├── truffle-config.js               # Truffle configuration
├── package.json                    # Backend dependencies
├── .env                            # Environment variables
└── LICENSE                         # MIT License
```

---

## ⚙️ Setup & Installation

### Prerequisites

| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | v14+ | JavaScript runtime |
| npm | v6+ | Package manager |
| Ganache | Latest | Local Ethereum blockchain |
| MetaMask | Browser extension | Wallet & account management |
| Truffle | Global install | Smart contract tooling |

### Step-by-Step Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd land2

# 2. Install backend dependencies
npm install

# 3. Install frontend dependencies
cd client
npm install
cd ..

# 4. Install Truffle globally
npm install -g truffle

# 5. Configure environment
# Copy .env.example to .env and fill in:
#   PINATA_JWT=<your-pinata-jwt-token>
#   IPFS_GATEWAY_URL=https://gateway.pinata.cloud
#   PORT=3001

# 6. Start Ganache
# Open Ganache GUI → New Workspace → Port: 7545

# 7. Compile & Deploy Smart Contract
truffle compile
truffle migrate --reset

# 8. Configure MetaMask
# - Add network: http://127.0.0.1:7545, Chain ID: 1337
# - Import Ganache accounts using private keys
# - Account[0] = Land Inspector, others = Buyer/Seller
```

---

## 🚀 How to Run

```bash
# Terminal 1: Start Ganache (port 7545)
# (Use Ganache GUI or ganache-cli)

# Terminal 2: Start backend server
npm start
# → Server running on port 3001

# Terminal 3: Start React frontend
cd client
npm start
# → App running on http://localhost:3000

# Open browser → http://localhost:3000
# Connect MetaMask to localhost:7545
```

---

## 🔄 Complete Transaction Flow

```
Step 1: REGISTRATION
  Seller registers → uploads ID document to IPFS → data saved on blockchain
  Buyer registers  → uploads ID document to IPFS → data saved on blockchain

Step 2: VERIFICATION (Land Inspector)
  Inspector reviews seller → calls verifySeller() → seller is approved
  Inspector reviews buyer  → calls verifyBuyer()  → buyer is approved

Step 3: ADD LAND (Verified Seller)
  Seller fills land form → uploads image to IPFS → picks GPS on map →
  calls addLand() → land stored on blockchain with IPFS hash + coordinates

Step 4: BROWSE & REQUEST (Verified Buyer)
  Buyer views lands on map/table → clicks "Request Land" →
  calls requestLand() → request recorded on blockchain

Step 5: APPROVE REQUEST (Seller)
  Seller sees pending requests → clicks "Approve" →
  calls approveRequest() → request status = true

Step 6: PAYMENT (Buyer)
  Buyer sees approved requests → clicks "Make Payment" →
  MetaMask sends ETH to seller → calls payment() → PaymentReceived = true

Step 7: OWNERSHIP TRANSFER (Land Inspector)
  Inspector confirms payment received → clicks "Approve Land Transfer" →
  calls LandOwnershipTransfer() → LandOwner[landId] = buyer address

✅ Land is now owned by the buyer — permanently recorded on blockchain!
```

---

## 🔒 Security Features

| Feature | Implementation |
|---------|---------------|
| **Access Control** | `require()` statements ensure only authorized roles can execute functions |
| **One-time Registration** | `!RegisteredAddressMapping[msg.sender]` prevents duplicate accounts |
| **Verification Gate** | Users must be verified by inspector before any action |
| **Immutable Records** | Blockchain ensures no record can be altered or deleted |
| **Decentralized Storage** | IPFS prevents document tampering (content-addressed) |
| **Cryptographic Identity** | MetaMask provides wallet-based authentication |
| **Input Validation** | Frontend validates Aadhaar (12 digits), PAN (10 chars), age (18+) |
| **Payment Security** | ETH transfers via smart contract with `payable` modifier |
| **Environment Secrets** | API keys in `.env` file, not in source code |

---

## 🔮 Future Scope

- **Multi-inspector support** — allow multiple land inspectors across regions
- **NFT-based land tokens** — represent land ownership as ERC-721 NFTs
- **Mainnet deployment** — deploy on Ethereum mainnet or Polygon for production
- **Government API integration** — real-time DigiLocker verification
- **AI-based fraud detection** — analyze land transaction patterns
- **Mobile app** — React Native version for field inspectors
- **Land subdivision** — split land parcels into smaller units
- **Auction system** — enable competitive bidding for land

---

## 📄 License

MIT License — Copyright (c) 2021 Vrinda Ahuja, Mrunal Kotkar & Divya Kharode.

---

## 🎯 Presentation Quick Reference

### One-Line Summary
> *"A blockchain DApp that replaces paper-based land registries with tamper-proof, transparent, and automated land ownership management using Ethereum smart contracts, IPFS storage, and interactive maps."*

### Key Numbers
- **1 Smart Contract** — 364 lines of Solidity handling all logic
- **3 User Roles** — Land Inspector, Seller, Buyer
- **15+ React Views** — complete dashboard for each role
- **10+ API Endpoints** — IPFS upload/download, DigiLocker
- **12 Test Cases** — covering the full transaction lifecycle
- **9 3D Terrain Models** — for land visualization
- **Interactive Maps** — Leaflet-based with clickable land markers
