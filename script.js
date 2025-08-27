const API_URL = '/api';
const translations = {
  rus: {
    main: 'Главная',
    createAd: 'Создать объявление',
    admin: 'Админ панель',
    search: 'Поиск...',
    minPrice: 'Мин цена (грн)',
    maxPrice: 'Макс цена (грн)',
    allCities: 'Все города',
    apply: 'Применить',
    createTitle: 'Создать объявление',
    title: 'Название',
    price: 'Цена (грн)',
    description: 'Описание',
    city: 'Город',
    username: 'Telegram username (без @)',
    submit: 'Отправить на модерацию',
    cancel: 'Отмена',
    writeSeller: 'Написать продавцу',
    close: 'Закрыть',
    adminTitle: 'Админ панель',
    password: 'Пароль',
    login: 'Войти',
    approve: 'Одобрить',
    reject: 'Отклонить'
  },
  ukr: {
    main: 'Головна',
    createAd: 'Створити оголошення',
    admin: 'Адмін панель',
    search: 'Пошук...',
    minPrice: 'Мін ціна (грн)',
    maxPrice: 'Макс ціна (грн)',
    allCities: 'Всі міста',
    apply: 'Застосувати',
    createTitle: 'Створити оголошення',
    title: 'Назва',
    price: 'Ціна (грн)',
    description: 'Опис',
    city: 'Місто',
    username: 'Telegram username (без @)',
    submit: 'Відправити на модерацію',
    cancel: 'Скасувати',
    writeSeller: 'Написати продавцю',
    close: 'Закрити',
    adminTitle: 'Адмін панель',
    password: 'Пароль',
    login: 'Увійти',
    approve: 'Схвалити',
    reject: 'Відхилити'
  }
};

let lang = localStorage.getItem('lang') || 'rus';
let theme = localStorage.getItem('theme') || 'dark';
let currentCategory = 'all';
let initData = Telegram.WebApp.initData;

document.body.classList.add(theme);
updateThemeIcon();
document.getElementById('lang-select').value = lang;
updateTranslations();

function updateTranslations() {
  document.querySelector('[data-category="all"]').textContent = translations[lang].main;
  document.getElementById('submit-ad-btn').textContent = translations[lang].createAd;
  document.getElementById('admin-btn').textContent = translations[lang].admin;
  document.getElementById('search').placeholder = translations[lang].search;
  document.getElementById('min-price').placeholder = translations[lang].minPrice;
  document.getElementById('max-price').placeholder = translations[lang].maxPrice;
  document.getElementById('city-select').options[0].text = translations[lang].allCities;
  document.getElementById('apply-filters').textContent = translations[lang].apply;
  // Другие переводы обновляются динамически в формах
}

function updateThemeIcon() {
  document.getElementById('theme-toggle').innerHTML = theme === 'dark' ? '☀️' : '🌙';
}

function fetchAds() {
  const search = document.getElementById('search').value;
  const min_price = document.getElementById('min-price').value;
  const max_price = document.getElementById('max-price').value;
  const city = document.getElementById('city-select').value;
  const params = new URLSearchParams({ search, min_price, max_price, city });
  if (currentCategory !== 'all') params.append('category', currentCategory);

  fetch(`${API_URL}/ads?${params}`, {
    headers: { 'X-Telegram-InitData': initData }
  })
    .then(res => res.json())
    .then(ads => {
      const grid = document.getElementById('ads-grid');
      grid.innerHTML = '';
      ads.forEach((ad, index) => {
        const card = document.createElement('div');
        card.classList.add('ad-card');
        card.style.animationDelay = `${index * 0.1}s`;
        card.innerHTML = `
          <img src="${ad.photos[0] || ''}" alt="${ad.title}">
          <h3>${ad.title}</h3>
          <div class="price">${ad.price} грн</div>
          <div class="city">${ad.city}</div>
        `;
        card.onclick = () => showAdDetail(ad);
        grid.appendChild(card);
      });
    });
}

function showAdDetail(ad) {
  const content = document.querySelector('#ad-detail .modal-content');
  content.innerHTML = `
    <h2>${ad.title}</h2>
    ${ad.photos.map(photo => `<img src="${photo}" alt="">`).join('')}
    <p>${ad.description}</p>
    <div class="price">${ad.price} грн</div>
    <div class="city">${ad.city}</div>
    <button id="write-seller">${translations[lang].writeSeller}</button>
    <button id="close-detail">${translations[lang].close}</button>
  `;
  document.getElementById('ad-detail').classList.remove('hidden');
  document.getElementById('write-seller').onclick = () => {
    Telegram.WebApp.openTelegramLink(`https://t.me/${ad.username}`);
  };
  document.getElementById('close-detail').onclick = () => {
    document.getElementById('ad-detail').classList.add('hidden');
  };
}

document.getElementById('apply-filters').onclick = fetchAds;

document.querySelectorAll('.categories li').forEach(li => {
  li.onclick = () => {
    document.querySelectorAll('.categories li').forEach(l => l.classList.remove('active'));
    li.classList.add('active');
    currentCategory = li.dataset.category;
    fetchAds();
  };
});

document.getElementById('theme-toggle').onclick = () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  document.body.classList.toggle('light');
  updateThemeIcon();
  localStorage.setItem('theme', theme);
};

document.getElementById('lang-select').onchange = e => {
  lang = e.target.value;
  localStorage.setItem('lang', lang);
  updateTranslations();
  fetchAds();
};

document.getElementById('submit-ad-btn').onclick = () => {
  const content = document.querySelector('#submit-form .modal-content');
  content.querySelector('h2').textContent = translations[lang].createTitle;
  content.querySelector('#title').placeholder = translations[lang].title;
  content.querySelector('#price').placeholder = translations[lang].price;
  content.querySelector('#description').placeholder = translations[lang].description;
  content.querySelector('#city').placeholder = translations[lang].city;
  content.querySelector('#username').placeholder = translations[lang].username;
  content.querySelector('#submit-ad').textContent = translations[lang].submit;
  content.querySelector('#cancel-submit').textContent = translations[lang].cancel;
  document.getElementById('submit-form').classList.remove('hidden');
};

document.getElementById('cancel-submit').onclick = () => {
  document.getElementById('submit-form').classList.add('hidden');
};

document.getElementById('submit-ad').onclick = () => {
  const formData = new FormData();
  formData.append('title', document.getElementById('title').value);
  formData.append('category', document.getElementById('category').value);
  formData.append('price', document.getElementById('price').value);
  formData.append('description', document.getElementById('description').value);
  formData.append('city', document.getElementById('city').value);
  formData.append('username', document.getElementById('username').value);
  const photos = document.getElementById('photos').files;
  for (let i = 0; i < photos.length; i++) {
    formData.append('photos', photos[i]);
  }

  fetch(`${API_URL}/submit-ad`, {
    method: 'POST',
    headers: { 'X-Telegram-InitData': initData },
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert('Объявление отправлено на модерацию');
        document.getElementById('submit-form').classList.add('hidden');
      }
    });
};

document.getElementById('admin-btn').onclick = () => {
  const content = document.querySelector('#admin-panel .modal-content');
  content.querySelector('h2').textContent = translations[lang].adminTitle;
  content.querySelector('#admin-password').placeholder = translations[lang].password;
  content.querySelector('#admin-login').textContent = translations[lang].login;
  document.getElementById('admin-panel').classList.remove('hidden');
  document.getElementById('pending-ads').classList.add('hidden');
};

document.getElementById('admin-login').onclick = () => {
  const password = document.getElementById('admin-password').value;
  fetch(`${API_URL}/admin/pending`, {
    headers: { 'X-Admin-Password': password }
  })
    .then(res => res.json())
    .then(ads => {
      const pending = document.getElementById('pending-ads');
      pending.innerHTML = '';
      ads.forEach(ad => {
        const card = document.createElement('div');
        card.classList.add('ad-card');
        card.innerHTML = `
          <h3>${ad.title}</h3>
          <p>${ad.description}</p>
          <button onclick="adminAction('approve', ${ad.id}, '${password}')">${translations[lang].approve}</button>
          <button onclick="adminAction('reject', ${ad.id}, '${password}')">${translations[lang].reject}</button>
        `;
        pending.appendChild(card);
      });
      pending.classList.remove('hidden');
    })
    .catch(() => alert('Неверный пароль'));
};

window.adminAction = (action, id, password) => {
  fetch(`${API_URL}/admin/${action}/${id}`, {
    method: 'POST',
    headers: { 'X-Admin-Password': password }
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert(`Объявление ${action === 'approve' ? 'одобрено' : 'отклонено'}`);
        document.getElementById('admin-login').click();
      }
    });
};

// Close modals on outside click
window.onclick = (event) => {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    if (event.target === modal) {
      modal.classList.add('hidden');
    }
  });
};

// Инициализация
Telegram.WebApp.ready();
fetchAds();