# Quick Start Guide - Image Fingerprint System

## Installation & Running

### Prerequisites
- Python 3.8+
- MongoDB (local or Docker)

### Option 1: Quick Local Setup
```bash
# Install dependencies
pip install -r requirements.txt

# Run the application
python run.py
```

### Option 2: Docker (Everything included)
```bash
docker-compose up -d
```

## Access the Application
Open your browser to: **http://localhost:8000**

## How to Use

### 1. Upload & Fingerprint an Image
1. Go to the **Upload & Fingerprint** tab
2. Drag and drop or click to select an image
3. Optionally enable watermarking
4. Click **Upload & Generate Fingerprint**
5. View the generated hashes (5 different algorithms)

### 2. Verify Image Authenticity
1. Go to the **Verify Image** tab
2. Upload any image to check
3. The system will show:
   - **Match percentage** (0-100%)
   - **Detected modifications** (if any)
   - **Comparison with all stored fingerprints**

### 3. View Gallery
1. Go to the **Gallery** tab
2. See all uploaded images with metadata
3. Delete images if needed

## Understanding Results

### Similarity Percentages:
- **100%**: Exact match - identical file
- **95-99%**: Very likely the original (minor compression)
- **90-94%**: Small changes (watermarks, filters)
- **80-89%**: Moderate changes (crops, color adjustments)
- **70-79%**: Major alterations
- **<70%**: Different image or heavily modified

## API Documentation
Visit **http://localhost:8000/docs** for interactive API documentation

## Testing
Run the test script:
```bash
python test_app.py
```

## Troubleshooting

### MongoDB Connection Error
Make sure MongoDB is running:
- Local: `mongod`
- Docker: `docker-compose up mongodb`

### Port Already in Use
Change the port in `.env` file:
```
PORT=8001
```

### Image Upload Fails
- Check file is an actual image (JPEG, PNG, etc.)
- Ensure file size is reasonable (<10MB recommended)

## Features

- **5 Hash Algorithms**: Robust fingerprinting using multiple perceptual hashes
- **Watermarking**: Add text watermarks to images
- **Change Detection**: Identifies modifications with percentage accuracy
- **MongoDB Storage**: Scalable database for fingerprints
- **Modern UI**: Clean, responsive interface
- **REST API**: Full API for integration

## Security Notes
- Always change `SECRET_KEY` in production
- Implement authentication for production use
- Consider rate limiting for public deployments