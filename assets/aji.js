/* AJI Tea: small behaviours for the aji-* sections (mobile menu, product photos, quantity, variants, Subscribe & save). */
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

  // The price in the buy box: the variant's, or the chosen subscription's (with the one-time price struck through).
  function setPrice(form, price, compare) {
    const target = form && form.querySelector('[data-aji-price]');
    if (!target || !price) return;
    target.textContent = '';
    if (compare) {
      const was = document.createElement('s');
      was.textContent = compare;
      target.append(was, ' ');
    }
    target.append(price);
  }

  // Subscribe & save (snippets/aji-purchase-options.liquid): keep the hidden selling_plan input, the price and
  // the plan details in step with the chosen option. `force` also resets the price for "One-time purchase".
  function syncPlans(plans, force) {
    if (!plans) return;
    const input = plans.querySelector('[data-aji-plan-input]');
    const set = plans.querySelector('[data-aji-plans-variant]:not([hidden])');
    const radio = set ? set.querySelector('.aji-plan__radio:checked') : null;
    input.value = radio ? radio.value : '';
    plans.querySelectorAll('[data-aji-plan-group]').forEach((group) => {
      group.classList.toggle('is-selected', !!radio && group.contains(radio));
    });
    if (radio && (radio.value || force)) setPrice(plans.closest('form'), radio.dataset.price, radio.dataset.compare);
  }

  function choosePlanOption(select) {
    const option = select.selectedOptions[0];
    const group = select.closest('[data-aji-plan-group]');
    if (!option || !group) return;
    const radio = group.querySelector('.aji-plan__radio');
    radio.value = option.value;
    radio.dataset.price = option.dataset.price;
    radio.dataset.compare = option.dataset.compare;
    radio.checked = true;
    group.querySelector('[data-aji-plan-price]').textContent = option.dataset.perDelivery;
    const save = group.querySelector('[data-aji-plan-save]');
    save.textContent = option.dataset.save;
    save.hidden = !option.dataset.save;
    group.querySelectorAll('[data-aji-plan-desc]').forEach((desc) => {
      desc.hidden = desc.dataset.ajiPlanDesc !== option.value;
    });
    syncPlans(group.closest('[data-aji-plans]'), true);
  }

  // Products with several variants: keep the price, the button and the subscription options in step with the
  // chosen variant.
  function syncVariant(select) {
    const option = select.selectedOptions[0];
    const form = select.closest('form');
    if (!option || !form) return;
    setPrice(form, option.dataset.price, option.dataset.compare);
    const plans = form.querySelector('[data-aji-plans]');
    if (plans) {
      plans.querySelectorAll('[data-aji-plans-variant]').forEach((set) => {
        const match = set.dataset.ajiPlansVariant === option.value;
        set.hidden = !match;
        set.disabled = !match;
      });
      syncPlans(plans, false);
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
    if (event.target.matches('.aji-plan__radio')) syncPlans(event.target.closest('[data-aji-plans]'), true);
    if (event.target.matches('[data-aji-plan-select]')) choosePlanOption(event.target);
  });

  const init = () => {
    document.querySelectorAll('.aji-qty').forEach(syncQuantity);
    document.querySelectorAll('[data-aji-plans]').forEach((plans) => syncPlans(plans, false));
  };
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
