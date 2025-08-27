# BerryHuman Image Fingerprinting Platform - Documentation

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Installation Guide](#installation-guide)
4. [Features](#features)
5. [API Documentation](#api-documentation)
6. [Frontend Components](#frontend-components)
7. [Usage Guide](#usage-guide)
8. [Technical Details](#technical-details)
9. [Troubleshooting](#troubleshooting)

---

## Overview

BerryHuman is a revolutionary image fingerprinting platform that provides:
- **Digital Image Authentication**: Verify image authenticity and detect tampering
- **Multiple Hash Algorithms**: Perceptual, average, difference, wavelet, and color hashing
- **Steganographic Signatures**: Embedded platform verification
- **Social Media Resilience**: Maintains verification even after compression
- **Modern UI**: Built with Next.js 15 and Tailwind CSS

### Key Technologies
- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: FastAPI (Python), MongoDB
- **Image Processing**: PIL, ImageHash, Steganography
- **Deployment**: Cross-platform support (Windows, Linux, macOS)

---

## System Architecture

### Directory Structure
```
E:\vi-export\
├── image-fingerprint-app/       # FastAPI Backend
│   ├── app/
│   │   ├── main.py             # Main API endpoints
│   │   ├── fingerprint.py      # Image processing logic
│   │   ├── models.py           # Data models
│   │   └── database.py         # MongoDB connection
│   ├── static/uploads/         # Uploaded images storage
│   └── requirements.txt        # Python dependencies
│
├── image-fingerprint-nextjs/    # Next.js Frontend
│   ├── app/                    # App router pages
│   ├── components/             # React components
│   ├── lib/                    # API client & utilities
│   └── package.json            # Node dependencies
│
└── test-api.html               # Simple API test interface
```

### System Flow
1. **Upload**: User uploads image → Frontend sends to API → Backend processes & stores fingerprint
2. **Verify**: User uploads image → Backend checks against database → Returns verification result
3. **Gallery**: Frontend requests all fingerprints → Backend returns stored images & metadata

---

## Installation Guide

### Prerequisites
- **Node.js**: v18+ 
- **Python**: 3.8+
- **MongoDB**: 4.4+ (local or cloud)
- **Git**: For version control

### Backend Setup (FastAPI)

1. **Navigate to backend directory**:
```bash
cd E:\vi-export\image-fingerprint-app
```

2. **Install Python dependencies**:
```bash
pip install -r requirements.txt
```

3. **Configure MongoDB** (optional - defaults to localhost):
```python
# In app/database.py, modify if using cloud MongoDB:
MONGO_URL = "mongodb://localhost:27017"  # Change this
```

4. **Run the backend**:
```bash
python run.py
# Server runs on http://localhost:8000
```

### Frontend Setup (Next.js)

1. **Navigate to frontend directory**:
```bash
cd E:\vi-export\image-fingerprint-nextjs
```

2. **Install Node dependencies**:
```bash
npm install
```

3. **Run development server**:
```bash
npm run dev
# Frontend runs on http://localhost:3000
```

4. **Build for production**:
```bash
npm run build
npm start
```

---

## Features

### 1. Image Fingerprinting
- **Multiple Hash Algorithms**:
  - Perceptual Hash (pHash): Resistant to scaling and aspect ratio changes
  - Average Hash (aHash): Fast comparison for similar images
  - Difference Hash (dHash): Detects gradient changes
  - Wavelet Hash (wHash): Handles compression artifacts
  - Color Hash: Captures color distribution

### 2. Platform Verification
- **Steganographic Signature**: Invisible watermark embedded in LSB
- **Database Verification**: Hash matching against stored fingerprints
- **Tampering Detection**: Identifies modifications and alterations

### 3. Watermarking (Optional)
- Text-based watermarks
- Customizable opacity and position
- Preserved through fingerprinting process

### 4. Social Media Resilience
- Survives Facebook/Instagram compression
- Maintains verification after platform processing
- Recovers original IDs even after heavy modification

---

## API Documentation

### Base URL
```
http://localhost:8000/api
```

### Endpoints

#### 1. Upload Image
**POST** `/api/upload`

**Request**:
```javascript
FormData:
- file: Image file (required)
- apply_watermark: boolean (optional)
- watermark_text: string (optional)
```

**Response**:
```json
{
  "success": true,
  "message": "Image uploaded and fingerprinted successfully",
  "image_id": "507f1f77bcf86cd799439011",
  "fingerprint": {
    "perceptual_hash": "8f0f0f0f0f0f0f0f",
    "average_hash": "ffffffff00000000",
    "difference_hash": "c3c3c3c3c3c3c3c3",
    "wavelet_hash": "ffff0000ffff0000",
    "color_hash": "f0f0f0f0f0f0f0f0"
  },
  "preview_url": "/static/uploads/uuid.png",
  "filename": "uuid.png",
  "original_filename": "user_image.jpg"
}
```

#### 2. Verify Image
**POST** `/api/verify`

**Request**:
```javascript
FormData:
- file: Image file (required)
```

**Response**:
```json
{
  "match_percentage": 95.5,
  "is_original": true,
  "differences": {
    "perceptual_hash": 2.5,
    "average_hash": 0.0
  },
  "matched_image_id": "507f1f77bcf86cd799439011",
  "detected_modifications": [
    "[PLATFORM VERIFIED] Image processed through BerryHuman"
  ],
  "platform_verified": true,
  "platform_confidence": 95.5,
  "app_signature_valid": true,
  "original_app_image_id": "uuid-string"
}
```

#### 3. Get All Fingerprints
**GET** `/api/fingerprints`

**Response**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "filename": "uuid.png",
    "original_filename": "image.jpg",
    "upload_date": "2024-01-26T10:00:00",
    "file_hash": "sha256_hash",
    "perceptual_hash": "8f0f0f0f0f0f0f0f",
    "file_size": 1024000,
    "dimensions": {"width": 1920, "height": 1080}
  }
]
```

#### 4. Delete Fingerprint
**DELETE** `/api/fingerprint/{image_id}`

**Response**:
```json
{
  "success": true,
  "message": "Fingerprint deleted successfully"
}
```

---

## Frontend Components

### Main Components

#### 1. Navigation (`components/Navigation.tsx`)
- Responsive navigation bar
- Glass morphism effect on scroll
- Mobile menu support

#### 2. UploadSection (`components/demo/UploadSection.tsx`)
- Drag-and-drop file upload
- Watermark options
- Download processed image
- Real-time fingerprint display

#### 3. VerifySection (`components/demo/VerifySection.tsx`)
- Image verification interface
- Match percentage visualization
- Platform verification badge
- Modification detection display

#### 4. GallerySection (`components/demo/GallerySection.tsx`)
- Grid display of processed images
- Image metadata
- Delete functionality
- Automatic refresh

#### 5. StatsBar (`components/demo/StatsBar.tsx`)
- Real-time statistics
- Total images processed
- Platform verifications
- Average confidence score

### Styling
- **Tailwind CSS v3**: Utility-first CSS framework
- **Glass Morphism**: Modern transparent UI elements
- **Gradient Effects**: Purple/indigo color scheme
- **Animations**: Framer Motion for smooth transitions

---

## Usage Guide

### Uploading an Image

1. **Navigate to Demo Page**: Go to `http://localhost:3000/demo`
2. **Select Upload Tab**: Default active tab
3. **Choose Image**: 
   - Drag and drop into the upload zone
   - Or click to browse files
4. **Optional Settings**:
   - Check "Apply Watermark" for text overlay
   - Enter custom watermark text
5. **Generate Fingerprint**: Click the button to process
6. **View Results**:
   - See all hash values
   - Platform verification badge
   - Original image ID
7. **Download**: Click download button to save processed image

### Verifying an Image

1. **Select Verify Tab**: Click on "Verify Image"
2. **Upload Suspicious Image**: Drag or browse
3. **Click Verify**: Process the image
4. **Review Results**:
   - **Match Percentage**: How similar to database images
   - **Platform Badge**: If processed through BerryHuman
   - **Modifications**: List of detected changes
   - **Confidence Level**: Verification confidence

### Managing Gallery

1. **Select Gallery Tab**: View all processed images
2. **Browse Images**: Scroll through grid
3. **View Details**: 
   - Upload date
   - File size
   - Hash values
4. **Delete Images**: Click delete button on each card

---

## Technical Details

### Hash Algorithm Details

#### Perceptual Hash (pHash)
- Uses DCT (Discrete Cosine Transform)
- 64-bit hash value
- Resistant to scaling and compression
- Hamming distance for comparison

#### Average Hash (aHash)
- Converts to grayscale
- Scales to 8x8
- Compares to average pixel value
- Fast but less robust

#### Difference Hash (dHash)
- Tracks gradient changes
- Horizontal difference encoding
- Good for detecting crops/edits

#### Wavelet Hash (wHash)
- Uses Haar wavelet decomposition
- Better compression resistance
- Median-based thresholding

#### Color Hash
- Analyzes color distribution
- Histogram-based approach
- Detects color manipulation

### Steganographic Signature

The platform embeds an invisible signature using LSB steganography:

```python
# Signature structure (JSON)
{
    "platform": "BerryHuman",
    "version": "1.0",
    "timestamp": 1706266800,
    "image_id": "uuid-string",
    "signature": "hmac_signature"
}
```

Features:
- **Invisible**: No visual impact
- **Verifiable**: HMAC authentication
- **Recoverable**: Database fallback
- **Tamper-evident**: Detects modifications

### MongoDB Schema

```javascript
{
  _id: ObjectId,
  filename: String,
  original_filename: String,
  upload_date: Date,
  file_hash: String,
  perceptual_hash: String,
  average_hash: String,
  difference_hash: String,
  wavelet_hash: String,
  color_hash: String,
  file_size: Number,
  dimensions: {
    width: Number,
    height: Number
  },
  watermark_applied: Boolean,
  watermark_text: String,
  app_image_id: String,
  platform_signature: String,
  metadata: Object
}
```

---

## Troubleshooting

### Common Issues

#### 1. CORS Errors
**Problem**: "Access to fetch at 'http://localhost:8000' from origin 'http://localhost:3000' has been blocked"

**Solution**: Ensure CORS middleware is configured in `main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### 2. MongoDB Connection Failed
**Problem**: "Connection refused" or timeout errors

**Solution**:
1. Check MongoDB is running: `mongod --version`
2. Start MongoDB service:
   - Windows: `net start MongoDB`
   - Linux/Mac: `sudo systemctl start mongod`
3. Verify connection string in `database.py`

#### 3. Image Upload Fails
**Problem**: "File must be an image" or size errors

**Solution**:
- Check file size (max 10MB default)
- Supported formats: JPEG, PNG, WebP
- Verify `static/uploads/` directory exists and has write permissions

#### 4. Styles Not Loading
**Problem**: Page loads without CSS styling

**Solution**:
1. Clear Next.js cache: `rm -rf .next`
2. Reinstall dependencies: `npm install`
3. Check Tailwind config in `tailwind.config.js`
4. Restart dev server

#### 5. Download Not Working
**Problem**: Image opens in new tab instead of downloading

**Solution**: Already fixed - uses blob URL for forced download

### Performance Optimization

1. **Image Compression**: Pre-compress large images client-side
2. **Batch Processing**: Use gallery pagination for large datasets
3. **Caching**: Implement Redis for frequently accessed fingerprints
4. **CDN**: Serve static files through CDN in production

### Security Considerations

1. **File Validation**: Strict MIME type checking
2. **Size Limits**: Prevent DoS through large uploads
3. **Rate Limiting**: Add request throttling in production
4. **Authentication**: Implement user auth for production
5. **HTTPS**: Use SSL certificates in production

---

## Deployment

### Production Checklist

- [ ] Set production MongoDB URL
- [ ] Configure environment variables
- [ ] Enable HTTPS/SSL
- [ ] Set up reverse proxy (Nginx)
- [ ] Configure firewall rules
- [ ] Set up monitoring (PM2, systemd)
- [ ] Enable error logging
- [ ] Optimize image storage (S3, CDN)
- [ ] Implement backup strategy
- [ ] Add rate limiting
- [ ] Security headers (Helmet.js)

### Docker Deployment (Optional)

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  backend:
    build: ./image-fingerprint-app
    ports:
      - "8000:8000"
    environment:
      - MONGO_URL=mongodb://mongo:27017/berryhuman
    depends_on:
      - mongo
      
  frontend:
    build: ./image-fingerprint-nextjs
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000/api
      
  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
      
volumes:
  mongo_data:
```

---

## Support & Contact

For issues, questions, or contributions:
- **GitHub Issues**: Report bugs and request features
- **Documentation Updates**: Submit pull requests
- **Security Issues**: Report privately through security advisory

---

## License & Credits

**BerryHuman Image Fingerprinting Platform**
- Developed with Next.js, FastAPI, and MongoDB
- Image processing powered by PIL and ImageHash
- UI components with Tailwind CSS and Framer Motion

© 2024 BerryHuman. All rights reserved.