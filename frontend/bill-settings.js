/**
 * Bill Settings Manager
 * Manage bill customization: title, subtitle, etc.
 */

const BillSettings = (() => {
  const STORAGE_KEY = 'al-farooq-bill-settings';

  // Default settings
  const defaults = {
    billTitle: 'TAX INVOICE',
    billSubtitle: 'GST Invoice',
    showBillNumber: true,
    showDateTime: true,
  };

  // Get settings from localStorage or defaults
  function getSettings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  }

  // Save settings to localStorage
  function saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      return true;
    } catch {
      console.error('Failed to save bill settings');
      return false;
    }
  }

  // Get single setting
  function getSetting(key) {
    return getSettings()[key];
  }

  // Update single setting
  function setSetting(key, value) {
    const settings = getSettings();
    settings[key] = value;
    return saveSettings(settings);
  }

  // Reset to defaults
  function resetToDefaults() {
    return saveSettings(defaults);
  }

  // Create settings UI panel
  function createSettingsPanel() {
    const settings = getSettings();

    return `
      <div class="bill-settings-panel" style="
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: white;
        border: 1px solid #ddd;
        border-radius: 8px;
        padding: 20px;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        font-family: Poppins, sans-serif;
      ">
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          border-bottom: 1px solid #eee;
          padding-bottom: 10px;
        ">
          <h3 style="margin: 0; font-size: 16px; color: #333;">⚙️ Bill Settings</h3>
          <button id="close-bill-settings" title="Close settings" style="
            background: #f0f0f0;
            border: 1px solid #ddd;
            font-size: 24px;
            cursor: pointer;
            padding: 0;
            width: 32px;
            height: 32px;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #333;
            font-weight: bold;
          ">✕</button>
        </div>

        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #555; font-size: 13px;">
            Bill Title (appears on receipt)
          </label>
          <input
            id="bill-title-input"
            type="text"
            value="${settings.billTitle}"
            style="
              width: 100%;
              padding: 8px;
              border: 1px solid #ddd;
              border-radius: 4px;
              font-size: 14px;
              box-sizing: border-box;
            "
            placeholder="e.g., TAX INVOICE"
          />
          <small style="color: #999; display: block; margin-top: 4px;">Examples: TAX INVOICE, RECEIPT, BILL, ORDER SLIP</small>
        </div>

        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #555; font-size: 13px;">
            Bill Subtitle (optional)
          </label>
          <input
            id="bill-subtitle-input"
            type="text"
            value="${settings.billSubtitle}"
            style="
              width: 100%;
              padding: 8px;
              border: 1px solid #ddd;
              border-radius: 4px;
              font-size: 14px;
              box-sizing: border-box;
            "
            placeholder="e.g., GST Invoice"
          />
          <small style="color: #999; display: block; margin-top: 4px;">Examples: GST Invoice, Tax Registered, Store Receipt</small>
        </div>

        <div style="
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        ">
          <button id="save-bill-settings" style="
            padding: 10px;
            background: #d92e2e;
            color: white;
            border: none;
            border-radius: 4px;
            font-weight: 600;
            cursor: pointer;
            font-size: 14px;
          ">
            Save Settings
          </button>
          <button id="reset-bill-settings" style="
            padding: 10px;
            background: #f5f5f5;
            color: #333;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-weight: 600;
            cursor: pointer;
            font-size: 14px;
          ">
            Reset
          </button>
        </div>

        <div style="
          margin-top: 15px;
          padding: 10px;
          background: #f9f9f9;
          border-radius: 4px;
          font-size: 12px;
          color: #666;
          border-left: 3px solid #d92e2e;
        ">
          <strong>Preview:</strong><br/>
          <span id="preview-title">${settings.billTitle}</span><br/>
          <span id="preview-subtitle" style="font-size: 11px; color: #999;">${settings.billSubtitle || '(no subtitle)'}</span>
        </div>
      </div>
    `;
  }

  // Hide/close settings panel
  function closePanel() {
    const panel = document.querySelector('.bill-settings-panel');
    if (panel) {
      panel.closest('div').remove();
    }
  }

  // Show settings panel
  function showPanel() {
    // Remove existing panel if any
    const existing = document.querySelector('.bill-settings-panel');
    if (existing) existing.remove();

    // Create and add new panel
    const container = document.createElement('div');
    container.innerHTML = createSettingsPanel();
    document.body.appendChild(container);

    // Bind events
    const titleInput = document.getElementById('bill-title-input');
    const subtitleInput = document.getElementById('bill-subtitle-input');
    const saveBtn = document.getElementById('save-bill-settings');
    const resetBtn = document.getElementById('reset-bill-settings');
    const closeBtn = document.getElementById('close-bill-settings');

    // Live preview
    titleInput.addEventListener('input', () => {
      document.getElementById('preview-title').textContent = titleInput.value || 'Bill Title';
    });

    subtitleInput.addEventListener('input', () => {
      document.getElementById('preview-subtitle').textContent = subtitleInput.value || '(no subtitle)';
    });

    // Save settings
    saveBtn.addEventListener('click', () => {
      const settings = getSettings();
      settings.billTitle = titleInput.value.trim() || defaults.billTitle;
      settings.billSubtitle = subtitleInput.value.trim();

      if (saveSettings(settings)) {
        // Update the global DATA object if available
        if (window.ALFAROOQ_POS_DATA?.RESTAURANT) {
          window.ALFAROOQ_POS_DATA.RESTAURANT.billTitle = settings.billTitle;
          window.ALFAROOQ_POS_DATA.RESTAURANT.billSubtitle = settings.billSubtitle;
        }

        saveBtn.textContent = '✓ Saved!';
        saveBtn.style.background = '#16803d';
        setTimeout(() => {
          saveBtn.textContent = 'Save Settings';
          saveBtn.style.background = '#d92e2e';
        }, 2000);
      }
    });

    // Reset settings
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset bill settings to defaults?')) {
        resetToDefaults();
        window.location.reload(); // Reload to apply changes
      }
    });

    // Close panel
    closeBtn.addEventListener('click', () => {
      container.remove();
    });
  }

  // Create a floating button to open settings
  function addSettingsButton() {
    const btn = document.createElement('button');
    btn.textContent = '⚙️ Bill Settings';
    btn.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 12px 16px;
      background: #d92e2e;
      color: white;
      border: none;
      border-radius: 4px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
      z-index: 9999;
      font-family: Poppins, sans-serif;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    `;

    btn.addEventListener('click', showPanel);
    document.body.appendChild(btn);
  }

  return {
    getSettings,
    getSetting,
    setSetting,
    saveSettings,
    resetToDefaults,
    showPanel,
    closePanel,
    addSettingsButton,
  };
})();

// Settings button is now added from the menu, not automatically
// This allows it to be integrated into the admin navigation

// Keyboard shortcut: Ctrl+Shift+S to open settings
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyS') {
    e.preventDefault();
    BillSettings.showPanel();
  }
});
