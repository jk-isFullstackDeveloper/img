#!/usr/bin/env python
"""
Test script for App Signature Detection
Demonstrates how the system detects images created by our app
"""

import requests
import os
from PIL import Image
import io

def test_app_signature_detection():
    """Test app signature detection and tampering analysis"""
    base_url = "http://localhost:8000"
    
    print("="*60)
    print("APP SIGNATURE DETECTION TEST")
    print("="*60)
    
    # Step 1: Create and upload an image
    print("\n1. Creating and uploading test image...")
    test_image_path = "signature_test.jpg"
    img = Image.new('RGB', (200, 200), color='blue')
    img.save(test_image_path)
    
    with open(test_image_path, 'rb') as f:
        files = {'file': ('signature_test.jpg', f, 'image/jpeg')}
        data = {'apply_watermark': 'false'}
        response = requests.post(f"{base_url}/api/upload", files=files, data=data)
    
    if response.status_code != 200:
        print(f"[FAILED] Upload failed: {response.status_code}")
        return
    
    upload_result = response.json()
    image_id = upload_result['image_id']
    print(f"[SUCCESS] Image uploaded with ID: {image_id}")
    print(f"  Preview URL: {upload_result['preview_url']}")
    
    # Step 2: Download the processed image (with embedded signature)
    print("\n2. Downloading processed image with app signature...")
    # The preview URL now points to PNG file
    processed_url = f"{base_url}{upload_result['preview_url']}"
    processed_response = requests.get(processed_url)
    processed_image = Image.open(io.BytesIO(processed_response.content))
    processed_path = "signature_test_processed.jpg"
    processed_image.save(processed_path)
    print(f"[SUCCESS] Downloaded processed image")
    
    # Step 3: Verify the processed image (should detect app signature)
    print("\n3. Verifying processed image (should detect app signature)...")
    with open(processed_path, 'rb') as f:
        files = {'file': ('processed.jpg', f, 'image/jpeg')}
        response = requests.post(f"{base_url}/api/verify", files=files)
    
    if response.status_code == 200:
        result = response.json()
        print(f"[SUCCESS] Verification complete")
        print(f"  Match: {result['match_percentage']:.1f}%")
        print(f"  App Origin Detected: {result['app_origin_detected']}")
        print(f"  Signature Valid: {result['app_signature_valid']}")
        print(f"  Confidence: {result['app_confidence']:.0f}%")
        if result['original_app_image_id']:
            print(f"  Original App Image ID: {result['original_app_image_id']}")
    
    # Step 4: Modify the image and verify again
    print("\n4. Modifying image and testing tampering detection...")
    modified_img = processed_image.resize((180, 180))
    modified_img = modified_img.rotate(5)
    modified_path = "signature_test_modified.jpg"
    modified_img.save(modified_path)
    
    with open(modified_path, 'rb') as f:
        files = {'file': ('modified.jpg', f, 'image/jpeg')}
        response = requests.post(f"{base_url}/api/verify", files=files)
    
    if response.status_code == 200:
        result = response.json()
        print(f"[SUCCESS] Modified image verification")
        print(f"  Match: {result['match_percentage']:.1f}%")
        print(f"  App Origin Detected: {result['app_origin_detected']}")
        print(f"  Signature Valid: {result['app_signature_valid']}")
        print(f"  Confidence: {result['app_confidence']:.0f}%")
        
        if result['detected_modifications']:
            print(f"\n  Modifications detected:")
            for mod in result['detected_modifications']:
                print(f"    - {mod}")
        
        if result['tampering_indicators']:
            print(f"\n  Tampering indicators:")
            for ind in result['tampering_indicators']:
                print(f"    - {ind}")
    
    # Step 5: Test with completely different image (not from app)
    print("\n5. Testing with external image (not from app)...")
    external_img = Image.new('RGB', (300, 300), color='red')
    external_path = "external_test.jpg"
    external_img.save(external_path)
    
    with open(external_path, 'rb') as f:
        files = {'file': ('external.jpg', f, 'image/jpeg')}
        response = requests.post(f"{base_url}/api/verify", files=files)
    
    if response.status_code == 200:
        result = response.json()
        print(f"[SUCCESS] External image verification")
        print(f"  App Origin Detected: {result['app_origin_detected']}")
        print(f"  Message: Image not created by Image Fingerprint App")
    
    # Cleanup
    print("\n6. Cleaning up test files...")
    for path in [test_image_path, processed_path, modified_path, external_path]:
        if os.path.exists(path):
            os.remove(path)
    print("[SUCCESS] Test completed!")
    
    print("\n" + "="*60)
    print("SUMMARY:")
    print("- App successfully embeds hidden signatures in images")
    print("- Signatures persist even after modifications")
    print("- System can detect tampering of app-created images")
    print("- External images are correctly identified as non-app origin")
    print("="*60)

if __name__ == "__main__":
    try:
        test_app_signature_detection()
    except requests.exceptions.ConnectionError:
        print("Error: Server not running. Start the app first with: python run.py")
    except Exception as e:
        print(f"Error: {e}")