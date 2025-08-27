let currentTab = 'upload';

function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`${tabName}-tab`).classList.add('active');
    event.target.classList.add('active');
    currentTab = tabName;
    
    if (tabName === 'gallery') {
        loadGallery();
    }
}

// Upload functionality
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const uploadForm = document.getElementById('upload-form');
const applyWatermark = document.getElementById('apply-watermark');
const watermarkText = document.getElementById('watermark-text');

dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        fileInput.files = files;
        handleFileSelect(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

applyWatermark.addEventListener('change', (e) => {
    watermarkText.style.display = e.target.checked ? 'block' : 'none';
});

function handleFileSelect(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById('preview-image').src = e.target.result;
        document.getElementById('upload-preview').style.display = 'block';
        
        const info = document.getElementById('image-info');
        info.innerHTML = `
            <strong>File:</strong> ${file.name}<br>
            <strong>Size:</strong> ${(file.size / 1024 / 1024).toFixed(2)} MB<br>
            <strong>Type:</strong> ${file.type}
        `;
    };
    reader.readAsDataURL(file);
}

uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const file = fileInput.files[0];
    if (!file) {
        alert('Please select an image');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('apply_watermark', applyWatermark.checked);
    if (applyWatermark.checked && watermarkText.value) {
        formData.append('watermark_text', watermarkText.value);
    }
    
    try {
        const submitBtn = uploadForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Processing...';
        
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayUploadResult(result);
        } else {
            alert('Upload failed: ' + result.message);
        }
    } catch (error) {
        alert('Error uploading image: ' + error.message);
    } finally {
        const submitBtn = uploadForm.querySelector('button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Upload & Generate Fingerprint';
    }
});

function displayUploadResult(result) {
    document.getElementById('upload-result').style.display = 'block';
    document.getElementById('phash').textContent = result.fingerprint.perceptual_hash;
    document.getElementById('ahash').textContent = result.fingerprint.average_hash;
    document.getElementById('dhash').textContent = result.fingerprint.difference_hash;
    document.getElementById('whash').textContent = result.fingerprint.wavelet_hash;
    document.getElementById('chash').textContent = result.fingerprint.color_hash;
}

// Verify functionality
const verifyDropZone = document.getElementById('verify-drop-zone');
const verifyFileInput = document.getElementById('verify-file-input');
const verifyForm = document.getElementById('verify-form');

verifyDropZone.addEventListener('click', () => verifyFileInput.click());

verifyDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    verifyDropZone.classList.add('dragover');
});

verifyDropZone.addEventListener('dragleave', () => {
    verifyDropZone.classList.remove('dragover');
});

verifyDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    verifyDropZone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        verifyFileInput.files = files;
        handleVerifyFileSelect(files[0]);
    }
});

verifyFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleVerifyFileSelect(e.target.files[0]);
    }
});

function handleVerifyFileSelect(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById('verify-preview-image').src = e.target.result;
        document.getElementById('verify-preview').style.display = 'block';
    };
    reader.readAsDataURL(file);
}

verifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const file = verifyFileInput.files[0];
    if (!file) {
        alert('Please select an image to verify');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const submitBtn = verifyForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Verifying...';
        
        const response = await fetch('/api/verify', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        displayVerificationResult(result);
    } catch (error) {
        alert('Error verifying image: ' + error.message);
    } finally {
        const submitBtn = verifyForm.querySelector('button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Verify Image';
    }
});

function displayVerificationResult(result) {
    document.getElementById('verify-result').style.display = 'block';
    
    const percentage = result.match_percentage;
    const matchCircle = document.getElementById('match-circle');
    const matchPercentage = document.getElementById('match-percentage');
    const matchStatus = document.getElementById('match-status');
    
    matchCircle.style.setProperty('--percentage', percentage);
    matchPercentage.textContent = `${percentage.toFixed(1)}%`;
    
    if (percentage === 100) {
        matchStatus.textContent = 'Exact Match - Original Image';
        matchStatus.style.color = '#28a745';
    } else if (percentage >= 95) {
        matchStatus.textContent = 'Very High Match - Likely Original';
        matchStatus.style.color = '#28a745';
    } else if (percentage >= 90) {
        matchStatus.textContent = 'High Match - Minor Changes Detected';
        matchStatus.style.color = '#ffc107';
    } else if (percentage >= 80) {
        matchStatus.textContent = 'Moderate Match - Significant Changes';
        matchStatus.style.color = '#fd7e14';
    } else if (percentage >= 70) {
        matchStatus.textContent = 'Low Match - Major Alterations';
        matchStatus.style.color = '#dc3545';
    } else {
        matchStatus.textContent = 'Very Low Match - Different or Heavily Modified';
        matchStatus.style.color = '#dc3545';
    }
    
    // Display platform verification badge
    if (result.platform_verified) {
        const platformBadge = document.getElementById('platform-badge');
        const platformDetails = document.getElementById('platform-details');
        
        platformBadge.style.display = 'block';
        
        let detailsHTML = '';
        if (result.platform_match_type === 'exact_file_match') {
            detailsHTML = '<strong>Verification Type:</strong> Exact File Match<br>';
            detailsHTML += '<strong>Confidence:</strong> 100% - Original file from our database';
        } else if (result.platform_match_type === 'exact_hash_match') {
            detailsHTML = '<strong>Verification Type:</strong> Exact Hash Match<br>';
            detailsHTML += '<strong>Confidence:</strong> 100% - Hashes match database record';
        } else if (result.platform_match_type === 'partial_hash_match') {
            detailsHTML = '<strong>Verification Type:</strong> Partial Hash Match<br>';
            detailsHTML += `<strong>Confidence:</strong> ${result.platform_confidence.toFixed(0)}% - Modified but verified`;
        }
        
        if (result.partial_hash_matches && result.partial_hash_matches.length > 0) {
            detailsHTML += '<br><strong>Matched Records:</strong><br>';
            result.partial_hash_matches.slice(0, 3).forEach(match => {
                detailsHTML += `• ${match.hash_type}: ${match.similarity.toFixed(0)}% similar to ${match.filename}<br>`;
            });
        }
        
        platformDetails.innerHTML = detailsHTML;
    } else {
        document.getElementById('platform-badge').style.display = 'none';
    }
    
    // Display app origin detection
    if (result.app_origin_detected) {
        const appOrigin = document.getElementById('app-origin');
        const originStatus = document.getElementById('origin-status');
        const confidenceFill = document.getElementById('confidence-fill');
        const confidenceText = document.getElementById('confidence-text');
        
        appOrigin.style.display = 'block';
        
        if (result.app_signature_valid) {
            originStatus.textContent = '✅ VERIFIED: Created by Image Fingerprint App';
            originStatus.className = 'origin-status verified';
        } else {
            originStatus.textContent = '⚠️ WARNING: App signature detected but tampered';
            originStatus.className = 'origin-status tampered';
        }
        
        if (result.original_app_image_id) {
            originStatus.innerHTML += `<br><small>Original ID: ${result.original_app_image_id}</small>`;
        }
        
        confidenceFill.style.width = `${result.app_confidence}%`;
        confidenceText.textContent = `${result.app_confidence.toFixed(0)}% Confidence`;
    } else {
        document.getElementById('app-origin').style.display = 'none';
    }
    
    const modsList = document.getElementById('modifications-list');
    if (result.detected_modifications && result.detected_modifications.length > 0) {
        modsList.innerHTML = `
            <h4>Detected Modifications:</h4>
            <ul>
                ${result.detected_modifications.map(mod => `<li>${mod}</li>`).join('')}
            </ul>
        `;
        modsList.style.display = 'block';
    } else {
        modsList.style.display = 'none';
    }
    
    // Display tampering indicators
    const tamperingSection = document.getElementById('tampering-section');
    if (result.tampering_indicators && result.tampering_indicators.length > 0) {
        const tamperingList = document.getElementById('tampering-list');
        tamperingList.innerHTML = result.tampering_indicators.map(ind => `<li>${ind}</li>`).join('');
        tamperingSection.style.display = 'block';
    } else {
        tamperingSection.style.display = 'none';
    }
    
    const hashDiffs = document.getElementById('hash-differences');
    if (result.differences) {
        hashDiffs.innerHTML = `
            <h4>Hash Differences:</h4>
            ${Object.entries(result.differences).map(([hash, diff]) => `
                <div class="diff-item">
                    <span>${hash.replace('_', ' ').toUpperCase()}:</span>
                    <span class="diff-percentage">${diff.toFixed(1)}% different</span>
                </div>
            `).join('')}
        `;
    }
}

// Gallery functionality
async function loadGallery() {
    try {
        const response = await fetch('/api/fingerprints');
        const fingerprints = await response.json();
        
        const galleryGrid = document.getElementById('gallery-grid');
        galleryGrid.innerHTML = '';
        
        fingerprints.forEach(fp => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            item.innerHTML = `
                <img src="/static/uploads/${fp.filename}" alt="${fp.original_filename}">
                <div class="gallery-item-info">
                    <h4>${fp.original_filename}</h4>
                    <p>Uploaded: ${new Date(fp.upload_date).toLocaleDateString()}</p>
                    <p>Size: ${(fp.file_size / 1024 / 1024).toFixed(2)} MB</p>
                    ${fp.watermark_applied ? '<p>✓ Watermarked</p>' : ''}
                    <button class="delete-btn" onclick="deleteFingerprint('${fp._id}')">Delete</button>
                </div>
            `;
            galleryGrid.appendChild(item);
        });
        
        if (fingerprints.length === 0) {
            galleryGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666;">No images uploaded yet</p>';
        }
    } catch (error) {
        console.error('Error loading gallery:', error);
    }
}

async function deleteFingerprint(id) {
    if (!confirm('Are you sure you want to delete this fingerprint?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/fingerprint/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        if (result.success) {
            loadGallery();
        } else {
            alert('Failed to delete fingerprint');
        }
    } catch (error) {
        alert('Error deleting fingerprint: ' + error.message);
    }
}