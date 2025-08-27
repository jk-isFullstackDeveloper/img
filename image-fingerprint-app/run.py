#!/usr/bin/env python
"""
Development server runner for the Image Fingerprint System
"""

import uvicorn
import os
from dotenv import load_dotenv

load_dotenv()

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    reload = os.getenv("RELOAD", "true").lower() == "true"
    
    print(f"""
    ============================================
       Image Fingerprint System Starting...    
    ============================================
       Access the application at:              
       http://localhost:{port}                    
    --------------------------------------------
       API Documentation:                       
       http://localhost:{port}/docs               
    ============================================
    """)
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=port,
        reload=reload
    )