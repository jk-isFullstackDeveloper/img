import hashlib
import imagehash
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import cv2
from typing import Dict, Tuple, Optional
import io
import hmac
import struct

class ImageFingerprinter:
    # Secret key for app signature - in production, load from secure config
    APP_SIGNATURE_KEY = b"ImageFingerprintApp_Secret_2024"
    APP_SIGNATURE = "IFA_VERIFIED"
    @staticmethod
    def calculate_file_hash(image_bytes: bytes) -> str:
        """Calculate SHA-256 hash of the image file"""
        return hashlib.sha256(image_bytes).hexdigest()
    
    @staticmethod
    def calculate_perceptual_hashes(image: Image.Image) -> Dict[str, str]:
        """Calculate multiple perceptual hashes for robust fingerprinting"""
        return {
            "perceptual_hash": str(imagehash.phash(image)),
            "average_hash": str(imagehash.average_hash(image)),
            "difference_hash": str(imagehash.dhash(image)),
            "wavelet_hash": str(imagehash.whash(image)),
            "color_hash": str(imagehash.colorhash(image))
        }
    
    @staticmethod
    def calculate_hashes_with_rotations(image: Image.Image) -> Dict[str, Dict[str, str]]:
        """Calculate hashes for image and its rotations"""
        rotations = {
            "0": image,
            "90": image.rotate(-90, expand=True),
            "180": image.rotate(-180, expand=True),
            "270": image.rotate(-270, expand=True)
        }
        
        all_hashes = {}
        for angle, rotated_img in rotations.items():
            all_hashes[f"rotation_{angle}"] = ImageFingerprinter.calculate_perceptual_hashes(rotated_img)
        
        return all_hashes
    
    @staticmethod
    def add_watermark(image: Image.Image, text: str, opacity: int = 30) -> Image.Image:
        """Add a subtle watermark to the image"""
        watermarked = image.copy()
        
        if watermarked.mode != 'RGBA':
            watermarked = watermarked.convert('RGBA')
        
        txt_layer = Image.new('RGBA', watermarked.size, (255, 255, 255, 0))
        draw = ImageDraw.Draw(txt_layer)
        
        font_size = max(20, min(watermarked.size) // 20)
        try:
            font = ImageFont.truetype("arial.ttf", font_size)
        except:
            font = ImageFont.load_default()
        
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        
        margin = 10
        x = watermarked.width - text_width - margin
        y = watermarked.height - text_height - margin
        
        draw.text((x, y), text, fill=(255, 255, 255, opacity), font=font)
        
        watermarked = Image.alpha_composite(watermarked, txt_layer)
        
        if image.mode != 'RGBA':
            watermarked = watermarked.convert(image.mode)
        
        return watermarked
    
    @staticmethod
    def compare_hashes(hash1: str, hash2: str) -> float:
        """Compare two hashes and return similarity percentage"""
        try:
            h1 = imagehash.hex_to_hash(hash1)
            h2 = imagehash.hex_to_hash(hash2)
            
            # Calculate hamming distance
            difference = h1 - h2
            
            # Get the size of the hash
            hash_size = len(hash1) * 4  # Each hex character represents 4 bits
            
            # Calculate similarity as percentage
            if hash_size > 0:
                similarity = 100 * (1 - (difference / hash_size))
            else:
                similarity = 0
                
            return max(0, min(100, similarity))
        except Exception:
            # If comparison fails, return 0 similarity
            return 0.0
    
    @staticmethod
    def detect_modifications(original_hashes: Dict[str, str], 
                            new_hashes: Dict[str, str]) -> Dict[str, float]:
        """Detect modifications between original and new image"""
        similarities = {}
        
        for hash_type in original_hashes:
            if hash_type in new_hashes:
                similarity = ImageFingerprinter.compare_hashes(
                    original_hashes[hash_type], 
                    new_hashes[hash_type]
                )
                similarities[hash_type] = similarity
        
        return similarities
    
    @staticmethod
    def calculate_overall_similarity(similarities: Dict[str, float]) -> float:
        """Calculate weighted overall similarity"""
        weights = {
            "perceptual_hash": 0.3,
            "average_hash": 0.2,
            "difference_hash": 0.2,
            "wavelet_hash": 0.2,
            "color_hash": 0.1
        }
        
        total_weight = 0
        weighted_sum = 0
        
        for hash_type, similarity in similarities.items():
            weight = weights.get(hash_type, 0.2)
            weighted_sum += similarity * weight
            total_weight += weight
        
        return weighted_sum / total_weight if total_weight > 0 else 0
    
    @staticmethod
    def extract_image_features(image: Image.Image) -> Dict:
        """Extract additional features for verification"""
        np_image = np.array(image)
        
        if len(np_image.shape) == 3:
            gray = cv2.cvtColor(np_image, cv2.COLOR_RGB2GRAY)
        else:
            gray = np_image
        
        features = {
            "dimensions": {"width": image.width, "height": image.height},
            "mode": image.mode,
            "format": image.format if hasattr(image, 'format') else None,
            "histogram_stats": {
                "mean": float(np.mean(gray)),
                "std": float(np.std(gray)),
                "min": float(np.min(gray)),
                "max": float(np.max(gray))
            }
        }
        
        return features
    
    @staticmethod
    def embed_app_signature(image: Image.Image, image_id: str) -> Image.Image:
        """Embed a hidden signature in the image using LSB steganography"""
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Create signature with image ID
        signature = f"{ImageFingerprinter.APP_SIGNATURE}:{image_id}"
        signature_hash = hmac.new(
            ImageFingerprinter.APP_SIGNATURE_KEY, 
            signature.encode(), 
            hashlib.sha256
        ).hexdigest()[:16]  # Use first 16 chars for compactness
        
        full_signature = f"{signature}:{signature_hash}"
        
        # Convert signature to binary
        binary_signature = ''.join(format(ord(c), '08b') for c in full_signature)
        binary_signature = '1' + binary_signature + '0'  # Add start and end markers
        
        # Embed in image pixels using LSB
        pixels = np.array(image)
        flat_pixels = pixels.flatten()
        
        # Embed signature length first (16 bits)
        sig_len = len(binary_signature)
        len_binary = format(sig_len, '016b')
        
        # Embed length in first 16 pixels
        for i in range(16):
            flat_pixels[i] = (flat_pixels[i] & 0xFE) | int(len_binary[i])
        
        # Embed signature
        for i in range(sig_len):
            if i + 16 < len(flat_pixels):
                flat_pixels[i + 16] = (flat_pixels[i + 16] & 0xFE) | int(binary_signature[i])
        
        # Reshape back to image
        marked_pixels = flat_pixels.reshape(pixels.shape)
        marked_image = Image.fromarray(marked_pixels.astype('uint8'), 'RGB')
        
        # Also add invisible metadata
        from PIL import PngImagePlugin
        metadata = PngImagePlugin.PngInfo()
        metadata.add_text("Software", "ImageFingerprintApp")
        metadata.add_text("AppSignature", signature_hash)
        
        return marked_image
    
    @staticmethod
    def detect_app_signature(image: Image.Image) -> Dict[str, any]:
        """Detect if image was created by our app"""
        result = {
            "is_from_app": False,
            "confidence": 0.0,
            "image_id": None,
            "signature_valid": False,
            "detection_method": None
        }
        
        try:
            # Method 1: Check metadata (fastest, but easily removed)
            if hasattr(image, 'info'):
                if image.info.get('Software') == 'ImageFingerprintApp':
                    result["is_from_app"] = True
                    result["confidence"] = 50.0
                    result["detection_method"] = "metadata"
            
            # Method 2: Check LSB steganography (more robust)
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            pixels = np.array(image)
            flat_pixels = pixels.flatten()
            
            # Read signature length from first 16 pixels
            if len(flat_pixels) < 16:
                return result
            
            len_binary = ''
            for i in range(16):
                len_binary += str(flat_pixels[i] & 1)
            
            sig_len = int(len_binary, 2)
            
            # Validate signature length
            if sig_len < 50 or sig_len > 1000:
                return result
            
            # Read signature
            binary_signature = ''
            for i in range(sig_len):
                if i + 16 < len(flat_pixels):
                    binary_signature += str(flat_pixels[i + 16] & 1)
            
            # Check for start marker
            if not binary_signature.startswith('1'):
                return result
            
            # Remove markers and convert to text
            binary_signature = binary_signature[1:-1]
            
            # Convert binary to text
            signature = ''
            for i in range(0, len(binary_signature), 8):
                byte = binary_signature[i:i+8]
                if len(byte) == 8:
                    signature += chr(int(byte, 2))
            
            # Parse and verify signature
            if ImageFingerprinter.APP_SIGNATURE in signature:
                parts = signature.split(':')
                if len(parts) >= 3:
                    sig_type = parts[0]
                    image_id = parts[1]
                    provided_hash = parts[2] if len(parts) > 2 else ''
                    
                    # Verify hash
                    expected_sig = f"{sig_type}:{image_id}"
                    expected_hash = hmac.new(
                        ImageFingerprinter.APP_SIGNATURE_KEY,
                        expected_sig.encode(),
                        hashlib.sha256
                    ).hexdigest()[:16]
                    
                    if provided_hash == expected_hash:
                        result["is_from_app"] = True
                        result["confidence"] = 95.0
                        result["image_id"] = image_id
                        result["signature_valid"] = True
                        result["detection_method"] = "steganography"
                    else:
                        result["is_from_app"] = True
                        result["confidence"] = 70.0
                        result["image_id"] = image_id
                        result["detection_method"] = "steganography_unverified"
            
        except Exception as e:
            # Silent fail - signature not found
            pass
        
        return result
    
    @staticmethod
    def analyze_tampering(original_hashes: Dict[str, str], 
                         new_hashes: Dict[str, str],
                         app_signature: Dict[str, any]) -> Dict[str, any]:
        """Comprehensive tampering analysis"""
        similarities = ImageFingerprinter.detect_modifications(original_hashes, new_hashes)
        overall_similarity = ImageFingerprinter.calculate_overall_similarity(similarities)
        
        tampering_indicators = []
        
        # Check if app signature is present but image is modified
        if app_signature["is_from_app"]:
            if overall_similarity < 95:
                tampering_indicators.append("Image modified after app processing")
            if not app_signature["signature_valid"]:
                tampering_indicators.append("App signature tampered")
        
        # Analyze specific hash differences
        if similarities.get("perceptual_hash", 100) < 90:
            tampering_indicators.append("Structural changes detected")
        if similarities.get("color_hash", 100) < 85:
            tampering_indicators.append("Color manipulation detected")
        if similarities.get("average_hash", 100) < 85:
            tampering_indicators.append("Brightness/contrast changes")
        
        return {
            "overall_similarity": overall_similarity,
            "is_tampered": len(tampering_indicators) > 0,
            "tampering_indicators": tampering_indicators,
            "app_origin_verified": app_signature["is_from_app"],
            "app_signature_intact": app_signature["signature_valid"],
            "confidence_level": app_signature["confidence"]
        }