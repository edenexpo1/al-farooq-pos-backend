(() => {
  'use strict';

  const DATA = window.ALFAROOQ_POS_DATA;
  const STYLE_OPTIONS = [
    { key: 'dry', label: 'Dry' },
    { key: 'gravy', label: 'Gravy' },
  ];
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));
  const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"/></svg>',
    dinein: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M16 3v18M16 3c2.5 0 4 2.5 4 6s-1.5 5-4 5"/></svg>',
    takeaway: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    delivery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M9 17.5h6M4 15h10l3-5h-3l-1-3H8"/><path d="M14 10h4l2 5"/></svg>',
    closed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M9 14h6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V4h12v5M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="6"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  };

  let ctx = null;
  let clockTimer = null;

  const ui = {
    route: 'home', // home | orders | table | dine | menu | cart | customer | bill | closed
    hubTab: 'dinein', // dinein | takeaway | delivery
    tableArea: 'non-ac', // non-ac | ac
    tableNo: 1,
    orderNo: null,
    menuTarget: { kind: 'cart' }, // { kind:'cart' } | { kind:'table', tableNo } | { kind:'order', orderNo }
    customerMode: { next: null, orderNo: null },
    billFresh: false,
    homeMenuOpen: false,
    chooserOpen: false,
    dishModal: null,
    orderPopupNo: null,
    settlementOrderNo: null,
    settlementMethod: 'Cash',
    settlementDiscount: 0,
    settlementDiscountType: 'amount',
    billDiscountOrderNo: null,
    billDiscount: 0,
    billDiscountType: 'amount',
    activeCategory: 'Rice',
    cart: [],
    cartType: 'takeaway', // takeaway | delivery
    cartCustomer: { name: '', phone: '', address: '' },
    history: [],
  };

  function getOrders() {
    const orders = Array.isArray(ctx.getState().orders) ? ctx.getState().orders : [];
    // Ensure data consistency: unpaid orders should have posStatus active
    for (const o of orders) {
      if (!isOrderPaid(o) && o.posStatus === 'closed') {
        // Order is unpaid but marked as closed — reset to active
        o.posStatus = 'active';
      }
      if (isOrderPaid(o) && o.posStatus === 'active') {
        // Order is paid but still marked as active — mark as closed
        o.posStatus = 'closed';
      }
    }
    return orders;
  }

  function getMenu() {
    return (Array.isArray(ctx.getState().menu) ? ctx.getState().menu : []).filter(
      (m) => m.available !== false
    );
  }

  function orderNoOf(o) {
    if (Number.isFinite(Number(o.no)) && Number(o.no) > 0) return Number(o.no);
    const match = String(o.id || '').match(/(\d+)/);
    return match ? Number(match[1]) : 0;
  }

  function nextOrderNumber() {
    const state = ctx.getState();
    const maxNo = getOrders().reduce((m, o) => Math.max(m, orderNoOf(o)), 0);
    return Math.max(Number(state.nextOrderNo) || 1, maxNo + 1);
  }

  function orderStatusOf(o) {
    if (o.posStatus === 'cancelled' || o.status === 'Cancelled') return 'cancelled';
    if (
      o.posStatus === 'closed' ||
      (!o.posStatus && (o.payment === 'Paid' || ['Served', 'Delivered'].includes(o.status)))
    ) {
      return 'closed';
    }
    return 'active';
  }

  function orderTypeKey(o) {
    const t = String(o.type || '').toLowerCase();
    if (t.includes('dine')) return 'dinein';
    if (t.includes('deliv')) return 'delivery';
    return 'takeaway';
  }

  function orderTypeLabel(o) {
    const k = orderTypeKey(o);
    return k === 'dinein' ? 'Dine In' : k === 'delivery' ? 'Delivery' : 'Takeaway';
  }

  function isOrderPaid(o) {
    // Order is paid if explicitly marked paid OR payment is marked 'Paid'
    return Boolean(o.paid || o.payment === 'Paid');
  }

  function isOrderUnpaid(o) {
    // Order is unpaid if payment is 'Pending' and not yet closed
    return !isOrderPaid(o) && o.payment === 'Pending';
  }

  function isOrderActive(o) {
    // Order is active if status is not 'closed' or 'cancelled' and payment is pending
    return orderStatusOf(o) === 'active' && !isOrderPaid(o);
  }

  function orderTableNo(o) {
    if (Number.isFinite(Number(o.tableNo)) && Number(o.tableNo) > 0) return Number(o.tableNo);
    const m = String(o.table || '').match(/(\d+)/);
    return m ? Number(m[1]) : 0;
  }

  function tableAreaOf(tableNo) {
    return Number(tableNo) <= 4 ? 'non-ac' : 'ac';
  }

  function tableAreaLabel(tableNo) {
    return tableAreaOf(tableNo) === 'non-ac' ? 'Non-AC' : 'AC';
  }

  function isDesktopWide() {
    return window.innerWidth >= 1024;
  }

  function targetArea() {
    const t = ui.menuTarget;
    if (!t) return 'non-ac';
    if (t.kind === 'table') return tableAreaOf(t.tableNo);
    if (t.kind === 'order') {
      const o = findOrderByNo(t.orderNo);
      if (o) return tableAreaOf(orderTableNo(o));
    }
    return 'non-ac';
  }

  function variantPrices(variant, area) {
    if (area === 'ac') {
      return {
        half: variant.acHalf ?? variant.half,
        full: variant.acFull ?? variant.full,
        price: variant.acPrice ?? variant.price,
      };
    }
    return { half: variant.half, full: variant.full, price: variant.price };
  }

  function activeOrdersOfType(typeKey) {
    return getOrders()
      .filter((o) => orderStatusOf(o) === 'active' && orderTypeKey(o) === typeKey)
      .sort((a, b) => new Date(a.createdAt || a.time) - new Date(b.createdAt || b.time));
  }

  function tableOrders(tableNo) {
    return getOrders()
      .filter(
        (o) =>
          orderStatusOf(o) === 'active' &&
          orderTypeKey(o) === 'dinein' &&
          orderTableNo(o) === Number(tableNo)
      )
      .sort((a, b) => (Number(a.seat) || 1) - (Number(b.seat) || 1));
  }

  function freeSeat(tableNo) {
    const used = new Set(tableOrders(tableNo).map((o) => Number(o.seat) || 1));
    for (let s = 1; s <= DATA.MAX_ORDERS_PER_TABLE; s++) {
      if (!used.has(s)) return s;
    }
    return null;
  }

  function busyTablesCount(area = null) {
    const tables = area
      ? DATA.TABLES.filter((t) => t.area === area)
      : DATA.TABLES;
    return tables.filter((t) => tableOrders(t.no).length > 0).length;
  }

  function isSameDay(ts, ref = new Date()) {
    if (!ts) return false;
    const d = new Date(ts);
    return (
      d.getFullYear() === ref.getFullYear() &&
      d.getMonth() === ref.getMonth() &&
      d.getDate() === ref.getDate()
    );
  }

  function closedTodayOrders() {
    return getOrders()
      .filter((o) => {
        const st = orderStatusOf(o);
        if (st === 'active') return false;
        return isSameDay(o.closedAt || o.createdAt || o.time);
      })
      .sort(
        (a, b) =>
          new Date(b.closedAt || b.createdAt || b.time) -
          new Date(a.closedAt || a.createdAt || a.time)
      );
  }

  function formatClock(ts) {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  function formatElapsed(ts) {
    if (!ts) return 'just now';
    const diffMin = Math.max(0, Math.floor((Date.now() - new Date(ts).getTime()) / 60000));
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin} min`;
    const hrs = Math.floor(diffMin / 60);
    const rem = diffMin % 60;
    return rem ? `${hrs}h ${rem}m` : `${hrs}h`;
  }

  function lineQty(line) {
    return Number(line.quantity ?? line.qty ?? 1);
  }

  function lineTotal(line) {
    return Number(line.price || 0) * lineQty(line);
  }

  function orderItemCount(lines) {
    return (lines || []).reduce((sum, l) => sum + lineQty(l), 0);
  }

  function orderSubtotal(lines) {
    return (lines || []).reduce((sum, l) => sum + lineTotal(l), 0);
  }

  function lineDisplayName(line) {
    if (line.billName) return line.billName;
    let variant = line.variantLabel || '';
    if (variant === 'Chicken') variant = 'Ch.';
    if (variant && !String(line.name || '').toLowerCase().includes(line.variantLabel?.toLowerCase() || '')) {
      return `${variant} ${line.name}`;
    }
    return line.name || 'Item';
  }

  function lineSubLabel(line) {
    const parts = [];
    if (line.variantLabel) parts.push(line.variantLabel);
    if (line.styleLabel) parts.push(line.styleLabel);
    if (line.sizeLabel) parts.push(line.sizeLabel);
    else if (line.size && line.size !== 'regular') parts.push(line.size[0].toUpperCase() + line.size.slice(1));
    parts.push(`${money(line.price)} each`);
    return parts.join(' · ');
  }

  function orderLinesSummary(o) {
    return (o.items || []).map((l) => lineDisplayName(l)).join(', ') || 'No items';
  }

  function findOrderByNo(no) {
    return getOrders().find((o) => orderNoOf(o) === Number(no)) || null;
  }

  function navigate(route, opts = {}, push = true) {
    if (push && ui.route !== route) {
      ui.history.push({
        route: ui.route,
        hubTab: ui.hubTab,
        tableArea: ui.tableArea,
        tableNo: ui.tableNo,
        orderNo: ui.orderNo,
        menuTarget: { ...ui.menuTarget },
        customerMode: { ...ui.customerMode },
        billFresh: ui.billFresh,
      });
    }
    ui.route = route;
    if (opts.hubTab) ui.hubTab = opts.hubTab;
    if (opts.tableArea) ui.tableArea = opts.tableArea;
    if (opts.tableNo != null) ui.tableNo = Number(opts.tableNo);
    if (opts.orderNo != null) ui.orderNo = Number(opts.orderNo);
    if (opts.menuTarget) ui.menuTarget = opts.menuTarget;
    if (opts.customerMode) ui.customerMode = opts.customerMode;
    if (opts.billFresh !== undefined) ui.billFresh = opts.billFresh;
    ui.homeMenuOpen = false;
    render();
  }

  function goBack() {
    const prev = ui.history.pop();
    if (!prev) {
      ui.route = 'home';
      render();
      return;
    }
    Object.assign(ui, prev);
    ui.homeMenuOpen = false;
    render();
  }

  function goHome() {
    ui.history = [];
    ui.route = 'home';
    ui.homeMenuOpen = false;
    ui.chooserOpen = false;
    ui.orderPopupNo = null;
    ui.dishModal = null;
    render();
  }

  function recalcOrderTotals(o) {
    const sub = orderSubtotal(o.items);
    const extras = Array.isArray(o.extraCharges)
      ? o.extraCharges.reduce((s, c) => s + Number(c.amount || 0), 0)
      : 0;
    o.subtotal = sub;
    o.discount = 0;
    o.discountType = 'amount';
    o.taxRate = 0;
    o.taxAmount = 0;
    o.total = sub + extras;
    o.amountPaid = isOrderPaid(o) ? o.total : 0;
  }

  async function saveState() {
    return ctx.persist();
  }

  function buildOrderObject({ typeKey, tableNo, seat, items, customer, paymentMethod }) {
    const state = ctx.getState();
    const no = nextOrderNumber();
    state.nextOrderNo = no + 1;
    const sub = orderSubtotal(items);
    const type =
      typeKey === 'dinein' ? 'Dine-in' : typeKey === 'delivery' ? 'Delivery' : 'Takeaway';
    return {
      id: `#${no}`,
      no,
      type,
      status: 'Received',
      posStatus: 'active',
      paid: false,
      payment: 'Pending',
      paymentMethod: paymentMethod || 'Cash',
      amountPaid: 0,
      table: typeKey === 'dinein' ? `Table ${tableNo}` : '',
      tableNo: typeKey === 'dinein' ? Number(tableNo) : null,
      seat: typeKey === 'dinein' ? Number(seat) : null,
      customer: typeKey === 'delivery' ? String(customer?.name || '').trim() : '',
      customerPhone: typeKey === 'delivery' ? String(customer?.phone || '').trim() : '',
      address: typeKey === 'delivery' ? String(customer?.address || '').trim() : '',
      items: items.map((x) => ({ ...x })),
      subtotal: sub,
      discount: 0,
      discountType: 'amount',
      taxRate: 0,
      taxAmount: 0,
      costOfGoods: 0,
      recipeCostComplete: false,
      total: sub,
      createdAt: new Date().toISOString(),
      closedAt: null,
    };
  }

  function mergeCartLine(lines, newLine) {
    const existing = lines.find(
      (l) =>
        l.menuItemId === newLine.menuItemId &&
        String(l.variant || '') === String(newLine.variant || '') &&
        String(l.size || '') === String(newLine.size || '') &&
        String(l.style || '') === String(newLine.style || '')
    );
    if (existing) {
      const nextQty = Math.min(99, lineQty(existing) + lineQty(newLine));
      existing.quantity = nextQty;
      existing.qty = nextQty;
    } else {
      lines.push({ ...newLine });
    }
  }

  function getTargetLines() {
    if (ui.menuTarget.kind === 'order') {
      return findOrderByNo(ui.menuTarget.orderNo)?.items || [];
    }
    if (ui.menuTarget.kind === 'cart') {
      return ui.cart;
    }
    return [];
  }

  function itemCountInTarget(itemId) {
    return getTargetLines()
      .filter((l) => l.menuItemId === itemId)
      .reduce((s, l) => s + lineQty(l), 0);
  }

  function returningCustomerFor(phone) {
    const key = DATA.phoneKey(phone);
    if (key.length < 10) return null;
    const matches = getOrders()
      .filter((o) => orderTypeKey(o) === 'delivery' && DATA.phoneKey(o.customerPhone) === key)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    if (!matches.length) return null;
    const latest = matches[0];
    return {
      name: latest.customer || '',
      phone: latest.customerPhone || phone,
      address: latest.address || '',
    };
  }

  function showPrinterDialog(callback) {
    const overlay = document.createElement('div');
    overlay.className = 'pos-modal-overlay';
    overlay.style.zIndex = '100';

    const card = document.createElement('div');
    card.className = 'pos-popcard-wrap';

    const printerOptions = [
      { name: 'Default Printer', id: 'default' },
      { name: 'Thermal Printer (80mm)', id: 'thermal-80' },
      { name: 'Thermal Printer (58mm)', id: 'thermal-58' },
      { name: 'POS Printer 1', id: 'pos-1' },
      { name: 'POS Printer 2', id: 'pos-2' },
    ];

    const savedPrinter = localStorage.getItem('pos_selected_printer') || 'default';

    card.innerHTML = `
      <div class="pos-popcard">
        <div style="margin-bottom: 16px;">
          <h3 style="margin: 0 0 4px; font-size: 16px; font-weight: 700;">Select Printer</h3>
          <p style="margin: 0; font-size: 12px; color: var(--pos-muted);">Choose which printer to use for this bill</p>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;">
          ${printerOptions.map(p => `
            <label style="display: flex; align-items: center; padding: 10px 12px; border: 1.5px solid ${p.id === savedPrinter ? 'var(--pos-red)' : 'var(--pos-border)'}; border-radius: 12px; cursor: pointer; background: ${p.id === savedPrinter ? 'var(--pos-red-soft)' : 'transparent'}; transition: all 120ms ease;">
              <input type="radio" name="printer" value="${p.id}" ${p.id === savedPrinter ? 'checked' : ''} style="margin-right: 10px; cursor: pointer;">
              <span style="font-size: 13px; font-weight: 600; color: var(--pos-ink);">${p.name}</span>
            </label>
          `).join('')}
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <button class="pos-secondary-btn" id="printer-cancel" style="margin: 0;">Cancel</button>
          <button class="pos-primary-btn" id="printer-confirm" style="margin: 0;">Print</button>
        </div>
      </div>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    overlay.querySelector('#printer-cancel').onclick = () => {
      overlay.remove();
      callback(null);
    };

    overlay.querySelector('#printer-confirm').onclick = () => {
      const selectedPrinter = overlay.querySelector('input[name="printer"]:checked').value;
      localStorage.setItem('pos_selected_printer', selectedPrinter);
      overlay.remove();
      callback(selectedPrinter);
    };
  }

  function printThermalBill(o) {
    // Close Bill Settings panel if open
    if (window.BillSettings?.closePanel) {
      window.BillSettings.closePanel();
    }

    showPrinterDialog((selectedPrinter) => {
      if (!selectedPrinter) return;

      const w = window.open('', '_blank', 'width=600,height=800');
      if (!w) {
        ctx.toast('Allow pop-ups to print this bill.');
        return;
      }

      // Ensure window is focused for print dialog
      try {
        w.focus();
      } catch (e) {
        // Ignore focus errors
      }
      const no = orderNoOf(o);
      const typeKey = orderTypeKey(o);
      const typeBadge =
        typeKey === 'dinein'
          ? `DINE IN · TABLE ${orderTableNo(o)}`
          : typeKey === 'delivery'
          ? 'DELIVERY'
          : 'TAKEAWAY';
      const dt = new Date(o.createdAt || Date.now()).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
      const rows = (o.items || [])
        .map(
          (l) => `<tr>
            <td>${lineQty(l)}</td>
            <td>${esc(lineDisplayName(l))}${l.sizeLabel ? ` (${esc(l.sizeLabel)})` : ''}</td>
            <td>${Number(lineTotal(l))}</td>
          </tr>`
        )
        .join('');
      const extraCharges = Array.isArray(o.extraCharges) && o.extraCharges.length
        ? o.extraCharges
        : [];
      const extrasTotal = extraCharges.reduce((s, c) => s + Number(c.amount || 0), 0);
      const subtotal = orderSubtotal(o.items);
      const extrasBlock = extraCharges.length
        ? `<div style="border-top:1px dashed #999;padding:6px 0 2px">
            <div style="font-size:9px;color:#666;letter-spacing:.06em;margin-bottom:4px">EXTRAS</div>
            ${extraCharges.map(c => `<div style="display:flex;justify-content:space-between;font-size:11px;padding:2px 0"><span>${esc(c.label)}</span><span>₹${Number(c.amount)}</span></div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#666;padding:2px 0 6px;border-bottom:1px dashed #999">
            <span>Subtotal</span><span>₹${subtotal}</span>
          </div>`
        : '';
      const custBlock =
        typeKey === 'delivery' && (o.customer || o.customerPhone || o.address)
          ? `<div class="cust">
              <div class="k">DELIVER TO</div>
              ${o.customer ? `<div><b>${esc(o.customer)}</b></div>` : ''}
              ${o.customerPhone ? `<div>Ph: ${esc(DATA.formatPhone(o.customerPhone))}</div>` : ''}
              ${o.address ? `<div>${esc(o.address)}</div>` : ''}
            </div>`
          : '';

      const savedSettings = window.BillSettings?.getSettings?.() || {};
      const billTitle = savedSettings.billTitle || DATA.RESTAURANT.billTitle || 'RECEIPT';
      const billSubtitle = savedSettings.billSubtitle || DATA.RESTAURANT.billSubtitle || '';
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>Bill #${no}</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>
        *{box-sizing:border-box;margin:0;padding:0}
        html,body{background:#fff;color:#111}
        body{font:12px/1.45 'Poppins',Arial,sans-serif;width:72mm;margin:10px auto;padding:0 2mm}
        .head{text-align:center;padding-bottom:8px;border-bottom:1px dashed #999}
        .head h1{margin:0;font-size:18px;letter-spacing:.05em;font-weight:700}
        .head p{margin:2px 0 0;font-size:10px;letter-spacing:.08em;color:#555}
        .bill-type{text-align:center;font-size:10px;font-weight:700;letter-spacing:.08em;color:#d92e2e;padding:4px 0;margin-bottom:4px}
        .bill-subtype{text-align:center;font-size:9px;color:#666;letter-spacing:.05em;padding:2px 0 4px}
        .meta{display:flex;justify-content:space-between;align-items:flex-start;padding:8px 0;border-bottom:1px dashed #999}
        .badge{font-size:9px;font-weight:700;padding:2px 6px;border:1px solid #d92e2e;color:#d92e2e;border-radius:4px}
        .cust{padding:8px 0;border-bottom:1px dashed #999;font-size:11px}
        .cust .k{font-size:9px;color:#666;letter-spacing:.06em}
        table{width:100%;border-collapse:collapse;margin:8px 0}
        th{font-size:9px;color:#666;text-align:left;padding-bottom:4px;font-weight:700}
        th:last-child,td:last-child{text-align:right}
        td{padding:4px 0;vertical-align:top;border-bottom:1px solid #f5f5f5}
        .tot{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px dashed #999;border-bottom:1px dashed #999;font-weight:800;font-size:16px}
        .thanks{text-align:center;color:#555;font-size:11px;margin-top:10px}
        @media print{body{margin:0;padding:0;width:72mm}@page{size:72mm auto;margin:2mm 0}}
      </style></head><body>
        <div class="head"><h1>${esc(DATA.RESTAURANT.name)}</h1><p>${esc(DATA.RESTAURANT.sub)}</p></div>
        <div class="bill-type">${esc(billTitle)}</div>
        ${billSubtitle ? `<div class="bill-subtype">GST No: ${esc(billSubtitle)}</div>` : ''}
        <div class="meta"><div><b>Order #${no}</b><div style="font-size:10px;color:#666">${esc(dt)}</div></div><span class="badge">${esc(typeBadge)}</span></div>
        ${custBlock}
        <table><thead><tr><th>QTY</th><th>ITEM</th><th>AMT</th></tr></thead><tbody>${rows}</tbody></table>
        ${extrasBlock}
        <div class="tot"><span>TOTAL</span><span>${money(o.total)}</span></div>
        ${o.paymentMethod ? `<div style="text-align:center;font-size:11px;color:#555;padding:6px 0;border-top:1px dashed #ccc;margin-top:4px">Paid via ${esc(o.paymentMethod)}</div>` : ''}
        <p class="thanks">${esc(DATA.RESTAURANT.footer)}</p>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
          window.onafterprint = function() {
            window.close();
          };
        </script>
      </body></html>`;
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      w.location.href = url;
    });
  }

  function renderSwipeHandle(id, label, full = false) {
    return `<div class="pos-swipe-track ${full ? 'full' : ''}" data-swipe-id="${esc(id)}" data-swipe-label="${esc(label)}">
      <div class="pos-swipe-fill" style="width:0"><span>✓ ${esc(label)}</span></div>
      <div class="pos-swipe-handle" role="button" tabindex="0" aria-label="${esc(label)}" title="Drag left or press Enter">${ICON.cart}</div>
    </div>`;
  }

  function bindSwipeHandles(root, onCommitMap) {
    root.querySelectorAll('.pos-swipe-track').forEach((track) => {
      const id = track.dataset.swipeId;
      const handle = track.querySelector('.pos-swipe-handle');
      const fill = track.querySelector('.pos-swipe-fill');
      const commitFn = onCommitMap[id];
      if (!handle || !fill || !commitFn) return;

      let startX = 0;
      let dragging = false;
      let currentOffset = 0;
      let maxDrag = 200;
      let tw = 0; // captured track width — reliable across reflows
      let committed = false;

      const hw = () => handle.offsetWidth || 56;

      const getTrackWidth = () =>
        track.getBoundingClientRect().width || track.offsetWidth || track.clientWidth || 200;

      const reset = () => {
        committed = false;
        dragging = false;
        currentOffset = 0;
        handle.style.transition = 'transform 220ms cubic-bezier(0.3,0.9,0.3,1)';
        fill.style.transition = 'width 220ms cubic-bezier(0.3,0.9,0.3,1)';
        handle.style.transform = 'translateX(0px)';
        fill.style.width = '0px';
        track.classList.remove('swiped');
      };

      const commit = async () => {
        if (committed) return;
        committed = true;
        dragging = false;
        // Use captured tw; fall back to live measure
        const width = tw || getTrackWidth();
        const handleW = hw();
        handle.style.transition = 'transform 230ms cubic-bezier(0.1,0.9,0.2,1)';
        fill.style.transition = 'width 230ms cubic-bezier(0.1,0.9,0.2,1)';
        // Handle slides to the very left edge
        handle.style.transform = `translateX(-${width - handleW}px)`;
        // Fill covers the entire track width
        fill.style.width = `${width}px`;
        track.classList.add('swiped');
        await new Promise(r => setTimeout(r, 320));
        const ok = await commitFn();
        if (!ok) reset();
      };

      const startDrag = (clientX) => {
        if (committed) return;
        // Capture width now while element is fully laid out
        tw = getTrackWidth();
        maxDrag = Math.max(60, tw - hw());
        dragging = true;
        startX = clientX;
        handle.style.transition = 'none';
        fill.style.transition = 'none';
      };

      const moveDrag = (clientX) => {
        if (!dragging || committed) return;
        const dx = clientX - startX;
        if (dx > 0) {
          currentOffset = Math.min(12, dx * 0.15);
          handle.style.transform = `translateX(${currentOffset}px)`;
          fill.style.width = '0px';
        } else {
          const dist = Math.min(maxDrag, -dx);
          currentOffset = -dist;
          handle.style.transform = `translateX(${dist === 0 ? 0 : -dist}px)`;
          fill.style.width = `${dist + hw()}px`;
          if (dist >= maxDrag) commit(); // dragged all the way — fire instantly
        }
      };

      const endDrag = () => {
        if (!dragging || committed) return;
        dragging = false;
        const ratio = maxDrag > 0 ? Math.max(0, -currentOffset) / maxDrag : 0;
        if (ratio >= 0.38) {
          commit();
        } else if (Math.abs(currentOffset) < 6) {
          // Nudge hint on tap
          handle.style.transition = 'transform 100ms ease';
          handle.style.transform = 'translateX(-14px)';
          setTimeout(reset, 110);
        } else {
          reset();
        }
      };

      handle.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        handle.setPointerCapture(e.pointerId);
        startDrag(e.clientX);
      });
      handle.addEventListener('pointermove', (e) => moveDrag(e.clientX));
      handle.addEventListener('pointerup', endDrag);
      handle.addEventListener('pointercancel', reset);
      // Keyboard activation (Enter / Space) for accessibility
      handle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          commit();
        }
      });
    });
  }

  function showConfirmModal({ title, body, confirmLabel, cancelLabel, onConfirm }) {
    const overlay = document.createElement('div');
    overlay.className = 'pos-modal-overlay';
    overlay.setAttribute('role', 'alertdialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'pos-conf-title');
    overlay.setAttribute('aria-describedby', 'pos-conf-body');
    overlay.innerHTML = `<div class="pos-popcard-wrap">
      <div class="pos-popcard">
        <h3 id="pos-conf-title" style="margin:0 0 6px;font-size:17px">${esc(title)}</h3>
        <p id="pos-conf-body" style="margin:0 0 16px;font-size:13px;color:var(--pos-muted);line-height:1.45">${esc(body)}</p>
        <div style="display:flex;flex-direction:column;gap:8px">
          <button type="button" class="pos-primary-btn" id="pos-conf-yes">${esc(confirmLabel)}</button>
          <button type="button" class="pos-secondary-btn" id="pos-conf-no">${esc(cancelLabel)}</button>
        </div>
      </div>
    </div>`;
    document.body.append(overlay);
    // Focus the cancel button (safer default) so keyboard users can dismiss
    overlay.querySelector('#pos-conf-no').focus();
    const close = () => overlay.remove();
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };
    // Close on Escape
    const escHandler = (e) => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escHandler); } };
    document.addEventListener('keydown', escHandler);
    overlay.querySelector('#pos-conf-no').onclick = () => { document.removeEventListener('keydown', escHandler); close(); };
    overlay.querySelector('#pos-conf-yes').onclick = async () => {
      document.removeEventListener('keydown', escHandler);
      close();
      await onConfirm();
    };
  }

  function confirmCancelOrder(o, afterCancel) {
    const no = orderNoOf(o);
    const st = orderStatusOf(o);
    const tk = orderTypeKey(o);
    const lines = o.items || [];
    if (st === 'active' && lines.length === 0) {
      const state = ctx.getState();
      state.orders = getOrders().filter((x) => x !== o);
      saveState().then(() => {
        if (afterCancel) afterCancel(true);
        else render();
      });
      return;
    }
    let body = "It won't count in today's total.";
    if (st === 'active' && tk === 'dinein') {
      body = `Its place on Table ${orderTableNo(o)} is freed and it is not billed. It won't count in today's total.`;
    } else if (st === 'active') {
      body = `It leaves the active orders and is not ${tk === 'delivery' ? 'delivered' : 'handed over'}. It won't count in today's total.`;
    } else if (st === 'closed') {
      body = `It stays in Closed orders marked Cancelled and won't count in today's total.`;
    }
    if (isOrderPaid(o) && Number(o.total) > 0) {
      body += ` Return ${money(o.total)} to the customer.`;
    }
    showConfirmModal({
      title: `Cancel order #${no}?`,
      body,
      confirmLabel: 'Cancel order',
      cancelLabel: 'Keep order',
      onConfirm: async () => {
        o.posStatus = 'cancelled';
        o.status = 'Cancelled';
        o.closedAt = new Date().toISOString();
        await saveState();
        ui.orderPopupNo = null;
        if (afterCancel) afterCancel(false);
        else render();
      },
    });
  }

  // ---------- Screen 1 & 2: Home ----------
  function renderHome(frame) {
    frame.className = 'pos-frame home-frame';
    const todayStr = new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    });
    const busyCount = busyTablesCount();
    const takeawayCount = activeOrdersOfType('takeaway').length;
    const deliveryCount = activeOrdersOfType('delivery').length;
    const closedCount = closedTodayOrders().filter((o) => orderStatusOf(o) === 'closed').length;
    const cartQty = orderItemCount(ui.cart);
    const cartAmt = orderSubtotal(ui.cart);

    const adminItems = ctx.getAdminMenuItems();

    frame.innerHTML = `
      <header class="pos-home-head">
        <div class="pos-brand-wrap">
          <div class="pos-af-logo">${(ctx.getRestaurantName() || 'AF').split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join('')}</div>
          <div class="pos-brand-text">
            <h1>${esc(ctx.getRestaurantName())}</h1>
            <p>${esc(DATA.RESTAURANT.tagline)} · ${esc(todayStr)}</p>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="pos-icon-btn" id="pos-theme-toggle" aria-label="Toggle theme" title="Toggle theme" style="font-size:18px">☀</button>
          <button type="button" class="pos-icon-btn" id="pos-home-menu-btn" aria-label="Menu" aria-haspopup="menu" aria-expanded="${ui.homeMenuOpen}">${ICON.menu}</button>
        </div>
        ${
          ui.homeMenuOpen
            ? `<div class="pos-menu-backdrop" id="pos-menu-backdrop"></div>
               <div class="pos-home-menu" role="menu">
                 <div class="pos-home-menu-title">Menu</div>
                 ${adminItems.length > 0
                   ? adminItems
                       .map(
                         ([id, icon, label]) =>
                           `<button type="button" class="pos-home-menu-item" data-admin-page="${esc(id)}"><span>${icon}</span><span>${esc(label)}</span></button>`
                       )
                       .join('')
                   : `<button type="button" class="pos-home-menu-item" disabled><span style="opacity:0.5">•</span><span>More features coming soon</span></button>`}
                 <div class="pos-home-menu-sep"></div>
                 <button type="button" class="pos-home-menu-item danger" id="pos-signout-btn"><span>↪</span><span>Sign out</span></button>
               </div>`
            : ''
        }
      </header>

      <div class="pos-home-stack">
        <button type="button" class="pos-mode-card" data-hub="dinein">
          <span class="pos-mode-icon">${ICON.dinein}</span>
          <span class="pos-mode-info"><strong>Dine In</strong><span>${busyCount === 1 ? 'table busy' : 'tables busy'}</span></span>
          <span class="pos-mode-right"><strong class="pos-mode-count ${busyCount ? '' : 'zero'}">${busyCount}</strong><span class="pos-chevron">›</span></span>
        </button>

        <button type="button" class="pos-mode-card" data-hub="takeaway">
          <span class="pos-mode-icon">${ICON.takeaway}</span>
          <span class="pos-mode-info"><strong>Takeaway</strong><span>${takeawayCount === 1 ? 'order waiting' : 'orders waiting'}</span></span>
          <span class="pos-mode-right"><strong class="pos-mode-count ${takeawayCount ? '' : 'zero'}">${takeawayCount}</strong><span class="pos-chevron">›</span></span>
        </button>

        <button type="button" class="pos-mode-card" data-hub="delivery">
          <span class="pos-mode-icon">${ICON.delivery}</span>
          <span class="pos-mode-info"><strong>Delivery</strong><span>${deliveryCount === 1 ? 'order to deliver' : 'orders to deliver'}</span></span>
          <span class="pos-mode-right"><strong class="pos-mode-count ${deliveryCount ? '' : 'zero'}">${deliveryCount}</strong><span class="pos-chevron">›</span></span>
        </button>

        <button type="button" class="pos-new-order-btn" id="pos-new-order-hero">
          <span class="pos-new-order-plus">+</span>
          <span class="pos-new-order-title">NEW ORDER</span>
          <span class="pos-new-order-sub">Dine In, Takeaway or Delivery</span>
        </button>

        ${
          cartQty > 0
            ? `<button type="button" class="pos-continue-btn" id="pos-continue-cart">
                <span>Continue ${ui.cartType === 'delivery' ? 'Delivery' : 'Takeaway'} (${cartQty} ${cartQty === 1 ? 'item' : 'items'})</span>
                <span>${money(cartAmt)} ›</span>
              </button>`
            : ''
        }

        <button type="button" class="pos-mode-card" id="pos-open-closed">
          <span class="pos-mode-icon">${ICON.closed}</span>
          <span class="pos-mode-info"><strong>Closed<br>orders</strong></span>
          <span class="pos-mode-right"><strong class="pos-mode-count ${closedCount ? '' : 'zero'}">${closedCount}</strong><span class="pos-chevron">›</span></span>
        </button>
      </div>
    `;

    const themeToggleBtn = frame.querySelector('#pos-theme-toggle');
    if (themeToggleBtn) {
      const updateThemeBtn = () => {
        const isDark = document.documentElement.dataset.theme === 'dark';
        themeToggleBtn.textContent = isDark ? '☾' : '☀';
        themeToggleBtn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
      };
      updateThemeBtn();
      themeToggleBtn.onclick = () => {
        const isDark = document.documentElement.dataset.theme === 'dark';
        const newMode = isDark ? 'light' : 'dark';
        document.documentElement.dataset.theme = newMode;
        localStorage.setItem('al-farooq-theme', newMode);
        updateThemeBtn();
      };
    }
    frame.querySelector('#pos-home-menu-btn').onclick = () => {
      ui.homeMenuOpen = !ui.homeMenuOpen;
      render();
    };
    const backdrop = frame.querySelector('#pos-menu-backdrop');
    if (backdrop) backdrop.onclick = () => { ui.homeMenuOpen = false; render(); };
    frame.querySelectorAll('[data-admin-page]').forEach((b) => {
      b.onclick = () => {
        ui.homeMenuOpen = false;
        ctx.openAdminPage(b.dataset.adminPage);
      };
    });
    const signoutBtn = frame.querySelector('#pos-signout-btn');
    if (signoutBtn) signoutBtn.onclick = () => ctx.logout();

    frame.querySelectorAll('[data-hub]').forEach((b) => {
      b.onclick = () => navigate('orders', { hubTab: b.dataset.hub });
    });
    frame.querySelector('#pos-new-order-hero').onclick = () => {
      ui.chooserOpen = true;
      render();
    };
    const contBtn = frame.querySelector('#pos-continue-cart');
    if (contBtn) contBtn.onclick = () => navigate('cart');
    frame.querySelector('#pos-open-closed').onclick = () => navigate('closed');
  }

  function renderChooserModal() {
    if (!ui.chooserOpen) return '';
    return `<div class="pos-modal-overlay" id="pos-chooser-overlay" role="dialog" aria-modal="true" aria-label="New order">
      <div class="pos-popcard-wrap">
        <div class="pos-popcard">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:700">New order</h3>
              <p style="margin:2px 0 0;font-size:12.5px;color:var(--pos-muted)">Dine In, Takeaway or Delivery?</p>
            </div>
            <button type="button" class="pos-icon-btn" id="pos-chooser-close" aria-label="Close" style="width:36px;height:36px">✕</button>
          </div>
          <div class="pos-chooser-grid">
            <button type="button" class="pos-chooser-opt" data-choose="dinein">
              <span class="pos-mode-icon">${ICON.dinein}</span>
              <strong>Dine In</strong>
              <span>Pick a table</span>
            </button>
            <button type="button" class="pos-chooser-opt" data-choose="takeaway">
              <span class="pos-mode-icon">${ICON.takeaway}</span>
              <strong>Takeaway</strong>
              <span>Go to menu</span>
            </button>
            <button type="button" class="pos-chooser-opt" data-choose="delivery">
              <span class="pos-mode-icon">${ICON.delivery}</span>
              <strong>Delivery</strong>
              <span>Go to menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>`;
  }

  // ---------- Screen 4, 9, 13: Orders Hub ----------
  function renderOrdersHub(frame) {
    const dineBusy = busyTablesCount();
    const takeCount = activeOrdersOfType('takeaway').length;
    const delivCount = activeOrdersOfType('delivery').length;

    let body = '';
    if (ui.hubTab === 'dinein') {
      const areaTables = DATA.TABLES.filter((t) => t.area === ui.tableArea);
      const areaBusy = busyTablesCount(ui.tableArea);
      const nonAcBusy = busyTablesCount('non-ac');
      const acBusy = busyTablesCount('ac');

      body = `
        <div class="pos-area-header">
          <strong>${ui.tableArea === 'non-ac' ? 'Non-AC' : 'AC'}</strong>
          <span>${areaTables.length} tables · ${areaBusy} busy</span>
        </div>
        <div class="pos-table-grid">
          ${areaTables
            .map((t) => {
              const orders = tableOrders(t.no);
              if (!orders.length) {
                return `<button type="button" class="pos-table-card free" data-table-tap="${t.no}">
                  <div>
                    <div class="pos-table-kicker">TABLE</div>
                    <div class="pos-table-no">${t.no}</div>
                  </div>
                  <div class="pos-table-free-label">+ Free</div>
                </button>`;
              }
              const total = orders.reduce((s, o) => s + Number(o.total || 0), 0);
              const items = orders.reduce((s, o) => s + orderItemCount(o.items), 0);
              const oldest = orders.reduce((m, o) => {
                const c = new Date(o.createdAt || Date.now()).getTime();
                return c < m ? c : m;
              }, Infinity);
              return `<button type="button" class="pos-table-card busy" data-table-tap="${t.no}">
                <div class="pos-table-top">
                  <div>
                    <div class="pos-table-kicker">TABLE</div>
                    <div class="pos-table-no">${t.no}</div>
                  </div>
                  <div class="pos-table-badge">
                    <strong>${orders.length}</strong>
                    <span>${orders.length >= DATA.MAX_ORDERS_PER_TABLE ? 'FULL' : 'ORDERS'}</span>
                  </div>
                </div>
                <div class="pos-table-meta">
                  <strong>${money(total)}</strong>
                  <span>${items} ${items === 1 ? 'item' : 'items'} · ${formatElapsed(oldest)}</span>
                </div>
              </button>`;
            })
            .join('')}
        </div>
        <div class="pos-area-switch-wrap">
          <div class="pos-area-switch">
            <button type="button" class="pos-area-btn ${ui.tableArea === 'non-ac' ? 'active' : ''}" data-area="non-ac">
              <span>Non-AC</span><span class="pos-area-pill">${nonAcBusy}</span>
            </button>
            <button type="button" class="pos-area-btn ${ui.tableArea === 'ac' ? 'active' : ''}" data-area="ac">
              <span>AC</span><span class="pos-area-pill">${acBusy}</span>
            </button>
          </div>
        </div>
      `;
    } else {
      const isDeliv = ui.hubTab === 'delivery';
      const list = activeOrdersOfType(ui.hubTab);
      body = `
        <div class="pos-page-pad">
          <p style="margin:0;font-size:12px;color:var(--pos-muted)">
            Tap an order to see its dishes. Drag the cart left when it is ${isDeliv ? 'delivered' : 'handed over'}.
          </p>
          ${
            list.length
              ? list
                  .map((o) => {
                    const no = orderNoOf(o);
                    const count = orderItemCount(o.items);
                    const paid = isOrderPaid(o);
                    const hasCustomer = Boolean(o.customerPhone || o.customer || o.address);
                    return `<div class="pos-active-row" data-order-row="${no}">
                      <div class="pos-active-row-main" data-open-popup="${no}">
                        <div class="pos-active-row-top">
                          <span class="pos-active-no">#${no}</span>
                          <span class="pos-active-summary">${count} ${count === 1 ? 'item' : 'items'} · ${money(o.total)}</span>
                        </div>
                        ${
                          isDeliv
                            ? hasCustomer
                              ? `<div class="pos-active-meta">${esc(o.customer || 'Customer')}${o.customerPhone ? ' · ' + esc(DATA.formatPhone(o.customerPhone)) : ''}</div>
                                 ${o.address ? `<div class="pos-active-meta">${esc(o.address)}</div>` : ''}`
                              : `<div class="pos-active-meta" style="color:var(--pos-red)">Missing customer details</div>`
                            : ''
                        }
                        <div class="pos-active-meta">${formatClock(o.createdAt)} · ${formatElapsed(o.createdAt)}</div>
                      </div>
                      <button type="button" class="pos-paid-chip ${paid ? 'paid' : 'unpaid'}" data-toggle-paid="${no}">${paid ? 'P' : 'NP'}</button>
                      ${renderSwipeHandle(`complete-${no}`, isDeliv ? 'Delivered' : 'Complete order')}
                    </div>`;
                  })
                  .join('')
              : `<div class="pos-empty"><strong>No ${isDeliv ? 'deliveries' : 'takeaway orders'} waiting</strong><br>Tap + New order below to start one.</div>`
          }
        </div>
        <div class="pos-footer-bar">
          <div class="pos-footer-split">
            <button type="button" class="pos-secondary-btn" id="pos-hub-closed">Closed orders</button>
            <button type="button" class="pos-primary-btn" id="pos-hub-new">+ New order</button>
          </div>
        </div>
      `;
    }

    frame.innerHTML = `
      <header class="pos-hub-tabs">
        <button type="button" class="pos-hub-home" id="pos-hub-home-btn" aria-label="Home">${ICON.home}</button>
        <button type="button" class="pos-hub-tab ${ui.hubTab === 'dinein' ? 'active' : ''}" data-hub-tab="dinein">
          <strong>Dine In</strong><span>${dineBusy} active</span>
        </button>
        <button type="button" class="pos-hub-tab ${ui.hubTab === 'takeaway' ? 'active' : ''}" data-hub-tab="takeaway">
          <strong>Take Away</strong><span>${takeCount} active</span>
        </button>
        <button type="button" class="pos-hub-tab ${ui.hubTab === 'delivery' ? 'active' : ''}" data-hub-tab="delivery">
          <strong>Delivery</strong><span>${delivCount} active</span>
        </button>
      </header>
      ${body}
    `;

    frame.querySelector('#pos-hub-home-btn').onclick = goHome;
    frame.querySelectorAll('[data-hub-tab]').forEach((b) => {
      b.onclick = () => {
        ui.hubTab = b.dataset.hubTab;
        render();
      };
    });

    if (ui.hubTab === 'dinein') {
      frame.querySelectorAll('[data-area]').forEach((b) => {
        b.onclick = () => {
          ui.tableArea = b.dataset.area;
          render();
        };
      });
      frame.querySelectorAll('[data-table-tap]').forEach((b) => {
        b.onclick = () => {
          const tNo = Number(b.dataset.tableTap);
          const orders = tableOrders(tNo);
          if (!orders.length) {
            navigate('menu', { menuTarget: { kind: 'table', tableNo: tNo } });
          } else if (orders.length === 1) {
            navigate('dine', { orderNo: orderNoOf(orders[0]) });
          } else {
            navigate('table', { tableNo: tNo });
          }
        };
      });
    } else {
      frame.querySelectorAll('[data-open-popup]').forEach((el) => {
        el.onclick = () => {
          ui.orderPopupNo = Number(el.dataset.openPopup);
          render();
        };
      });
      frame.querySelectorAll('[data-toggle-paid]').forEach((b) => {
        b.onclick = async () => {
          const o = findOrderByNo(b.dataset.togglePaid);
          if (!o) return;
          const next = !isOrderPaid(o);
          o.paid = next;
          o.payment = next ? 'Paid' : 'Pending';
          o.amountPaid = next ? Number(o.total || 0) : 0;
          await saveState();
          render();
        };
      });
      const swipeMap = {};
      activeOrdersOfType(ui.hubTab).forEach((o) => {
        const no = orderNoOf(o);
        swipeMap[`complete-${no}`] = async () => {
          if (!isOrderPaid(o)) {
            return new Promise((resolve) => {
              showConfirmModal({
                title: `Order #${no} is not paid`,
                body: `Mark it paid when ${ui.hubTab === 'delivery' ? 'delivered' : 'handed over'}. You can reopen it from Closed orders.`,
                confirmLabel: 'Mark as paid and close',
                cancelLabel: 'Not yet',
                onConfirm: async () => {
                  o.paid = true;
                  o.payment = 'Paid';
                  o.amountPaid = Number(o.total || 0);
                  o.posStatus = 'closed';
                  o.status = ui.hubTab === 'delivery' ? 'Delivered' : 'Served';
                  o.closedAt = new Date().toISOString();
                  await saveState();
                  render();
                  resolve(true);
                },
              });
              // If user dismisses via Not yet or backdrop
              setTimeout(() => resolve(false), 50);
            });
          }
          o.posStatus = 'closed';
          o.status = ui.hubTab === 'delivery' ? 'Delivered' : 'Served';
          o.closedAt = new Date().toISOString();
          await saveState();
          render();
          return true;
        };
      });
      bindSwipeHandles(frame, swipeMap);

      frame.querySelector('#pos-hub-closed').onclick = () => navigate('closed');
      frame.querySelector('#pos-hub-new').onclick = () => {
        ui.cart = [];
        ui.cartType = ui.hubTab;
        ui.cartCustomer = { name: '', phone: '', address: '' };
        navigate('menu', { menuTarget: { kind: 'cart' } });
      };
    }
  }

  // ---------- Screen 5: Shared Table List ----------
  function renderSharedTable(frame) {
    const tNo = ui.tableNo;
    const orders = tableOrders(tNo);
    const total = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const nextSeat = freeSeat(tNo);

    frame.innerHTML = `
      <header class="pos-topbar">
        <button type="button" class="pos-icon-btn" id="pos-back-btn" aria-label="Go back">${ICON.back}</button>
        <div class="pos-topbar-title">
          <h2>Table ${tNo}</h2>
          <p>${tableAreaLabel(tNo)} · ${orders.length} orders · ${money(total)}</p>
        </div>
        <button type="button" class="pos-icon-btn" id="pos-home-btn">${ICON.home}</button>
      </header>
      <div class="pos-page-pad">
        ${orders
          .map((o) => {
            const no = orderNoOf(o);
            const seat = Number(o.seat) || 1;
            const cnt = orderItemCount(o.items);
            return `<div class="pos-active-row" data-open-dine="${no}" style="cursor:pointer">
              <div style="min-width:54px;padding:6px 8px;border-radius:12px;background:var(--pos-red-soft);color:var(--pos-red);text-align:center">
                <div style="font-size:9px;font-weight:700;letter-spacing:.05em">ORDER</div>
                <div style="font-size:18px;font-weight:800;line-height:1">${seat}</div>
              </div>
              <div class="pos-active-row-main">
                <div style="font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(orderLinesSummary(o))}</div>
                <div class="pos-active-meta">#${no} · ${cnt} ${cnt === 1 ? 'item' : 'items'} · ${formatElapsed(o.createdAt)}</div>
              </div>
              <div style="font-size:16px;font-weight:800">${money(o.total)} <span class="pos-chevron">›</span></div>
            </div>`;
          })
          .join('')}
      </div>
      ${
        nextSeat
          ? `<div class="pos-footer-bar">
              <button type="button" class="pos-secondary-btn" id="pos-share-add" style="color:var(--pos-red);border-color:#f5b8b8">
                ${ICON.share}<span>Share table · add Order ${nextSeat}</span>
              </button>
            </div>`
          : `<div class="pos-footer-bar" style="text-align:center;font-size:12px;color:var(--pos-muted)">Table is full (${DATA.MAX_ORDERS_PER_TABLE} orders sharing).</div>`
      }
    `;

    frame.querySelector('#pos-back-btn').onclick = goBack;
    frame.querySelector('#pos-home-btn').onclick = goHome;
    frame.querySelectorAll('[data-open-dine]').forEach((el) => {
      el.onclick = () => navigate('dine', { orderNo: Number(el.dataset.openDine) });
    });
    const shareBtn = frame.querySelector('#pos-share-add');
    if (shareBtn) {
      shareBtn.onclick = () => navigate('menu', { menuTarget: { kind: 'table', tableNo: tNo } });
    }
  }

  // ---------- Screen 6: Dine-in Order ----------
  function renderDineOrder(frame) {
    const o = findOrderByNo(ui.orderNo);
    if (!o) {
      navigate('orders', { hubTab: 'dinein' }, false);
      return;
    }
    const no = orderNoOf(o);
    const tNo = orderTableNo(o);
    const seat = Number(o.seat) || 1;
    const shared = tableOrders(tNo);
    const nextSeat = freeSeat(tNo);
    const lines = o.items || [];
    const total = orderSubtotal(lines);
    const count = orderItemCount(lines);

    frame.innerHTML = `
      <header class="pos-topbar">
        <button type="button" class="pos-icon-btn" id="pos-back-btn" aria-label="Go back">${ICON.back}</button>
        <div class="pos-topbar-title">
          <h2>Dine In</h2>
          <p>${tableAreaLabel(tNo)} · ${formatElapsed(o.createdAt)} · ${formatClock(o.createdAt)}</p>
        </div>
        ${shared.length >= 2 ? `<button type="button" class="pos-pill-btn" id="pos-all-orders">All orders</button>` : ''}
        <button type="button" class="pos-icon-btn" id="pos-home-btn">${ICON.home}</button>
      </header>
      <div class="pos-page-pad">
        ${
          lines.length
            ? `<div>
                <div class="pos-card">
                  <div class="pos-order-head">
                    <div>
                      <h3 style="margin:0;font-size:20px;font-weight:800">Table ${tNo}</h3>
                      <div style="font-size:12px;color:var(--pos-muted)">Order ${seat} · #${no}</div>
                    </div>
                    ${renderSwipeHandle(`checkout-${no}`, `Check out · ${money(total)}`, true)}
                  </div>
                  <p style="margin:8px 0 4px;font-size:11.5px;color:var(--pos-muted)">Swipe the cart icon to the left to check out.</p>
                  <div>
                    ${lines
                      .map((l, idx) => {
                        const q = lineQty(l);
                        const mark =
                          l.diet === 'Veg' ? 'Veg' : l.diet === 'Egg' ? 'Egg' : 'Non-Veg';
                        return `<div class="pos-dish-line">
                          <div class="pos-dish-line-left">
                            <div class="pos-dish-line-title">${DATA.foodMarkSvg(mark)}<span>${esc(lineDisplayName(l))}</span></div>
                            <div class="pos-dish-line-sub">${esc(lineSubLabel(l))}</div>
                          </div>
                          <div class="pos-stepper">
                            <button type="button" class="pos-step-btn ${q === 1 ? 'bin' : ''}" data-qty-delta="-1" data-line-idx="${idx}">${q === 1 ? ICON.trash : '−'}</button>
                            <span class="pos-step-val">${q}</span>
                            <button type="button" class="pos-step-btn plus" data-qty-delta="1" data-line-idx="${idx}">+</button>
                          </div>
                          <div class="pos-dish-line-amt">${money(lineTotal(l))}</div>
                        </div>`;
                      })
                      .join('')}
                  </div>
                </div>
                <div class="pos-popcard-below">
                  <button type="button" class="pos-hanging-cancel" id="pos-dine-cancel">Cancel order</button>
                </div>
              </div>`
            : `<div class="pos-card" style="text-align:center;padding:28px 18px">
                <h3 style="margin:0 0 4px;font-size:16px">No dishes on this order</h3>
                <p style="margin:0 0 16px;font-size:12.5px;color:var(--pos-muted)">Add dishes, or cancel the order to free this seat.</p>
                <div style="display:flex;flex-direction:column;gap:8px">
                  <button type="button" class="pos-primary-btn" id="pos-empty-add">Add dishes</button>
                  <button type="button" class="pos-secondary-btn" id="pos-dine-cancel">Cancel order</button>
                </div>
              </div>`
        }
      </div>
      <div class="pos-footer-bar">
        ${lines.length ? `<button type="button" class="pos-secondary-btn" id="pos-add-more">+ Add more</button>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:13px;color:var(--pos-muted)">Total · ${count} ${count === 1 ? 'item' : 'items'}</span>
          <strong style="font-size:22px;font-weight:800">${money(total)}</strong>
        </div>
        ${
          nextSeat
            ? `<button type="button" class="pos-secondary-btn" id="pos-share-add" style="color:var(--pos-red);border-color:#f5b8b8">
                ${ICON.share}<span>Share table · add Order ${nextSeat}</span>
              </button>`
            : ''
        }
      </div>
    `;

    frame.querySelector('#pos-back-btn').onclick = () => {
      if (shared.length >= 2) navigate('table', { tableNo: tNo }, false);
      else navigate('orders', { hubTab: 'dinein', tableArea: tableAreaOf(tNo) }, false);
    };
    frame.querySelector('#pos-home-btn').onclick = goHome;
    const allBtn = frame.querySelector('#pos-all-orders');
    if (allBtn) allBtn.onclick = () => navigate('table', { tableNo: tNo });

    frame.querySelectorAll('[data-qty-delta]').forEach((b) => {
      b.onclick = async () => {
        const idx = Number(b.dataset.lineIdx);
        const delta = Number(b.dataset.qtyDelta);
        const line = o.items[idx];
        if (!line) return;
        const next = Math.min(99, lineQty(line) + delta);
        if (next <= 0) o.items.splice(idx, 1);
        else {
          line.quantity = next;
          line.qty = next;
        }
        recalcOrderTotals(o);
        await saveState();
        render();
      };
    });

    const addBtn = frame.querySelector('#pos-add-more') || frame.querySelector('#pos-empty-add');
    if (addBtn) {
      addBtn.onclick = () => navigate('menu', { menuTarget: { kind: 'order', orderNo: no } });
    }
    const shareBtn = frame.querySelector('#pos-share-add');
    if (shareBtn) {
      shareBtn.onclick = () => navigate('menu', { menuTarget: { kind: 'table', tableNo: tNo } });
    }
    frame.querySelector('#pos-dine-cancel').onclick = () =>
      confirmCancelOrder(o, () => {
        const rem = tableOrders(tNo);
        if (rem.length >= 2) navigate('table', { tableNo: tNo }, false);
        else if (rem.length === 1) navigate('dine', { orderNo: orderNoOf(rem[0]) }, false);
        else navigate('orders', { hubTab: 'dinein', tableArea: tableAreaOf(tNo) }, false);
      });

    if (lines.length) {
      bindSwipeHandles(frame, {
        [`checkout-${no}`]: async () => {
          navigate('bill', { orderNo: no, billFresh: false });
          return true;
        },
      });
    }
  }

  // ---------- Screen 7: Menu ----------
  function renderMenu(frame) {
    const items = getMenu();
    const cats = [...new Set([...DATA.CATEGORY_ORDER, ...items.map((m) => m.category).filter(Boolean)])].filter(
      (c) => items.some((m) => m.category === c)
    );
    if (!cats.includes(ui.activeCategory) && cats.length) ui.activeCategory = cats[0];

    let title = 'Menu';
    let subtitle = '';
    let headIcon = ICON.takeaway;
    let showCustomerBtn = false;

    if (ui.menuTarget.kind === 'order') {
      const o = findOrderByNo(ui.menuTarget.orderNo);
      const tNo = o ? orderTableNo(o) : 1;
      title = `Table ${tNo}`;
      subtitle = `${tableAreaLabel(tNo)} · Order ${o?.seat || 1} · #${orderNoOf(o)}`;
      headIcon = ICON.dinein;
    } else if (ui.menuTarget.kind === 'table') {
      const tNo = ui.menuTarget.tableNo;
      const seat = freeSeat(tNo) || 1;
      title = `Table ${tNo}`;
      subtitle = `${tableAreaLabel(tNo)} · New order${seat > 1 ? ` · Order ${seat}` : ''}`;
      headIcon = ICON.dinein;
    } else {
      const no = nextOrderNumber();
      if (ui.cartType === 'delivery') {
        title = 'Delivery';
        subtitle = `New order #${no}`;
        headIcon = ICON.delivery;
        showCustomerBtn = true;
      } else {
        title = 'Takeaway';
        subtitle = `New order #${no}`;
        headIcon = ICON.takeaway;
      }
    }

    const lines = getTargetLines();
    const cartCount = orderItemCount(lines);
    const cartTotal = orderSubtotal(lines);

    frame.innerHTML = `
      <header class="pos-topbar">
        <button type="button" class="pos-icon-btn" id="pos-back-btn" aria-label="Go back">${ICON.back}</button>
        <span class="pos-mode-icon" style="width:36px;height:36px;border-radius:10px">${headIcon}</span>
        <div class="pos-topbar-title">
          <h2>${esc(title)}</h2>
          <p>${esc(subtitle)}</p>
        </div>
        ${showCustomerBtn ? `<button type="button" class="pos-pill-btn" id="pos-menu-cust">Customer</button>` : ''}
        <button type="button" class="pos-icon-btn" id="pos-home-btn">${ICON.home}</button>
      </header>
      <div class="pos-menu-screen">
        <div class="pos-menu-body">
          <nav class="pos-cat-rail" id="pos-cat-rail">
            ${cats
              .map(
                (c) => `<button type="button" class="pos-cat-btn ${ui.activeCategory === c ? 'active' : ''}" data-cat="${esc(c)}">
                  ${DATA.categoryIconSvg(c)}
                  <span>${esc(c)}</span>
                </button>`
              )
              .join('')}
          </nav>
          <div class="pos-menu-list" id="pos-menu-list">
            ${cats
              .map((c) => {
                const secItems = items.filter((m) => m.category === c);
                return `<section data-sec-cat="${esc(c)}">
                  <div class="pos-menu-sec-head">
                    <h3>${esc(c)}</h3>
                    <span>${secItems.length} ${secItems.length === 1 ? 'item' : 'items'}</span>
                  </div>
                  ${secItems
                    .map((m) => {
                      const qty = itemCountInTarget(m.id);
                      const variants = Array.isArray(m.variants) && m.variants.length ? m.variants : [];
                      const marks = variants.length
                        ? [...new Set(variants.map((v) => v.diet))].map((d) => DATA.foodMarkSvg(d)).join('')
                        : DATA.foodMarkSvg(m.diet || 'Veg');
                      const area = targetArea();
                      const allPrices = variants.length
                        ? variants.flatMap((v) => { const p = variantPrices(v, area); return [p.half, p.full, p.price]; }).filter((p) => p != null).map(Number)
                        : [m.prices?.half, m.prices?.full, m.price].filter((p) => p != null).map(Number);
                      const minPrice = allPrices.length ? Math.min(...allPrices) : 0;
                      const hasMultiple =
                        variants.length > 1 ||
                        (variants[0] && variants[0].half != null && variants[0].full != null) ||
                        (m.prices && m.prices.half != null && m.prices.full != null);

                      return `<div class="pos-item-card" data-open-dish="${esc(m.id)}">
                        <div class="pos-item-art">
                          ${m.image ? `<img src="${esc(m.image)}" alt="">` : DATA.plateArtSvg(m.category)}
                          ${qty > 0 ? `<span class="pos-item-qty-badge">${qty}</span>` : ''}
                        </div>
                        <div class="pos-item-info">
                          <strong>${esc(m.name)}</strong>
                          <div class="pos-item-marks">${marks}</div>
                          <div class="pos-item-price">${hasMultiple ? '<small>from </small>' : ''}${money(minPrice)}</div>
                        </div>
                        <button type="button" class="pos-add-circle" aria-label="Add ${esc(m.name)}">+</button>
                      </div>`;
                    })
                    .join('')}
                </section>`;
              })
              .join('')}
          </div>
        </div>
        <aside class="pos-desktop-cart" id="pos-desktop-cart">
          <div class="pos-desktop-cart-head">
            <h3>Current order</h3>
            <span>${cartCount} ${cartCount === 1 ? 'item' : 'items'}</span>
          </div>
          <div class="pos-desktop-cart-lines" id="pos-desktop-cart-lines">
            ${
              lines.length
                ? lines
                    .map((l, idx) => {
                      const q = lineQty(l);
                      const mark = l.diet === 'Veg' ? 'Veg' : l.diet === 'Egg' ? 'Egg' : 'Non-Veg';
                      return `<div class="pos-dish-line">
                        <div class="pos-dish-line-left">
                          <div class="pos-dish-line-title">${DATA.foodMarkSvg(mark)}<span>${esc(lineDisplayName(l))}</span></div>
                          <div class="pos-dish-line-sub">${esc(lineSubLabel(l))}</div>
                        </div>
                        <div class="pos-stepper">
                          <button type="button" class="pos-step-btn ${q === 1 ? 'bin' : ''}" data-desk-cart-delta="-1" data-desk-cart-idx="${idx}">${q === 1 ? ICON.trash : '−'}</button>
                          <span class="pos-step-val">${q}</span>
                          <button type="button" class="pos-step-btn plus" data-desk-cart-delta="1" data-desk-cart-idx="${idx}">+</button>
                        </div>
                        <div class="pos-dish-line-amt">${money(lineTotal(l))}</div>
                      </div>`;
                    })
                    .join('')
                : '<div class="pos-empty">Tap a dish to add it to this order.</div>'
            }
          </div>
          <div class="pos-desktop-cart-foot">
            <div class="pos-desktop-cart-total">
              <span>Total</span>
              <strong>${money(cartTotal)}</strong>
            </div>
            <button type="button" class="pos-primary-btn" id="pos-desktop-cart-done" ${lines.length ? '' : 'disabled'}>Done · View order ›</button>
          </div>
        </aside>
      </div>
      ${
        cartCount > 0
          ? `<div class="pos-cart-bar-wrap">
              <button type="button" class="pos-cart-bar" id="pos-view-order">
                <div class="pos-cart-bar-left">
                  <span class="pos-cart-bar-count">${cartCount}</span>
                  <div class="pos-cart-bar-totals">
                    <small>${cartCount} ${cartCount === 1 ? 'item' : 'items'}</small>
                    <strong>${money(cartTotal)}</strong>
                  </div>
                </div>
                <span class="pos-cart-bar-cta">View order ›</span>
              </button>
            </div>`
          : ''
      }
    `;

    frame.querySelector('#pos-back-btn').onclick = goBack;
    frame.querySelector('#pos-home-btn').onclick = goHome;
    const custBtn = frame.querySelector('#pos-menu-cust');
    if (custBtn) custBtn.onclick = () => navigate('customer', { customerMode: { next: null, orderNo: null } });

    const listEl = frame.querySelector('#pos-menu-list');
    const menuBody = frame.querySelector('.pos-menu-body');
    const topbar = frame.querySelector('.pos-topbar');

    function scrollRailTo(btn) {
      const rail = frame.querySelector('#pos-cat-rail');
      if (!rail || !btn) return;
      const target = btn.offsetTop - rail.clientHeight / 2 + btn.offsetHeight / 2;
      rail.scrollTop = target;
    }

    frame.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.onclick = () => {
        ui.activeCategory = btn.dataset.cat;
        frame.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x === btn));
        const sec = listEl.querySelector(`[data-sec-cat="${CSS.escape(btn.dataset.cat)}"]`);
        if (sec) sec.scrollIntoView({ behavior: 'auto', block: 'start' });
        scrollRailTo(btn);
      };
    });

    listEl.addEventListener('scroll', () => {
      const top = listEl.getBoundingClientRect().top + 40;
      let current = cats[0];
      listEl.querySelectorAll('[data-sec-cat]').forEach((sec) => {
        if (sec.getBoundingClientRect().top <= top) current = sec.dataset.secCat;
      });
      if (current && current !== ui.activeCategory) {
        ui.activeCategory = current;
        frame.querySelectorAll('[data-cat]').forEach((x) => {
          const isActive = x.dataset.cat === current;
          x.classList.toggle('active', isActive);
          if (isActive) scrollRailTo(x);
        });
      }
    }, { passive: true });

    frame.querySelectorAll('[data-open-dish]').forEach((card) => {
      card.onclick = () => {
        const m = items.find((x) => x.id === card.dataset.openDish);
        if (!m) return;
        const variants = Array.isArray(m.variants) && m.variants.length ? m.variants : [{ key: 'regular', label: '', diet: m.diet || 'Veg', price: m.price }];
        const v0 = variants[0];
        const defaultSize = v0.half != null ? 'half' : v0.full != null ? 'full' : 'regular';
        ui.dishModal = { item: m, variantKey: v0.key, size: defaultSize, style: 'dry', qty: 1 };
        render();
      };
    });

    const goToOrderOverview = () => {
      if (ui.menuTarget.kind === 'order') {
        navigate('dine', { orderNo: ui.menuTarget.orderNo }, false);
      } else {
        navigate('cart');
      }
    };

    const viewBtn = frame.querySelector('#pos-view-order');
    if (viewBtn) viewBtn.onclick = goToOrderOverview;

    const doneBtn = frame.querySelector('#pos-desktop-cart-done');
    if (doneBtn) doneBtn.onclick = goToOrderOverview;

    frame.querySelectorAll('[data-desk-cart-delta]').forEach((b) => {
      b.onclick = async () => {
        const idx = Number(b.dataset.deskCartIdx);
        const delta = Number(b.dataset.deskCartDelta);
        const targetLines = getTargetLines();
        const line = targetLines[idx];
        if (!line) return;
        const next = Math.min(99, lineQty(line) + delta);
        if (next <= 0) targetLines.splice(idx, 1);
        else {
          line.quantity = next;
          line.qty = next;
        }
        if (ui.menuTarget.kind === 'order') {
          const o = findOrderByNo(ui.menuTarget.orderNo);
          if (o) {
            recalcOrderTotals(o);
            await saveState();
          }
        }
        render();
      };
    });
  }

  // ---------- Screen 8: Dish Pop-up ----------
  function renderDishModal() {
    if (!ui.dishModal) return '';
    const { item, variantKey, size, style, qty } = ui.dishModal;
    const variants = Array.isArray(item.variants) && item.variants.length ? item.variants : [{ key: 'regular', label: '', diet: item.diet || 'Veg', price: item.price }];
    const variant = variants.find((v) => v.key === variantKey) || variants[0];
    const showTypes = variants.some((v) => v.label) && !item.hideVariantSelector;
    const area = targetArea();
    const vp = variantPrices(variant, area);
    const hasHalf = vp.half != null;
    const hasFull = vp.full != null;
    const showSizes = hasHalf || hasFull;
    const activeSize = showSizes ? (size === 'half' && hasHalf ? 'half' : hasFull ? 'full' : 'half') : 'regular';
    const unitPrice =
      activeSize === 'half'
        ? Number(vp.half)
        : activeSize === 'full'
        ? Number(vp.full)
        : Number(vp.price ?? item.price ?? 0);

    const displayTitle =
      variant.label && !item.hideVariantSelector && !String(item.name || '').toLowerCase().includes(variant.label.toLowerCase())
        ? `${variant.label} ${item.name}`
        : item.name;
    const actionText = ui.menuTarget.kind === 'cart' ? 'Add to order' : 'Add to table';

    return `<div class="pos-modal-overlay sheet" id="pos-dish-overlay" role="dialog" aria-modal="true" aria-label="Add item">
      <div class="pos-sheet-card">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0 12px 0;border-bottom:1px solid var(--pos-border)">
          <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0">
            ${item.priceTitle ? '' : DATA.foodMarkSvg(variant.diet || 'Veg')}
            <h3 style="margin:0;font-size:18px;font-weight:700;overflow-wrap:break-word">${esc(displayTitle)}</h3>
          </div>
          <button type="button" class="pos-dish-close" id="pos-dish-close" aria-label="Close" style="flex-shrink:0;margin-left:12px;border:1px solid #ddd;background:#f5f5f5;font-size:24px;cursor:pointer;color:#333;line-height:1;padding:0;width:36px;height:36px;border-radius:6px;display:flex;align-items:center;justify-content:center;transition:all 0.2s" onmouseover="this.style.background='#eee';this.style.borderColor='#999'" onmouseout="this.style.background='#f5f5f5';this.style.borderColor='#ddd'">✕</button>
        </div>
        ${
          showTypes
            ? `<div class="pos-opt-label">TYPE</div>
               <div class="pos-pill-row">
                 ${variants
                   .map(
                     (v) => `<button type="button" class="pos-choice-pill ${v.key === variant.key ? 'active' : ''}" data-pick-var="${esc(v.key)}">
                       ${DATA.foodMarkSvg(v.diet)}<span>${esc(v.label)}</span>
                     </button>`
                   )
                   .join('')}
               </div>`
            : ''
        }
        ${
          item.styles
            ? `<div class="pos-opt-label">DRY / GRAVY</div>
               <div class="pos-pill-row">
                 ${STYLE_OPTIONS.map(
                   (s) => `<button type="button" class="pos-choice-pill ${(style || 'dry') === s.key ? 'active' : ''}" data-pick-style="${s.key}">${s.label}</button>`
                 ).join('')}
               </div>`
            : ''
        }
        ${
          showSizes
            ? `<div class="pos-opt-label">SIZE</div>
               <div class="pos-pill-row">
                 ${hasHalf ? `<button type="button" class="pos-choice-pill ${activeSize === 'half' ? 'active' : ''}" data-pick-size="half">Half ₹${Number(vp.half)}</button>` : ''}
                 ${hasFull ? `<button type="button" class="pos-choice-pill ${activeSize === 'full' ? 'active' : ''}" data-pick-size="full">Full ₹${Number(vp.full)}</button>` : ''}
               </div>`
            : ''
        }
        <div class="pos-qty-row">
          <span class="pos-opt-label" style="margin:0">QUANTITY</span>
          <div class="pos-stepper">
            <button type="button" class="pos-step-btn${qty === 1 ? ' disabled' : ''}" id="pos-dish-minus">−</button>
            <span class="pos-step-val">${qty}</span>
            <button type="button" class="pos-step-btn plus" id="pos-dish-plus">+</button>
          </div>
        </div>
        <button type="button" class="pos-primary-btn" id="pos-dish-commit">${actionText} · ${money(unitPrice * qty)}</button>
      </div>
    </div>`;
  }

  // ---------- Screen 15: Current Order / Cart ----------
  function renderCart(frame) {
    const no = nextOrderNumber();
    const isDeliv = ui.cartType === 'delivery';
    const hasCust = Boolean(DATA.phoneKey(ui.cartCustomer.phone).length >= 10 || ui.cartCustomer.name || ui.cartCustomer.address);
    const total = orderSubtotal(ui.cart);
    const count = orderItemCount(ui.cart);

    frame.innerHTML = `
      <header class="pos-topbar">
        <button type="button" class="pos-icon-btn" id="pos-back-btn" aria-label="Go back">${ICON.back}</button>
        <div class="pos-topbar-title">
          <h2>Current order</h2>
          <p>Order #${no}</p>
        </div>
        <span class="pos-pill-btn">${isDeliv ? 'Delivery' : 'Takeaway'}</span>
      </header>
      <div class="pos-page-pad">
        ${
          isDeliv
            ? `<div class="pos-card" id="pos-cart-cust" style="cursor:pointer;${hasCust ? '' : 'border:1.5px dashed #f5b8b8'}">
                ${
                  hasCust
                    ? `<div style="display:flex;justify-content:space-between;align-items:center">
                        <div>
                          <div style="font-size:10px;font-weight:700;color:var(--pos-red);letter-spacing:.06em">DELIVER TO</div>
                          <div style="font-size:14.5px;font-weight:700">${esc(ui.cartCustomer.name || DATA.formatPhone(ui.cartCustomer.phone))}</div>
                          ${ui.cartCustomer.phone ? `<div style="font-size:12px;color:var(--pos-muted)">${esc(DATA.formatPhone(ui.cartCustomer.phone))}</div>` : ''}
                          ${ui.cartCustomer.address ? `<div style="font-size:12px;color:var(--pos-muted)">${esc(ui.cartCustomer.address)}</div>` : ''}
                        </div>
                        <span class="pos-chevron">›</span>
                      </div>`
                    : `<div style="display:flex;align-items:center;gap:12px">
                        <span class="pos-mode-icon" style="border-radius:999px">${ICON.user}</span>
                        <div style="flex:1">
                          <strong style="display:block;font-size:14px;color:var(--pos-red)">Add customer details</strong>
                          <span style="font-size:12px;color:var(--pos-muted)">Phone number for the delivery</span>
                        </div>
                        <span class="pos-chevron">›</span>
                      </div>`
                }
              </div>`
            : ''
        }

        <div class="pos-card">
          ${
            ui.cart.length
              ? ui.cart
                  .map((l, idx) => {
                    const q = lineQty(l);
                    const mark = l.diet === 'Veg' ? 'Veg' : l.diet === 'Egg' ? 'Egg' : 'Non-Veg';
                    return `<div class="pos-dish-line">
                      <div class="pos-dish-line-left">
                        <div class="pos-dish-line-title">${DATA.foodMarkSvg(mark)}<span>${esc(lineDisplayName(l))}</span></div>
                        <div class="pos-dish-line-sub">${esc(lineSubLabel(l))}</div>
                      </div>
                      <div class="pos-stepper">
                        <button type="button" class="pos-step-btn ${q === 1 ? 'bin' : ''}" data-cart-delta="-1" data-cart-idx="${idx}">${q === 1 ? ICON.trash : '−'}</button>
                        <span class="pos-step-val">${q}</span>
                        <button type="button" class="pos-step-btn plus" data-cart-delta="1" data-cart-idx="${idx}">+</button>
                      </div>
                      <div class="pos-dish-line-amt">${money(lineTotal(l))}</div>
                    </div>`;
                  })
                  .join('')
              : '<div class="pos-empty">Cart is empty. Tap + Add more to pick dishes.</div>'
          }
        </div>
      </div>

      <div class="pos-footer-bar">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:13px;color:var(--pos-muted)">Total · ${count} ${count === 1 ? 'item' : 'items'}</span>
          <strong style="font-size:22px;font-weight:800">${money(total)}</strong>
        </div>
        <div class="pos-footer-split" style="align-items:center">
          <button type="button" class="pos-secondary-btn" id="pos-cart-more">+ Add more</button>
          ${ui.cart.length
            ? renderSwipeHandle('cart-checkout', `Swipe to checkout · ${money(total)}`, true)
            : `<button type="button" class="pos-primary-btn" disabled>Checkout ›</button>`
          }
        </div>
        ${ui.cart.length ? `<p style="margin:6px 0 0;font-size:11.5px;color:var(--pos-muted);text-align:right">Drag the cart right to left to checkout.</p>` : ''}
      </div>
    `;

    frame.querySelector('#pos-back-btn').onclick = goBack;
    const custBox = frame.querySelector('#pos-cart-cust');
    if (custBox) custBox.onclick = () => navigate('customer', { customerMode: { next: null, orderNo: null } });

    frame.querySelectorAll('[data-cart-delta]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.cartIdx);
        const delta = Number(b.dataset.cartDelta);
        const line = ui.cart[idx];
        if (!line) return;
        const next = Math.min(99, lineQty(line) + delta);
        if (next <= 0) ui.cart.splice(idx, 1);
        else {
          line.quantity = next;
          line.qty = next;
        }
        render();
      };
    });

    frame.querySelector('#pos-cart-more').onclick = () =>
      navigate('menu', { menuTarget: { kind: 'cart' } });

    if (ui.cart.length) {
      bindSwipeHandles(frame, {
        'cart-checkout': async () => {
          if (isDeliv && DATA.phoneKey(ui.cartCustomer.phone).length < 10) {
            navigate('customer', { customerMode: { next: 'checkout', orderNo: null } });
            return false;
          }
          await commitCartCheckout();
          return true;
        },
      });
    }
  }

  async function commitCartCheckout() {
    const newOrder = buildOrderObject({
      typeKey: ui.cartType,
      items: ui.cart,
      customer: ui.cartCustomer,
    });
    // Ensure unpaid orders are marked with 'Pending' payment
    newOrder.payment = 'Pending';
    newOrder.paid = false;
    newOrder.posStatus = 'active'; // Active until payment is confirmed
    ctx.getState().orders.unshift(newOrder);
    ui.cart = [];
    ui.cartCustomer = { name: '', phone: '', address: '' };
    await saveState();
    navigate('bill', { orderNo: orderNoOf(newOrder), billFresh: true }, false);
  }

  // ---------- Screen 16: Customer Details ----------
  function renderCustomer(frame) {
    const editingOrder = ui.customerMode.orderNo ? findOrderByNo(ui.customerMode.orderNo) : null;
    const isCheckout = ui.customerMode.next === 'checkout';
    const initial = editingOrder
      ? {
          phone: editingOrder.customerPhone || '',
          name: editingOrder.customer || '',
          address: editingOrder.address || '',
        }
      : { ...ui.cartCustomer };

    const total = orderSubtotal(ui.cart);
    const no = editingOrder ? orderNoOf(editingOrder) : nextOrderNumber();

    frame.innerHTML = `
      <header class="pos-topbar">
        <button type="button" class="pos-icon-btn" id="pos-back-btn" aria-label="Go back">${ICON.back}</button>
        <div class="pos-topbar-title">
          <h2>Customer details</h2>
          <p>Delivery · ${editingOrder ? `Order #${no}` : `New order #${no}`}</p>
        </div>
      </header>
      <form class="pos-page-pad" id="pos-cust-form" autocomplete="off">
        <div>
          <label style="display:block;font-size:12.5px;font-weight:700;margin-bottom:6px">Phone number</label>
          <div class="pos-input-box">
            <span style="color:var(--pos-muted);width:18px;display:grid;place-items:center">${ICON.phone}</span>
            <input id="pos-cust-phone" type="tel" value="${esc(initial.phone)}" placeholder="10-digit mobile number" autocomplete="off">
          </div>
        </div>

        <div id="pos-returning-slot"></div>

        <div>
          <label style="display:block;font-size:12.5px;font-weight:700;margin-bottom:6px">Name <span style="font-weight:400;color:var(--pos-muted)">· optional</span></label>
          <div class="pos-input-box">
            <span style="color:var(--pos-muted);width:18px;display:grid;place-items:center">${ICON.user}</span>
            <input id="pos-cust-name" type="text" value="${esc(initial.name)}" placeholder="Customer name" autocomplete="off">
          </div>
        </div>

        <div>
          <label style="display:block;font-size:12.5px;font-weight:700;margin-bottom:6px">Address <span style="font-weight:400;color:var(--pos-muted)">· optional</span></label>
          <div class="pos-input-box" style="align-items:flex-start;padding-top:12px">
            <span style="color:var(--pos-muted);width:18px;display:grid;place-items:center">${ICON.pin}</span>
            <textarea id="pos-cust-address" rows="3" placeholder="House no., street, area, landmark (optional)" autocomplete="off">${esc(initial.address)}</textarea>
          </div>
        </div>

        <div id="pos-cust-err" style="color:var(--pos-red);font-size:12.5px;min-height:18px"></div>

        <button type="submit" class="pos-primary-btn">
          ${isCheckout ? `Save and check out · ${money(total)} ›` : 'Save customer details'}
        </button>
      </form>
    `;

    frame.querySelector('#pos-back-btn').onclick = goBack;
    const phoneIn = frame.querySelector('#pos-cust-phone');
    const nameIn = frame.querySelector('#pos-cust-name');
    const addrIn = frame.querySelector('#pos-cust-address');
    const retSlot = frame.querySelector('#pos-returning-slot');
    const errEl = frame.querySelector('#pos-cust-err');

    const updateReturning = () => {
      if (addrIn.value.trim()) {
        retSlot.innerHTML = '';
        return;
      }
      const match = returningCustomerFor(phoneIn.value);
      if (!match) {
        retSlot.innerHTML = '';
        return;
      }
      retSlot.innerHTML = `<div class="pos-returning-card">
        <div style="min-width:0">
          <div style="font-size:10px;font-weight:800;color:var(--pos-red);letter-spacing:.06em">ORDERED BEFORE</div>
          <div style="font-size:14px;font-weight:700">${esc(match.name || 'Returning customer')}</div>
          ${match.address ? `<div style="font-size:12px;color:var(--pos-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(match.address)}</div>` : ''}
        </div>
        <button type="button" class="pos-primary-btn" id="pos-use-returning" style="width:auto;min-height:38px;padding:0 16px;border-radius:999px;font-size:13px">Use</button>
      </div>`;
      retSlot.querySelector('#pos-use-returning').onclick = () => {
        if (match.name) nameIn.value = match.name;
        if (match.address) addrIn.value = match.address;
        retSlot.innerHTML = '';
      };
    };

    phoneIn.oninput = updateReturning;
    addrIn.oninput = updateReturning;
    updateReturning();

    frame.querySelector('#pos-cust-form').onsubmit = async (e) => {
      e.preventDefault();
      if (DATA.phoneKey(phoneIn.value).length < 10) {
        errEl.textContent = 'Enter a valid 10-digit phone number.';
        return;
      }
      const details = {
        phone: phoneIn.value.trim(),
        name: nameIn.value.trim(),
        address: addrIn.value.trim(),
      };
      if (editingOrder) {
        editingOrder.customerPhone = details.phone;
        editingOrder.customer = details.name;
        editingOrder.address = details.address;
        await saveState();
        goBack();
        return;
      }
      ui.cartCustomer = details;
      if (isCheckout) {
        await commitCartCheckout();
      } else {
        goBack();
      }
    };
  }

  // ---------- Screen 17: Bill ----------
  function renderBill(frame) {
    const o = findOrderByNo(ui.orderNo);
    if (!o) {
      goHome();
      return;
    }
    if (!Array.isArray(o.extraCharges)) o.extraCharges = [];
    const no = orderNoOf(o);
    const tk = orderTypeKey(o);
    const tNo = orderTableNo(o);
    const remOnTable = tk === 'dinein' ? tableOrders(tNo).length : 0;
    const statusText =
      tk === 'dinein'
        ? remOnTable === 0
          ? 'Table is free now'
          : `${remOnTable} ${remOnTable === 1 ? 'order' : 'orders'} left on Table ${tNo}`
        : tk === 'delivery'
        ? 'Added to active delivery orders'
        : 'Added to active takeaway orders';

    const dt = new Date(o.createdAt || Date.now()).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    const extras = o.extraCharges;
    const extrasTotal = extras.reduce((s, c) => s + Number(c.amount || 0), 0);
    const subtotal = orderSubtotal(o.items);

    // Bill-screen discount state (persists while bill is open)
    if (ui.billDiscountOrderNo !== no) {
      ui.billDiscountOrderNo = no;
      ui.billDiscount = 0;
      ui.billDiscountType = 'amount';
    }
    const bDiscVal = Number(ui.billDiscount || 0);
    const bDiscType = ui.billDiscountType || 'amount';
    const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
    const bBase = subtotal + extrasTotal;
    const bDiscRupees = bDiscType === 'complimentary' ? bBase
      : bDiscType === 'percent' ? round2(bBase * Math.min(bDiscVal, 100) / 100)
      : Math.min(bDiscVal, bBase);
    const bTotal = Math.max(0, round2(bBase - bDiscRupees));
    const hasDiscount = bDiscRupees > 0;

    frame.innerHTML = `
      <header class="pos-topbar">
        <button type="button" class="pos-icon-btn" id="pos-bill-close" aria-label="Close">✕</button>
        <div class="pos-topbar-title">
          <h2>${tk === 'dinein' ? `Bill · Table ${tNo}` : 'Order placed'}</h2>
          <p>Bill #${no} · ${orderTypeLabel(o)}</p>
        </div>
      </header>
      <div class="pos-page-pad">
        <div class="pos-status-banner"><span style="color:var(--pos-green);font-weight:800">✓</span><span>${esc(statusText)}</span></div>
        <div class="pos-receipt-slip">
          <div class="pos-receipt-brand">
            <h3>${esc(DATA.RESTAURANT.name)}</h3>
            <p>${esc(DATA.RESTAURANT.sub)}</p>
          </div>
          <div class="pos-receipt-meta">
            <div>
              <div style="font-size:14px;font-weight:800">Order #${no}</div>
              <div style="font-size:11px;color:var(--pos-muted)">${esc(dt)}</div>
            </div>
            <span class="pos-receipt-type-pill">${tk === 'dinein' ? `DINE IN · TABLE ${tNo}` : tk.toUpperCase()}</span>
          </div>
          ${
            tk === 'delivery' && (o.customer || o.customerPhone || o.address)
              ? `<div style="padding:10px 0;border-bottom:1px dashed #d6d3d1;font-size:12.5px">
                  <div style="font-size:9.5px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em">DELIVER TO</div>
                  ${o.customer ? `<div style="font-weight:700">${esc(o.customer)}</div>` : ''}
                  ${o.customerPhone ? `<div>Ph: ${esc(DATA.formatPhone(o.customerPhone))}</div>` : ''}
                  ${o.address ? `<div style="color:var(--pos-muted)">${esc(o.address)}</div>` : ''}
                </div>`
              : ''
          }
          <table class="pos-receipt-table">
            <thead><tr><th>QTY</th><th>ITEM</th><th>AMT</th></tr></thead>
            <tbody>
              ${(o.items || [])
                .map(
                  (l) => {
                    const qty = lineQty(l);
                    return `<tr>
                    <td>${qty}</td>
                    <td>${esc(lineDisplayName(l))}${l.sizeLabel ? ` (${esc(l.sizeLabel)})` : ''}${qty > 1 ? `<div style="font-size:11px;color:var(--pos-muted)">@ ${Number(l.price)}</div>` : ''}</td>
                    <td>${Number(lineTotal(l))}</td>
                  </tr>`;
                  }
                )
                .join('')}
            </tbody>
          </table>

          ${extrasTotal > 0 ? `
          <div style="border-top:1px dashed #d6d3d1;padding:8px 0 4px">
            <div style="font-size:9.5px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em;margin-bottom:6px">EXTRAS</div>
            ${extras.map((c, i) => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:3px 0;font-size:13px">
                <span>${esc(c.label)}</span>
                <div style="display:flex;align-items:center;gap:10px">
                  <span>₹${Number(c.amount)}</span>
                  <button type="button" data-remove-extra="${i}" style="background:none;border:none;color:#ef4444;font-size:16px;cursor:pointer;padding:0;line-height:1">×</button>
                </div>
              </div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;padding:4px 0 8px;font-size:12.5px;color:var(--pos-muted);border-bottom:1px dashed #d6d3d1">
            <span>Subtotal</span><span>₹${subtotal}</span>
          </div>` : ''}

          <div class="pos-receipt-total">
            <span style="font-size:14px;font-weight:700;color:var(--pos-muted)">TOTAL</span>
            <strong${hasDiscount ? ' style="text-decoration:line-through;color:var(--pos-muted);font-size:14px"' : ''}>${money(bBase)}</strong>
          </div>

          ${!isOrderPaid(o) ? `
          <div style="border-top:1px dashed #d6d3d1;padding:10px 0 4px;margin-top:4px">
            <div style="font-size:9.5px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em;margin-bottom:8px">DISCOUNT</div>
            <div style="display:flex;gap:6px;margin-bottom:8px">
              <button type="button" data-bill-disc-type="amount" class="pos-disc-type-btn${bDiscType === 'amount' ? ' active' : ''}"
                style="flex:1;padding:7px 0;border-radius:10px;border:1.5px solid ${bDiscType === 'amount' ? 'var(--pos-red)' : 'var(--pos-border)'};background:${bDiscType === 'amount' ? 'var(--pos-red)' : 'transparent'};color:${bDiscType === 'amount' ? '#fff' : 'var(--pos-ink)'};font-size:12px;font-weight:700;cursor:pointer">₹ Flat</button>
              <button type="button" data-bill-disc-type="percent" class="pos-disc-type-btn${bDiscType === 'percent' ? ' active' : ''}"
                style="flex:1;padding:7px 0;border-radius:10px;border:1.5px solid ${bDiscType === 'percent' ? 'var(--pos-red)' : 'var(--pos-border)'};background:${bDiscType === 'percent' ? 'var(--pos-red)' : 'transparent'};color:${bDiscType === 'percent' ? '#fff' : 'var(--pos-ink)'};font-size:12px;font-weight:700;cursor:pointer">% Off</button>
              <button type="button" data-bill-disc-type="complimentary" class="pos-disc-type-btn${bDiscType === 'complimentary' ? ' active' : ''}"
                style="flex:1;padding:7px 0;border-radius:10px;border:1.5px solid ${bDiscType === 'complimentary' ? 'var(--pos-red)' : 'var(--pos-border)'};background:${bDiscType === 'complimentary' ? 'var(--pos-red)' : 'transparent'};color:${bDiscType === 'complimentary' ? '#fff' : 'var(--pos-ink)'};font-size:12px;font-weight:700;cursor:pointer">Free</button>
            </div>
            ${bDiscType !== 'complimentary' ? `
            <input id="pos-bill-disc-input" type="number" min="0" max="${bDiscType === 'percent' ? 100 : 99999}" placeholder="0"
              value="${bDiscVal > 0 ? bDiscVal : ''}"
              style="width:100%;padding:9px 12px;border:1.5px solid var(--pos-border);border-radius:10px;font-size:15px;background:transparent;color:var(--pos-ink);outline:none;box-sizing:border-box;margin-bottom:6px">
            ` : ''}
            ${hasDiscount ? `
            <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;font-weight:700;color:var(--pos-green)">
              <span>Discount ${bDiscType === 'percent' ? `(${bDiscVal}%)` : bDiscType === 'complimentary' ? '(Free)' : ''}</span>
              <span>−₹${bDiscRupees}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:4px 0 2px;font-size:16px;font-weight:800;color:var(--pos-ink)">
              <span>To collect</span><span style="color:var(--pos-red)">₹${bTotal}</span>
            </div>` : ''}
          </div>
          ` : ''}

          ${o.paymentMethod && isOrderPaid(o) ? `
          <div style="text-align:center;font-size:12px;color:var(--pos-muted);padding:6px 0;border-top:1px dashed #d6d3d1;margin-top:4px">
            Paid via <strong>${esc(o.paymentMethod)}</strong>
          </div>` : ''}

          ${!isOrderPaid(o) ? `
          <div style="border-top:1px dashed #d6d3d1;padding:10px 0 4px;margin-top:8px">
            <div style="font-size:9.5px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em;margin-bottom:8px">EXTRA CHARGES</div>
            <div style="display:grid;grid-template-columns:1fr 72px 48px;gap:6px;align-items:center;margin-bottom:8px">
              <input id="pos-extra-label" type="text" placeholder="Label" maxlength="40"
                style="min-width:0;padding:8px 10px;border:1.5px solid var(--pos-border);border-radius:10px;font-size:13px;background:transparent;color:var(--pos-ink);outline:none">
              <input id="pos-extra-amount" type="number" placeholder="₹" min="1" max="9999"
                style="min-width:0;padding:8px 6px;border:1.5px solid var(--pos-border);border-radius:10px;font-size:13px;background:transparent;color:var(--pos-ink);text-align:center;outline:none">
              <button type="button" id="pos-extra-add"
                style="width:48px;height:40px;background:var(--pos-red);color:#fff;border:none;border-radius:10px;font-size:22px;font-weight:700;cursor:pointer;display:grid;place-items:center;box-shadow:0 3px 8px rgba(217,46,46,0.3);flex-shrink:0">+</button>
            </div>
          </div>
          ` : ''}

          <p style="text-align:center;color:var(--pos-muted);font-size:12px;margin:12px 0 0">${esc(DATA.RESTAURANT.footer)}</p>
        </div>
      </div>
      <div class="pos-footer-bar">
        ${isOrderPaid(o)
          ? `<div class="pos-footer-split">
              <button type="button" class="pos-secondary-btn" id="pos-bill-print">${ICON.print}<span>Print</span></button>
              <button type="button" class="pos-primary-btn" id="pos-bill-done">${tk === 'dinein' ? '✓ Done' : '+ New order'}</button>
            </div>`
          : `<div class="pos-footer-split">
              <button type="button" class="pos-secondary-btn" id="pos-bill-print-unpaid">${ICON.print}<span>Print</span></button>
              <button type="button" class="pos-primary-btn" id="pos-bill-pay-now">Confirm &amp; Pay →</button>
            </div>`
        }
      </div>
    `;

    const addExtraCharge = async (label, amount) => {
      label = String(label).trim().slice(0, 40);
      amount = Math.round(Number(amount));
      if (!label || !amount || amount <= 0 || amount > 9999) return;
      o.extraCharges.push({ label, amount });
      recalcOrderTotals(o);
      await saveState();
      ui.billFresh = false;
      // Clear manual inputs after adding
      const labelEl = frame.querySelector('#pos-extra-label');
      const amountEl = frame.querySelector('#pos-extra-amount');
      if (labelEl) labelEl.value = '';
      if (amountEl) amountEl.value = '';
      render();
    };

    // Bill-screen discount type toggle buttons
    frame.querySelectorAll('[data-bill-disc-type]').forEach(btn => {
      btn.onclick = () => {
        ui.billDiscountType = btn.dataset.billDiscType;
        ui.billDiscount = 0;
        render();
        setTimeout(() => frame.querySelector('#pos-bill-disc-input')?.focus(), 50);
      };
    });
    // Bill-screen discount input — live update (debounced to avoid heavy re-renders mid-typing)
    const billDiscInput = frame.querySelector('#pos-bill-disc-input');
    if (billDiscInput) {
      let discDebounce;
      billDiscInput.oninput = () => {
        ui.billDiscount = Number(billDiscInput.value) || 0;
        clearTimeout(discDebounce);
        discDebounce = setTimeout(() => render(), 400);
      };
      billDiscInput.onblur = () => {
        clearTimeout(discDebounce);
        ui.billDiscount = Number(billDiscInput.value) || 0;
        render();
      };
    }

    // Add charge button (only present for unpaid bills)
    const extraAddBtn = frame.querySelector('#pos-extra-add');
    const extraLabelInput = frame.querySelector('#pos-extra-label');
    if (extraAddBtn) {
      extraAddBtn.onclick = () => {
        const label = extraLabelInput.value;
        const amount = frame.querySelector('#pos-extra-amount').value;
        addExtraCharge(label, amount);
      };
      if (extraLabelInput) extraLabelInput.focus();
    }

    // Remove charge buttons
    frame.querySelectorAll('[data-remove-extra]').forEach(btn => {
      btn.onclick = async () => {
        o.extraCharges.splice(Number(btn.dataset.removeExtra), 1);
        recalcOrderTotals(o);
        await saveState();
        ui.billFresh = false;
        render();
      };
    });

    const finishBill = () => {
      if (tk === 'dinein') {
        navigate('orders', { hubTab: 'dinein', tableArea: tableAreaOf(tNo) }, false);
      } else {
        goHome();
      }
    };
    frame.querySelector('#pos-bill-close').onclick = finishBill;

    if (isOrderPaid(o)) {
      frame.querySelector('#pos-bill-done').onclick = finishBill;
      frame.querySelector('#pos-bill-print').onclick = () => printThermalBill(o);
    } else {
      frame.querySelector('#pos-bill-print-unpaid').onclick = () => printThermalBill(o);
      frame.querySelector('#pos-bill-pay-now').onclick = () => {
        ui.settlementOrderNo = no;
        ui.settlementMethod = 'Cash';
        // Pre-populate settlement modal with whatever discount was set on the bill screen
        ui.settlementDiscount = ui.billDiscountOrderNo === no ? (ui.billDiscount || 0) : 0;
        ui.settlementDiscountType = ui.billDiscountOrderNo === no ? (ui.billDiscountType || 'amount') : 'amount';
        render();
      };
    }
  }

  // ---------- Screen 18: Closed Orders ----------
  function renderClosedOrders(frame) {
    const rows = closedTodayOrders();
    const completed = rows.filter((o) => orderStatusOf(o) === 'closed');
    const cancelled = rows.filter((o) => orderStatusOf(o) === 'cancelled');
    const totalSales = completed.reduce((s, o) => s + Number(o.total || 0), 0);
    const dayStr = new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    });

    frame.innerHTML = `
      <header class="pos-topbar">
        <button type="button" class="pos-icon-btn" id="pos-back-btn" aria-label="Go back">${ICON.back}</button>
        <div class="pos-topbar-title">
          <h2>Closed orders</h2>
          <p>${esc(dayStr)} · ${completed.length} orders · ${money(totalSales)}${cancelled.length ? ` · ${cancelled.length} cancelled` : ''}</p>
        </div>
      </header>
      <div class="pos-page-pad">
        <p style="margin:0;font-size:12px;color:var(--pos-muted)">Closed one by mistake? Tap it and press Resume.</p>
        ${
          rows.length
            ? rows
                .map((o) => {
                  const no = orderNoOf(o);
                  const isCanc = orderStatusOf(o) === 'cancelled';
                  const tk = orderTypeKey(o);
                  const cnt = orderItemCount(o.items);
                  const title =
                    tk === 'dinein'
                      ? `Dine In · Table ${orderTableNo(o)}`
                      : tk === 'delivery'
                      ? `Delivery${o.customer ? ' · ' + o.customer : ''}`
                      : 'Takeaway';
                  return `<div class="pos-closed-row ${isCanc ? 'cancelled' : ''}" data-open-popup="${no}">
                    <span class="pos-active-no">#${no}</span>
                    <div style="flex:1;min-width:0">
                      <div style="font-size:13.5px;font-weight:700">${esc(title)}</div>
                      <div class="pos-active-meta">${cnt} ${cnt === 1 ? 'item' : 'items'} · ${isCanc ? 'cancelled' : 'closed'} ${formatClock(o.closedAt || o.createdAt)}</div>
                    </div>
                    <div class="pos-closed-amt">
                      ${isCanc ? `CANCELLED<s>${money(o.total)}</s>` : money(o.total)}
                    </div>
                  </div>`;
                })
                .join('')
            : '<div class="pos-empty">No closed or cancelled orders today yet.</div>'
        }
      </div>
    `;

    frame.querySelector('#pos-back-btn').onclick = goBack;
    frame.querySelectorAll('[data-open-popup]').forEach((el) => {
      el.onclick = () => {
        ui.orderPopupNo = Number(el.dataset.openPopup);
        render();
      };
    });
  }

  // ---------- Screen 11 & 14: Order Details Pop-up ----------
  function renderOrderPopup() {
    if (!ui.orderPopupNo) return '';
    const o = findOrderByNo(ui.orderPopupNo);
    if (!o) return '';
    const no = orderNoOf(o);
    const st = orderStatusOf(o);
    const tk = orderTypeKey(o);
    const paid = isOrderPaid(o);
    const count = orderItemCount(o.items);

    return `<div class="pos-modal-overlay" id="pos-order-pop-overlay" role="dialog" aria-modal="true" aria-label="Order details">
      <div class="pos-popcard-wrap">
        <div class="pos-popcard">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px">
            <div style="display:flex;align-items:center;gap:6px">
              <button type="button" class="pos-icon-btn" id="pos-pop-close" aria-label="Close" style="width:36px;height:36px">${ICON.back}</button>
              <div>
                <h3 style="margin:0;font-size:19px;font-weight:800">#${no}</h3>
                <div style="font-size:11.5px;color:var(--pos-muted)">${esc(orderTypeLabel(o))}${tk === 'dinein' ? ` · Table ${orderTableNo(o)}` : ''}</div>
              </div>
            </div>
            <span class="pos-pill-btn" style="${st === 'cancelled' ? 'background:#e7e5e4;color:#57534e;border-color:#d6d3d1' : paid ? 'background:var(--pos-green-soft);color:var(--pos-green);border-color:#bbf7d0' : ''}">
              ${st === 'cancelled' ? 'Cancelled' : paid ? 'Paid' : 'Not paid'}
            </span>
          </div>

          <div style="font-size:12px;color:var(--pos-muted);margin-bottom:10px">
            Placed ${formatClock(o.createdAt)} · ${count} ${count === 1 ? 'item' : 'items'}${o.closedAt ? ` · ${st === 'cancelled' ? 'Cancelled' : 'Closed'} ${formatClock(o.closedAt)}` : ''}
          </div>

          ${
            tk === 'delivery' && (o.customer || o.customerPhone || o.address)
              ? `<div style="border:1px solid var(--pos-border);border-radius:14px;padding:10px 12px;margin-bottom:12px">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                    <span style="font-size:10px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em">DELIVER TO</span>
                    ${st === 'active' ? `<button type="button" id="pos-pop-edit-cust" style="border:0;background:transparent;color:var(--pos-red);font-weight:700;font-size:12px;cursor:pointer">Edit</button>` : ''}
                  </div>
                  ${o.customer ? `<div style="font-size:14px;font-weight:700">${esc(o.customer)}</div>` : ''}
                  ${
                    o.customerPhone
                      ? `<div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px">
                          <span style="font-size:13px">${esc(DATA.formatPhone(o.customerPhone))}</span>
                          <a href="tel:${esc(DATA.phoneKey(o.customerPhone))}" class="pos-pill-btn" rel="noopener noreferrer" aria-label="Call ${esc(DATA.formatPhone(o.customerPhone))}" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px">Call</a>
                        </div>`
                      : ''
                  }
                  ${o.address ? `<div style="font-size:12px;color:var(--pos-muted);margin-top:4px">${esc(o.address)}</div>` : ''}
                </div>`
              : ''
          }

          <div style="border-top:1px solid var(--pos-border);border-bottom:1px solid var(--pos-border)">
            ${(o.items || [])
              .map((l) => {
                const mark = l.diet === 'Veg' ? 'Veg' : l.diet === 'Egg' ? 'Egg' : 'Non-Veg';
                return `<div class="pos-dish-line">
                  <div class="pos-dish-line-left">
                    <div class="pos-dish-line-title">${DATA.foodMarkSvg(mark)}<span>${esc(lineDisplayName(l))}</span></div>
                    <div class="pos-dish-line-sub">${lineQty(l)} × ${money(l.price)}${l.sizeLabel ? ` · ${esc(l.sizeLabel)}` : ''}</div>
                  </div>
                  <div class="pos-dish-line-amt">${money(lineTotal(l))}</div>
                </div>`;
              })
              .join('')}
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0">
            <span style="font-size:12px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em">TOTAL</span>
            <strong style="font-size:22px;font-weight:800">${money(o.total)}</strong>
          </div>

          <div style="display:flex;gap:8px">
            <button type="button" class="pos-secondary-btn" id="pos-pop-print">${ICON.print}<span>Print bill</span></button>
            ${st !== 'active' ? `<button type="button" class="pos-primary-btn" id="pos-pop-resume">Resume</button>` : ''}
          </div>
        </div>
        ${
          st !== 'cancelled'
            ? `<div class="pos-popcard-below">
                <button type="button" class="pos-hanging-cancel" id="pos-pop-cancel">Cancel order</button>
              </div>`
            : ''
        }
      </div>
    </div>`;
  }

  function bindOverlays(root) {
    const chooserOverlay = root.querySelector('#pos-chooser-overlay');
    if (chooserOverlay) {
      chooserOverlay.onclick = (e) => {
        if (e.target === chooserOverlay) {
          ui.chooserOpen = false;
          render();
        }
      };
      chooserOverlay.querySelector('#pos-chooser-close').onclick = () => {
        ui.chooserOpen = false;
        render();
      };
      chooserOverlay.querySelectorAll('[data-choose]').forEach((b) => {
        b.onclick = () => {
          ui.chooserOpen = false;
          const choice = b.dataset.choose;
          if (choice === 'dinein') {
            navigate('orders', { hubTab: 'dinein' });
          } else {
            ui.cart = [];
            ui.cartType = choice;
            ui.cartCustomer = { name: '', phone: '', address: '' };
            navigate('menu', { menuTarget: { kind: 'cart' } });
          }
        };
      });
    }

    const dishOverlay = root.querySelector('#pos-dish-overlay');
    if (dishOverlay && ui.dishModal) {
      dishOverlay.onclick = (e) => {
        if (e.target === dishOverlay) {
          ui.dishModal = null;
          render();
        }
      };
      dishOverlay.querySelector('#pos-dish-close').onclick = () => {
        ui.dishModal = null;
        render();
      };
      dishOverlay.querySelectorAll('[data-pick-var]').forEach((b) => {
        b.onclick = () => {
          ui.dishModal.variantKey = b.dataset.pickVar;
          updateDishModalContent();
        };
      });
      dishOverlay.querySelectorAll('[data-pick-style]').forEach((b) => {
        b.onclick = () => {
          ui.dishModal.style = b.dataset.pickStyle;
          updateDishModalContent();
        };
      });
      dishOverlay.querySelectorAll('[data-pick-size]').forEach((b) => {
        b.onclick = () => {
          ui.dishModal.size = b.dataset.pickSize;
          updateDishModalContent();
        };
      });
      dishOverlay.querySelector('#pos-dish-minus').onclick = () => {
        ui.dishModal.qty = Math.max(1, ui.dishModal.qty - 1);
        refreshOverlays();
      };
      dishOverlay.querySelector('#pos-dish-plus').onclick = () => {
        ui.dishModal.qty = Math.min(99, ui.dishModal.qty + 1);
        refreshOverlays();
      };
      dishOverlay.querySelector('#pos-dish-commit').onclick = async () => {
        const { item, variantKey, size, style, qty } = ui.dishModal;
        const variants = Array.isArray(item.variants) && item.variants.length ? item.variants : [{ key: 'regular', label: '', diet: item.diet || 'Veg', price: item.price }];
        const variant = variants.find((v) => v.key === variantKey) || variants[0];
        const styleOpt = item.styles ? STYLE_OPTIONS.find((s) => s.key === style) || STYLE_OPTIONS[0] : null;
        const area = targetArea();
        const vp = variantPrices(variant, area);
        const hasHalf = vp.half != null;
        const hasFull = vp.full != null;
        const activeSize = hasHalf || hasFull ? (size === 'half' && hasHalf ? 'half' : hasFull ? 'full' : 'half') : 'regular';
        const price =
          activeSize === 'half'
            ? Number(vp.half)
            : activeSize === 'full'
            ? Number(vp.full)
            : Number(vp.price ?? item.price ?? 0);

        const billPrefix = variant.label === 'Chicken' ? 'Ch.' : variant.label;
        const baseBillName =
          variant.label && !item.hideVariantSelector && !String(item.name || '').toLowerCase().includes(variant.label.toLowerCase())
            ? `${billPrefix} ${item.name}`
            : item.name;
        const billName = styleOpt ? `${baseBillName} ${styleOpt.label}` : baseBillName;
        const line = {
          menuItemId: item.id,
          name: item.name,
          billName,
          variant: variant.key,
          variantLabel: variant.label || '',
          diet: variant.diet || 'Veg',
          style: styleOpt ? styleOpt.key : '',
          styleLabel: styleOpt ? styleOpt.label : '',
          size: activeSize,
          sizeLabel: activeSize === 'half' ? 'Half' : activeSize === 'full' ? 'Full' : '',
          price,
          quantity: qty,
          qty,
          taxExempt: Boolean(item.taxExempt),
        };

        ui.dishModal = null;

        if (ui.menuTarget.kind === 'cart') {
          mergeCartLine(ui.cart, line);
          if (isDesktopWide()) render();
          else navigate('cart', {}, false);
        } else if (ui.menuTarget.kind === 'order') {
          const o = findOrderByNo(ui.menuTarget.orderNo);
          if (o) {
            mergeCartLine(o.items, line);
            recalcOrderTotals(o);
            await saveState();
            if (isDesktopWide()) render();
            else navigate('dine', { orderNo: orderNoOf(o) }, false);
          }
        } else if (ui.menuTarget.kind === 'table') {
          const tNo = ui.menuTarget.tableNo;
          const seat = freeSeat(tNo);
          if (!seat) {
            ctx.toast(`Table ${tNo} is already full (4 orders).`);
            render();
            return;
          }
          const newOrder = buildOrderObject({
            typeKey: 'dinein',
            tableNo: tNo,
            seat,
            items: [line],
          });
          ctx.getState().orders.unshift(newOrder);
          await saveState();
          if (isDesktopWide()) {
            ui.menuTarget = { kind: 'order', orderNo: newOrder.no };
            render();
          } else {
            navigate('dine', { orderNo: newOrder.no }, false);
          }
        }
      };
    }

    const popOverlay = root.querySelector('#pos-order-pop-overlay');
    if (popOverlay) {
      const o = findOrderByNo(ui.orderPopupNo);
      popOverlay.onclick = (e) => {
        if (e.target === popOverlay) {
          ui.orderPopupNo = null;
          render();
        }
      };
      popOverlay.querySelector('#pos-pop-close').onclick = () => {
        ui.orderPopupNo = null;
        render();
      };
      popOverlay.querySelector('#pos-pop-print').onclick = () => {
        if (o) printThermalBill(o);
      };
      const editCust = popOverlay.querySelector('#pos-pop-edit-cust');
      if (editCust && o) {
        editCust.onclick = () => {
          ui.orderPopupNo = null;
          navigate('customer', { customerMode: { next: null, orderNo: orderNoOf(o) } });
        };
      }
      const resumeBtn = popOverlay.querySelector('#pos-pop-resume');
      if (resumeBtn && o) {
        resumeBtn.onclick = async () => {
          const tk = orderTypeKey(o);
          if (tk === 'dinein') {
            const tNo = orderTableNo(o);
            const activeOnTable = tableOrders(tNo);
            const oldSeat = Number(o.seat) || 1;
            const seatBusy = activeOnTable.some((x) => (Number(x.seat) || 1) === oldSeat);
            const targetSeat = seatBusy ? freeSeat(tNo) : oldSeat;
            if (!targetSeat) {
              ctx.toast(`Table ${tNo} is full (${DATA.MAX_ORDERS_PER_TABLE} active orders).`);
              return;
            }
            o.seat = targetSeat;
          }
          o.posStatus = 'active';
          o.status = 'Received';
          o.closedAt = null;
          await saveState();
          ui.orderPopupNo = null;
          if (tk === 'dinein') {
            navigate('dine', { orderNo: orderNoOf(o) });
          } else {
            navigate('orders', { hubTab: tk });
          }
        };
      }
      const cancelBtn = popOverlay.querySelector('#pos-pop-cancel');
      if (cancelBtn && o) {
        cancelBtn.onclick = () => confirmCancelOrder(o);
      }
    }
  }

  function calcSettlementTotals(o) {
    const sub = Number(o.subtotal || 0);
    const extras = Array.isArray(o.extraCharges)
      ? o.extraCharges.reduce((s, c) => s + Number(c.amount || 0), 0)
      : 0;
    const discVal = Number(ui.settlementDiscount || 0);
    const discType = ui.settlementDiscountType || 'amount';
    const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
    const discRupees = discType === 'complimentary' ? sub
      : discType === 'percent' ? round2(sub * Math.min(discVal, 100) / 100)
      : Math.min(discVal, sub);
    const taxRate = Number(o.taxRate || 0);
    const taxable = (o.items || []).reduce((s, l) => !l.taxExempt ? s + Number(l.price || 0) * Number(l.quantity || 1) : s, 0);
    const tax = round2(Math.max(0, taxable - (sub ? discRupees * taxable / sub : 0)) * taxRate / 100);
    const total = round2(sub - discRupees + tax + extras);
    return { sub, discRupees, discVal, discType, tax, total, extras };
  }

  function renderSettlementModal() {
    const orderNo = ui.settlementOrderNo;
    if (!orderNo) return '';
    const o = findOrderByNo(orderNo);
    if (!o) {
      ui.settlementOrderNo = null;
      return '';
    }
    const displayOrderNo = orderNoOf(o);
    const dt = ui.settlementDiscountType || 'amount';
    const dv = Number(ui.settlementDiscount || 0);
    const { sub, discRupees, total } = calcSettlementTotals(o);
    const hasDiscount = discRupees > 0;
    const discLabel = dt === 'complimentary' ? 'Complimentary'
      : dt === 'percent' ? `${dv}% off`
      : discRupees > 0 ? `−${money(discRupees)}`
      : '';
    const btnStyle = (active) =>
      `border:2px solid ${active ? 'var(--pos-red)' : '#d6d3d1'};border-radius:12px;padding:14px 16px;text-align:center;font-weight:700;font-size:15px;background:${active ? 'var(--pos-red)' : 'transparent'};color:${active ? '#fff' : 'var(--pos-ink)'};cursor:pointer`;
    const discTypeBtnStyle = (active) =>
      `flex:1;padding:7px 4px;border-radius:8px;font-size:13px;font-weight:700;border:2px solid ${active ? 'var(--pos-red)' : '#d6d3d1'};background:${active ? 'var(--pos-red-soft)' : 'transparent'};color:${active ? 'var(--pos-red)' : 'var(--pos-muted)'};cursor:pointer`;
    return `<div class="pos-modal-overlay" id="pos-settlement-overlay" role="dialog" aria-modal="true" aria-labelledby="pos-settlement-title">
      <div class="pos-popcard-wrap">
        <div class="pos-popcard" style="max-width:340px">
          <div style="text-align:center;margin-bottom:16px">
            <h3 id="pos-settlement-title" style="margin:0 0 4px;font-size:18px;font-weight:800">Checkout</h3>
            <div style="font-size:13px;color:var(--pos-muted)">Order #${displayOrderNo} · ${money(sub)}</div>
          </div>

          <!-- Discount section -->
          <div style="border:1.5px solid var(--pos-border);border-radius:12px;padding:12px 14px;margin-bottom:14px">
            <div style="font-size:12px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em;margin-bottom:8px">DISCOUNT</div>
            <div style="display:flex;gap:6px;margin-bottom:10px">
              <button type="button" data-disc-type="amount" style="${discTypeBtnStyle(dt === 'amount')}">₹ Flat</button>
              <button type="button" data-disc-type="percent" style="${discTypeBtnStyle(dt === 'percent')}">% Off</button>
              <button type="button" data-disc-type="complimentary" style="${discTypeBtnStyle(dt === 'complimentary')}">Free</button>
            </div>
            ${dt === 'complimentary'
              ? `<div style="text-align:center;font-size:13px;font-weight:700;color:var(--pos-green);padding:6px 0">Full order is complimentary · ${money(sub)} waived</div>`
              : `<div style="display:flex;align-items:center;gap:8px">
                   <span style="font-size:16px;font-weight:800;color:var(--pos-muted)">${dt === 'percent' ? '' : '₹'}</span>
                   <input id="pos-disc-input" type="number" min="0" ${dt === 'percent' ? 'max="100"' : ''} step="${dt === 'percent' ? '1' : '0.5'}"
                     value="${dv > 0 ? dv : ''}" placeholder="0"
                     style="flex:1;border:1.5px solid var(--pos-border);border-radius:8px;padding:9px 12px;font-size:16px;font-weight:700;background:var(--pos-bg);color:var(--pos-ink);outline:none;-moz-appearance:textfield">
                   ${dt === 'percent' ? '<span style="font-size:16px;font-weight:800;color:var(--pos-muted)">%</span>' : ''}
                 </div>
                 ${hasDiscount ? `<div style="font-size:12px;color:var(--pos-green);font-weight:600;margin-top:6px">Saving ${money(discRupees)}</div>` : ''}`
            }
          </div>

          <!-- Total preview -->
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:var(--pos-bg);border-radius:10px;margin-bottom:14px">
            <span style="font-size:14px;font-weight:700;color:var(--pos-muted)">Total to collect</span>
            <span style="font-size:22px;font-weight:900;color:${dt === 'complimentary' ? 'var(--pos-green)' : 'var(--pos-ink)'}">
              ${dt === 'complimentary' ? '₹0' : money(total)}
              ${hasDiscount && dt !== 'complimentary' ? `<span style="font-size:12px;font-weight:600;color:var(--pos-muted);margin-left:4px;text-decoration:line-through">${money(sub)}</span>` : ''}
            </span>
          </div>

          <!-- Payment method (hidden for complimentary) -->
          ${dt !== 'complimentary' ? `
          <div style="font-size:12px;font-weight:700;color:var(--pos-muted);letter-spacing:.06em;margin-bottom:8px">PAYMENT METHOD</div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
            <button type="button" class="pos-settlement-btn" data-settle-method="Cash" aria-pressed="${ui.settlementMethod === 'Cash'}" style="${btnStyle(ui.settlementMethod === 'Cash')}">💵 Cash</button>
            <button type="button" class="pos-settlement-btn" data-settle-method="UPI"  aria-pressed="${ui.settlementMethod === 'UPI'}"  style="${btnStyle(ui.settlementMethod === 'UPI')}">📱 UPI</button>
            <button type="button" class="pos-settlement-btn" data-settle-method="Card" aria-pressed="${ui.settlementMethod === 'Card'}" style="${btnStyle(ui.settlementMethod === 'Card')}">💳 Card${ui.settlementMethod === 'Card' ? ' <span style="font-size:12px">✓ Swiped</span>' : ''}</button>
          </div>` : ''}

          <button type="button" class="pos-primary-btn" id="pos-settlement-confirm" style="width:100%;margin-bottom:8px">
            ${dt === 'complimentary' ? 'Mark as Complimentary' : `Confirm · ${money(total)}`}
          </button>
          <button type="button" class="pos-secondary-btn" id="pos-settlement-cancel" style="width:100%">Cancel</button>
        </div>
      </div>
    </div>`;
  }

  // Re-render only the overlay elements (dish modal, chooser, settlement, order popup)
  // without touching the main frame — prevents flicker on modal-internal interactions.
  function updateDishModalContent() {
    if (!ui.dishModal) return;
    const overlay = document.querySelector('#pos-dish-overlay');
    if (!overlay) return refreshOverlays();
    const card = overlay.querySelector('.pos-sheet-card');
    if (!card) return refreshOverlays();
    const { item, variantKey, size, style, qty } = ui.dishModal;
    const variants = Array.isArray(item.variants) && item.variants.length ? item.variants : [{ key: 'regular', label: '', diet: item.diet || 'Veg', price: item.price }];
    const variant = variants.find((v) => v.key === variantKey) || variants[0];
    const area = targetArea();
    const vp = variantPrices(variant, area);
    const hasHalf = vp.half != null;
    const hasFull = vp.full != null;
    const showSizes = hasHalf || hasFull;
    const activeSize = showSizes ? (size === 'half' && hasHalf ? 'half' : hasFull ? 'full' : 'half') : 'regular';
    const unitPrice = activeSize === 'half' ? Number(vp.half) : activeSize === 'full' ? Number(vp.full) : Number(vp.price ?? item.price ?? 0);
    overlay.querySelectorAll('[data-pick-var]').forEach((b) => {
      b.classList.toggle('active', b.dataset.pickVar === variantKey);
    });
    overlay.querySelectorAll('[data-pick-style]').forEach((b) => {
      b.classList.toggle('active', b.dataset.pickStyle === (style || 'dry'));
    });
    overlay.querySelectorAll('[data-pick-size]').forEach((b) => {
      b.classList.toggle('active', b.dataset.pickSize === activeSize);
    });
    const commitBtn = overlay.querySelector('#pos-dish-commit');
    if (commitBtn) commitBtn.textContent = (ui.menuTarget.kind === 'cart' ? 'Add to order' : 'Add to table') + ' · ' + money(unitPrice * qty);
  }

  function refreshOverlays() {
    if (!ctx) return;
    const app = ctx.app;
    const shell = app.querySelector('.pos-shell');
    if (!shell) { render(); return; }
    ['#pos-chooser-overlay', '#pos-dish-overlay', '#pos-order-pop-overlay', '#pos-settlement-overlay']
      .forEach((sel) => shell.querySelector(sel)?.remove());
    const tmp = document.createElement('div');
    tmp.innerHTML = renderChooserModal() + renderDishModal() + renderOrderPopup() + renderSettlementModal();
    while (tmp.firstChild) shell.appendChild(tmp.firstChild);
    bindOverlays(app);
    bindSettlementOverlay(app);
  }

  function bindSettlementOverlay(app) {
    const settlementOverlay = app.querySelector('#pos-settlement-overlay');
    if (!settlementOverlay) return;

    // Discount type toggle
    settlementOverlay.querySelectorAll('[data-disc-type]').forEach((btn) => {
      btn.onclick = () => {
        ui.settlementDiscountType = btn.dataset.discType;
        ui.settlementDiscount = 0;
        refreshOverlays();
        setTimeout(() => settlementOverlay.querySelector('#pos-disc-input')?.focus(), 50);
      };
    });

    // Discount value input — live-update total preview
    const discInput = settlementOverlay.querySelector('#pos-disc-input');
    if (discInput) {
      discInput.oninput = () => {
        const raw = parseFloat(discInput.value);
        ui.settlementDiscount = Number.isFinite(raw) && raw >= 0 ? raw : 0;
        refreshOverlays();
      };
      discInput.onkeydown = (e) => { if (e.key === 'Enter') settlementOverlay.querySelector('#pos-settlement-confirm')?.click(); };
    }

    // Payment method buttons
    settlementOverlay.querySelectorAll('[data-settle-method]').forEach((btn) => {
      btn.onclick = () => {
        ui.settlementMethod = btn.dataset.settleMethod;
        refreshOverlays();
      };
    });

    // Confirm
    settlementOverlay.querySelector('#pos-settlement-confirm').onclick = () => {
      const o = findOrderByNo(ui.settlementOrderNo);
      if (!o) return;
      const { discRupees, discVal, discType, tax, total } = calcSettlementTotals(o);
      const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
      // Apply discount fields
      o.discount = discType === 'percent' ? discVal : round2(discRupees);
      o.discountType = discType;
      o.taxAmount = tax;
      o.total = total;
      o.paid = true;
      o.payment = 'Paid';
      o.paymentMethod = discType === 'complimentary' ? 'Cash' : ui.settlementMethod;
      o.amountPaid = discType === 'complimentary' ? 0 : total;
      o.posStatus = 'closed';
      o.status = orderTypeKey(o) === 'delivery' ? 'Delivered' : 'Served';
      o.closedAt = new Date().toISOString();
      const paidNo = orderNoOf(o);
      ui.settlementOrderNo = null;
      ui.settlementMethod = 'Cash';
      ui.settlementDiscount = 0;
      ui.settlementDiscountType = 'amount';
      ui.billDiscountOrderNo = null;
      ui.billDiscount = 0;
      ui.billDiscountType = 'amount';
      navigate('bill', { orderNo: paidNo, billFresh: false }, false);
      saveState();
    };

    // Cancel
    settlementOverlay.querySelector('#pos-settlement-cancel').onclick = () => {
      ui.settlementOrderNo = null;
      ui.settlementMethod = 'Cash';
      ui.settlementDiscount = 0;
      ui.settlementDiscountType = 'amount';
      render();
    };
  }

  let _prevRoute = null;

  function render() {
    if (!ctx) return;
    document.body.classList.add('pos-active');
    const app = ctx.app;
    const existingFrame = app.querySelector('#pos-frame');
    const routeChanged = _prevRoute !== ui.route;
    _prevRoute = ui.route;

    const doRender = () => {
      app.innerHTML = `<div class="pos-shell"><div class="pos-frame${routeChanged ? ' entering' : ''}" id="pos-frame"></div>${renderChooserModal()}${renderDishModal()}${renderOrderPopup()}${renderSettlementModal()}</div>`;
      const frame = app.querySelector('#pos-frame');

      if (ui.route === 'home') renderHome(frame);
      else if (ui.route === 'orders') renderOrdersHub(frame);
      else if (ui.route === 'table') renderSharedTable(frame);
      else if (ui.route === 'dine') renderDineOrder(frame);
      else if (ui.route === 'menu') renderMenu(frame);
      else if (ui.route === 'cart') renderCart(frame);
      else if (ui.route === 'customer') renderCustomer(frame);
      else if (ui.route === 'bill') renderBill(frame);
      else if (ui.route === 'closed') renderClosedOrders(frame);
      else renderHome(frame);

      bindOverlays(app);
      bindSettlementOverlay(app);
    };

    // Fade out only on actual route changes, not modal/overlay interactions
    if (existingFrame && routeChanged) {
      existingFrame.classList.add('fading-out');
      setTimeout(doRender, 200);
    } else {
      doRender();
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !ui.homeMenuOpen) return;
    ui.homeMenuOpen = false;
    render();
    document.querySelector('#pos-home-menu-btn')?.focus();
  });

  window.AlFarooqPOS = {
  __themeInit: (() => { const t = localStorage.getItem('al-farooq-theme') || 'light'; document.documentElement.dataset.theme = t; })(),
    mount(adapter) {
      ctx = adapter;
      ui.route = 'home';
      ui.history = [];
      ui.homeMenuOpen = false;
      ui.chooserOpen = false;
      ui.orderPopupNo = null;
      ui.dishModal = null;
      if (!clockTimer) {
        clockTimer = setInterval(() => {
          if (ctx && ctx.isPosActive() && ['orders', 'table', 'dine'].includes(ui.route)) {
            render();
          }
        }, 60000);
      }
      render();
    },
    render,
    unmount() {
      document.body.classList.remove('pos-active');
    },
  };
})();
