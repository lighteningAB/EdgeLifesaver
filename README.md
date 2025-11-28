# EdgeLifesaver

A React Native diagnosis application that uses a sequential agent pipeline to provide medical diagnoses using SNOMED CT ontology and local AI inference with Cactus SDK.

## Architecture

The application uses three sequential agents:

1. **Ontology Validation Agent** - Validates if user input can be addressed using SNOMED CT ontology
2. **Database Agent** - Performs fuzzy matching on patient records or creates new patients
3. **Ontology Diagnosis Agent** - Generates diagnosis and recommendations using SNOMED CT

All agents use Cactus SDK with Qwen models for local on-device inference.

## Features

- Chat-based interface for patient interactions
- SNOMED CT ontology integration for medical terminology
- SQLite database for patient records and medical history
- Fuzzy patient matching (name, date of birth)
- Local AI inference using Cactus SDK
- Sequential agent pipeline with state management

## Prerequisites

- Node.js >= 18
- React Native development environment set up
- iOS: Xcode and CocoaPods
- Android: Android Studio and Android SDK

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd EdgeLifesaver
```

2. Install dependencies:
```bash
npm install
```

3. For iOS, install CocoaPods:
```bash
cd ios && pod install && cd ..
```

## Model Setup

Download and configure Qwen models in Cactus format:

1. **Qwen3 0.6B Q8** - For validation and database agents
   - Place in `assets/models/qwen3-0.6b-q8.cactus`

2. **Qwen3 4B Q4** - For diagnosis agent
   - Place in `assets/models/qwen3-4b-q4.cactus`

See `assets/models/README.md` for detailed instructions.

**Note:** The application will run in mock mode if models are not available, using rule-based fallbacks for testing.

## Running the Application

### iOS
```bash
npm run ios
```

### Android
```bash
npm run android
```

## Project Structure

```
EdgeLifesaver/
├── src/
│   ├── agents/           # Agent implementations
│   │   ├── OntologyValidationAgent.ts
│   │   ├── DatabaseAgent.ts
│   │   ├── OntologyDiagnosisAgent.ts
│   │   └── AgentOrchestrator.ts
│   ├── components/       # UI components
│   │   ├── ChatInterface.tsx
│   │   └── PatientConfirmationModal.tsx
│   ├── database/         # Database layer
│   │   ├── db.ts
│   │   ├── schema.ts
│   │   ├── patientService.ts
│   │   └── diagnosisService.ts
│   ├── ontology/         # SNOMED CT integration
│   │   ├── snomedClient.ts
│   │   └── snomedMapper.ts
│   ├── models/           # TypeScript models
│   │   ├── patient.ts
│   │   └── diagnosis.ts
│   ├── store/            # State management
│   │   └── appStore.ts
│   ├── utils/            # Utilities
│   │   └── fuzzyMatch.ts
│   └── App.tsx           # Main app component
├── assets/
│   └── models/           # AI model files
└── package.json
```

## Usage

1. Launch the application
2. Enter patient information and symptoms in the chat interface
3. The validation agent checks if the input can be processed
4. If a patient match is found, confirm or create a new patient
5. The diagnosis agent generates a diagnosis with reasoning and recommendations

## Example Input

```
Patient: John Doe
Date of Birth: 1990-05-15
Symptoms: Fever, cough, and headache for the past 3 days
```

## Database Schema

- **patients**: Patient information (id, name, dateOfBirth, timestamps)
- **medical_history**: Patient medical history (id, patientId, condition, symptoms, date, notes)
- **diagnoses**: Diagnosis records (id, patientId, diagnosis, conditions, reasoning, recommendations, confidence, timestamp)

## SNOMED CT Integration

The application integrates with SNOMED CT for:
- Medical term validation
- Concept mapping
- Relationship queries
- Diagnosis reasoning

Currently uses a mock implementation. For production, integrate with:
- SNOMED CT API (requires authentication)
- Local SNOMED CT subset database
- FHIR terminology server

## Technologies

- **React Native** - Mobile framework
- **TypeScript** - Type safety
- **Cactus SDK** - Local AI inference
- **Qwen Models** - Language models
- **SQLite** - Local database
- **Zustand** - State management
- **Fuse.js** - Fuzzy matching

## Development

### Running Tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

## License

[Add your license here]

## Contributing

[Add contribution guidelines here]
