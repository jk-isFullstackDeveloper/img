import requests
from PIL import Image, ImageDraw
import io
import time
import random

def test_rotation_on_same_image():
    """Upload an image, then test if its rotations are detected"""
    
    print("Rotation Detection Test")
    print("=" * 50)
    
    # Create a unique test image with asymmetric pattern
    print("\n1. Creating unique test image with asymmetric pattern...")
    
    # Create image with distinctive features that make rotation obvious
    img = Image.new('RGB', (300, 300), 'white')
    draw = ImageDraw.Draw(img)
    
    # Add asymmetric features
    # Red triangle in top-left
    draw.polygon([(20, 20), (100, 20), (20, 100)], fill='red')
    
    # Blue circle in top-right
    draw.ellipse([200, 20, 280, 100], fill='blue')
    
    # Green rectangle at bottom
    draw.rectangle([100, 200, 200, 280], fill='green')
    
    # Add random element to make it unique
    random_val = random.randint(0, 255)
    draw.rectangle([140, 140, 160, 160], fill=(random_val, random_val, 0))
    
    # Upload the original
    print("2. Uploading original image...")
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='PNG')
    img_bytes.seek(0)
    
    files = {'file': ('unique_test.png', img_bytes, 'image/png')}
    data = {'apply_watermark': 'false'}
    response = requests.post("http://localhost:8000/api/upload", files=files, data=data)
    
    if response.status_code != 200:
        print(f"Failed to upload: {response.status_code}")
        return
    
    result = response.json()
    print(f"   Uploaded successfully! Image ID: {result.get('image_id')}")
    
    # Wait a moment
    time.sleep(1)
    
    # Now test the SAME image rotated
    print("\n3. Testing rotation detection on the SAME image...")
    
    for angle in [90, 180, 270]:
        print(f"\n   Testing {angle} degree rotation:")
        print("   " + "-" * 40)
        
        # Rotate the image
        rotated = img.rotate(-angle, expand=True)
        
        # Convert to bytes
        rot_bytes = io.BytesIO()
        rotated.save(rot_bytes, format='PNG')
        rot_bytes.seek(0)
        
        # Verify
        files = {'file': (f'rotated_{angle}.png', rot_bytes, 'image/png')}
        response = requests.post("http://localhost:8000/api/verify", files=files)
        
        if response.status_code == 200:
            result = response.json()
            
            match = result.get('match_percentage', 0)
            mods = result.get('detected_modifications', [])
            
            print(f"   Match: {match:.1f}%")
            
            # Check for rotation detection
            rotation_found = False
            for mod in mods:
                if 'rotated' in mod.lower():
                    print(f"   [SUCCESS] ROTATION DETECTED: {mod}")
                    rotation_found = True
                    break
            
            if not rotation_found:
                if match > 70:
                    print(f"   [WARNING] Image matched but rotation not detected")
                    if mods:
                        print(f"   First modification: {mods[0]}")
                else:
                    print(f"   [FAIL] Image not matched well enough")
        else:
            print(f"   Error: {response.status_code}")
    
    print("\n" + "=" * 50)
    print("Test complete!")

if __name__ == "__main__":
    test_rotation_on_same_image()