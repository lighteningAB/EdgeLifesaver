# Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **iOS Setup**
   ```bash
   cd ios && pod install && cd ..
   ```

3. **Download Models** (Optional for testing - app runs in mock mode without models)
   - Download Qwen3 0.6B Q8 model in Cactus format
   - Download Qwen3 4B Q4 model in Cactus format
   - Place in `assets/models/` directory

4. **Run the App**
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   ```

## Configuration

### Model Paths

Model paths are configured in `src/App.tsx`:
- Validation Agent: `assets/models/qwen3-0.6b-q8.cactus`
- Database Agent: `assets/models/qwen3-0.6b-q8.cactus`
- Diagnosis Agent: `assets/models/qwen3-4b-q4.cactus`

### Database

The SQLite database is automatically initialized on first launch. Database file location:
- iOS: App's Documents directory
- Android: App's data directory

### SNOMED CT Integration

Currently uses mock implementation. To integrate with real SNOMED CT:

1. Obtain SNOMED CT API credentials
2. Update `src/ontology/snomedClient.ts` with API endpoints
3. Or integrate with local SNOMED CT subset database

## Testing

The application includes mock implementations that allow testing without models:

- Validation agent uses rule-based validation
- Database agent uses simple pattern matching
- Diagnosis agent uses rule-based diagnosis

## Troubleshooting

### Models Not Loading
- Check model file paths in `src/App.tsx`
- Verify models are in Cactus format
- App will run in mock mode if models fail to load

### Database Errors
- Ensure SQLite is properly initialized
- Check database permissions
- Verify schema is created correctly

### Build Issues
- Run `npm install` again
- For iOS: `cd ios && pod install && cd ..`
- Clear build cache: `npm start -- --reset-cache`

