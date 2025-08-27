from fastapi import FastAPI, File, UploadFile, HTTPException, Request, Form
from fastapi.responses import HTMLResponse, JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io
import os
import uuid
from datetime import datetime
from typing import Optional
import json

from .database import connect_to_mongo, close_mongo_connection, get_database
from .models import ImageFingerprint, VerificationResult, ImageUploadResponse
from .fingerprint import ImageFingerprinter

app = FastAPI(title="Image Fingerprint System", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

UPLOAD_FOLDER = "static/uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    # Updated version with strict verification and rotation detection
    return templates.TemplateResponse("index.html", {"request": request})

@app.post("/api/upload")
async def upload_image(
    file: UploadFile = File(...),
    apply_watermark: bool = Form(False),
    watermark_text: Optional[str] = Form(None)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        fingerprinter = ImageFingerprinter()
        
        file_hash = fingerprinter.calculate_file_hash(contents)
        perceptual_hashes = fingerprinter.calculate_perceptual_hashes(image)
        features = fingerprinter.extract_image_features(image)
        
        # Generate unique ID for this image FIRST
        image_id = str(uuid.uuid4())
        
        if apply_watermark and watermark_text:
            image = fingerprinter.add_watermark(image, watermark_text)
        
        # Embed app signature with the generated ID
        image = fingerprinter.embed_app_signature(image, image_id)
        
        # Save as PNG to preserve signature
        filename = f"{image_id}.png"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        
        # Add metadata for PNG
        from PIL import PngImagePlugin
        metadata = PngImagePlugin.PngInfo()
        metadata.add_text("Software", "BerryHuman")
        metadata.add_text("ImageID", image_id)
        
        image.save(filepath, "PNG", pnginfo=metadata)
        
        db = get_database()
        fingerprint_data = ImageFingerprint(
            filename=filename,
            original_filename=file.filename,
            file_hash=file_hash,
            **perceptual_hashes,
            file_size=len(contents),
            dimensions=features["dimensions"],
            watermark_applied=apply_watermark,
            watermark_text=watermark_text if apply_watermark else None,
            metadata=features,
            app_image_id=image_id
        )
        
        # Don't include the id field when inserting
        data_dict = fingerprint_data.model_dump(exclude={'id'})
        result = await db.fingerprints.insert_one(data_dict)
        
        return ImageUploadResponse(
            success=True,
            message="Image uploaded and fingerprinted successfully",
            image_id=str(result.inserted_id),
            fingerprint=perceptual_hashes,
            preview_url=f"/static/uploads/{filename}",
            filename=filename,
            original_filename=file.filename
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/verify")
async def verify_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        fingerprinter = ImageFingerprinter()
        
        file_hash = fingerprinter.calculate_file_hash(contents)
        new_hashes = fingerprinter.calculate_perceptual_hashes(image)
        new_features = fingerprinter.extract_image_features(image)
        
        # Calculate hashes for rotated versions to detect rotated images
        rotated_hashes = fingerprinter.calculate_hashes_with_rotations(image)
        
        # Detect app signature
        app_signature = fingerprinter.detect_app_signature(image)
        
        db = get_database()
        
        # First check for exact file hash match
        exact_match = await db.fingerprints.find_one({"file_hash": file_hash})
        if exact_match:
            return VerificationResult(
                match_percentage=100.0,
                is_original=True,
                differences={},
                matched_image_id=str(exact_match["_id"]),
                detected_modifications=["[PLATFORM VERIFIED] Exact match found in BerryHuman database"],
                app_origin_detected=app_signature["is_from_app"],
                app_signature_valid=app_signature["signature_valid"],
                app_confidence=app_signature["confidence"],
                original_app_image_id=app_signature["image_id"],
                platform_verified=True,
                platform_match_type="exact_file_match",
                platform_confidence=100.0
            )
        
        # Check for EXACT hash match in database (platform verification)
        platform_verified = False
        platform_match_details = {}
        hash_matches = []
        recovered_app_image_id = None
        matched_original_record = None
        exact_hash_match = False
        
        # Query for any matching hash - this helps recover original ID
        hash_queries = [
            {"perceptual_hash": new_hashes["perceptual_hash"]},
            {"average_hash": new_hashes["average_hash"]},
            {"difference_hash": new_hashes["difference_hash"]},
            {"wavelet_hash": new_hashes["wavelet_hash"]},
            {"color_hash": new_hashes["color_hash"]}
        ]
        
        for hash_type, query in zip(["perceptual", "average", "difference", "wavelet", "color"], hash_queries):
            match = await db.fingerprints.find_one(query)
            if match:
                exact_hash_match = True
                platform_verified = True
                hash_matches.append(f"{hash_type}_hash")
                platform_match_details[hash_type] = {
                    "matched": True,
                    "original_id": str(match["_id"]),
                    "original_filename": match.get("original_filename", "unknown")
                }
                
                # Recover original app image ID from database match
                if not recovered_app_image_id and match.get("app_image_id"):
                    recovered_app_image_id = match["app_image_id"]
                    matched_original_record = match
        
        all_fingerprints = await db.fingerprints.find().to_list(None)
        
        # If no fingerprints exist in database, return not verified
        if not all_fingerprints:
            return VerificationResult(
                match_percentage=0.0,
                is_original=False,
                differences={},
                matched_image_id=None,
                detected_modifications=["Image not found in BerryHuman database"],
                app_origin_detected=app_signature["is_from_app"],
                app_signature_valid=app_signature["signature_valid"],
                app_confidence=app_signature["confidence"],
                original_app_image_id=app_signature["image_id"],
                platform_verified=False,
                platform_match_type=None,
                platform_confidence=0.0
            )
        
        best_match = None
        best_similarity = 0
        best_similarities = {}
        partial_matches = []
        detected_rotation = None
        
        for fp in all_fingerprints:
            original_hashes = {
                "perceptual_hash": fp["perceptual_hash"],
                "average_hash": fp["average_hash"],
                "difference_hash": fp["difference_hash"],
                "wavelet_hash": fp["wavelet_hash"],
                "color_hash": fp["color_hash"]
            }
            
            # Check if the hashes are too simple (all zeros or very basic patterns)
            # This happens with solid color images
            is_simple_hash = (
                original_hashes["perceptual_hash"] in ["8000000000000000", "0000000000000000"] or
                original_hashes["average_hash"] == "0000000000000000" or
                original_hashes["difference_hash"] == "0000000000000000"
            )
            
            is_new_simple_hash = (
                new_hashes["perceptual_hash"] in ["8000000000000000", "0000000000000000"] or
                new_hashes["average_hash"] == "0000000000000000" or
                new_hashes["difference_hash"] == "0000000000000000"
            )
            
            # If either image has simple hashes, require exact match or skip
            if (is_simple_hash or is_new_simple_hash):
                # For simple images, only consider exact hash matches
                if original_hashes == new_hashes:
                    similarities = {k: 100.0 for k in original_hashes.keys()}
                    overall_similarity = 100.0
                else:
                    # Skip this comparison for simple images unless dimensions match
                    if fp.get("dimensions") != new_features.get("dimensions"):
                        continue
                    # Even if dimensions match, be very strict with simple images
                    similarities = fingerprinter.detect_modifications(original_hashes, new_hashes)
                    overall_similarity = fingerprinter.calculate_overall_similarity(similarities)
                    # Reduce similarity for simple images to avoid false positives
                    overall_similarity = overall_similarity * 0.5
            else:
                # First check normal orientation
                similarities = fingerprinter.detect_modifications(original_hashes, new_hashes)
                overall_similarity = fingerprinter.calculate_overall_similarity(similarities)
                
                # Always check rotated versions to detect if image is rotated
                best_rotation_match = overall_similarity
                best_rotation = "0"
                
                for rotation_key, rotation_hashes in rotated_hashes.items():
                    if rotation_key == "rotation_0":
                        continue  # Skip 0 degree rotation (already checked)
                    
                    rot_similarities = fingerprinter.detect_modifications(original_hashes, rotation_hashes)
                    rot_similarity = fingerprinter.calculate_overall_similarity(rot_similarities)
                    
                    # If rotated version has significantly better match, it's likely rotated
                    if rot_similarity > best_rotation_match:
                        best_rotation_match = rot_similarity
                        best_rotation = rotation_key.replace("rotation_", "")
                        
                        # If rotation improves match by more than 5%, consider it rotated
                        if rot_similarity > overall_similarity + 5:
                            detected_rotation = best_rotation + " degrees"
                            overall_similarity = rot_similarity
                            similarities = rot_similarities
            
            # Check for partial hash matches (but require high similarity)
            for hash_type, similarity in similarities.items():
                if similarity > 85:  # Require 85% similarity for partial match
                    if not exact_hash_match:  # Only mark platform verified if we don't already have exact match
                        platform_verified = True
                    partial_matches.append({
                        "hash_type": hash_type,
                        "similarity": similarity,
                        "image_id": str(fp["_id"]),
                        "filename": fp.get("original_filename", "unknown")
                    })
                    
                    # Try to recover original app image ID if not already found
                    # Require high similarity for ID recovery
                    if not recovered_app_image_id and fp.get("app_image_id") and similarity > 90:
                        recovered_app_image_id = fp["app_image_id"]
                        matched_original_record = fp
            
            if overall_similarity > best_similarity:
                best_similarity = overall_similarity
                best_match = fp
                best_similarities = similarities
                
                # If this is the best match and we haven't recovered an ID yet, use this one
                if not recovered_app_image_id and fp.get("app_image_id") and overall_similarity > 50:
                    recovered_app_image_id = fp["app_image_id"]
                    matched_original_record = fp
        
        # If no match found or similarity is too low (below 50%), return not verified
        # Also check if we have at least one hash with good similarity
        has_good_match = False
        if best_similarities:
            for sim in best_similarities.values():
                if sim > 70:  # At least one hash should have 70% similarity
                    has_good_match = True
                    break
        
        if not best_match or best_similarity < 50 or not has_good_match:
            return VerificationResult(
                match_percentage=0.0,
                is_original=False,
                differences={},
                matched_image_id=None,
                detected_modifications=["Image not found in BerryHuman database"],
                app_origin_detected=app_signature["is_from_app"],
                app_signature_valid=app_signature["signature_valid"],
                app_confidence=app_signature["confidence"],
                original_app_image_id=app_signature["image_id"],
                platform_verified=False,
                platform_match_type=None,
                platform_confidence=0.0
            )
        
        # Analyze tampering if app signature detected
        tampering_info = {}
        if app_signature["is_from_app"] and best_match:
            original_hashes = {
                "perceptual_hash": best_match["perceptual_hash"],
                "average_hash": best_match["average_hash"],
                "difference_hash": best_match["difference_hash"],
                "wavelet_hash": best_match["wavelet_hash"],
                "color_hash": best_match["color_hash"]
            }
            tampering_info = fingerprinter.analyze_tampering(original_hashes, new_hashes, app_signature)
        
        detected_mods = []
        
        # Add rotation detection if found
        if detected_rotation:
            detected_mods.append(f"Image appears to be rotated {detected_rotation}")
        
        if best_similarity < 100:
            if best_similarity < 95:
                detected_mods.append("Image has been modified")
            if best_similarity < 90:
                detected_mods.append("Significant structural changes detected")
            if best_similarity < 80:
                detected_mods.append("Major alterations detected")
            if best_similarity < 70:
                detected_mods.append("Image appears to be heavily edited or different")
        
        # Add app-specific detection
        if app_signature["is_from_app"]:
            if not app_signature["signature_valid"]:
                detected_mods.append("WARNING: App signature tampered or corrupted")
            else:
                detected_mods.insert(0, "VERIFIED: Image created by BerryHuman")
        
        # Platform verification message
        platform_confidence = 0.0
        platform_match_type = None
        
        # Only consider platform verified if we have strong evidence
        # Require either exact hash match or very high similarity
        if platform_verified and (exact_hash_match or (len(partial_matches) > 0 and best_similarity > 70)):
            detected_mods.insert(0, "[PLATFORM VERIFIED] Image processed through BerryHuman")
            
            if exact_hash_match:
                platform_confidence = 100.0
                platform_match_type = "exact_hash_match"
            elif len(partial_matches) > 0:
                max_sim = max([m["similarity"] for m in partial_matches])
                platform_confidence = max_sim
                platform_match_type = "partial_hash_match"
            
            # Even heavily modified images are verified if we have exact hash match
            if best_similarity < 50 and exact_hash_match:
                detected_mods.append("Platform verification successful despite heavy modifications")
        else:
            # Reset platform_verified if we don't have strong evidence
            platform_verified = False
        
        # Use recovered ID if steganographic signature failed but we found hash match
        final_app_image_id = app_signature["image_id"] or recovered_app_image_id
        
        # If we recovered from database, add info to modifications
        if recovered_app_image_id and not app_signature["image_id"]:
            detected_mods.append(f"Original App ID recovered from database: {recovered_app_image_id}")
        
        return VerificationResult(
            match_percentage=best_similarity,
            is_original=best_similarity > 95,
            differences={k: 100 - v for k, v in best_similarities.items()},
            matched_image_id=str(best_match["_id"]) if best_match else None,
            detected_modifications=detected_mods,
            app_origin_detected=app_signature["is_from_app"] or platform_verified,
            app_signature_valid=app_signature["signature_valid"],
            app_confidence=app_signature["confidence"],
            original_app_image_id=final_app_image_id,
            tampering_indicators=tampering_info.get("tampering_indicators", []),
            platform_verified=platform_verified,
            platform_match_type=platform_match_type,
            platform_confidence=platform_confidence,
            partial_hash_matches=partial_matches[:5]  # Return top 5 matches
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/fingerprints")
async def get_all_fingerprints():
    db = get_database()
    fingerprints = await db.fingerprints.find().to_list(None)
    
    for fp in fingerprints:
        fp["_id"] = str(fp["_id"])
        fp["upload_date"] = fp["upload_date"].isoformat()
    
    return fingerprints

@app.get("/api/fingerprint/{image_id}")
async def get_fingerprint(image_id: str):
    db = get_database()
    from bson import ObjectId
    
    try:
        fingerprint = await db.fingerprints.find_one({"_id": ObjectId(image_id)})
        if not fingerprint:
            raise HTTPException(status_code=404, detail="Fingerprint not found")
        
        fingerprint["_id"] = str(fingerprint["_id"])
        fingerprint["upload_date"] = fingerprint["upload_date"].isoformat()
        
        return fingerprint
    except:
        raise HTTPException(status_code=400, detail="Invalid image ID")

@app.delete("/api/fingerprint/{image_id}")
async def delete_fingerprint(image_id: str):
    db = get_database()
    from bson import ObjectId
    
    try:
        fingerprint = await db.fingerprints.find_one({"_id": ObjectId(image_id)})
        if not fingerprint:
            raise HTTPException(status_code=404, detail="Fingerprint not found")
        
        filepath = os.path.join(UPLOAD_FOLDER, fingerprint["filename"])
        if os.path.exists(filepath):
            os.remove(filepath)
        
        await db.fingerprints.delete_one({"_id": ObjectId(image_id)})
        
        return {"success": True, "message": "Fingerprint deleted successfully"}
    except:
        raise HTTPException(status_code=400, detail="Invalid image ID")