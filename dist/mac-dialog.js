// 2026 Minimalist Custom Dialog enhancer: sticky frosted header + MacBook red exit button.
(() => {
  function enhanceDialog(dialog) {
    if (!(dialog instanceof HTMLDialogElement) || dialog.dataset.macDialog === 'true') return;
    dialog.dataset.macDialog = 'true';

    // Hide standalone legacy close buttons
    for (const btn of dialog.querySelectorAll(':scope > button, :scope > .all-saved-head > button')) {
      const txt = (btn.textContent || '').trim();
      if (['ပိတ်ရန်', 'ပိတ်မည်', 'Close', '×', '✕'].includes(txt)) {
        btn.dataset.macLegacyClose = 'true';
      }
    }

    const header = document.createElement('div');
    header.className = 'mac-dialog-header';

    // Move existing dialog heading into the unified sticky header
    const existingWrapper = dialog.querySelector(':scope > .dialog-head, :scope > .controls-head, :scope > .all-saved-head');
    const titleEl = (existingWrapper && existingWrapper.querySelector('h2, h3'))
      || dialog.querySelector(':scope > h2, :scope > h3');

    if (titleEl) {
      header.append(titleEl);
      if (existingWrapper) {
        const remainingVisible = [...existingWrapper.children].filter(
          (el) => el.tagName !== 'FORM' && !el.classList.contains('dialog-close') && el.dataset.macLegacyClose !== 'true'
        );
        if (remainingVisible.length === 0) existingWrapper.remove();
      }
    } else {
      const spacer = document.createElement('h2');
      spacer.textContent = '';
      header.append(spacer);
    }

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

    header.append(closeBtn);
    dialog.prepend(header);

    // Subtle scrolled state on sticky header
    dialog.addEventListener('scroll', () => {
      header.classList.toggle('is-scrolled', dialog.scrollTop > 6);
    }, { passive: true });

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
