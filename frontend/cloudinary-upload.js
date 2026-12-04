/**
 * Cloudinary Image Upload Helper for Al-Farooq POS
 * Usage in frontend: Call uploadImageToCloudinary() from forms or image inputs
 */

async function uploadImageToCloudinary(file, onProgress = null) {
  if (!file) {
    throw new Error('No file provided');
  }

  // Validate file type
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Use JPEG, PNG, WebP, or GIF');
  }

  // Validate file size (5MB max)
  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    throw new Error('File is too large. Maximum size is 5MB');
  }

  try {
    const formData = new FormData();
    formData.append('image', file);

    const token = sessionStorage.getItem('al-farooq-token-v2');
    if (!token) {
      throw new Error('Authentication required. Please log in again');
    }

    const response = await fetch(`${window.API_URL || ''}/api/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const result = await response.json();
    return result; // { url, publicId, width, height }
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}

// Helper to display upload progress (optional)
function createImageUploadInput(onImageSelected) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/jpeg,image/png,image/webp,image/gif';
  input.onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const result = await uploadImageToCloudinary(file);
      onImageSelected?.(result);
    } catch (error) {
      alert(`Upload failed: ${error.message}`);
    }
  };
  return input;
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { uploadImageToCloudinary, createImageUploadInput };
}
