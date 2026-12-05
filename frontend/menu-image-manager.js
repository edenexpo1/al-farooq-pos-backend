/**
 * Menu Image Manager for POS
 * Integrates image URLs into menu items for display
 */

class PosMenuImageManager {
  constructor(posContext) {
    this.ctx = posContext;
  }

  /**
   * Update a menu item with image URLs
   * Usage: manager.updateMenuItemImage('AF001', 'https://cloudinary.com/...')
   */
  updateMenuItemImage(itemId, imageUrl, variantKey = null) {
    const state = this.ctx.getState();
    const menu = Array.isArray(state.menu) ? state.menu : [];
    const item = menu.find((m) => m.id === itemId);

    if (!item) {
      console.error(`Menu item ${itemId} not found`);
      return false;
    }

    if (variantKey) {
      // Update variant-specific image
      item.variantImages = item.variantImages || {};
      item.variantImages[variantKey] = imageUrl;
      console.log(`✓ Updated variant image for ${itemId}/${variantKey}`);
    } else {
      // Update main item image
      item.image = imageUrl;
      console.log(`✓ Updated main image for ${itemId}`);
    }

    return true;
  }

  /**
   * Batch update menu items with images
   * Usage: manager.batchUpdateMenuImages({
   *   'AF001': 'https://cloudinary.com/.../AF001.jpg',
   *   'AF002': 'https://cloudinary.com/.../AF002.jpg'
   * })
   */
  batchUpdateMenuImages(imageMap) {
    const results = { success: 0, failed: 0 };
    Object.entries(imageMap).forEach(([itemId, imageUrl]) => {
      if (this.updateMenuItemImage(itemId, imageUrl)) {
        results.success++;
      } else {
        results.failed++;
      }
    });
    return results;
  }

  /**
   * Get current images for a menu item
   */
  getMenuItemImages(itemId) {
    const state = this.ctx.getState();
    const item = Array.isArray(state.menu)
      ? state.menu.find((m) => m.id === itemId)
      : null;

    if (!item) return null;

    return {
      itemId,
      name: item.name,
      mainImage: item.image || null,
      variantImages: item.variantImages || {},
    };
  }

  /**
   * Create HTML for image management UI
   */
  renderImageManagementUI(itemId) {
    const images = this.getMenuItemImages(itemId);
    if (!images) return '<p>Menu item not found</p>';

    const { name, mainImage, variantImages } = images;
    const variantCount = Object.keys(variantImages).length;

    return `
      <div style="padding: 16px; background: white; border-radius: 12px; border: 1px solid #e5e3e0;">
        <h3 style="margin: 0 0 12px; font-size: 16px; color: #1c1917;">${name}</h3>

        <div style="margin-bottom: 12px;">
          <span style="font-size: 12px; font-weight: 700; color: #78716c; text-transform: uppercase;">Main Image</span>
          ${mainImage ? `
            <div style="margin-top: 8px;">
              <img src="${mainImage}" style="width: 100%; border-radius: 8px; max-height: 150px; object-fit: cover;">
              <p style="margin: 8px 0 0; font-size: 12px; color: #16803d;">✓ Image set</p>
            </div>
          ` : `<p style="margin-top: 8px; font-size: 12px; color: #a8a29e;">No image uploaded</p>`}
        </div>

        ${variantCount > 0 ? `
          <div style="border-top: 1px solid #e5e3e0; padding-top: 12px;">
            <span style="font-size: 12px; font-weight: 700; color: #78716c; text-transform: uppercase;">Variant Images (${variantCount})</span>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; margin-top: 8px;">
              ${Object.entries(variantImages).map(([key, url]) => `
                <div style="border-radius: 8px; overflow: hidden;">
                  <img src="${url}" style="width: 100%; height: 100px; object-fit: cover;">
                  <p style="margin: 4px; font-size: 11px; font-weight: 600; color: #1c1917; text-align: center;">${key}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /**
   * Create a form to input image URLs
   */
  renderImageInputForm(itemId, onSave) {
    const images = this.getMenuItemImages(itemId);
    const { mainImage, variantImages } = images || { mainImage: null, variantImages: {} };

    return `
      <div style="background: #fdecec; padding: 16px; border-radius: 12px; margin: 12px 0;">
        <div style="margin-bottom: 12px;">
          <label style="display: block; font-weight: 600; margin-bottom: 6px; font-size: 14px;">Main Image URL</label>
          <input
            type="url"
            id="mainImageUrl"
            value="${mainImage || ''}"
            placeholder="https://cloudinary.com/..."
            style="width: 100%; padding: 10px; border: 1px solid #d92e2e; border-radius: 8px; font-size: 14px;"
          >
        </div>
        <button
          id="saveMainImageBtn"
          onclick="this.disabled = true; this.textContent = 'Saving...';"
          style="width: 100%; padding: 10px; background: #d92e2e; color: white; border: 0; border-radius: 8px; font-weight: 600; cursor: pointer;"
        >
          💾 Save Main Image
        </button>
      </div>
    `;
  }

  /**
   * Sync menu images from backend API
   * Fetches images for a menu item from the API
   */
  async syncMenuImageFromAPI(itemId, token, apiUrl = '') {
    try {
      const response = await fetch(`${apiUrl}/api/menu-items/${itemId}/images`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const error = await response.json();
        console.error(`Failed to fetch images: ${error.error}`);
        return null;
      }

      const data = await response.json();

      // Update menu item with fetched images
      if (data.image) {
        this.updateMenuItemImage(itemId, data.image);
      }

      if (data.variantImages && Object.keys(data.variantImages).length > 0) {
        Object.entries(data.variantImages).forEach(([variantKey, imageUrl]) => {
          this.updateMenuItemImage(itemId, imageUrl, variantKey);
        });
      }

      return data;
    } catch (error) {
      console.error('Sync error:', error.message);
      return null;
    }
  }

  /**
   * Sync all menu item images from API
   */
  async syncAllMenuImagesFromAPI(token, apiUrl = '') {
    const state = this.ctx.getState();
    const menu = Array.isArray(state.menu) ? state.menu : [];
    const results = { synced: 0, failed: 0 };

    for (const item of menu) {
      const data = await this.syncMenuImageFromAPI(item.id, token, apiUrl);
      if (data) {
        results.synced++;
      } else {
        results.failed++;
      }
    }

    return results;
  }

  /**
   * Display images in dish modal/popover
   * Returns HTML for displaying variant images in the dish selection modal
   */
  renderVariantImageSelector(item) {
    if (!Array.isArray(item.variants) || item.variants.length === 0) {
      return '';
    }

    const variantImages = item.variantImages || {};
    const hasVariantImages = Object.keys(variantImages).length > 0;

    if (!hasVariantImages) return '';

    return `
      <div style="margin: 12px 0; padding: 12px; background: #f9f8f7; border-radius: 8px;">
        <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #78716c; text-transform: uppercase;">Variant Options</p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(80px, 1fr)); gap: 8px;">
          ${item.variants.map((variant) => {
            const variantImage = variantImages[variant.key];
            return `
              <div style="text-align: center; cursor: pointer; border-radius: 8px; overflow: hidden; border: 1px solid #e5e3e0;">
                ${variantImage ? `
                  <img src="${variantImage}" style="width: 100%; height: 80px; object-fit: cover;">
                ` : `
                  <div style="width: 100%; height: 80px; background: #f5f4f2; display: flex; align-items: center; justify-content: center;">
                    <span style="font-size: 12px; color: #a8a29e;">No image</span>
                  </div>
                `}
                <p style="margin: 4px 0; font-size: 11px; font-weight: 600; color: #1c1917;">${variant.label}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /**
   * Log current menu state with images
   */
  debugMenuImages() {
    const state = this.ctx.getState();
    const menu = Array.isArray(state.menu) ? state.menu : [];

    const summary = menu.map((item) => ({
      id: item.id,
      name: item.name,
      hasMainImage: !!item.image,
      variantImagesCount: Object.keys(item.variantImages || {}).length,
    }));

    console.table(summary);
    return summary;
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PosMenuImageManager };
}
