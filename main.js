const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('.compare input').forEach(slider => {
  const update = () => slider.closest('.compare').style.setProperty('--split', slider.value + '%');
  slider.addEventListener('input', update);
  update();
});

const filters = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-type]');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  cards.forEach(card => {
    card.hidden = button.dataset.filter !== 'all' && card.dataset.type !== button.dataset.filter;
  });
}));

const form = document.querySelector('#estimate-form');
const photos = document.querySelector('#photos');
const preview = document.querySelector('#preview');
const fileError = document.querySelector('#file-error');
let previewUrls = [];
photos.addEventListener('change', () => {
  previewUrls.forEach(url => URL.revokeObjectURL(url));
  previewUrls = [];
  preview.replaceChildren();
  fileError.textContent = '';
  const files = Array.from(photos.files);
  if (files.length > 8 || files.some(file => !file.type.startsWith('image/') || file.size > 10 * 1024 * 1024)) {
    photos.value = '';
    fileError.textContent = 'Выберите до 8 изображений, каждое не больше 10 МБ.';
    return;
  }
  files.forEach(file => {
    const url = URL.createObjectURL(file);
    previewUrls.push(url);
    const img = document.createElement('img');
    img.src = url;
    img.alt = file.name;
    preview.append(img);
  });
});

const result = document.querySelector('#form-result');
const message = document.querySelector('#message');
const copyStatus = document.querySelector('#copy-status');
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const contact = String(data.get('contact')).trim();
  message.value = [
    'Здравствуйте! Хотелось бы уточнить стоимость кузовного ремонта.',
    'Автомобиль: ' + String(data.get('model')).trim(),
    'Тип: ' + data.get('type'),
    'Повреждения: ' + String(data.get('damage')).trim(),
    contact ? 'Связь: ' + contact : '',
    photos.files.length ? 'Фото повреждений прикреплю к сообщению.' : ''
  ].filter(Boolean).join('\n');
  result.hidden = false;
  copyStatus.textContent = 'Скопируйте текст и прикрепите выбранные фотографии в сообщении сообществу.';
  result.scrollIntoView({behavior: 'smooth', block: 'nearest'});
});
document.querySelector('#copy-message').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    copyStatus.textContent = 'Текст скопирован. Откройте ВКонтакте и вставьте сообщение.';
  } catch {
    message.focus();
    message.select();
    copyStatus.textContent = 'Текст выделен. Скопируйте его с помощью Ctrl+C или меню телефона.';
  }
});