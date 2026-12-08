/**
 * Admin Settings Menu Integration
 * Adds Settings option to the admin menu between Payments and Sign out
 */

(function() {
  'use strict';

  // Keep checking and ensuring Settings button exists
  const ensureSettingsButton = () => {
    const nav = document.querySelector('nav');
    if (!nav) return;

    // Check if already exists
    if (nav.querySelector('[data-page="settings"]')) {
      return; // Already there
    }

    // Find Payments button
    const paymentsBtn = Array.from(nav.querySelectorAll('button')).find(
      btn => btn.textContent.includes('Payments')
    );

    // Find Sign out button
    const signoutBtn = Array.from(nav.querySelectorAll('button')).find(
      btn => btn.textContent.includes('Sign out')
    );

    if (!paymentsBtn || !signoutBtn) return; // Can't find reference buttons

    // Find a template button for styling
    const templateBtn = nav.querySelector('button[data-page]') || paymentsBtn;

    // Create Settings button
    const settingsBtn = document.createElement('button');
    settingsBtn.setAttribute('data-page', 'settings');

    // Copy styling from template
    if (templateBtn.className) {
      settingsBtn.className = templateBtn.className;
    }

    // Create the button content (icon + text)
    const style = templateBtn.style.cssText;
    if (style) {
      settingsBtn.style.cssText = style;
    }

    // Add icon span
    const iconSpan = document.createElement('span');
    iconSpan.className = 'nav-icon';
    iconSpan.textContent = '⚙';

    settingsBtn.appendChild(iconSpan);
    settingsBtn.appendChild(document.createTextNode('Settings'));

    // Insert between Payments and Sign out
    signoutBtn.parentNode.insertBefore(settingsBtn, signoutBtn);

    // Add click handler
    settingsBtn.addEventListener('click', handleSettingsClick);
  };

  const handleSettingsClick = (e) => {
    e.preventDefault();

    // Set active state
    document.querySelectorAll('nav [data-page]').forEach(btn => {
      btn.classList.remove('active');
    });
    e.target.closest('button').classList.add('active');

    // Show settings page
    showSettingsPage();
  };

  const showSettingsPage = () => {
    const content = document.querySelector('#content');
    if (!content) return;

    const settings = window.BillSettings?.getSettings?.() || {};

    content.innerHTML = `
      <div style="padding: 20px; max-width: 600px;">
        <h2 style="margin-top: 0; color: #333;">Bill Settings</h2>

        <div style="
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 20px;
        ">
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #555;">
              Bill Title (appears on receipt)
            </label>
            <input
              id="bill-title-field"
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
              id="bill-subtitle-field"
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
            <button id="save-bill-btn" style="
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
            <button id="reset-bill-btn" style="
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
            <div id="preview-title" style="
              font-size: 14px;
              font-weight: 700;
              color: #d92e2e;
              margin: 8px 0 4px;
            ">${settings.billTitle || 'TAX INVOICE'}</div>
            <div id="preview-subtitle" style="
              font-size: 12px;
              color: #999;
            ">${settings.billSubtitle || '(no subtitle)'}</div>
          </div>
        </div>
      </div>
    `;

    // Bind handlers after render
    setTimeout(() => {
      const titleField = document.getElementById('bill-title-field');
      const subtitleField = document.getElementById('bill-subtitle-field');
      const saveBtn = document.getElementById('save-bill-btn');
      const resetBtn = document.getElementById('reset-bill-btn');

      if (titleField) {
        titleField.addEventListener('input', () => {
          document.getElementById('preview-title').textContent = titleField.value || 'Bill Title';
        });
      }

      if (subtitleField) {
        subtitleField.addEventListener('input', () => {
          document.getElementById('preview-subtitle').textContent = subtitleField.value || '(no subtitle)';
        });
      }

      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          if (!window.BillSettings) {
            alert('Settings not ready. Please refresh.');
            return;
          }

          const newSettings = {
            billTitle: (titleField?.value || '').trim() || 'TAX INVOICE',
            billSubtitle: (subtitleField?.value || '').trim(),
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

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (confirm('Reset to defaults?')) {
            window.BillSettings?.resetToDefaults?.();
            location.reload();
          }
        });
      }
    }, 50);
  };

  // Use MutationObserver to watch for nav changes and keep Settings button in sync
  const observer = new MutationObserver(() => {
    ensureSettingsButton();
  });

  // Start observing once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ensureSettingsButton();

      const nav = document.querySelector('nav');
      if (nav) {
        observer.observe(nav, {
          childList: true,
          subtree: true,
        });
      }
    });
  } else {
    ensureSettingsButton();

    const nav = document.querySelector('nav');
    if (nav) {
      observer.observe(nav, {
        childList: true,
        subtree: true,
      });
    }
  }

  // Also check periodically as fallback
  setInterval(ensureSettingsButton, 1000);
})();
