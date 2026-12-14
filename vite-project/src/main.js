import './style.css';

// Получаем элементы формы и галереи из HTML
const titleInput = document.getElementById('artifact-title');
const categoryInput = document.getElementById('artifact-category');
const imageInput = document.getElementById('artifact-image');
const addBtn = document.getElementById('add-btn');
const gallery = document.getElementById('gallery');
const searchInput = document.getElementById('search-input');
const categoryTabs = document.getElementById('category-tabs');
const artifactCount = document.getElementById('artifact-count');
const emptyState = document.getElementById('empty-state');
const messageBanner = document.getElementById('message-banner');
const themeBtn = document.getElementById('theme-btn');

// Получаем элементы модального окна
const detailModal = document.getElementById('detail-modal');
const modalImage = document.getElementById('modal-image');
const modalCategory = document.getElementById('modal-category');
const modalTitle = document.getElementById('modal-title');
const modalClose = document.getElementById('modal-close');
const modalDone = document.getElementById('modal-done');

// Список категорий нужен, чтобы не создавать одинаковые вкладки повторно
const categoryList = new Map();
let activeCategory = 'all';

// Показываем сообщение, если пользователь ввёл не все обязательные данные
function showMessage(message) {
    messageBanner.textContent = message;
    messageBanner.hidden = false;
}

function hideMessage() {
    messageBanner.textContent = '';
    messageBanner.hidden = true;
}

// Добавляем вкладку только в том случае, если такой категории ещё нет
function addCategoryTab(category) {
    const categoryKey = category.toLocaleLowerCase('ru-RU');

    if (!categoryList.has(categoryKey)) {
        categoryList.set(categoryKey, category);

        const tab = document.createElement('button');
        tab.type = 'button';
        tab.classList.add('category-tab');
        tab.setAttribute('data-category', categoryKey);
        tab.setAttribute('aria-pressed', 'false');
        tab.textContent = category;

        categoryTabs.append(tab);
    }
}

// Обновляем количество карточек в галерее
function updateCounter() {
    const cards = gallery.querySelectorAll('.artifact-card');
    artifactCount.textContent = cards.length;
}

// Применяем поиск и выбранную категорию к карточкам
function filterGallery() {
    const searchValue = searchInput.value.trim().toLocaleLowerCase('ru-RU');
    const cards = gallery.querySelectorAll('.artifact-card');
    let visibleCards = 0;

    cards.forEach((card) => {
        const cardCategory = card.dataset.category;
        const cardText = card.textContent.toLocaleLowerCase('ru-RU');
        const matchesCategory = activeCategory === 'all' || cardCategory === activeCategory;
        const matchesSearch = cardText.includes(searchValue);

        if (matchesCategory && matchesSearch) {
            card.hidden = false;
            visibleCards += 1;
        } else {
            card.hidden = true;
        }
    });

    if (cards.length === 0) {
        emptyState.textContent = 'Пока галерея пуста. Добавьте первый артефакт с помощью формы выше.';
        emptyState.hidden = false;
    } else if (visibleCards === 0) {
        emptyState.textContent = 'По выбранной категории или запросу ничего не найдено.';
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }

    updateCounter();
}

// Открываем модальное окно с подробностями выбранной карточки
function openModal(card) {
    const cardImage = card.querySelector('.artifact-image');
    const cardTitle = card.querySelector('.artifact-title');
    const cardCategory = card.querySelector('.artifact-category');

    modalTitle.textContent = cardTitle.textContent;
    modalCategory.textContent = cardCategory.textContent;

    if (cardImage.getAttribute('src')) {
        modalImage.setAttribute('src', cardImage.getAttribute('src'));
        modalImage.setAttribute('alt', cardTitle.textContent);
        modalImage.setAttribute('loading', 'lazy');
        modalImage.setAttribute('decoding', 'async');
    } else {
        modalImage.removeAttribute('src');
        modalImage.setAttribute('alt', 'Изображение отсутствует');
    }

    detailModal.classList.add('is-open');
    detailModal.setAttribute('aria-hidden', 'false');
    modalClose.focus();
}

// Закрываем модальное окно и очищаем временные данные изображения
function closeModal() {
    detailModal.classList.remove('is-open');
    detailModal.setAttribute('aria-hidden', 'true');
    modalImage.removeAttribute('src');
    modalTitle.textContent = '';
    modalCategory.textContent = '';
}

// Создаём карточку динамически, используя данные из формы
function createArtifactCard(title, category, imageUrl) {
    const card = document.createElement('article');
    card.classList.add('artifact-card');
    card.dataset.category = category.toLocaleLowerCase('ru-RU');

    const image = document.createElement('img');
    image.classList.add('artifact-image');
    image.setAttribute('src', imageUrl);
    image.setAttribute('alt', title);
    image.setAttribute('loading', 'lazy');
    image.setAttribute('decoding', 'async');

    const info = document.createElement('div');
    info.classList.add('artifact-info');

    const categoryText = document.createElement('p');
    categoryText.classList.add('artifact-category');
    categoryText.textContent = category;

    const titleText = document.createElement('h3');
    titleText.classList.add('artifact-title');
    titleText.textContent = title;

    const actions = document.createElement('div');
    actions.classList.add('card-actions');

    const favoriteBtn = document.createElement('button');
    favoriteBtn.type = 'button';
    favoriteBtn.classList.add('card-action');
    favoriteBtn.textContent = 'В избранное';
    favoriteBtn.setAttribute('aria-pressed', 'false');

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.classList.add('card-action', 'delete-action');
    deleteBtn.textContent = 'Удалить';

    // Добавляем созданные элементы в структуру карточки
    actions.append(favoriteBtn, deleteBtn);
    info.append(categoryText, titleText, actions);
    card.append(image, info);

    // Удаляем карточку и обновляем счётчик
    deleteBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        card.remove();
        filterGallery();
    });

    // Добавляем или убираем карточку из избранного через if/else
    favoriteBtn.addEventListener('click', (event) => {
        event.stopPropagation();

        if (card.classList.contains('favorite')) {
            card.classList.remove('favorite');
            favoriteBtn.classList.remove('favorite-active');
            favoriteBtn.textContent = 'В избранное';
            favoriteBtn.setAttribute('aria-pressed', 'false');
        } else {
            card.classList.add('favorite');
            favoriteBtn.classList.add('favorite-active');
            favoriteBtn.textContent = 'В избранном';
            favoriteBtn.setAttribute('aria-pressed', 'true');
        }
    });

    // Подсвечиваем карточку при наведении мыши
    card.addEventListener('mouseover', (event) => {
        if (!card.contains(event.relatedTarget)) {
            card.classList.add('is-hovered');
        }
    });

    card.addEventListener('mouseout', (event) => {
        if (!card.contains(event.relatedTarget)) {
            card.classList.remove('is-hovered');
        }
    });

    // Открываем подробности по клику на карточку
    card.addEventListener('click', () => openModal(card));

    // Открываем подробности по Enter, если карточка выбрана с клавиатуры
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            openModal(card);
        }
    });

    gallery.appendChild(card);
}

// Добавляем артефакт по нажатию кнопки
addBtn.addEventListener('click', () => {
    const title = titleInput.value.trim();
    const category = categoryInput.value.trim();
    const imageUrl = imageInput.value.trim();

    // Проверяем заполнение всех полей, иначе карточку не создаём
    if (!title || !category || !imageUrl) {
        showMessage('Заполните название, категорию и URL изображения. Карточка не создана.');
        return;
    } else {
        try {
            const parsedUrl = new URL(imageUrl, window.location.href);
            if (!['http:', 'https:', 'file:', 'data:'].includes(parsedUrl.protocol) || (parsedUrl.protocol === 'data:' && !imageUrl.startsWith('data:image/'))) {
                showMessage('Укажите корректный URL изображения.');
                return;
            }
        } catch (error) {
            showMessage('Укажите корректный URL изображения.');
            return;
        }
    }

    hideMessage();
    addCategoryTab(category);
    createArtifactCard(title, category, imageUrl);

    // После добавления очищаем поля формы
    titleInput.value = '';
    categoryInput.value = '';
    imageInput.value = '';

    // Сбрасываем поиск и показываем новую категорию
    searchInput.value = '';
    activeCategory = 'all';
    categoryTabs.querySelectorAll('.category-tab').forEach((tab) => {
        const isActive = tab.dataset.category === 'all';
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-pressed', String(isActive));
    });

    filterGallery();
});

// Фильтруем карточки при вводе поискового запроса
searchInput.addEventListener('input', filterGallery);

// Обрабатываем нажатия на вкладки категорий
categoryTabs.addEventListener('click', (event) => {
    const selectedTab = event.target.closest('.category-tab');

    if (selectedTab) {
        activeCategory = selectedTab.dataset.category;

        categoryTabs.querySelectorAll('.category-tab').forEach((tab) => {
            const isActive = tab === selectedTab;
            tab.classList.toggle('active', isActive);
            tab.setAttribute('aria-pressed', String(isActive));
        });

        filterGallery();
    }
});

// Переключаем тему страницы с помощью classList.toggle()
themeBtn.addEventListener('click', () => {
    const darkModeEnabled = document.body.classList.toggle('dark-theme');
    themeBtn.textContent = darkModeEnabled ? 'Светлая тема' : 'Тёмная тема';
    themeBtn.setAttribute('aria-pressed', String(darkModeEnabled));
});

// Обработчики закрытия модального окна
modalClose.addEventListener('click', closeModal);
modalDone.addEventListener('click', closeModal);
detailModal.addEventListener('click', (event) => {
    if (event.target.hasAttribute('data-close-modal')) {
        closeModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && detailModal.classList.contains('is-open')) {
        closeModal();
    }
});

// Начальное состояние страницы
updateCounter();
filterGallery();
