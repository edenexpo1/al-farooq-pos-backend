/**
 * Menu Item Image Upload Manager for Al-Farooq POS
 * Admin interface for uploading and managing menu item images
 */

class MenuImageUploadManager {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.apiUrl = options.apiUrl || '';
    this.token = options.token || sessionStorage.getItem('al-farooq-token-v2');
    this.menuItems = [];
    this.init();
  }

  async init() {
    if (!this.container || !this.token) return;
    this.renderUI();
    await this.loadMenuItems();
  }

  renderUI() {
    this.container.innerHTML = `
      <div style="padding: 20px; background: #f0f0f0; border-radius: 20px;">
        <h2 style="margin-top: 0; color: #d92e2e;">📸 Menu Item Image Upload</h2>

        <div style="background: white; padding: 20px; border-radius: 16px; margin-bottom: 20px;">
          <label style="display: block; font-weight: 600; margin-bottom: 12px; color: #1c1917;">
            Select Menu Item
          </label>
          <select id="itemSelector" style="width: 100%; padding: 10px; border: 1.5px solid #e5e3e0; border-radius: 12px; font-size: 14px;">
            <option value="">Choose a menu item...</option>
          </select>
        </div>

        <div id="uploadArea" style="display: none;">
          <div style="background: white; padding: 20px; border-radius: 16px; margin-bottom: 20px;">
            <label style="display: block; font-weight: 600; margin-bottom: 12px; color: #1c1917;">
              Main Item Image
            </label>
            <div style="border: 2px dashed #d92e2e; border-radius: 12px; padding: 20px; text-align: center; cursor: pointer; background: #fdecec;" id="mainImageDrop">
              <p style="margin: 0; color: #d92e2e; font-weight: 600;">
                📁 Drop image here or click to upload
              </p>
              <input type="file" id="mainImageInput" accept="image/*" style="display: none;">
            </div>
            <div id="mainImagePreview" style="margin-top: 10px; display: none;">
              <img id="mainImageImg" style="width: 100%; border-radius: 12px; max-height: 300px; object-fit: cover;">
              <button id="uploadMainBtn" style="width: 100%; margin-top: 10px; padding: 12px; background: #d92e2e; color: white; border: 0; border-radius: 12px; font-weight: 700; cursor: pointer;">
                ☁️ Upload Main Image
              </button>
            </div>
          </div>

          <div style="background: white; padding: 20px; border-radius: 16px;">
            <label style="display: block; font-weight: 600; margin-bottom: 12px; color: #1c1917;">
              Variant Images (Optional)
            </label>
            <div id="variantUploads"></div>
          </div>
        </div>

        <div id="statusMessage" style="margin-top: 20px; padding: 12px; border-radius: 12px; display: none; font-weight: 600;"></div>
      </div>
    `;

    this.setupEventListeners();
  }

  async loadMenuItems() {
    try {
      const response = await fetch(`${this.apiUrl}/api/state`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      const data = await response.json();
      this.menuItems = data.menu || [];
      this.populateSelector();
    } catch (error) {
      this.showStatus('Failed to load menu items', 'error');
    }
  }

  populateSelector() {
    const selector = document.getElementById('itemSelector');
    this.menuItems.forEach(item => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = `${item.name} (${item.category})`;
      selector.appendChild(option);
    });
  }

  setupEventListeners() {
    const selector = document.getElementById('itemSelector');
    selector.addEventListener('change', (e) => this.onItemSelected(e.target.value));

    const mainDrop = document.getElementById('mainImageDrop');
    const mainInput = document.getElementById('mainImageInput');
    const uploadBtn = document.getElementById('uploadMainBtn');

    mainDrop.addEventListener('click', () => mainInput.click());
    mainDrop.addEventListener('dragover', (e) => {
      e.preventDefault();
      mainDrop.style.background = '#ffeaea';
    });
    mainDrop.addEventListener('dragleave', () => {
      mainDrop.style.background = '#fdecec';
    });
    mainDrop.addEventListener('drop', (e) => {
      e.preventDefault();
      mainDrop.style.background = '#fdecec';
      const files = e.dataTransfer.files;
      if (files.length > 0) this.handleFileSelect(files[0], 'main');
    });

    mainInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) this.handleFileSelect(e.target.files[0], 'main');
    });

    uploadBtn.addEventListener('click', () => this.uploadImage('main'));
  }

  handleFileSelect(file, type) {
    if (!file.type.startsWith('image/')) {
      this.showStatus('Please select an image file', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (type === 'main') {
        const preview = document.getElementById('mainImagePreview');
        const img = document.getElementById('mainImageImg');
        img.src = e.target.result;
        preview.style.display = 'block';
        this.mainImageFile = file;
      }
    };
    reader.readAsDataURL(file);
  }

  async uploadImage(type) {
    const itemId = document.getElementById('itemSelector').value;
    if (!itemId) {
      this.showStatus('Please select a menu item', 'error');
      return;
    }

    let file;
    if (type === 'main') {
      file = this.mainImageFile;
      if (!file) {
        this.showStatus('Please select an image', 'error');
        return;
      }
    } else {
      this.showStatus('Invalid upload type', 'error');
      return;
    }

    const uploadBtn = type === 'main' ? document.getElementById('uploadMainBtn') : null;
    if (uploadBtn) uploadBtn.disabled = true;

    try {
      const formData = new FormData();
      formData.append('image', file);
      if (type !== 'main') formData.append('variant', type);

      const response = await fetch(`${this.apiUrl}/api/menu-items/${itemId}/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.token}` },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const result = await response.json();
      this.showStatus(`✅ Image uploaded successfully! URL: ${result.url}`, 'success');

      if (type === 'main') {
        document.getElementById('mainImageInput').value = '';
        document.getElementById('mainImagePreview').style.display = 'none';
        this.mainImageFile = null;
      }
    } catch (error) {
      this.showStatus(`❌ Upload failed: ${error.message}`, 'error');
    } finally {
      if (uploadBtn) uploadBtn.disabled = false;
    }
  }

  onItemSelected(itemId) {
    const uploadArea = document.getElementById('uploadArea');
    if (!itemId) {
      uploadArea.style.display = 'none';
      return;
    }

    const item = this.menuItems.find(m => m.id === itemId);
    uploadArea.style.display = 'block';

    if (item?.image) {
      const preview = document.getElementById('mainImagePreview');
      const img = document.getElementById('mainImageImg');
      img.src = item.image;
      preview.style.display = 'block';
    } else {
      document.getElementById('mainImagePreview').style.display = 'none';
    }

    this.renderVariants(item);
  }

  renderVariants(item) {
    const variantContainer = document.getElementById('variantUploads');
    variantContainer.innerHTML = '';

    if (!Array.isArray(item?.variants) || item.variants.length === 0) {
      variantContainer.innerHTML = '<p style="color: #a8a29e;">No variants available</p>';
      return;
    }

    item.variants.forEach(variant => {
      const variantKey = variant.key || 'default';
      const variantLabel = variant.label || variantKey;
      const isUploaded = item.variantImages?.[variantKey];

      const html = `
        <div style="padding: 12px; background: #f9f8f7; border-radius: 12px; margin-bottom: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: 600; color: #1c1917;">${variantLabel}</span>
            ${isUploaded ? `<span style="color: #16803d; font-size: 12px; font-weight: 700;">✓ Image uploaded</span>` : '<span style="color: #a8a29e; font-size: 12px;">No image</span>'}
          </div>
          ${isUploaded ? `<img src="${item.variantImages[variantKey]}" style="width: 100%; border-radius: 8px; margin-top: 8px; max-height: 200px; object-fit: cover;">` : ''}
        </div>
      `;
      variantContainer.innerHTML += html;
    });
  }

  showStatus(message, type) {
    const statusEl = document.getElementById('statusMessage');
    statusEl.textContent = message;
    statusEl.style.display = 'block';
    statusEl.style.background = type === 'error' ? '#fdecec' : '#eaf7ef';
    statusEl.style.color = type === 'error' ? '#d92e2e' : '#16803d';

    if (type === 'success') {
      setTimeout(() => {
        statusEl.style.display = 'none';
      }, 4000);
    }
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MenuImageUploadManager };
}
