/* AJI Tea: small behaviours for the aji-* sections (mobile menu, product photos, quantity, variants). */
(() => {
  const closeMenus = (except) => {
    document.querySelectorAll('.aji-menu[open]').forEach((menu) => {
      if (menu !== except) menu.removeAttribute('open');
    });
  };

  document.addEventListener('click', (event) => {
    const target = event.target;

    const navLink = target.closest('.aji-mobile-nav a');
    if (navLink) navLink.closest('details').removeAttribute('open');
    closeMenus(target.closest('.aji-menu'));

    const photoButton = target.closest('[data-aji-photo]');
    if (photoButton) {
      const media = photoButton.closest('[data-aji-media]');
      media.querySelectorAll('[data-aji-photo]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button === photoButton));
      });
      media.querySelectorAll('[data-aji-photo-target]').forEach((image) => {
        image.hidden = image.dataset.ajiPhotoTarget !== photoButton.dataset.ajiPhoto;
      });
    }

    const qtyButton = target.closest('[data-aji-qty]');
    if (qtyButton) {
      if (qtyButton.getAttribute('aria-disabled') === 'true') return;
      const wrapper = qtyButton.closest('.aji-qty');
      const input = wrapper.querySelector('input');
      input.value = (parseInt(input.value, 10) || 1) + Number(qtyButton.dataset.ajiQty);
      syncQuantity(wrapper);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = document.querySelector('.aji-menu[open]');
    if (!open) return;
    open.removeAttribute('open');
    open.querySelector('summary').focus();
  });

  function syncQuantity(wrapper) {
    const input = wrapper.querySelector('input');
    const min = parseInt(input.min, 10) || 1;
    const max = parseInt(input.max, 10) || 99;
    const value = Math.min(max, Math.max(min, parseInt(input.value, 10) || min));
    input.value = value;
    wrapper.querySelector('[data-aji-qty="-1"]').setAttribute('aria-disabled', String(value <= min));
    wrapper.querySelector('[data-aji-qty="1"]').setAttribute('aria-disabled', String(value >= max));
  }

  // Products with several variants: keep the price and the button in step with the chosen variant.
  function syncVariant(select) {
    const option = select.selectedOptions[0];
    const form = select.closest('form');
    if (!option || !form) return;
    const price = form.querySelector('[data-aji-price]');
    if (price) {
      price.textContent = '';
      if (option.dataset.compare) {
        const was = document.createElement('s');
        was.textContent = option.dataset.compare;
        price.append(was, ' ');
      }
      price.append(option.dataset.price);
    }
    const button = form.querySelector('button[type="submit"]');
    if (button) {
      const available = option.dataset.available === 'true';
      button.disabled = !available;
      const label = button.querySelector('span');
      if (label) label.textContent = available ? button.dataset.labelAdd : button.dataset.labelSoldOut;
    }
  }

  document.addEventListener('change', (event) => {
    const wrapper = event.target.closest('.aji-qty');
    if (wrapper) syncQuantity(wrapper);
    if (event.target.matches('[data-aji-variant]')) syncVariant(event.target);
  });

  const init = () => document.querySelectorAll('.aji-qty').forEach(syncQuantity);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('shopify:section:load', init);
  // Theme editor: selecting a gallery block (e.g. Nutrition facts) shows it.
  document.addEventListener('shopify:block:select', (event) => {
    const id = event.target.dataset && event.target.dataset.ajiPhotoTarget;
    const button = id && document.querySelector(`[data-aji-photo="${id}"]`);
    if (button) button.click();
  });
})();
