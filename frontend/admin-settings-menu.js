/**
 * Admin Settings Menu Integration
 * Adds Settings option to the admin menu and handles settings page rendering
 */

(function() {
  'use strict';

  // Wait for app to be ready
  const checkApp = setInterval(() => {
    const nav = document.querySelector('nav');
    if (!nav) return;

    clearInterval(checkApp);
    addSettingsToMenu();
  }, 100);

  function addSettingsToMenu() {
    const nav = document.querySelector('nav');
    if (!nav) return;

    // Check if Settings already added
    if (nav.querySelector('[data-page="settings"]')) return;

    // Find a button to clone (for styling consistency)
    const existingBtn = nav.querySelector('[data-page]');
    if (!existingBtn) return;

    // Create Settings button
    const settingsBtn = existingBtn.cloneNode(true);
    settingsBtn.setAttribute('data-page', 'settings');
    settingsBtn.className = 'active'; // Will be set by existing click handlers

    // Update icon and text
    const icon = settingsBtn.querySelector('.nav-icon');
    if (icon) icon.textContent = '⚙';

    const label = settingsBtn.textContent;
    settingsBtn.textContent = '';
    if (icon) settingsBtn.appendChild(icon);
    settingsBtn.appendChild(document.createTextNode('Settings'));

    // Add before Sign out or at the end
    const signout = nav.querySelector('button:last-of-type');
    if (signout && signout.textContent.includes('Sign out')) {
      nav.insertBefore(settingsBtn, signout);
    } else {
      nav.appendChild(settingsBtn);
    }

    // Add click handler
    settingsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      showSettingsPage();
    });
  }

  function showSettingsPage() {
    const content = document.querySelector('#content');
    if (!content) return;

    const settings = BillSettings?.getSettings?.() || {};

    content.innerHTML = `
      <div style="padding: 20px; max-width: 600px;">
        <h2 style="margin-top: 0; color: #333;">Settings</h2>

        <div style="
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        ">
          <h3 style="margin-top: 0; color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">
            🧾 Bill Customization
          </h3>

          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #555;">
              Bill Title (appears on receipt)
            </label>
            <input
              id="admin-bill-title"
              type="text"
              value="${settings.billTitle || 'TAX INVOICE'}"
              style="
                width: 100%;
                padding: 10px;
                border: 1px solid #ddd;
                border-radius: 4px;
                font-size: 14px;
                box-sizing: border-box;
              "
              placeholder="e.g., TAX INVOICE"
            />
            <small style="color: #999; display: block; margin-top: 6px;">
              Examples: TAX INVOICE, RECEIPT, BILL, ORDER SLIP
            </small>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #555;">
              Bill Subtitle (optional)
            </label>
            <input
              id="admin-bill-subtitle"
              type="text"
              value="${settings.billSubtitle || ''}"
              style="
                width: 100%;
                padding: 10px;
                border: 1px solid #ddd;
                border-radius: 4px;
                font-size: 14px;
                box-sizing: border-box;
              "
              placeholder="e.g., GST Invoice"
            />
            <small style="color: #999; display: block; margin-top: 6px;">
              Examples: GST Invoice, Tax Registered, Store Receipt
            </small>
          </div>

          <div style="
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-bottom: 20px;
          ">
            <button id="admin-save-settings" style="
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
            <button id="admin-reset-settings" style="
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
            padding: 15px;
            background: #f9f9f9;
            border-left: 3px solid #d92e2e;
            border-radius: 4px;
            font-size: 13px;
            color: #666;
          ">
            <strong style="color: #333;">Preview:</strong><br/>
            <div id="admin-preview-title" style="
              font-size: 14px;
              font-weight: 700;
              color: #d92e2e;
              margin: 8px 0 4px;
            ">${settings.billTitle || 'TAX INVOICE'}</div>
            <div id="admin-preview-subtitle" style="
              font-size: 12px;
              color: #999;
            ">${settings.billSubtitle || '(no subtitle)'}</div>
          </div>
        </div>
      </div>
    `;

    // Bind events
    const titleInput = document.getElementById('admin-bill-title');
    const subtitleInput = document.getElementById('admin-bill-subtitle');
    const saveBtn = document.getElementById('admin-save-settings');
    const resetBtn = document.getElementById('admin-reset-settings');

    // Live preview
    titleInput.addEventListener('input', () => {
      document.getElementById('admin-preview-title').textContent = titleInput.value || 'Bill Title';
    });

    subtitleInput.addEventListener('input', () => {
      document.getElementById('admin-preview-subtitle').textContent = subtitleInput.value || '(no subtitle)';
    });

    // Save settings
    saveBtn.addEventListener('click', () => {
      if (!window.BillSettings) {
        alert('Bill Settings not loaded. Please refresh the page.');
        return;
      }

      const newSettings = {
        billTitle: titleInput.value.trim() || 'TAX INVOICE',
        billSubtitle: subtitleInput.value.trim(),
      };

      window.BillSettings.saveSettings({
        ...window.BillSettings.getSettings(),
        ...newSettings,
      });

      saveBtn.textContent = '✓ Saved!';
      saveBtn.style.background = '#16803d';
      setTimeout(() => {
        saveBtn.textContent = 'Save Settings';
        saveBtn.style.background = '#d92e2e';
      }, 2000);
    });

    // Reset settings
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset bill settings to defaults?')) {
        window.BillSettings?.resetToDefaults?.();
        location.reload();
      }
    });
  }
})();
