import requests
from PIL import Image
import io
import os

def test_rotation_detection():
    """Test if the system can detect rotated versions of fingerprinted images"""
    
    # Get one of the existing images
    # Let's use the first uploaded image that has a proper hash
    print("Testing rotation detection...\n")
    
    # First, let's check what images are in the uploads folder
    upload_dir = "E:\\vi-export\\image-fingerprint-app\\static\\uploads"
    images = [f for f in os.listdir(upload_dir) if f.endswith(('.png', '.jpg', '.jpeg'))]
    
    if not images:
        print("No images found in uploads folder")
        return
    
    # Use the first available image
    test_image_path = os.path.join(upload_dir, images[0])
    print(f"Using test image: {images[0]}")
    
    # Load and rotate the image
    original_img = Image.open(test_image_path)
    
    # Test different rotations
    rotations = [90, 180, 270]
    
    for angle in rotations:
        print(f"\n--- Testing {angle} degree rotation ---")
        
        # Rotate the image
        rotated_img = original_img.rotate(-angle, expand=True)
        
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
                for mod in mods[:3]:  # Show first 3 modifications
                    print(f"  - {mod}")
            
            # Check if rotation was detected
            rotation_detected = any('rotated' in mod.lower() for mod in mods)
            if rotation_detected:
                print(f"✓ Rotation detection working!")
            else:
                print(f"✗ Rotation not detected")
        else:
            print(f"Error: {response.status_code}")

if __name__ == "__main__":
    test_rotation_detection()