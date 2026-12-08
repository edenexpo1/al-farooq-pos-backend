/**
 * Admin Settings Menu Integration
 * Adds Settings option to the admin menu and handles settings page rendering
 */

(function() {
  'use strict';

  // Monitor for navigation element and add Settings button
  let attempts = 0;
  const maxAttempts = 100;

  const addSettingsButton = () => {
    attempts++;

    // Find the navigation - try multiple selectors
    const nav = document.querySelector('nav');
    if (!nav) {
      if (attempts < maxAttempts) {
        setTimeout(addSettingsButton, 300);
      }
      return;
    }

    // Check if already added
    if (nav.querySelector('[data-page="settings"]')) {
      bindSettingsClick();
      return;
    }

    // Find existing button to use as template
    const existingBtn = nav.querySelector('button[data-page]');
    if (!existingBtn) {
      if (attempts < maxAttempts) {
        setTimeout(addSettingsButton, 300);
      }
      return;
    }

    // Create Settings button
    const settingsBtn = document.createElement('button');
    settingsBtn.setAttribute('data-page', 'settings');
    settingsBtn.className = existingBtn.className;
    settingsBtn.style.cssText = existingBtn.style.cssText;

    // Create icon and label
    const icon = document.createElement('span');
    icon.className = existingBtn.querySelector('.nav-icon')?.className || 'nav-icon';
    icon.textContent = '⚙';

    settingsBtn.appendChild(icon);
    settingsBtn.appendChild(document.createTextNode('Settings'));

    // Find where to insert (before Sign out)
    const signoutBtn = Array.from(nav.querySelectorAll('button')).find(
      btn => btn.textContent.includes('Sign out')
    );

    if (signoutBtn) {
      nav.insertBefore(settingsBtn, signoutBtn);
    } else {
      nav.appendChild(settingsBtn);
    }

    // Bind click handler
    bindSettingsClick();
  };

  const bindSettingsClick = () => {
    const btn = document.querySelector('[data-page="settings"]');
    if (!btn) return;

    btn.addEventListener('click', (e) => {
      e.preventDefault();

      // Simulate menu click to trigger page change
      btn.classList.add('active');

      // Update other buttons
      document.querySelectorAll('nav [data-page]').forEach(b => {
        if (b !== btn) b.classList.remove('active');
      });

      showSettingsPage();
    });
  };

  const showSettingsPage = () => {
    const content = document.querySelector('#content');
    if (!content) return;

    const settings = window.BillSettings?.getSettings?.() || {};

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

    // Bind input handlers
    setTimeout(() => {
      const titleInput = document.getElementById('admin-bill-title');
      const subtitleInput = document.getElementById('admin-bill-subtitle');
      const saveBtn = document.getElementById('admin-save-settings');
      const resetBtn = document.getElementById('admin-reset-settings');

      if (!titleInput) return;

      // Live preview
      titleInput.addEventListener('input', () => {
        document.getElementById('admin-preview-title').textContent = titleInput.value || 'Bill Title';
      });

      if (subtitleInput) {
        subtitleInput.addEventListener('input', () => {
          document.getElementById('admin-preview-subtitle').textContent = subtitleInput.value || '(no subtitle)';
        });
      }

      // Save
      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          if (!window.BillSettings) {
            alert('Bill Settings not loaded. Please refresh.');
            return;
          }

          const newSettings = {
            billTitle: titleInput.value.trim() || 'TAX INVOICE',
            billSubtitle: subtitleInput?.value?.trim() || '',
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
      }

      // Reset
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (confirm('Reset to defaults?')) {
            window.BillSettings?.resetToDefaults?.();
            location.reload();
          }
        });
      }
    }, 100);
  };

  // Start checking for nav
  addSettingsButton();
})();
