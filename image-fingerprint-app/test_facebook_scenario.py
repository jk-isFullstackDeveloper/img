#!/usr/bin/env python
"""
Facebook Scenario Test - Simple test for social media resilience
"""

import requests
import os
from PIL import Image
import json

def test_facebook_scenario():
    """Test the specific Facebook upload/download scenario"""
    base_url = "http://localhost:8000"
    
    print("FACEBOOK UPLOAD/DOWNLOAD SCENARIO TEST")
    print("="*50)
    
    # Step 1: Upload to our platform
    print("\n1. Uploading image to Image Fingerprint App...")
    test_image = Image.new('RGB', (300, 300), color='blue')
    test_path = "facebook_test.jpg"
    test_image.save(test_path)
    
    with open(test_path, 'rb') as f:
        files = {'file': ('test.jpg', f, 'image/jpeg')}
        response = requests.post(f"{base_url}/api/upload", files=files, data={'apply_watermark': 'false'})
    
    result = response.json()
    original_id = result['image_id']
    print(f"Original uploaded - ID: {original_id}")
    
    # Step 2: Simulate Facebook recompression (what happens when you download from Facebook)
    print("\n2. Simulating Facebook compression...")
    compressed_image = test_image
    # Facebook typically reduces quality and slightly resizes
    compressed_image = compressed_image.resize((270, 270))
    facebook_path = "facebook_compressed.jpg"
    compressed_image.save(facebook_path, quality=65)
    
    # Step 3: Verify the Facebook-compressed version
    print("\n3. Verifying Facebook-compressed image...")
    with open(facebook_path, 'rb') as f:
        files = {'file': ('facebook.jpg', f, 'image/jpeg')}
        response = requests.post(f"{base_url}/api/verify", files=files)
    
    result = response.json()
    
    print("VERIFICATION RESULTS:")
    print(f"  Platform Verified: {result['platform_verified']}")
    print(f"  Match Percentage: {result['match_percentage']:.1f}%")
    print(f"  Original App Image ID: {result['original_app_image_id']}")
    print(f"  Steganographic Signature: {result['app_origin_detected']}")
    
    if result['original_app_image_id']:
        print("\n*** SUCCESS: Original App Image ID RECOVERED! ***")
        print("Even after Facebook compression, we can still identify")
        print("that this image came from our Image Fingerprint App!")
    else:
        print("\n*** ISSUE: App Image ID not recovered ***")
    
    # Clean up
    os.remove(test_path)
    os.remove(facebook_path)
    
    print("\nTEST COMPLETE")
    print("="*50)

if __name__ == "__main__":
    try:
        test_facebook_scenario()
    except Exception as e:
        print(f"Error: {e}")