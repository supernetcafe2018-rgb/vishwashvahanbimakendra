const btn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
const form = document.getElementById('enquiry');

btn.addEventListener('click', () => {
  btn.setAttribute('aria-expanded', menu.classList.toggle('open'));
});
menu.addEventListener('click', e => {
  if (e.target.closest('a')) {
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }
});

// Service card dabane par form mein wahi seva chun jaye
document.querySelectorAll('[data-service]').forEach(card => {
  card.addEventListener('click', () => { form.service.value = card.dataset.service; });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const text = `नमस्ते, मेरा नाम ${form.elements.name.value} है।\nगाड़ी नंबर: ${form.vehicle.value || '-'}\nसेवा: ${form.service.value}`;
  window.open('https://wa.me/919506252526?text=' + encodeURIComponent(text), '_blank');
});
