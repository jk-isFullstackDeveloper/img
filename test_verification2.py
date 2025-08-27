import requests
from PIL import Image
import io
import numpy as np

# Create a completely new test image that doesn't exist in the database
def create_solid_color_image():
    # Create a solid blue image - very different from existing images
    img_array = np.full((400, 400, 3), [50, 100, 200], dtype=np.uint8)
    img = Image.fromarray(img_array)
    
    # Save to bytes
    img_bytes = io.BytesIO()
    img.save(img_bytes, format='JPEG')
    img_bytes.seek(0)
    
    return img_bytes

# Test the verification endpoint
def test_verification():
    url = "http://localhost:8000/api/verify"
    
    # Create a new test image
    test_image = create_solid_color_image()
    
    # Send to verify endpoint
    files = {'file': ('test_solid_blue.jpg', test_image, 'image/jpeg')}
    response = requests.post(url, files=files)
    
    if response.status_code == 200:
        result = response.json()
        print("Verification Result for solid blue image:")
        print(f"- Match Percentage: {result.get('match_percentage', 0)}%")
        print(f"- Is Original: {result.get('is_original', False)}")
        print(f"- Platform Verified: {result.get('platform_verified', False)}")
        print(f"- Matched Image ID: {result.get('matched_image_id', None)}")
        print(f"- Detected Modifications: {result.get('detected_modifications', [])}")
        
        if result.get('match_percentage', 0) == 0:
            print("\nSUCCESS: New image correctly identified as not in database!")
        else:
            print(f"\nISSUE: New image showing {result.get('match_percentage')}% match when it shouldn't!")
    else:
        print(f"Error: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    test_verification()