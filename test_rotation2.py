import requests
from PIL import Image
import io
import os

def test_rotation_detection():
    """Test if the system can detect rotated versions of fingerprinted images"""
    
    print("Testing rotation detection...\n")
    
    # First, upload a test image to ensure we have a fingerprinted image
    print("1. Uploading a test image first...")
    
    # Create a simple test image
    test_img = Image.new('RGB', (200, 200), color=(73, 109, 137))
    
    # Add some features to make it non-uniform
    from PIL import ImageDraw
    draw = ImageDraw.Draw(test_img)
    draw.rectangle([50, 50, 150, 150], fill=(255, 255, 0))
    draw.ellipse([75, 75, 125, 125], fill=(255, 0, 0))
    
    # Upload the original image
    img_bytes = io.BytesIO()
    test_img.save(img_bytes, format='PNG')
    img_bytes.seek(0)
    
    files = {'file': ('test_original.png', img_bytes, 'image/png')}
    data = {'apply_watermark': 'false'}
    response = requests.post("http://localhost:8000/api/upload", files=files, data=data)
    
    if response.status_code == 200:
        print("Original image uploaded successfully")
        upload_result = response.json()
        print(f"Image ID: {upload_result.get('image_id', 'N/A')}")
    else:
        print(f"Failed to upload: {response.status_code}")
        return
    
    print("\n2. Testing rotated versions...")
    
    # Test different rotations
    rotations = [90, 180, 270]
    
    for angle in rotations:
        print(f"\n--- Testing {angle} degree rotation ---")
        
        # Rotate the image
        rotated_img = test_img.rotate(-angle, expand=True)
        
        # Save to bytes
        img_bytes = io.BytesIO()
        rotated_img.save(img_bytes, format='PNG')
        img_bytes.seek(0)
        
        # Send to verify endpoint
        files = {'file': (f'rotated_{angle}.png', img_bytes, 'image/png')}
        response = requests.post("http://localhost:8000/api/verify", files=files)
        
        if response.status_code == 200:
            result = response.json()
            print(f"Match Percentage: {result.get('match_percentage', 0):.2f}%")
            print(f"Platform Verified: {result.get('platform_verified', False)}")
            
            mods = result.get('detected_modifications', [])
            if mods:
                print("Detected Modifications:")
                for mod in mods[:5]:  # Show first 5 modifications
                    print(f"  - {mod}")
            
            # Check if rotation was detected
            rotation_detected = any('rotated' in mod.lower() for mod in mods)
            if rotation_detected:
                print("SUCCESS: Rotation detection working!")
            elif result.get('match_percentage', 0) > 70:
                print("Image matched but rotation angle not reported")
            else:
                print("Image not matched")
        else:
            print(f"Error: {response.status_code}")

if __name__ == "__main__":
    test_rotation_detection()