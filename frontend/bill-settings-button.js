/**
 * Bill Settings Button
 * Adds a simple button to open Bill Settings from the page
 */

(function() {
  'use strict';

  // Create and add Settings button to the page
  const addSettingsButton = () => {
    // Check if already exists
    if (document.getElementById('bill-settings-top-btn')) return;

    // Wait for the page header/top bar to exist
    const topBar = document.querySelector('header') || document.querySelector('[class*="top"]');
    if (!topBar) {
      setTimeout(addSettingsButton, 500);
      return;
    }

    // Create button
    const btn = document.createElement('button');
    btn.id = 'bill-settings-top-btn';
    btn.innerHTML = '⚙ Settings';
    btn.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 10px 16px;
      background: #d92e2e;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      z-index: 999;
      font-family: Poppins, sans-serif;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      transition: background 0.2s;
    `;

    btn.addEventListener('mouseover', () => btn.style.background = '#c42525');
    btn.addEventListener('mouseout', () => btn.style.background = '#d92e2e');

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.BillSettings?.showPanel) {
        window.BillSettings.showPanel();
      }
    });

    document.body.appendChild(btn);
  };

  // Start adding button once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addSettingsButton);
  } else {
    addSettingsButton();
  }
})();
