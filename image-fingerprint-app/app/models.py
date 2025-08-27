from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime

class ImageFingerprint(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={str: str},
        json_schema_extra={
            "example": {
                "filename": "stored_image.jpg",
                "original_filename": "user_image.jpg",
                "file_hash": "sha256_hash",
                "perceptual_hash": "phash_value",
                "file_size": 1024000,
                "dimensions": {"width": 1920, "height": 1080}
            }
        }
    )
    
    id: Optional[str] = Field(default=None, alias="_id", exclude=True)
    filename: str
    original_filename: str
    upload_date: datetime = Field(default_factory=datetime.utcnow)
    file_hash: str
    perceptual_hash: str
    average_hash: str
    difference_hash: str
    wavelet_hash: str
    color_hash: str
    file_size: int
    dimensions: Dict[str, int]
    watermark_applied: bool = False
    watermark_text: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    platform_signature: str = "IMAGE_FINGERPRINT_APP_VERIFIED"
    app_image_id: Optional[str] = None

class VerificationResult(BaseModel):
    match_percentage: float
    is_original: bool
    differences: Dict[str, float]
    matched_image_id: Optional[str] = None
    verification_date: datetime = Field(default_factory=datetime.utcnow)
    detected_modifications: List[str] = []
    app_origin_detected: bool = False
    app_signature_valid: bool = False
    app_confidence: float = 0.0
    original_app_image_id: Optional[str] = None
    tampering_indicators: List[str] = []
    platform_verified: bool = False
    platform_match_type: Optional[str] = None
    platform_confidence: float = 0.0
    partial_hash_matches: List[Dict[str, Any]] = []
    
class ImageUploadResponse(BaseModel):
    success: bool
    message: str
    image_id: str
    fingerprint: Dict[str, str]
    preview_url: str
    filename: str
    original_filename: str