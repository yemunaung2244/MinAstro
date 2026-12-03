// Automatically enhance every <dialog> with a pinned top-right MacBook-style red close button.
(() => {
  function enhanceDialog(dialog) {
    if (!(dialog instanceof HTMLDialogElement) || dialog.dataset.macDialog === 'true') return;
    dialog.dataset.macDialog = 'true';

    // Hide standalone legacy close buttons (e.g. bottom "ပိတ်ရန်" button)
    for (const btn of dialog.querySelectorAll(':scope > button, :scope > .all-saved-head > button')) {
      const txt = (btn.textContent || '').trim();
      if (['ပိတ်ရန်', 'ပိတ်မည်', 'Close', '×', '✕'].includes(txt)) {
        btn.dataset.macLegacyClose = 'true';
      }
    }

    const bar = document.createElement('div');
    bar.className = 'mac-dialog-close-bar';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'mac-dialog-close';
    closeBtn.setAttribute('aria-label', 'ပိတ်ရန်');
    closeBtn.title = 'ပိတ်ရန်';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dialog.close();
    });

    bar.append(closeBtn);
    dialog.prepend(bar);

    // Clicking on the backdrop closes the dialog smoothly
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  function scan() {
    document.querySelectorAll('dialog').forEach(enhanceDialog);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan);
  } else {
    scan();
  }

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node instanceof HTMLDialogElement) {
          enhanceDialog(node);
        } else if (node instanceof Element) {
          node.querySelectorAll('dialog').forEach(enhanceDialog);
        }
      }
    }
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    });
  }
})();
