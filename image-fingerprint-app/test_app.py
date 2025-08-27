#!/usr/bin/env python
"""
Test script for the Image Fingerprint System
"""

import requests
import os
from PIL import Image
import io

def test_upload_and_verify():
    """Test uploading an image and verifying it"""
    base_url = "http://localhost:8000"
    
    # Create a test image if it doesn't exist
    test_image_path = "test_image.jpg"
    if not os.path.exists(test_image_path):
        img = Image.new('RGB', (100, 100), color='red')
        img.save(test_image_path)
        print(f"Created test image: {test_image_path}")
    
    # Upload the image
    print("\n1. Testing image upload...")
    with open(test_image_path, 'rb') as f:
        files = {'file': ('test_image.jpg', f, 'image/jpeg')}
        data = {'apply_watermark': 'false'}
        response = requests.post(f"{base_url}/api/upload", files=files, data=data)
    
    if response.status_code == 200:
        result = response.json()
        print(f"[SUCCESS] Upload successful!")
        print(f"  Image ID: {result['image_id']}")
        print(f"  Perceptual Hash: {result['fingerprint']['perceptual_hash']}")
    else:
        print(f"[FAILED] Upload failed: {response.status_code}")
        print(response.text)
        return
    
    # Verify the same image
    print("\n2. Testing image verification (same image)...")
    with open(test_image_path, 'rb') as f:
        files = {'file': ('test_image.jpg', f, 'image/jpeg')}
        response = requests.post(f"{base_url}/api/verify", files=files)
    
    if response.status_code == 200:
        result = response.json()
        print(f"[SUCCESS] Verification successful!")
        print(f"  Match percentage: {result['match_percentage']}%")
        print(f"  Is original: {result['is_original']}")
    else:
        print(f"[FAILED] Verification failed: {response.status_code}")
        print(response.text)
    
    # Create a modified image and verify
    print("\n3. Testing modified image detection...")
    modified_path = "test_image_modified.jpg"
    img = Image.open(test_image_path)
    # Apply slight modification (resize)
    img_modified = img.resize((90, 90))
    img_modified.save(modified_path)
    
    with open(modified_path, 'rb') as f:
        files = {'file': ('test_image_modified.jpg', f, 'image/jpeg')}
        response = requests.post(f"{base_url}/api/verify", files=files)
    
    if response.status_code == 200:
        result = response.json()
        print(f"[SUCCESS] Modified image verification successful!")
        print(f"  Match percentage: {result['match_percentage']}%")
        print(f"  Is original: {result['is_original']}")
        if result['detected_modifications']:
            print(f"  Modifications detected: {', '.join(result['detected_modifications'])}")
    else:
        print(f"[FAILED] Verification failed: {response.status_code}")
        print(response.text)
    
    # Clean up
    os.remove(test_image_path)
    os.remove(modified_path)
    print("\n[SUCCESS] Test completed and cleaned up!")

if __name__ == "__main__":
    try:
        test_upload_and_verify()
    except requests.exceptions.ConnectionError:
        print("Error: Could not connect to the server. Make sure the application is running on http://localhost:8000")
    except Exception as e:
        print(f"Error: {e}")