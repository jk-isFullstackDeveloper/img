# Image Fingerprint System

A FastAPI-based image fingerprinting system that uses perceptual hashing algorithms to detect image modifications and verify authenticity.

## Features

- **Multiple Hash Algorithms**: Uses 5 different perceptual hashing algorithms for robust fingerprinting
- **Image Upload & Storage**: Upload images with automatic fingerprint generation
- **Watermarking**: Optional watermark application to images
- **Verification System**: Check if an image has been modified (0-100% similarity detection)
- **Modification Detection**: Identifies types and extent of modifications
- **Web Interface**: Clean, modern UI for easy interaction
- **Gallery View**: Browse all uploaded and fingerprinted images
- **MongoDB Storage**: Scalable database storage for fingerprints

## Tech Stack

- **Backend**: FastAPI, Python 3.11
- **Database**: MongoDB
- **Image Processing**: Pillow, OpenCV, ImageHash
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Containerization**: Docker & Docker Compose

## Installation

### Option 1: Docker (Recommended)

1. Clone the repository:
```bash
cd image-fingerprint-app
```

2. Run with Docker Compose:
```bash
docker-compose up -d
```

3. Access the application at `http://localhost:8000`

### Option 2: Local Installation

1. Install MongoDB locally and start the service

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Create a `.env` file with your configuration:
```env
MONGODB_URL=mongodb://localhost:27017/
DATABASE_NAME=image_fingerprint_db
SECRET_KEY=your-secret-key-here
```

4. Run the application:
```bash
uvicorn app.main:app --reload
```

5. Access at `http://localhost:8000`

## How It Works

### Image Fingerprinting
The system uses multiple perceptual hashing algorithms:
- **Perceptual Hash (pHash)**: Resistant to scaling and aspect ratio changes
- **Average Hash (aHash)**: Fast, good for similar images
- **Difference Hash (dHash)**: Tracks gradients, good for detecting crops
- **Wavelet Hash (wHash)**: Uses wavelets for frequency analysis
- **Color Hash**: Analyzes color distribution

### Similarity Detection
- **100%**: Exact match - identical file
- **95-99%**: Very high match - likely original with minor compression
- **90-94%**: High match - minor edits like watermarks or filters
- **80-89%**: Moderate match - significant changes like crops or color adjustments
- **70-79%**: Low match - major alterations
- **Below 70%**: Different image or heavily modified

## API Endpoints

- `POST /api/upload` - Upload and fingerprint an image
- `POST /api/verify` - Verify an image against stored fingerprints
- `GET /api/fingerprints` - Get all stored fingerprints
- `GET /api/fingerprint/{id}` - Get specific fingerprint details
- `DELETE /api/fingerprint/{id}` - Delete a fingerprint

## Project Structure

```
image-fingerprint-app/
├── app/
│   ├── main.py           # FastAPI application
│   ├── database.py        # MongoDB connection
│   ├── models.py          # Pydantic models
│   └── fingerprint.py     # Fingerprinting algorithms
├── static/
│   ├── css/              # Stylesheets
│   ├── js/               # JavaScript files
│   └── uploads/          # Uploaded images
├── templates/
│   └── index.html        # Main UI template
├── requirements.txt      # Python dependencies
├── Dockerfile           # Docker configuration
├── docker-compose.yml   # Docker Compose setup
└── .env                 # Environment variables
```

## Security Considerations

- Change the `SECRET_KEY` in production
- Implement rate limiting for uploads
- Add user authentication for production use
- Consider image size limits
- Implement virus scanning for uploaded files

## Performance

- Fingerprint generation: ~100-500ms per image
- Verification: ~50-200ms depending on database size
- Supports images up to 10MB efficiently
- MongoDB indexes optimize search performance

## Future Enhancements

- User authentication and authorization
- Batch upload support
- API key management
- Export fingerprint reports
- Advanced analytics dashboard
- Support for more image formats
- Integration with cloud storage

## License

MIT License

## Support

For issues or questions, please open an issue on GitHub.