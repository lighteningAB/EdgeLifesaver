# Model Setup

This directory should contain the Qwen models in Cactus format for local inference.

## Required Models

1. **Qwen3 0.6B Q8** - For OntologyValidationAgent and DatabaseAgent
   - Model file: `qwen3-0.6b-q8.cactus`
   - Used for: Lightweight validation and patient information extraction

2. **Qwen3 4B Q4** - For OntologyDiagnosisAgent
   - Model file: `qwen3-4b-q4.cactus`
   - Used for: Complex reasoning and diagnosis generation

## Download Instructions

1. Visit the Cactus documentation or HuggingFace to download Qwen models
2. Convert models to Cactus format if needed
3. Place the model files in this directory

## Model Paths

The models are referenced in `src/App.tsx`:
- Validation model: `assets/models/qwen3-0.6b-q8.cactus`
- Database model: `assets/models/qwen3-0.6b-q8.cactus`
- Diagnosis model: `assets/models/qwen3-4b-q4.cactus`

## Note

If models are not available, the application will run in mock mode with rule-based fallbacks for testing purposes.

