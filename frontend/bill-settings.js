/**
 * Bill Settings Manager with Dark Mode Support
 * Manage bill customization: title, subtitle, etc.
 * Adapts to light/dark theme automatically
 */

const BillSettings = (() => {
  const STORAGE_KEY = 'al-farooq-bill-settings';

  const defaults = {
    billTitle: 'TAX INVOICE',
    billSubtitle: 'GST Invoice',
  };

  function getSettings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      return true;
    } catch {
      console.error('Failed to save bill settings');
      return false;
    }
  }

  function getSetting(key) {
    return getSettings()[key];
  }

  function setSetting(key, value) {
    const settings = getSettings();
    settings[key] = value;
    return saveSettings(settings);
  }

  function resetToDefaults() {
    return saveSettings(defaults);
  }

  function isDarkMode() {
    return document.documentElement.dataset.theme === 'dark';
  }

  function getThemeStyles() {
    const dark = isDarkMode();
    return {
      panelBg: dark ? '#1a1a1a' : 'white',
      panelBorder: dark ? '#333' : '#ddd',
      textColor: dark ? '#f5f5f5' : '#333',
      labelColor: dark ? '#ccc' : '#555',
      inputBg: dark ? '#2d2d2d' : '#fff',
      inputBorder: dark ? '#444' : '#ddd',
      inputText: dark ? '#fff' : '#000',
      hintColor: dark ? '#888' : '#999',
      previewBg: dark ? '#2d2d2d' : '#f9f9f9',
      previewBorder: dark ? '#444' : '#ddd',
      saveBg: '#d92e2e',
      resetBg: dark ? '#3d3d3d' : '#f5f5f5',
      resetText: dark ? '#ccc' : '#333',
      resetBorder: dark ? '#555' : '#ddd',
    };
  }

  function createSettingsPanel() {
    const settings = getSettings();
    const theme = getThemeStyles();

    return `
      <div class="bill-settings-panel" style="
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${theme.panelBg};
        border: 1px solid ${theme.panelBorder};
        border-radius: 8px;
        padding: 20px;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.25);
        z-index: 10000;
        font-family: Poppins, sans-serif;
        color: ${theme.textColor};
      ">
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          border-bottom: 1px solid ${theme.panelBorder};
          padding-bottom: 10px;
        ">
          <h3 style="margin: 0; font-size: 16px; color: ${theme.textColor};">⚙️ Bill Settings</h3>
          <button id="close-bill-settings" title="Close settings" style="
            background: ${theme.resetBg};
            border: 1px solid ${theme.resetBorder};
            font-size: 24px;
            cursor: pointer;
            padding: 0;
            width: 32px;
            height: 32px;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: ${theme.resetText};
            font-weight: bold;
          ">✕</button>
        </div>

        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 600; color: ${theme.labelColor};">
            Bill Title (appears on receipt)
          </label>
          <input
            id="bill-title-input"
            type="text"
            value="${settings.billTitle}"
            style="
              width: 100%;
              padding: 10px;
              border: 1px solid ${theme.inputBorder};
              border-radius: 4px;
              font-size: 14px;
              box-sizing: border-box;
              background: ${theme.inputBg};
              color: ${theme.inputText};
            "
            placeholder="e.g., TAX INVOICE"
          />
          <small style="color: ${theme.hintColor}; display: block; margin-top: 6px;">
            Examples: TAX INVOICE, RECEIPT, BILL, ORDER SLIP
          </small>
        </div>

        <div style="margin-bottom: 20px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 600; color: ${theme.labelColor};">
            Bill Subtitle (optional)
          </label>
          <input
            id="bill-subtitle-input"
            type="text"
            value="${settings.billSubtitle}"
            style="
              width: 100%;
              padding: 10px;
              border: 1px solid ${theme.inputBorder};
              border-radius: 4px;
              font-size: 14px;
              box-sizing: border-box;
              background: ${theme.inputBg};
              color: ${theme.inputText};
            "
            placeholder="e.g., GST Invoice"
          />
          <small style="color: ${theme.hintColor}; display: block; margin-top: 6px;">
            Examples: GST Invoice, Tax Registered, Store Receipt
          </small>
        </div>

        <div style="
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 20px;
        ">
          <button id="save-bill-settings" style="
            padding: 10px;
            background: ${theme.saveBg};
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
            background: ${theme.resetBg};
            color: ${theme.resetText};
            border: 1px solid ${theme.resetBorder};
            border-radius: 4px;
            font-weight: 600;
            cursor: pointer;
            font-size: 14px;
          ">
            Reset
          </button>
        </div>

        <div style="
          padding: 15px;
          background: ${theme.previewBg};
          border-left: 3px solid ${theme.saveBg};
          border-radius: 4px;
          font-size: 13px;
          color: ${theme.textColor};
        ">
          <strong>Preview:</strong><br/>
          <div id="preview-title" style="
            font-size: 14px;
            font-weight: 700;
            color: ${theme.saveBg};
            margin: 8px 0 4px;
          ">${settings.billTitle}</div>
          <div id="preview-subtitle" style="
            font-size: 12px;
            color: ${theme.hintColor};
          ">${settings.billSubtitle || '(no subtitle)'}</div>
        </div>
      </div>
    `;
  }

  function showPanel() {
    const existing = document.querySelector('.bill-settings-panel');
    if (existing) existing.closest('div').remove();

    const container = document.createElement('div');
    container.innerHTML = createSettingsPanel();
    document.body.appendChild(container);

    const titleInput = document.getElementById('bill-title-input');
    const subtitleInput = document.getElementById('bill-subtitle-input');
    const saveBtn = document.getElementById('save-bill-settings');
    const resetBtn = document.getElementById('reset-bill-settings');
    const closeBtn = document.getElementById('close-bill-settings');

    titleInput.addEventListener('input', () => {
      document.getElementById('preview-title').textContent = titleInput.value || 'Bill Title';
    });

    subtitleInput.addEventListener('input', () => {
      document.getElementById('preview-subtitle').textContent = subtitleInput.value || '(no subtitle)';
    });

    saveBtn.addEventListener('click', () => {
      const newSettings = {
        billTitle: titleInput.value.trim() || defaults.billTitle,
        billSubtitle: subtitleInput.value.trim(),
      };

      saveSettings(newSettings);

      if (window.ALFAROOQ_POS_DATA?.RESTAURANT) {
        window.ALFAROOQ_POS_DATA.RESTAURANT.billTitle = newSettings.billTitle;
        window.ALFAROOQ_POS_DATA.RESTAURANT.billSubtitle = newSettings.billSubtitle;
      }

      saveBtn.textContent = '✓ Saved!';
      const theme = getThemeStyles();
      saveBtn.style.background = '#16803d';
      setTimeout(() => {
        saveBtn.textContent = 'Save Settings';
        saveBtn.style.background = theme.saveBg;
      }, 2000);
    });

    resetBtn.addEventListener('click', () => {
      if (confirm('Reset bill settings to defaults?')) {
        resetToDefaults();
        window.location.reload();
      }
    });

    closeBtn.addEventListener('click', () => {
      container.remove();
    });
  }

  return {
    getSettings,
    getSetting,
    setSetting,
    saveSettings,
    resetToDefaults,
    showPanel,
  };
})();

// Keyboard shortcut: Ctrl+Shift+S to open settings
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyS') {
    e.preventDefault();
    BillSettings.showPanel();
  }
});
