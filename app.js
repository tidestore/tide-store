/* ==========================================
   tide store — app.js
   ========================================== */
(() => {
  'use strict';

  const CFG = window.APP_CONFIG || {};
  const CATEGORIES = CFG.CATEGORIES || ['Одноразки', 'Жидкости', 'POD-системы', 'Жевательный табак'];
  const STORAGE_CART_KEY = 'tide_cart_v1';
  const STORAGE_AGE_KEY = 'tide_age_ok_v1';
  const STORAGE_LANG_KEY = 'tide_lang_v1';
  const STORAGE_THEME_KEY = 'tide_theme_v1';
  const STORAGE_FAVORITES_KEY = 'tide_favorites_v1';
  const STORAGE_LAST_ORDER_KEY = 'tide_last_order_v1';
  const STORAGE_STATS_RESET_KEY = 'tide_stats_reset_v1';
  const LOW_STOCK_THRESHOLD = 3;
  const SALE_CATEGORY_KEY = '__sale__';
  const SALE_MIN_DISCOUNT_PCT = 20;
  const BADGE_ORDER = ['HIT', 'NEW', 'SALE'];
  const DEFAULT_ACCENT = '#2F6BFF';
  const ACCENT_PRESETS = ['#2F6BFF', '#0F9F6E', '#C07A12', '#D64545', '#8B5CF6'];
  const HOME_COLLECTIONS = ['hit', 'new', 'discount'];

  const I18N = {
    ru: {
      city: 'Екатеринбург',
      admin: 'Админка',
      settings: 'Настройки',
      chatWithShop: 'Чат с магазином',
      cart: 'Корзина',
      catalogKicker: 'Каталог',
      heroTitle: 'tide store',
      loadingProducts: 'Загружаем товары...',
      cartTitle: 'Корзина',
      checkoutTitle: 'Оформление',
      nameLabel: 'Имя',
      namePh: 'Как вас обращаться?',
      phoneLabel: 'Телефон',
      deliveryMethodLabel: 'Способ получения',
      delivery: 'Доставка',
      pickup: 'Самовывоз',
      addressLabel: 'Адрес в Екатеринбурге',
      pickupAddressLabel: 'Адрес самовывоза (уточним в чате)',
      addressPh: 'Улица, дом, квартира',
      pickupPh: 'Например: заберу вечером',
      commentLabel: 'Комментарий к заказу',
      commentPh: 'Например: позвонить за 10 минут',
      checkoutNote: 'После оформления заказ сохранится в системе, а вам откроется чат с продавцом с готовым текстом заказа.',
      placeOrder: 'Оформить заказ',
      placingOrder: 'Оформляем...',
      orderPlaced: 'Заказ оформлен',
      orderSavedPrefix: 'Заказ №',
      orderSavedSuffix: ' сохранён. Откройте чат с продавцом и отправьте готовое сообщение.',
      openSellerTg: 'Открыть чат с продавцом в Telegram',
      openInAppChat: 'Чат внутри магазина',
      copyOrderText: 'Скопировать текст заказа',
      backToCatalog: 'Вернуться в каталог',
      adminTitle: 'Админка',
      addProduct: '+ Товар',
      ordersTab: 'Заказы',
      productsTab: 'Товары',
      chatsTab: 'Чаты',
      settingsTab: 'Настройки',
      activeOrders: 'Активные',
      archivedOrders: 'Архив',
      loadingOrders: 'Загрузка заказов...',
      refresh: 'Обновить',
      adminChatsHint: 'Откройте чат клиента, чтобы ответить.',
      selectChat: 'Выберите чат',
      adminChatSub: 'Сообщения клиентов из Mini App',
      chatNotSelected: 'Пока чат не выбран.',
      adminChatPlaceholder: 'Ответ клиенту...',
      send: 'Отправить',
      shopSettings: 'Настройки магазина',
      deliveryFeeLabel: 'Стоимость доставки (₽)',
      freeFromLabel: 'Бесплатная доставка от (₽, 0 = выключено)',
      serviceFeeLabel: 'Сервисный сбор (₽)',
      orderUsernameLabel: 'Telegram для заказов (username без @)',
      saveSettings: 'Сохранить настройки',
      productTitle: 'Товар',
      newProduct: 'Новый товар',
      nameField: 'Название',
      categoryField: 'Категория',
      priceField: 'Цена (₽)',
      oldPriceField: 'Старая цена (₽, для скидки)',
      oldPricePh: '0 = без скидки',
      discountField: 'Скидка',
      descField: 'Описание',
      descPh: 'Короткое описание',
      badgeField: 'Бейджи (можно несколько)',
      none: 'Нет',
      stockField: 'Количество (общее)',
      inStockField: 'В наличии',
      activeField: 'Показывать в каталоге',
      photoField: 'Фото товара',
      photoUrlPh: 'или ссылка на фото (https://...)',
      photoHint: 'Можно загрузить файл или вставить ссылку.',
      variantsTitle: 'Вкусы / варианты',
      variantsHint: 'Для жидкостей и табака. Если вариантов нет — оставьте пустым.',
      addFlavor: '+ Вкус',
      delete: 'Удалить',
      cancel: 'Отмена',
      save: 'Сохранить',
      close: 'Закрыть',
      ageTitle: 'Подтвердите возраст',
      ageText: 'В магазине представлены товары для взрослых. Вам есть 18 лет?',
      ageYes: 'Да, мне есть 18',
      ageNo: 'Нет',
      ageNote: 'Нажимая «Да», вы подтверждаете, что вам исполнилось 18 лет.',
      ageBlockedTitle: 'Вход ограничен',
      ageBlockedText: 'Магазин доступен только пользователям старше 18 лет.',
      settingsEyebrow: 'Настройки',
      settingsTitle: 'Вид приложения',
      settingsSub: 'Язык и тема сохраняются на этом устройстве.',
      languageLabel: 'Язык',
      themeLabel: 'Тема',
      themeLight: 'Светлая',
      themeDark: 'Тёмная',
      supportEyebrow: 'Поддержка',
      chatModalSub: 'Напишите вопрос по заказу, наличию или доставке. Ответ придёт здесь.',
      chatLoading: 'Загрузка чата...',
      chatQuickDelivery: 'Доставка',
      chatQuickStock: 'Наличие',
      chatQuickChange: 'Изменить заказ',
      noTgIdForChat: "У этого клиента нет Telegram ID для чата (заказ старый или без Telegram).",
      chatPlaceholder: 'Напишите сообщение...',
      chatUrgent: 'Срочный вопрос:',
      heroNoteFree: 'Доставка по Екатеринбургу · от {from} ₽ бесплатно',
      heroNotePaid: 'Доставка по Екатеринбургу · {fee} ₽ · от {from} ₽ бесплатно',
      heroNotePaidNoFree: 'Доставка по Екатеринбургу · {fee} ₽',
      emptyProducts: 'Товаров в этой категории пока нет.',
      noProductsFound: 'Товары не найдены. Проверьте Supabase и таблицу products.',
      loadError: 'Ошибка загрузки',
      cartEmpty: 'Корзина пуста',
      cartEmptyHint: 'Добавьте что-нибудь из каталога.',
      goToCatalog: 'Перейти в каталог',
      total: 'Итого',
      items: 'Товары',
      free: "Бесплатно",
      subtotal: 'Товары',
      deliveryFree: 'Бесплатно',
      checkout: 'Оформить',
      serviceFee: 'Сервисный сбор',
      sum: 'Сумма',
      toPay: 'К оплате',
      nameRequired: 'Введите имя',
      phoneRequired: 'Введите телефон',
      addressRequired: 'Введите адрес доставки по Екатеринбургу',
      cartEmptyToast: 'Корзина пуста',
      orderCreated: 'Заказ оформлен',
      orderError: 'Ошибка оформления заказа: ',
      orderSendError: 'Ошибка отправки заказа',
      copyDone: 'Текст заказа скопирован',
      copyFail: 'Не удалось скопировать',
      addedToCart: 'Добавлено в корзину',
      selectVariant: 'Выберите вариант',
      variantUnavailable: 'Этот вариант закончился',
      outOfStock: 'Нет в наличии',
      inStock: 'В наличии',
      left: 'Осталось',
      add: 'Добавить',
      choose: "Выбрать",
      inCartBtn: "В корзине",
      flavor: "Вкус",
      pcs: 'шт.',
      edit: 'Редактировать',
      open: 'Открыть',
      hidden: 'Скрыт',
      noDesc: 'Без описания',
      noPhoto: 'Нет фото',
      noOrders: 'Заказов пока нет.',
      noActiveOrders: 'Активных заказов нет.',
      noArchivedOrders: 'В архиве пусто.',
      activeOrdersCount: 'Активные заказы: {n}',
      archivedOrdersCount: 'Архив заказов: {n}',
      orderNumber: 'Заказ №{n}',
      adminAccessChecking: 'Проверяем доступ...',
      adminChecking: 'Проверяем права администратора...',
      adminAccessDenied: 'Админ-доступ не подтверждён. Проверьте TELEGRAM_BOT_TOKEN в секретах Supabase и ADMIN_TG_ID.',
      adminAccessOk: 'Доступ подтверждён.',
      adminOpenFromTg: 'Откройте Mini App из Telegram (нужен initData).',
      adminNotConfigured: 'Supabase не настроен (config.js).',
      adminSupabaseNotConnected: 'Supabase не подключён.',
      settingsSaved: 'Настройки сохранены',
      settingsSaveError: 'Ошибка сохранения: ',
      settingsChatHint: "Чат в приложении работает после применения supabase-chat.sql в Supabase.",
      productSaved: 'Товар сохранён',
      productSaveError: 'Ошибка сохранения товара: ',
      productDeleted: 'Товар удалён',
      productDeleteError: 'Ошибка удаления: ',
      deleteProductConfirm: 'Удалить товар «{name}»? Это действие нельзя отменить.',
      fillNamePrice: 'Заполните название и цену',
      photoUploadFail: 'Не удалось загрузить фото. Вставьте ссылку на фото вручную.',
      photoUploadError: 'Ошибка загрузки фото: ',
      saveFirstForPhoto: 'Сначала сохраните товар, потом загрузите фото (или вставьте ссылку).',
      storageBucketMissing: 'Storage bucket не найден. Выполните SQL настройки (storage bucket product-images) или вставьте ссылку на фото.',
      chatEmpty: 'Пока сообщений нет. Напишите нам 👋',
      chatLoadError: 'Не удалось загрузить чат.',
      chatSendError: 'Не удалось отправить сообщение.',
      chatOpened: 'Чат открыт',
      chatOrderRef: 'Чат по заказу №{n}',
      chatNoTg: 'Этот чат без Telegram-ссылки (заказ без telegram user id).',
      adminChatsEmpty: 'Пока чатов нет.',
      adminChatsLoadError: 'Не удалось загрузить чаты.',
      selectChatHint: 'Выберите чат',
      replySent: 'Ответ отправлен',
      openChat: 'Открыть чат',
      noMessagesYet: 'Пока нет сообщений',
      you: 'Вы',
      client: 'Клиент',
      shop: 'Магазин',
      today: 'Сегодня',
      yesterday: 'Вчера',
      orderActionOpenChat: 'Чат',
      orderActionTelegram: 'Telegram',
      orderActionCopy: 'Скопировать',
      statusNew: 'Новый',
      statusAccepted: 'Принят',
      statusPacking: 'Собирается',
      statusDelivering: 'В пути',
      statusDone: 'Выдан',
      statusCanceled: 'Отменён',
      stockOf: 'из {n}',
      variantName: 'Название вкуса',
      variantStock: 'Остаток',
      price: 'Цена',
      oldPrice: 'Старая цена',
      discount: 'Скидка',
      noDiscount: '—',
      category_all: 'Все',
      category_disposable: 'Одноразки',
      category_liquids: 'Жидкости',
      category_pod: 'POD-системы',
      category_chew: 'Жевательный табак',
      category_sale: 'Слив-цена',
      saleEmpty: 'Сейчас в «Слив-цене» нет товаров со скидкой больше 20%.',
      saleHint: 'В «Слив-цену» автоматически попадают товары со скидкой больше 20% (из любой категории).',
      saleQualifies: 'Попадёт в «Слив-цену»: скидка {pct}% больше 20%.',
      searchPlaceholder: 'Поиск по названию или описанию...',
      searchClear: 'Очистить поиск',
      favorites: 'Избранное',
      favoritesEmpty: 'В избранном пока пусто. Нажмите ♥ на товаре, чтобы добавить его сюда.',
      addToFavorites: 'В избранное',
      removeFromFavorites: 'Убрать из избранного',
      searchNoResults: 'Ничего не найдено по запросу «{q}».',
      lowStockBadge: 'Заканчивается',
      lowStockLeft: 'Осталось {n} шт.',
      workingHoursLabel: 'Часы работы',
      workingHoursPh: 'Ежедневно 10:00–22:00',
      deliveryEtaLabel: 'Время доставки',
      deliveryEtaPh: 'Доставка 30–60 минут',
      defaultWorkingHours: 'Ежедневно 10:00–22:00',
      defaultDeliveryEta: 'Доставка 30–60 минут',
      statusAutoMessage: 'Заказ №{short}: статус — «{status}».',
      repeatOrder: 'Повторить заказ',
      repeatLastOrder: 'Повторить последний заказ',
      repeatAdded: 'Товары из заказа добавлены в корзину',
      repeatNothing: 'Товары из этого заказа сейчас недоступны',
      adminQuickHello: 'Здравствуйте! Чем могу помочь?',
      adminQuickAccepted: 'Заказ принят, скоро свяжемся.',
      adminQuickReady: 'Заказ готов, можно забирать.',
      adminQuickOnWay: 'Курьер выехал, ожидайте доставку.',
      adminQuickClarify: 'Уточните, пожалуйста, детали.',
      adminQuickThanks: 'Спасибо за заказ!',
      // Overview / dashboard
      overviewTab: 'Сводка',
      periodToday: 'Сегодня',
      period7d: '7 дней',
      period30d: '30 дней',
      periodAll: 'Всё время',
      loadingDashboard: 'Загружаем сводку...',
      dashUpdated: 'Обновлено: {time}',
      dashLoadError: 'Не удалось загрузить сводку',
      dashPeriodNow: 'за {label}',
      dashAllTime: 'за всё время',
      dashRevenue: 'Выручка',
      dashOrders: 'Заказов',
      dashAvgCheck: 'Средний чек',
      dashCanceled: 'Отменено',
      dashWithoutCanceled: 'без отменённых',
      dashByPaid: 'учтено заказов: {n}',
      dashCanceledSum: 'на {sum}',
      dashRevenueChart: 'Выручка за 14 дней',
      dashChartHint: 'Без отменённых заказов',
      dashTopProducts: 'Топ товаров',
      dashTopEmpty: 'За этот период продаж нет.',
      dashUnits: '{n} шт.',
      dashStatusTitle: 'Статусы заказов',
      dashDeliveryTitle: 'Способ получения',
      dashNoData: 'За выбранный период заказов нет.',
      dashNoDataAfterReset: 'После очистки статистики заказов за этот период пока нет.',
      dashResetTitle: 'Статистика',
      dashResetInfoDefault: 'Учитываются все заказы магазина.',
      dashResetInfoSince: 'Очищена {date}. Учитываются только заказы после этой даты.',
      dashResetBtn: 'Очистить статистику за месяц',
      dashResetUndo: 'Вернуть статистику',
      dashResetConfirmTitle: 'Очистить статистику за месяц?',
      dashResetConfirmText: 'Показатели сводки начнут считаться заново с текущего момента. Заказы, чаты и товары сохранятся.',
      dashResetConfirmTextUndo: 'Показатели сводки начнут считаться заново с текущего момента. Заказы, чаты и товары сохранятся. Очистку можно будет отменить кнопкой «Вернуть статистику».',
      dashResetConfirmBtn: 'Очистить',
      dashResetBusy: 'Очищаем...',
      dashResetDone: 'Статистика очищена',
      dashResetUndone: 'Статистика восстановлена',
      dashResetError: 'Не удалось обновить статистику: ',
      // Sharing / deep links
      shareGroupLabel: 'Поделиться',
      shareProduct: 'Поделиться товаром',
      shareShop: 'Поделиться магазином',
      shareShopHint: 'Отправит ссылку на каталог в выбранный чат Telegram.',
      shareProductText: '{name} — {price}',
      shareProductOld: 'вместо {old}, −{pct}%',
      shareShopText: '{shop} — вейп-шоп в Екатеринбурге. Каталог, наличие и заказ в Telegram Mini App.',
      linkCopied: 'Ссылка скопирована',
      productNotFound: 'Товар не найден или скрыт из каталога.',
      // Bot settings
      reviewsUrlLabel: 'Ссылка на ТГК с отзывами',
      reviewsUrlPh: 'https://t.me/...',
      reviewsUrlHint: 'Кнопка «Отзывы» в ответе бота на /start. Если пусто — используется канал по умолчанию.',
      reviewsUrlInvalid: 'Ссылка должна начинаться с https://',
      // Redesign v11 — navigation / home / catalog / profile
      mainNav: 'Основная навигация',
      navHome: 'Главная',
      navCatalog: 'Каталог',
      navCart: 'Корзина',
      navFavorites: 'Избранное',
      navProfile: 'Профиль',
      searchTitle: 'Поиск по каталогу',
      homeHeroLead: 'Витрина вкусов и расходников в Екатеринбурге. Без лишнего шума — только актуальное наличие и честные цены.',
      openCatalog: 'Смотреть каталог',
      browseEyebrow: 'Навигация',
      categoriesTitle: 'Категории',
      homeViewAll: 'Весь каталог',
      homeEditorialTitle: 'Доставка по Екатеринбургу',
      homeEditorialText: 'Курьером за 30–60 минут или самовывозом. Наличие, цены и скидки обновляются из каталога магазина.',
      homeHitTitle: 'Хиты',
      homeNewTitle: 'Новинки',
      homeDiscountTitle: 'Со скидкой',
      homeSectionEmpty: 'В этой подборке пока пусто.',
      homeLoading: 'Собираем витрину...',
      homeAllProducts: 'В каталоге',
      catalogAll: 'Все товары',
      catalogCount: 'Товаров: {n}',
      catalogCollectionHint: 'Подборка с главной',
      clearFilter: 'Сбросить',
      sortLabel: 'Сортировка',
      sortDefault: 'По популярности',
      sortPriceAsc: 'Сначала дешевле',
      sortPriceDesc: 'Сначала дороже',
      sortDiscount: 'Сначала со скидкой',
      sortName: 'По названию',
      continueShopping: 'Продолжить покупки',
      cartEyebrow: 'Заказ',
      checkoutEyebrow: 'Шаг 2 из 2',
      contactSectionTitle: 'Контактные данные',
      deliverySectionTitle: 'Получение',
      orderSummaryTitle: 'Ваш заказ',
      successEyebrow: 'Готово',
      profileEyebrow: 'Профиль',
      profileGuest: 'Гость',
      profileGuestHandle: 'Витрина открыта в браузере. Войдите через Telegram, чтобы писать в чат и оформлять заказы с профилем.',
      profileTgHandle: 'Telegram подключён',
      profileMenuTitle: 'Разделы',
      profileLastOrder: 'Последний заказ',
      profileRepeatOrder: 'Повторить',
      profileAboutTitle: 'О магазине',
      profileAboutText: 'tide store — вейп-шоп в Екатеринбурге. Витрина, наличие и заказ в Telegram Mini App.',
      profileAboutHours: 'Часы работы',
      profileAboutDelivery: 'Доставка',
      profileAboutPickup: 'Самовывоз',
      profilePickupValue: 'Бесплатно, адрес уточним в чате',
      ownerOnly: 'Только владелец',
      backToStore: 'К витрине',
      adminEyebrow: 'Управление',
      adminOverviewTitle: 'Сводка',
      adminOrdersTitle: 'Заказы',
      adminProductsTitle: 'Товары',
      adminChatTitle: 'Чаты',
      adminSettingsTitle: 'Настройки',
      themeAuto: 'Авто',
      profileThemeAuto: 'Авто',
      settingsSub: 'Язык и тема сохраняются на этом устройстве. «Авто» следует теме Telegram.',
      appearanceSettings: 'Оформление витрины',
      accentLabel: 'Акцентный цвет',
      accentHexLabel: 'HEX-код',
      accentPresetsLabel: 'Пресеты цвета',
      accentHint: 'Акцентный цвет кнопок, активных вкладок и выделений. По умолчанию — #2F6BFF.',
      accentContrastHint: 'Цвет текста на акцентных кнопках подбирается автоматически для контраста.',
      accentInvalid: 'Введите цвет в формате #RRGGBB',
      shopSettingsHint: 'Доставка, сборы и контакты. Сохраняются в настройках магазина.',
    },
    en: {
      city: 'Yekaterinburg',
      admin: 'Admin',
      settings: 'Settings',
      chatWithShop: 'Chat with shop',
      cart: 'Cart',
      catalogKicker: 'Catalog',
      heroTitle: 'tide store',
      loadingProducts: 'Loading products...',
      cartTitle: 'Cart',
      checkoutTitle: 'Checkout',
      nameLabel: 'Name',
      namePh: 'How should we call you?',
      phoneLabel: 'Phone',
      deliveryMethodLabel: 'Delivery method',
      delivery: 'Delivery',
      pickup: 'Pickup',
      addressLabel: 'Address in Yekaterinburg',
      pickupAddressLabel: 'Pickup details (we will confirm in chat)',
      addressPh: 'Street, house, apartment',
      pickupPh: 'For example: I will pick up in the evening',
      commentLabel: 'Order comment',
      commentPh: 'For example: call 10 minutes before arrival',
      checkoutNote: 'After placing the order it will be saved in the system and a chat with the seller will open with a ready-made message.',
      placeOrder: 'Place order',
      placingOrder: 'Placing...',
      orderPlaced: 'Order placed',
      orderSavedPrefix: 'Order #',
      orderSavedSuffix: ' has been saved. Open the seller chat and send the ready-made message.',
      openSellerTg: 'Open seller chat in Telegram',
      openInAppChat: 'In-app chat',
      copyOrderText: 'Copy order text',
      backToCatalog: 'Back to catalog',
      adminTitle: 'Admin',
      addProduct: '+ Product',
      ordersTab: 'Orders',
      productsTab: 'Products',
      chatsTab: 'Chats',
      settingsTab: 'Settings',
      activeOrders: 'Active',
      archivedOrders: 'Archive',
      loadingOrders: 'Loading orders...',
      refresh: 'Refresh',
      adminChatsHint: 'Open a customer chat to reply.',
      selectChat: 'Select a chat',
      adminChatSub: 'Customer messages from the Mini App',
      chatNotSelected: 'No chat selected yet.',
      adminChatPlaceholder: 'Reply to customer...',
      send: 'Send',
      shopSettings: 'Shop settings',
      deliveryFeeLabel: 'Delivery fee (₽)',
      freeFromLabel: 'Free delivery from (₽, 0 = off)',
      serviceFeeLabel: 'Service fee (₽)',
      orderUsernameLabel: 'Telegram for orders (username without @)',
      saveSettings: 'Save settings',
      productTitle: 'Product',
      newProduct: 'New product',
      nameField: 'Name',
      categoryField: 'Category',
      priceField: 'Price (₽)',
      oldPriceField: 'Old price (₽, for discount)',
      oldPricePh: '0 = no discount',
      discountField: 'Discount',
      descField: 'Description',
      descPh: 'Short description',
      badgeField: 'Badges (multiple)',
      none: 'None',
      stockField: 'Stock (total)',
      inStockField: 'In stock',
      activeField: 'Show in catalog',
      photoField: 'Product photo',
      photoUrlPh: 'or paste photo URL (https://...)',
      photoHint: 'You can upload a file or paste a link.',
      variantsTitle: 'Flavors / variants',
      variantsHint: 'For liquids and chew. Leave empty if there are no variants.',
      addFlavor: '+ Flavor',
      delete: 'Delete',
      cancel: 'Cancel',
      save: 'Save',
      close: 'Close',
      ageTitle: 'Confirm your age',
      ageText: 'This store contains age-restricted products. Are you 18 or older?',
      ageYes: 'Yes, I am 18+',
      ageNo: 'No',
      ageNote: 'By tapping “Yes”, you confirm that you are 18 years old or older.',
      ageBlockedTitle: 'Access restricted',
      ageBlockedText: 'This store is available only to users aged 18+.',
      settingsEyebrow: 'Settings',
      settingsTitle: 'App appearance',
      settingsSub: 'Language and theme are saved on this device.',
      languageLabel: 'Language',
      themeLabel: 'Theme',
      themeLight: 'Light',
      themeDark: 'Dark',
      supportEyebrow: 'Support',
      chatModalSub: 'Ask about your order, availability, or delivery. The reply will appear here.',
      chatLoading: 'Loading chat...',
      chatQuickDelivery: 'Delivery',
      chatQuickStock: 'Stock',
      chatQuickChange: 'Change order',
      noTgIdForChat: "This customer has no Telegram ID for chat (old order or no Telegram).",
      chatPlaceholder: 'Type a message...',
      chatUrgent: 'Urgent question:',
      heroNoteFree: 'Delivery in Yekaterinburg · free from {from} ₽',
      heroNotePaid: 'Delivery in Yekaterinburg · {fee} ₽ · free from {from} ₽',
      heroNotePaidNoFree: 'Delivery in Yekaterinburg · {fee} ₽',
      emptyProducts: 'No products in this category yet.',
      noProductsFound: 'No products found. Check Supabase and the products table.',
      loadError: 'Loading error',
      cartEmpty: 'Cart is empty',
      cartEmptyHint: 'Add something from the catalog.',
      goToCatalog: 'Go to catalog',
      total: 'Total',
      items: 'Items',
      free: "Free",
      subtotal: 'Items',
      deliveryFree: 'Free',
      checkout: 'Checkout',
      serviceFee: 'Service fee',
      sum: 'Subtotal',
      toPay: 'To pay',
      nameRequired: 'Enter your name',
      phoneRequired: 'Enter your phone number',
      addressRequired: 'Enter a delivery address in Yekaterinburg',
      cartEmptyToast: 'Cart is empty',
      orderCreated: 'Order placed',
      orderError: 'Order error: ',
      orderSendError: 'Order send error',
      copyDone: 'Order text copied',
      copyFail: 'Could not copy',
      addedToCart: 'Added to cart',
      selectVariant: 'Choose a variant',
      variantUnavailable: 'This variant is out of stock',
      outOfStock: 'Out of stock',
      inStock: 'In stock',
      left: 'Left',
      add: 'Add',
      choose: "Choose",
      inCartBtn: "In cart",
      flavor: "Flavor",
      pcs: 'pcs',
      edit: 'Edit',
      open: 'Open',
      hidden: 'Hidden',
      noDesc: 'No description',
      noPhoto: 'No photo',
      noOrders: 'No orders yet.',
      noActiveOrders: 'No active orders.',
      noArchivedOrders: 'Archive is empty.',
      activeOrdersCount: 'Active orders: {n}',
      archivedOrdersCount: 'Archived orders: {n}',
      orderNumber: 'Order #{n}',
      adminAccessChecking: 'Checking access...',
      adminChecking: 'Checking admin permissions...',
      adminAccessDenied: 'Admin access was not confirmed. Check TELEGRAM_BOT_TOKEN in Supabase secrets and ADMIN_TG_ID.',
      adminAccessOk: 'Access confirmed.',
      adminOpenFromTg: 'Open the Mini App from Telegram (initData is required).',
      adminNotConfigured: 'Supabase is not configured (config.js).',
      adminSupabaseNotConnected: 'Supabase is not connected.',
      settingsSaved: 'Settings saved',
      settingsSaveError: 'Save error: ',
      settingsChatHint: "In-app chat works after applying supabase-chat.sql in Supabase.",
      productSaved: 'Product saved',
      productSaveError: 'Product save error: ',
      productDeleted: 'Product deleted',
      productDeleteError: 'Delete error: ',
      deleteProductConfirm: 'Delete product “{name}”? This cannot be undone.',
      fillNamePrice: 'Fill in name and price',
      photoUploadFail: 'Could not upload photo. Paste a photo URL manually.',
      photoUploadError: 'Photo upload error: ',
      saveFirstForPhoto: 'Save the product first, then upload a photo (or paste a link).',
      storageBucketMissing: 'Storage bucket not found. Run the SQL setup (product-images bucket) or paste a photo URL.',
      chatEmpty: 'No messages yet. Write to us 👋',
      chatLoadError: 'Could not load chat.',
      chatSendError: 'Could not send message.',
      chatOpened: 'Chat opened',
      chatOrderRef: 'Chat for order #{n}',
      chatNoTg: 'This chat has no Telegram link (order has no Telegram user id).',
      adminChatsEmpty: 'No chats yet.',
      adminChatsLoadError: 'Could not load chats.',
      selectChatHint: 'Select a chat',
      replySent: 'Reply sent',
      openChat: 'Open chat',
      noMessagesYet: 'No messages yet',
      you: 'You',
      client: 'Client',
      shop: 'Shop',
      today: 'Today',
      yesterday: 'Yesterday',
      orderActionOpenChat: 'Chat',
      orderActionTelegram: 'Telegram',
      orderActionCopy: 'Copy',
      statusNew: 'New',
      statusAccepted: 'Accepted',
      statusPacking: 'Packing',
      statusDelivering: 'On the way',
      statusDone: 'Completed',
      statusCanceled: 'Canceled',
      stockOf: 'of {n}',
      variantName: 'Flavor name',
      variantStock: 'Stock',
      price: 'Price',
      oldPrice: 'Old price',
      discount: 'Discount',
      noDiscount: '—',
      category_all: 'All',
      category_disposable: 'Disposables',
      category_liquids: 'Liquids',
      category_pod: 'POD systems',
      category_chew: 'Chewable tobacco',
      category_sale: 'Sale',
      saleEmpty: 'No products with a discount over 20% in “Sale” right now.',
      saleHint: 'Products with a discount over 20% (from any category) automatically appear in “Sale”.',
      saleQualifies: 'Will appear in “Sale”: {pct}% discount is over 20%.',
      searchPlaceholder: 'Search by name or description...',
      searchClear: 'Clear search',
      favorites: 'Favorites',
      favoritesEmpty: 'No favorites yet. Tap ♥ on a product to save it here.',
      addToFavorites: 'Add to favorites',
      removeFromFavorites: 'Remove from favorites',
      searchNoResults: 'Nothing found for “{q}”.',
      lowStockBadge: 'Low stock',
      lowStockLeft: 'Only {n} left',
      workingHoursLabel: 'Working hours',
      workingHoursPh: 'Daily 10:00–22:00',
      deliveryEtaLabel: 'Delivery ETA',
      deliveryEtaPh: 'Delivery in 30–60 minutes',
      defaultWorkingHours: 'Daily 10:00–22:00',
      defaultDeliveryEta: 'Delivery 30–60 minutes',
      statusAutoMessage: 'Order #{short}: status — “{status}”.',
      repeatOrder: 'Repeat order',
      repeatLastOrder: 'Repeat last order',
      repeatAdded: 'Order items added to cart',
      repeatNothing: 'Items from this order are currently unavailable',
      adminQuickHello: 'Hello! How can I help?',
      adminQuickAccepted: 'Order received, we will contact you soon.',
      adminQuickReady: 'Your order is ready for pickup.',
      adminQuickOnWay: 'The courier is on the way.',
      adminQuickClarify: 'Could you please clarify the details?',
      adminQuickThanks: 'Thank you for your order!',
      // Overview / dashboard
      overviewTab: 'Overview',
      periodToday: 'Today',
      period7d: '7 days',
      period30d: '30 days',
      periodAll: 'All time',
      loadingDashboard: 'Loading overview...',
      dashUpdated: 'Updated: {time}',
      dashLoadError: 'Could not load overview',
      dashPeriodNow: 'for {label}',
      dashAllTime: 'all time',
      dashRevenue: 'Revenue',
      dashOrders: 'Orders',
      dashAvgCheck: 'Average order',
      dashCanceled: 'Canceled',
      dashWithoutCanceled: 'canceled excluded',
      dashByPaid: 'orders counted: {n}',
      dashCanceledSum: '{sum} lost',
      dashRevenueChart: 'Revenue, last 14 days',
      dashChartHint: 'Canceled orders excluded',
      dashTopProducts: 'Top products',
      dashTopEmpty: 'No sales in this period.',
      dashUnits: '{n} pcs',
      dashStatusTitle: 'Order statuses',
      dashDeliveryTitle: 'Fulfillment',
      dashNoData: 'No orders in the selected period.',
      dashNoDataAfterReset: 'No orders in this period since statistics were cleared.',
      dashResetTitle: 'Statistics',
      dashResetInfoDefault: 'All shop orders are included.',
      dashResetInfoSince: 'Cleared on {date}. Only orders placed after that are included.',
      dashResetBtn: 'Clear monthly stats',
      dashResetUndo: 'Restore stats',
      dashResetConfirmTitle: 'Clear monthly statistics?',
      dashResetConfirmText: 'Overview figures will start over from now. Orders, chats and products will be kept.',
      dashResetConfirmTextUndo: 'Overview figures will start over from now. Orders, chats and products will be kept. You can undo this with “Restore stats”.',
      dashResetConfirmBtn: 'Clear',
      dashResetBusy: 'Clearing...',
      dashResetDone: 'Statistics cleared',
      dashResetUndone: 'Statistics restored',
      dashResetError: 'Could not update statistics: ',
      // Sharing / deep links
      shareGroupLabel: 'Share',
      shareProduct: 'Share product',
      shareShop: 'Share the shop',
      shareShopHint: 'Sends the catalog link to a Telegram chat you pick.',
      shareProductText: '{name} — {price}',
      shareProductOld: 'instead of {old}, −{pct}%',
      shareShopText: '{shop} — vape shop in Yekaterinburg. Catalog, stock and ordering in the Telegram Mini App.',
      linkCopied: 'Link copied',
      productNotFound: 'Product not found or hidden from the catalog.',
      // Bot settings
      reviewsUrlLabel: 'Reviews Telegram channel URL',
      reviewsUrlPh: 'https://t.me/...',
      reviewsUrlHint: 'The “Reviews” button in the bot reply to /start. Leave empty to use the default channel.',
      reviewsUrlInvalid: 'The link must start with https://',
      // Redesign v11 — navigation / home / catalog / profile
      mainNav: 'Main navigation',
      navHome: 'Home',
      navCatalog: 'Catalog',
      navCart: 'Cart',
      navFavorites: 'Favorites',
      navProfile: 'Profile',
      searchTitle: 'Search catalog',
      homeHeroLead: 'A curated shelf of flavors and essentials in Yekaterinburg. No noise — just live stock and honest prices.',
      openCatalog: 'Browse catalog',
      browseEyebrow: 'Browse',
      categoriesTitle: 'Categories',
      homeViewAll: 'Full catalog',
      homeEditorialTitle: 'Delivery across Yekaterinburg',
      homeEditorialText: 'Courier in 30–60 minutes or free pickup. Stock, prices and discounts sync with the store catalog.',
      homeHitTitle: 'Bestsellers',
      homeNewTitle: 'New arrivals',
      homeDiscountTitle: 'On sale',
      homeSectionEmpty: 'Nothing in this edit yet.',
      homeLoading: 'Building the shelf...',
      homeAllProducts: 'In catalog',
      catalogAll: 'All products',
      catalogCount: 'Products: {n}',
      catalogCollectionHint: 'Home edit',
      clearFilter: 'Clear',
      sortLabel: 'Sort',
      sortDefault: 'Featured',
      sortPriceAsc: 'Price: low to high',
      sortPriceDesc: 'Price: high to low',
      sortDiscount: 'Biggest discount',
      sortName: 'Name A–Z',
      continueShopping: 'Continue shopping',
      cartEyebrow: 'Order',
      checkoutEyebrow: 'Step 2 of 2',
      contactSectionTitle: 'Contact details',
      deliverySectionTitle: 'Fulfillment',
      orderSummaryTitle: 'Your order',
      successEyebrow: 'Done',
      profileEyebrow: 'Profile',
      profileGuest: 'Guest',
      profileGuestHandle: 'You are browsing in a browser. Open via Telegram to chat and order with your profile.',
      profileTgHandle: 'Telegram connected',
      profileMenuTitle: 'Sections',
      profileLastOrder: 'Last order',
      profileRepeatOrder: 'Repeat',
      profileAboutTitle: 'About the shop',
      profileAboutText: 'tide store — vape shop in Yekaterinburg. Catalog, stock and ordering in the Telegram Mini App.',
      profileAboutHours: 'Working hours',
      profileAboutDelivery: 'Delivery',
      profileAboutPickup: 'Pickup',
      profilePickupValue: 'Free, address confirmed in chat',
      ownerOnly: 'Owner only',
      backToStore: 'Storefront',
      adminEyebrow: 'Management',
      adminOverviewTitle: 'Overview',
      adminOrdersTitle: 'Orders',
      adminProductsTitle: 'Products',
      adminChatTitle: 'Chats',
      adminSettingsTitle: 'Settings',
      themeAuto: 'Auto',
      profileThemeAuto: 'Auto',
      settingsSub: 'Language and theme are saved on this device. Auto follows Telegram.',
      appearanceSettings: 'Storefront appearance',
      accentLabel: 'Accent color',
      accentHexLabel: 'HEX code',
      accentPresetsLabel: 'Color presets',
      accentHint: 'Accent color for buttons, active tabs and highlights. Default — #2F6BFF.',
      accentContrastHint: 'Text color on accent buttons is chosen automatically for contrast.',
      accentInvalid: 'Enter a color as #RRGGBB',
      shopSettingsHint: 'Delivery, fees and contacts. Stored in shop settings.',
    }
  };

  const CATEGORY_I18N_KEYS = {
    'Одноразки': 'category_disposable',
    'Жидкости': 'category_liquids',
    'POD-системы': 'category_pod',
    'Жевательный табак': 'category_chew',
    '__sale__': 'category_sale',
  };
  // ---------- State ----------
  const state = {
    products: [],
    variantsByProduct: {}, // productId -> variants[]
    settings: {
      delivery_fee: toInt(CFG.DEFAULT_DELIVERY_FEE, 250),
      free_from: toInt(CFG.DEFAULT_FREE_FROM, 1000),
      service_fee: toInt(CFG.DEFAULT_SERVICE_FEE, 0),
      order_username: (CFG.ORDER_USERNAME || 'snaketether').replace(/^@/, ''),
      working_hours: '',
      delivery_eta: '',
      reviews_url: '',
      accent_color: DEFAULT_ACCENT,
      stats_reset_at: '',
    },
    activeCategory: CATEGORIES[0],
    searchQuery: '',
    showFavoritesOnly: false,
    collection: '',
    sortBy: 'default',
    inStockOnly: false,
    favorites: loadFavorites(),
    lastOrder: loadLastOrder(),
    cart: loadCart(),
    lang: loadLang(),
    themePref: loadThemePref(),
    theme: 'dark',
    isAdmin: false,
    adminVerified: false,
    adminTab: 'overview',
    adminReturnView: 'profileView',
    cartReturnView: 'homeView',
    catalogReturnView: 'homeView',
    ordersArchived: false,
    dashboardPeriod: '7d',
    dashboardOrders: [],
    dashboardLoadedAt: '',
    dashboardLoading: false,
    dashResetConfirm: false,
    statsResetBusy: false,
    editingProductId: null,
    editingVariants: [],
    orders: [],
    chat: { messages: [], lastSig: '', sending: false, poll: null, disabled: false, threadId: null },
    adminChat: { threads: [], messages: [], activeThreadId: null, sending: false },
    lastOrderMessage: '',
    lastOrderLink: '',
    tg: window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null,
  };

  // ---------- Supabase ----------
  let sb = null;
  function initSupabase() {
    const url = (CFG.SUPABASE_URL || '').trim();
    const key = (CFG.SUPABASE_ANON_KEY || '').trim();
    if (!url || !key || key.includes('ВСТАВЬТЕ')) {
      console.warn('Supabase config missing');
      return null;
    }
    if (!window.supabase || !window.supabase.createClient) {
      console.warn('Supabase SDK not loaded');
      return null;
    }
    return window.supabase.createClient(url, key);
  }

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const els = {
    ageGate: $('ageGate'),
    ageYes: $('ageYes'),
    ageNo: $('ageNo'),
    adminBtn: $('adminBtn'),
    cartBtn: $('cartBtn'),
    cartCount: $('cartCount'),
    tabCartCount: $('tabCartCount'),
    tabFavBadge: $('tabFavBadge'),
    headerSearchBtn: $('headerSearchBtn'),
    brandHomeBtn: $('brandHomeBtn'),
    bottomNav: $('bottomNav'),
    tabHome: $('tabHome'),
    tabCatalog: $('tabCatalog'),
    tabCart: $('tabCart'),
    tabFavorites: $('tabFavorites'),
    tabProfile: $('tabProfile'),
    // home
    homeView: $('homeView'),
    homeCatalogBtn: $('homeCatalogBtn'),
    homeSaleBtn: $('homeSaleBtn'),
    homeSaleCount: $('homeSaleCount'),
    homeAllCategoriesBtn: $('homeAllCategoriesBtn'),
    homeEditorialChatBtn: $('homeEditorialChatBtn'),
    homeCategories: $('homeCategories'),
    homeDynamicSections: $('homeDynamicSections'),
    // catalog
    catalogTitle: $('catalogTitle'),
    catalogSubtitle: $('catalogSubtitle'),
    catalogSort: $('catalogSort'),
    catalogInStock: $('catalogInStock'),
    catalogActiveFilter: $('catalogActiveFilter'),
    catalogEmpty: $('catalogEmpty'),
    // profile
    profileView: $('profileView'),
    profileAvatar: $('profileAvatar'),
    profileName: $('profileName'),
    profileHandle: $('profileHandle'),
    profileLastOrder: $('profileLastOrder'),
    profileFavoritesBtn: $('profileFavoritesBtn'),
    profileChatBtn: $('profileChatBtn'),
    profileShareBtn: $('profileShareBtn'),
    profileThemeLabel: $('profileThemeLabel'),
    profileAbout: $('profileAbout'),
    categoryTabs: $('categoryTabs'),
    catalogStatus: $('catalogStatus'),
    productsGrid: $('productsGrid'),
    productModal: $('productModal'),
    productModalBackdrop: $('productModalBackdrop'),
    productModalClose: $('productModalClose'),
    productModalContent: $('productModalContent'),
    catalogView: $('catalogView'),
    cartView: $('cartView'),
    checkoutView: $('checkoutView'),
    successView: $('successView'),
    adminView: $('adminView'),
    cartItems: $('cartItems'),
    cartSummary: $('cartSummary'),
    backToCatalogFromCart: $('backToCatalogFromCart'),
    backToCartFromCheckout: $('backToCartFromCheckout'),
    checkoutForm: $('checkoutForm'),
    orderName: $('orderName'),
    orderPhone: $('orderPhone'),
    orderAddress: $('orderAddress'),
    orderComment: $('orderComment'),
    addressField: $('addressField'),
    checkoutTotals: $('checkoutTotals'),
    submitOrderBtn: $('submitOrderBtn'),
    successOrderId: $('successOrderId'),
    successTgLink: $('successTgLink'),
    successOpenChatBtn: $('successOpenChatBtn'),
    successCopyBtn: $('successCopyBtn'),
    successBackBtn: $('successBackBtn'),
    // settings
    settingsBtn: $('settingsBtn'),
    settingsModal: $('settingsModal'),
    settingsModalBackdrop: $('settingsModalBackdrop'),
    settingsModalClose: $('settingsModalClose'),
    shareShopBtn: $('shareShopBtn'),
    heroNote: $('heroNote'),
    brandCity: $('brandCity'),
    storeInfo: $('storeInfo'),
    checkoutStoreInfo: $('checkoutStoreInfo'),
    chatStoreInfo: $('chatStoreInfo'),
    catalogSearch: $('catalogSearch'),
    catalogSearchClear: $('catalogSearchClear'),
    favoritesToggle: $('favoritesToggle'),
    favoritesCount: $('favoritesCount'),
    successRepeatBtn: $('successRepeatBtn'),
    adminQuickReplies: $('adminQuickReplies'),
    // chat
    chatBtn: $('chatBtn'),
    chatBadge: $('chatBadge'),
    chatModal: $('chatModal'),
    chatModalBackdrop: $('chatModalBackdrop'),
    chatModalClose: $('chatModalClose'),
    chatMessages: $('chatMessages'),
    chatForm: $('chatForm'),
    chatInput: $('chatInput'),
    chatSendBtn: $('chatSendBtn'),
    chatTgLink: $('chatTgLink'),
    chatModalTitle: $('chatModalTitle'),
    chatModalSub: $('chatModalSub'),
    // admin chat
    adminChatBadge: $('adminChatBadge'),
    adminChatTab: $('adminChatTab'),
    adminChatsStatus: $('adminChatsStatus'),
    refreshChatsBtn: $('refreshChatsBtn'),
    adminChatThreads: $('adminChatThreads'),
    adminChatTitle: $('adminChatTitle'),
    adminChatSub: $('adminChatSub'),
    adminChatOpenTg: $('adminChatOpenTg'),
    adminChatMessages: $('adminChatMessages'),
    adminChatForm: $('adminChatForm'),
    adminChatInput: $('adminChatInput'),
    adminChatSendBtn: $('adminChatSendBtn'),
    backToCatalogFromAdmin: $('backToCatalogFromAdmin'),
    addProductBtn: $('addProductBtn'),
    adminOverviewTab: $('adminOverviewTab'),
    dashboardStatus: $('dashboardStatus'),
    dashboardContent: $('dashboardContent'),
    refreshDashboardBtn: $('refreshDashboardBtn'),
    adminOrdersTab: $('adminOrdersTab'),
    adminProductsTab: $('adminProductsTab'),
    adminSettingsTab: $('adminSettingsTab'),
    ordersStatus: $('ordersStatus'),
    ordersList: $('ordersList'),
    refreshOrdersBtn: $('refreshOrdersBtn'),
    ordersTabActive: $('ordersTabActive'),
    ordersTabArchived: $('ordersTabArchived'),
    adminProductsStatus: $('adminProductsStatus'),
    adminProductsList: $('adminProductsList'),
    refreshProductsBtn: $('refreshProductsBtn'),
    settingsForm: $('settingsForm'),
    settingDeliveryFee: $('settingDeliveryFee'),
    settingFreeFrom: $('settingFreeFrom'),
    settingServiceFee: $('settingServiceFee'),
    settingOrderUsername: $('settingOrderUsername'),
    settingWorkingHours: $('settingWorkingHours'),
    settingDeliveryEta: $('settingDeliveryEta'),
    settingReviewsUrl: $('settingReviewsUrl'),
    settingAccent: $('settingAccent'),
    settingAccentHex: $('settingAccentHex'),
    accentPresets: $('accentPresets'),
    adminSectionTitle: $('adminSectionTitle'),
    settingsSaveStatus: $('settingsSaveStatus'),
    editorModal: $('editorModal'),
    editorModalBackdrop: $('editorModalBackdrop'),
    editorModalClose: $('editorModalClose'),
    editorTitle: $('editorTitle'),
    productForm: $('productForm'),
    productId: $('productId'),
    productName: $('productName'),
    productCategory: $('productCategory'),
    productPrice: $('productPrice'),
    productOldPrice: $('productOldPrice'),
    productDiscountPreview: $('productDiscountPreview'),
    productDescription: $('productDescription'),
    productBadgePicker: $('productBadgePicker'),
    productSaleHint: $('productSaleHint'),
    productStockQty: $('productStockQty'),
    productInStock: $('productInStock'),
    productActive: $('productActive'),
    productImageFile: $('productImageFile'),
    productImageUrl: $('productImageUrl'),
    productImagePreview: $('productImagePreview'),
    variantsList: $('variantsList'),
    addVariantBtn: $('addVariantBtn'),
    deleteProductBtn: $('deleteProductBtn'),
    cancelEditBtn: $('cancelEditBtn'),
    saveProductBtn: $('saveProductBtn'),
    editorStatus: $('editorStatus'),
    toast: $('toast'),
  };

  // ---------- Utils ----------
  function toInt(v, def = 0) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : def;
  }
  function loadLang() {
    try {
      const v = localStorage.getItem(STORAGE_LANG_KEY);
      if (v === 'ru' || v === 'en') return v;
    } catch (_) {}
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('ru') ? 'ru' : 'en';
  }
  function loadThemePref() {
    try {
      const v = localStorage.getItem(STORAGE_THEME_KEY);
      if (v === 'auto' || v === 'light' || v === 'dark') return v;
    } catch (_) {}
    return 'auto';
  }
  function resolveTheme(pref) {
    const p = (pref === 'light' || pref === 'dark') ? pref : 'auto';
    if (p !== 'auto') return p;
    try {
      const tg = window.Telegram && window.Telegram.WebApp;
      if (tg && (tg.colorScheme === 'dark' || tg.colorScheme === 'light')) return tg.colorScheme;
    } catch (_) {}
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch (_) {}
    return 'dark';
  }

  // ---------- Accent ----------
  function normalizeHex(value) {
    let v = String(value || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(v)) v = v.split('').map(ch => ch + ch).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(v)) return '';
    return ('#' + v).toUpperCase();
  }
  function hexToRgb(hex) {
    const h = normalizeHex(hex) || DEFAULT_ACCENT;
    return { r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
  }
  function channelLum(c) {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }
  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    return 0.2126 * channelLum(r) + 0.7152 * channelLum(g) + 0.0722 * channelLum(b);
  }
  function contrastRatio(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  function readableInk(hex) {
    return contrastRatio(hex, '#FFFFFF') >= contrastRatio(hex, '#090A0D') ? '#FFFFFF' : '#090A0D';
  }
  function shadeHex(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amount < 0 ? c * amount : (255 - c) * amount))));
    return '#' + [f(r), f(g), f(b)].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  function blendHex(a, b, t) {
    const ca = hexToRgb(a), cb = hexToRgb(b);
    const m = (x, y) => Math.round(x + (y - x) * t);
    return '#' + [m(ca.r, cb.r), m(ca.g, cb.g), m(ca.b, cb.b)].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  function accentTextFor(hex, surfaces, toward) {
    for (let i = 0; i <= 20; i++) {
      const c = blendHex(hex, toward, i / 20);
      if (surfaces.every(bg => contrastRatio(c, bg) >= 4.5)) return c;
    }
    return toward;
  }
  function applyAccent(color, commit = false) {
    const hex = normalizeHex(color) || DEFAULT_ACCENT;
    const rgb = hexToRgb(hex);
    const ink = readableInk(hex);
    const strong = shadeHex(hex, -0.14);
    const root = document.documentElement;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent-ink', ink);
    root.style.setProperty('--accent-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty('--accent-strong', strong);
    root.style.setProperty('--accent-text-dark', accentTextFor(hex, ['#13151A', '#1C1F26'], '#FFFFFF'));
    root.style.setProperty('--accent-text-light', accentTextFor(hex, ['#FFFFFF', '#F1F3F7'], '#090A0D'));
    if (commit) state.settings.accent_color = hex;
    return hex;
  }
  function t(key, vars = {}) {
    const dict = I18N[state.lang] || I18N.ru;
    let out = (dict && Object.prototype.hasOwnProperty.call(dict, key)) ? dict[key] : (I18N.ru[key] ?? key);
    for (const [k, v] of Object.entries(vars)) out = String(out).replaceAll(`{${k}}`, String(v));
    return out;
  }
  function categoryLabel(cat) {
    if (!cat || cat === 'Все') return t('category_all');
    const key = CATEGORY_I18N_KEYS[cat];
    return key ? t(key) : cat;
  }
  function money(n) {
    const num = toInt(n, 0);
    const locale = state.lang === 'en' ? 'en-US' : 'ru-RU';
    return num.toLocaleString(locale) + ' ' + (state.settings.currency || CFG.CURRENCY || '₽');
  }
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function uid() {
    return Math.random().toString(36).slice(2, 10);
  }
  function toast(msg, isError = false) {
    els.toast.textContent = msg;
    els.toast.classList.toggle('error', !!isError);
    els.toast.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => els.toast.classList.add('hidden'), 2600);
  }
  function show(el) { el && el.classList.remove('hidden'); }
  function hide(el) { el && el.classList.add('hidden'); }
  function setStatus(el, msg) { if (el) el.textContent = msg; }
  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString(state.lang === 'en' ? 'en-US' : 'ru-RU', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });
    } catch (_) { return iso || ''; }
  }

  function applyTheme() {
    const pref = (state.themePref === 'light' || state.themePref === 'dark' || state.themePref === 'auto') ? state.themePref : 'auto';
    state.themePref = pref;
    const theme = resolveTheme(pref);
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-theme-pref', pref);
    document.body.classList.toggle('theme-dark', theme === 'dark');
    try { localStorage.setItem(STORAGE_THEME_KEY, pref); } catch (_) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#090A0D' : '#F5F6F8');
    applyTelegramThemeColors();
    syncSettingsControls();
    renderProfile();
  }

  function applyI18n() {
    const lang = state.lang === 'en' ? 'en' : 'ru';
    state.lang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem(STORAGE_LANG_KEY, lang); } catch (_) {}

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!key) return;
      const val = t(key);
      if (val == null) return;
      el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (!key) return;
      const val = t(key);
      if (val != null) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (!key) return;
      const val = t(key);
      if (val != null) el.setAttribute('title', val);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (!key) return;
      const val = t(key);
      if (val != null) el.setAttribute('aria-label', val);
    });

    // special cases
    if (els.brandCity) els.brandCity.textContent = t('city');
    if (els.chatModalTitle) els.chatModalTitle.textContent = state.lang === 'en' ? `Chat with ${CFG.SHOP_NAME || 'tide store'}` : `\u0427\u0430\u0442 \u0441 ${CFG.SHOP_NAME || 'tide store'}`;
    if (els.submitOrderBtn && !els.submitOrderBtn.disabled) els.submitOrderBtn.textContent = t('placeOrder');
    if (els.saveProductBtn && !els.saveProductBtn.disabled) els.saveProductBtn.textContent = t('save');
    if (els.chatSendBtn && !els.chatSendBtn.disabled) els.chatSendBtn.textContent = t('send');
    if (els.adminChatSendBtn && !els.adminChatSendBtn.disabled) els.adminChatSendBtn.textContent = t('send');

    updateDeliveryLabels();
    syncSettingsControls();
    renderHeroNote();
    renderStoreInfo();
    updateFavoritesUI();
    renderTabs();
    renderCatalogHeading();
    renderProducts();
    renderHome();
    renderProfile();
    syncAdminTabTitle();
    syncThemeControls();
    if (!els.cartView || !els.cartView.classList.contains('hidden')) renderCart();
    if (els.checkoutView && !els.checkoutView.classList.contains('hidden')) { renderCheckoutTotals(); syncAddressVisibility(); }
    if (!els.adminView.classList.contains('hidden')) {
      if (state.adminTab === 'overview') renderDashboard();
      renderAdminProducts();
      renderOrders();
      renderAdminChatThreads();
      // refresh visible statuses softly
      if (state.adminTab === 'chat' && !state.adminChat.activeThreadId && els.adminChatTitle) {
        els.adminChatTitle.textContent = t('selectChat');
        if (els.adminChatSub) els.adminChatSub.textContent = t('adminChatSub');
      }
    }
    refreshChatQuickTexts();
    // keep current modal/product dynamic content fresh
    try {
      if (typeof modalProduct !== 'undefined' && modalProduct && !els.productModal.classList.contains('hidden')) renderProductModal();
    } catch (_) {}
    try {
      if (els.editorModal && !els.editorModal.classList.contains('hidden')) {
        renderVariantEditor();
        updateDiscountPreview();
        // refresh editor title without resetting form values
        const p = state.editingProductId ? productById(state.editingProductId) : null;
        if (p) els.editorTitle.textContent = t('edit') + ' \u2014 ' + (p.name || t('productTitle'));
        else els.editorTitle.textContent = t('newProduct');
        if (els.productCategory) {
          const opts = [
            { value: '\u041e\u0434\u043d\u043e\u0440\u0430\u0437\u043a\u0438', key: 'category_disposable' },
            { value: '\u0416\u0438\u0434\u043a\u043e\u0441\u0442\u0438', key: 'category_liquids' },
            { value: 'POD-\u0441\u0438\u0441\u0442\u0435\u043c\u044b', key: 'category_pod' },
            { value: '\u0416\u0435\u0432\u0430\u0442\u0435\u043b\u044c\u043d\u044b\u0439 \u0442\u0430\u0431\u0430\u043a', key: 'category_chew' },
          ];
          const current = els.productCategory.value;
          els.productCategory.innerHTML = opts.map(o => '<option value="' + esc(o.value) + '">' + esc(t(o.key)) + '</option>').join('');
          if (current) els.productCategory.value = current;
        }
      }
    } catch (_) {}
  }

  function setLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'ru';
    applyI18n();
  }

  function setTheme(themePref) {
    state.themePref = (themePref === 'light' || themePref === 'dark' || themePref === 'auto') ? themePref : 'auto';
    applyTheme();
  }

  function syncSettingsControls() {
    document.querySelectorAll('input[name="appLang"]').forEach((inp) => {
      inp.checked = inp.value === state.lang;
    });
    syncThemeControls();
  }

  function syncThemeControls() {
    document.querySelectorAll('input[name="appTheme"]').forEach((inp) => {
      inp.checked = inp.value === state.themePref;
    });
    if (els.profileThemeLabel) els.profileThemeLabel.textContent = themePrefLabel();
  }

  function themePrefLabel() {
    if (state.themePref === 'light') return t('themeLight');
    if (state.themePref === 'dark') return t('themeDark');
    return t('themeAuto');
  }

  function openSettings() {
    if (!els.settingsModal) return;
    syncSettingsControls();
    els.settingsModal.classList.remove('hidden');
    els.settingsModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    syncTelegramBackButton();
  }
  function closeSettings() {
    if (!els.settingsModal) return;
    els.settingsModal.classList.add('hidden');
    els.settingsModal.setAttribute('aria-hidden', 'true');
    const anyOpen = [els.chatModal, els.productModal, els.editorModal].some(m => m && !m.classList.contains('hidden'));
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    syncTelegramBackButton();
  }

  function updateDeliveryLabels() {
    const label = document.getElementById('addressLabelText');
    if (!label) return;
    const type = getDeliveryType();
    label.textContent = type === 'delivery' ? t('addressLabel') : t('pickupAddressLabel');
    if (els.orderAddress) {
      els.orderAddress.placeholder = type === 'delivery' ? t('addressPh') : t('pickupPh');
    }
  }

  function refreshChatQuickTexts() {
    document.querySelectorAll('[data-chat-quick-ru]').forEach((btn) => {
      const ru = btn.getAttribute('data-chat-quick-ru') || '';
      const en = btn.getAttribute('data-chat-quick-en') || ru;
      const val = state.lang === 'en' ? en : ru;
      btn.setAttribute('data-chat-quick', val);
      // text is handled by data-i18n on element; keep in sync for safety
    });
  }

  function getTgUser() {
    try { return state.tg && state.tg.initDataUnsafe && state.tg.initDataUnsafe.user ? state.tg.initDataUnsafe.user : null; }
    catch (_) { return null; }
  }
  function getInitData() {
    try { return state.tg && state.tg.initData ? state.tg.initData : ''; }
    catch (_) { return ''; }
  }
  function isOwnerById() {
    const user = getTgUser();
    return !!(user && Number(user.id) === Number(CFG.ADMIN_TG_ID));
  }
  function isAgeConfirmed() {
    try { return localStorage.getItem(STORAGE_AGE_KEY) === '1'; } catch (_) { return false; }
  }
  function getSharedProductId() {
    try { return String(new URLSearchParams(location.search).get('product') || '').trim(); } catch (_) { return ''; }
  }
  let deepLinkProductId = getSharedProductId();
  let deepLinkHandled = false;
  function handleDeepLinkProduct() {
    if (deepLinkHandled || !deepLinkProductId) return false;
    if (!isAgeConfirmed() || !state.productsLoaded) return false;
    deepLinkHandled = true;
    const p = productById(deepLinkProductId);
    if (p && p.is_active) {
      openProductModal(p.id);
      return true;
    }
    toast(t('productNotFound'), true);
    return false;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_CART_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }
  function saveCart() {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
  }
  function loadFavorites() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_FAVORITES_KEY) || '[]');
      return Array.isArray(arr) ? arr.map(String) : [];
    } catch (_) { return []; }
  }
  function saveFavorites() {
    try { localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(state.favorites || [])); } catch (_) {}
  }
  function isFavorite(productId) {
    return (state.favorites || []).map(String).includes(String(productId));
  }
  function loadLastOrder() {
    try {
      const v = JSON.parse(localStorage.getItem(STORAGE_LAST_ORDER_KEY) || 'null');
      return v && Array.isArray(v.items) && v.items.length ? v : null;
    } catch (_) { return null; }
  }
  function saveLastOrder(snapshot) {
    state.lastOrder = snapshot || null;
    try {
      if (snapshot) localStorage.setItem(STORAGE_LAST_ORDER_KEY, JSON.stringify(snapshot));
      else localStorage.removeItem(STORAGE_LAST_ORDER_KEY);
    } catch (_) {}
  }
  function favoritesCount() {
    return (state.favorites || []).filter(id => state.products.some(p => p && String(p.id) === String(id))).length;
  }
  function updateFavoritesUI() {
    if (els.favoritesToggle) {
      els.favoritesToggle.classList.toggle('active', !!state.showFavoritesOnly);
      els.favoritesToggle.setAttribute('aria-pressed', state.showFavoritesOnly ? 'true' : 'false');
    }
    const favN = favoritesCount();
    if (els.favoritesCount) {
      els.favoritesCount.textContent = String(favN);
      els.favoritesCount.classList.toggle('hidden', favN <= 0);
    }
    if (els.tabFavBadge) {
      els.tabFavBadge.textContent = favN > 99 ? '99+' : String(favN);
      els.tabFavBadge.classList.toggle('empty', favN <= 0);
    }
    if (els.catalogSearchClear) {
      els.catalogSearchClear.classList.toggle('hidden', !(state.searchQuery || '').trim());
    }
  }
  function toggleFavorite(productId) {
    const id = String(productId || '');
    if (!id) return;
    const idx = state.favorites.findIndex(x => String(x) === id);
    if (idx >= 0) state.favorites.splice(idx, 1);
    else state.favorites.push(id);
    saveFavorites();
    updateFavoritesUI();
    renderTabs();
    renderProducts();
    renderHome();
    renderProfile();
    if (modalProduct && String(modalProduct.id) === id && !els.productModal.classList.contains('hidden')) renderProductModal();
    tgHaptic('selection');
  }
  function cartCount() {
    return state.cart.reduce((s, i) => s + toInt(i.qty, 0), 0);
  }
  function cartSubtotal() {
    return state.cart.reduce((s, i) => s + toInt(i.price, 0) * toInt(i.qty, 0), 0);
  }

  function deliveryFeeFor(subtotal, deliveryType) {
    if (deliveryType === 'pickup') return 0;
    const freeFrom = toInt(state.settings.free_from, 0);
    const fee = toInt(state.settings.delivery_fee, 0);
    if (freeFrom > 0 && subtotal >= freeFrom) return 0;
    return fee;
  }
  function serviceFeeFor() {
    return toInt(state.settings.service_fee, 0);
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      const now = new Date();
      const sameDay = d.toDateString() === now.toDateString();
      const yesterday = new Date(now); yesterday.setDate(now.getDate()-1);
      const isYesterday = d.toDateString() === yesterday.toDateString();
      const time = d.toLocaleTimeString(state.lang === 'en' ? 'en-US' : 'ru-RU', { hour:'2-digit', minute:'2-digit' });
      if (sameDay) return time;
      if (isYesterday) return t('yesterday') + ' ' + time;
      return d.toLocaleString(state.lang === 'en' ? 'en-US' : 'ru-RU', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });
    } catch (_) { return ''; }
  }
  function shortId(id) {
    if (!id) return '';
    const s = String(id);
    return s.includes('-') ? s.split('-')[0].toUpperCase() : s.slice(0, 8).toUpperCase();
  }

  function productById(id) {
    return state.products.find(p => String(p.id) === String(id)) || null;
  }
  function variantsFor(productId) {
    return (state.variantsByProduct[productId] || []).slice().sort((a,b) => toInt(a.sort_order,0)-toInt(b.sort_order,0));
  }
  function activeVariantsFor(productId) {
    return variantsFor(productId).filter(v => v && v.name);
  }

  function productIsAvailable(product, variantId = null) {
    if (!product) return false;
    if (!product.is_active) return false;
    const vars = activeVariantsFor(product.id);
    if (vars.length > 0) {
      if (variantId) {
        const v = vars.find(x => String(x.id) === String(variantId));
        return !!(v && v.in_stock && toInt(v.stock_qty, 0) > 0);
      }
      // available if any variant in stock
      return vars.some(v => v.in_stock && toInt(v.stock_qty, 0) > 0);
    }
    return !!(product.in_stock && toInt(product.stock_qty, 0) > 0);
  }

  function availableStock(product, variantId = null) {
    const vars = activeVariantsFor(product.id);
    if (vars.length > 0) {
      if (!variantId) return vars.reduce((s, v) => s + (v.in_stock ? toInt(v.stock_qty,0) : 0), 0);
      const v = vars.find(x => String(x.id) === String(variantId));
      return v ? (v.in_stock ? toInt(v.stock_qty,0) : 0) : 0;
    }
    return product.in_stock ? toInt(product.stock_qty, 0) : 0;
  }
  // ---------- Telegram init ----------
  function initTelegram() {
    if (!state.tg) return;
    try {
      state.tg.ready();
      state.tg.expand();
      try {
        if (state.tg.BackButton) {
          state.tg.BackButton.onClick(handleTelegramBack);
        }
      } catch (_) {}
      try {
        if (typeof state.tg.onEvent === 'function') {
          state.tg.onEvent('themeChanged', () => {
            if (state.themePref === 'auto') applyTheme();
          });
        }
      } catch (_) {}
      document.body.classList.add('tg-webapp');
      applyTelegramThemeColors();
    } catch (_) {}
  }

  function applyTelegramThemeColors() {
    if (!state.tg) return;
    const dark = state.theme === 'dark';
    const header = dark ? '#090A0D' : '#F5F6F8';
    const bg = dark ? '#090A0D' : '#F5F6F8';
    try { if (state.tg.setHeaderColor) state.tg.setHeaderColor(header); } catch (_) {}
    try { if (state.tg.setBackgroundColor) state.tg.setBackgroundColor(bg); } catch (_) {}
  }

  function syncTelegramBackButton() {
    if (!state.tg || !state.tg.BackButton) return;
    try {
      const chatOpen = els.chatModal && !els.chatModal.classList.contains('hidden');
      const productOpen = els.productModal && !els.productModal.classList.contains('hidden');
      const editorOpen = els.editorModal && !els.editorModal.classList.contains('hidden');
      const settingsOpen = els.settingsModal && !els.settingsModal.classList.contains('hidden');
      const view = getCurrentView();
      const shouldShow = chatOpen || productOpen || editorOpen || settingsOpen || view === 'cartView' || view === 'checkoutView' || view === 'adminView' || view === 'successView';
      if (shouldShow) state.tg.BackButton.show(); else state.tg.BackButton.hide();
    } catch (_) {}
  }

  function handleTelegramBack() {
    // close topmost modal first
    if (els.settingsModal && !els.settingsModal.classList.contains('hidden')) { closeSettings(); return; }
    if (els.chatModal && !els.chatModal.classList.contains('hidden')) { closeChat(); return; }
    if (els.productModal && !els.productModal.classList.contains('hidden')) { closeProductModal(); return; }
    if (els.editorModal && !els.editorModal.classList.contains('hidden')) { closeEditor(); return; }
    const view = getCurrentView();
    if (view === 'checkoutView') { backToCart(); return; }
    if (view === 'cartView') { returnFromCart(); return; }
    if (view === 'adminView') { goBackFromAdmin(); return; }
    if (view === 'successView') { goHome(); return; }
    if (view === 'profileView') { goHome(); return; }
    if (view === 'catalogView') { goHome(); return; }
    try { if (state.tg && state.tg.BackButton) state.tg.BackButton.hide(); } catch(_) {}
  }

  function getCurrentView() {
    const ids = ['homeView','catalogView','cartView','checkoutView','successView','profileView','adminView'];
    for (const id of ids) { const el = els[id]; if (el && !el.classList.contains('hidden')) return id; }
    return 'homeView';
  }

  function syncBottomNav() {
    const view = getCurrentView();
    let active = '';
    if (view === 'homeView') active = 'home';
    else if (view === 'catalogView') active = state.showFavoritesOnly ? 'favorites' : 'catalog';
    else if (view === 'cartView' || view === 'checkoutView' || view === 'successView') active = 'cart';
    else if (view === 'profileView' || view === 'adminView') active = 'profile';
    const map = { home: els.tabHome, catalog: els.tabCatalog, cart: els.tabCart, favorites: els.tabFavorites, profile: els.tabProfile };
    Object.keys(map).forEach((key) => {
      const btn = map[key];
      if (!btn) return;
      const on = key === active;
      btn.classList.toggle('active', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  // ---------- Age gate ----------
  function renderAgeGateBlocked() {
    const card = els.ageGate ? els.ageGate.querySelector('.age-card') : null;
    if (!card) return;
    card.innerHTML = `
      <div class="age-badge">18+</div>
      <h2>${esc(t('ageBlockedTitle'))}</h2>
      <p>${esc(t('ageBlockedText'))}</p>
    `;
  }

  function initAgeGate() {
    const ok = localStorage.getItem(STORAGE_AGE_KEY) === '1';
    if (ok) {
      hide(els.ageGate);
      return;
    }
    show(els.ageGate);
    els.ageYes.addEventListener('click', () => {
      localStorage.setItem(STORAGE_AGE_KEY, '1');
      hide(els.ageGate);
      handleDeepLinkProduct();
    });
    els.ageNo.addEventListener('click', () => {
      renderAgeGateBlocked();
      try { if (state.tg) state.tg.close(); } catch (_) {}
    });
  }

  // ---------- Routing ----------
  const views = ['homeView', 'catalogView', 'cartView', 'checkoutView', 'successView', 'profileView', 'adminView'];
  function showView(name) {
    views.forEach(v => {
      const el = els[v];
      if (!el) return;
      if (v === name) el.classList.remove('hidden');
      else el.classList.add('hidden');
    });
    document.body.classList.toggle('in-admin', name === 'adminView');
    document.body.classList.toggle('bottom-nav-hidden', name === 'adminView');
    window.scrollTo({ top: 0, behavior: 'instant' });
    syncBottomNav();
    syncTelegramBackButton();
  }
  function goHome() {
    showView('homeView');
    renderHome();
  }
  function goCatalogTab() {
    state.showFavoritesOnly = false;
    showView('catalogView');
    renderTabs();
    renderCatalogHeading();
    renderProducts();
    updateFavoritesUI();
    syncBottomNav();
  }
  function openCatalog(opts = {}) {
    const o = opts || {};
    if (o.reset) {
      state.activeCategory = CATEGORIES[0];
      state.collection = '';
      state.showFavoritesOnly = false;
      state.searchQuery = '';
      state.sortBy = 'default';
      state.inStockOnly = false;
      if (els.catalogSearch) els.catalogSearch.value = '';
      if (els.catalogSort) els.catalogSort.value = 'default';
      if (els.catalogInStock) els.catalogInStock.checked = false;
    }
    if (o.favorites) {
      state.showFavoritesOnly = true;
      state.collection = '';
      state.searchQuery = '';
      if (els.catalogSearch) els.catalogSearch.value = '';
    }
    if (o.category) {
      state.activeCategory = o.category;
      state.collection = '';
      state.showFavoritesOnly = false;
      state.searchQuery = '';
      if (els.catalogSearch) els.catalogSearch.value = '';
    }
    if (o.collection) {
      state.collection = o.collection;
      state.showFavoritesOnly = false;
      state.searchQuery = '';
      if (els.catalogSearch) els.catalogSearch.value = '';
    }
    showView('catalogView');
    renderTabs();
    renderCatalogHeading();
    renderProducts();
    updateFavoritesUI();
    syncBottomNav();
    if (o.focusSearch && els.catalogSearch) {
      requestAnimationFrame(() => { try { els.catalogSearch.focus(); } catch (_) {} });
    }
  }
  function openFavorites() { openCatalog({ favorites: true }); }
  function openCollection(collection) { openCatalog({ collection }); }
  function goProfile() {
    const cur = getCurrentView();
    if (cur !== 'adminView') state.adminReturnView = 'profileView';
    showView('profileView');
    renderProfile();
  }
  function goCart(opts = {}) {
    const cur = getCurrentView();
    if (!opts.keepReturn && (cur === 'homeView' || cur === 'catalogView' || cur === 'profileView')) {
      state.cartReturnView = cur;
    }
    renderCart();
    showView('cartView');
  }
  function backToCart() {
    renderCart();
    showView('cartView');
  }
  function returnFromCart() {
    const target = state.cartReturnView || 'homeView';
    if (target === 'catalogView') {
      showView('catalogView');
      renderTabs();
      renderCatalogHeading();
      renderProducts();
    } else if (target === 'profileView') {
      showView('profileView');
      renderProfile();
    } else {
      showView('homeView');
      renderHome();
    }
  }
  function goCheckout() { renderCheckout(); showView('checkoutView'); }
  function goSuccess() { state.cartReturnView = 'homeView'; showView('successView'); }
  async function goAdmin() {
    state.adminReturnView = getCurrentView() === 'adminView' ? state.adminReturnView : 'profileView';
    state.adminTab = state.adminTab || 'overview';
    showView('adminView');
    await renderAdmin();
  }
  function goBackFromAdmin() {
    applyAccent(state.settings.accent_color || DEFAULT_ACCENT, true);
    const target = state.adminReturnView === 'catalogView' ? 'catalogView' : 'profileView';
    if (target === 'catalogView') {
      showView('catalogView');
      renderTabs();
      renderCatalogHeading();
      renderProducts();
    } else {
      showView('profileView');
      renderProfile();
    }
  }
  function goCatalog() {
    goCatalogTab();
  }

  // ---------- Catalog ----------
  function discountPercent(p) {
    const oldPrice = toInt(p && p.old_price, 0);
    const price = toInt(p && p.price, 0);
    if (!(oldPrice > 0 && oldPrice > price)) return 0;
    return Math.round((1 - price / oldPrice) * 100);
  }
  function isSaleProduct(p) {
    const oldPrice = toInt(p && p.old_price, 0);
    const price = toInt(p && p.price, 0);
    if (!(oldPrice > 0 && oldPrice > price)) return false;
    return (oldPrice - price) * 100 > SALE_MIN_DISCOUNT_PCT * oldPrice;
  }
  function orderedBadges(badge) {
    const seen = new Set();
    const known = [];
    const unknown = [];
    String(badge || '').split(',').forEach(raw => {
      const b = raw.trim();
      if (!b) return;
      const up = b.toUpperCase();
      if (seen.has(up)) return;
      seen.add(up);
      if (BADGE_ORDER.includes(up)) known.push(up);
      else unknown.push(b);
    });
    known.sort((a, b) => BADGE_ORDER.indexOf(a) - BADGE_ORDER.indexOf(b));
    return known.concat(unknown);
  }
  function badgeToneClass(token) {
    const b = String(token || '').trim().toUpperCase();
    if (b === 'NEW') return 'badge-new';
    if (b === 'HIT') return 'badge-hit';
    if (b === 'SALE') return 'badge-sale';
    return '';
  }
  function productBadgeItems(p) {
    const items = [];
    const pct = discountPercent(p);
    if (pct > 0) items.push({ text: '-' + pct + '%', cls: 'badge-discount' });
    orderedBadges(p && p.badge).forEach(b => {
      const up = b.toUpperCase();
      items.push({ text: BADGE_ORDER.includes(up) ? up : b, cls: badgeToneClass(b) });
    });
    return items;
  }
  function productBadgesHTML(p, extraClass = '') {
    const items = productBadgeItems(p);
    if (!items.length) return '';
    return `<div class="product-badges${extraClass ? ' ' + extraClass : ''}">` +
      items.map(it => `<span class="badge${it.cls ? ' ' + it.cls : ''}">${esc(it.text)}</span>`).join('') +
      '</div>';
  }

  function renderTabs() {
    const searching = !!state.searchQuery.trim();
    const tabs = [
      { key: SALE_CATEGORY_KEY, label: t('category_sale'), isSale: true },
      ...CATEGORIES.map(cat => ({ key: cat, label: categoryLabel(cat), isSale: false })),
    ];
    const tabCount = (tab) => state.products.filter(p => p && p.is_active && (tab.isSale ? isSaleProduct(p) : p.category === tab.key)).length;
    els.categoryTabs.innerHTML = tabs.map(tab => `
      <button class="tab-btn ${tab.isSale ? 'tab-sale' : ''} ${(!state.showFavoritesOnly && !searching && !state.collection && tab.key === state.activeCategory) ? 'active' : ''}" data-cat="${esc(tab.key)}">${esc(tab.label)}<span class="tab-count">${tabCount(tab)}</span></button>
    `).join('');
    els.categoryTabs.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.getAttribute('data-cat');
        state.showFavoritesOnly = false;
        state.collection = '';
        state.searchQuery = '';
        if (els.catalogSearch) els.catalogSearch.value = '';
        updateFavoritesUI();
        renderTabs();
        renderCatalogHeading();
        renderProducts();
      });
    });
  }

  function renderStoreInfo() {
    const hours = String(state.settings.working_hours || '').trim() || t('defaultWorkingHours');
    const eta = String(state.settings.delivery_eta || '').trim() || t('defaultDeliveryEta');
    const html = `
      <span class="info-chip">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
        <span>${esc(hours)}</span>
      </span>
      <span class="info-chip">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
        <span>${esc(eta)}</span>
      </span>
    `;
    [els.storeInfo, els.checkoutStoreInfo, els.chatStoreInfo].forEach(el => {
      if (!el) return;
      el.innerHTML = html;
      el.classList.remove('hidden');
    });
  }

  function renderHeroNote() {
    const note = els.heroNote || document.getElementById('heroNote');
    if (!note) return;
    note.textContent = heroNoteText();
  }

  function productMatchesSearch(p, q) {
    const hay = [p.name, p.description, p.badge, categoryLabel(p.category)]
      .map(v => String(v || '').toLowerCase()).join(' ');
    return hay.includes(q);
  }
  function productInCollection(p, collection) {
    const badges = orderedBadges(p && p.badge).map(b => b.toUpperCase());
    if (collection === 'hit') return badges.includes('HIT');
    if (collection === 'new') return badges.includes('NEW');
    if (collection === 'discount') return !isSaleProduct(p) && (discountPercent(p) > 0 || badges.includes('SALE'));
    return true;
  }
  function sortVisibleProducts(items) {
    const mode = state.sortBy || 'default';
    const byOrder = (a, b) => toInt(a.sort_order, 100) - toInt(b.sort_order, 100) || String(a.name).localeCompare(String(b.name), state.lang === 'en' ? 'en' : 'ru');
    return items.slice().sort((a, b) => {
      if (mode === 'price_asc') return toInt(a.price, 0) - toInt(b.price, 0) || byOrder(a, b);
      if (mode === 'price_desc') return toInt(b.price, 0) - toInt(a.price, 0) || byOrder(a, b);
      if (mode === 'discount') return discountPercent(b) - discountPercent(a) || byOrder(a, b);
      if (mode === 'name') return String(a.name).localeCompare(String(b.name), state.lang === 'en' ? 'en' : 'ru');
      return byOrder(a, b);
    });
  }
  function getVisibleProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    const items = state.products.filter(p => {
      if (!p || !p.is_active) return false;
      if (state.inStockOnly && !productIsAvailable(p)) return false;
      if (state.showFavoritesOnly) {
        if (!isFavorite(p.id)) return false;
        return q ? productMatchesSearch(p, q) : true;
      }
      if (q) return productMatchesSearch(p, q);
      if (state.collection) return productInCollection(p, state.collection);
      if (state.activeCategory === SALE_CATEGORY_KEY) return isSaleProduct(p);
      return p.category === state.activeCategory;
    });
    return sortVisibleProducts(items);
  }

  function collectionTitleKey(collection) {
    if (collection === 'hit') return 'homeHitTitle';
    if (collection === 'new') return 'homeNewTitle';
    if (collection === 'discount') return 'homeDiscountTitle';
    return 'catalogAll';
  }

  function renderCatalogHeading() {
    if (!els.catalogTitle) return;
    const q = state.searchQuery.trim();
    let titleKey = '';
    let titleText = '';
    if (state.showFavoritesOnly) titleKey = 'favorites';
    else if (q) titleKey = 'searchTitle';
    else if (state.collection) titleKey = collectionTitleKey(state.collection);
    else if (state.activeCategory === SALE_CATEGORY_KEY) titleKey = 'category_sale';
    else titleText = categoryLabel(state.activeCategory);
    if (titleKey) titleText = t(titleKey);
    els.catalogTitle.textContent = titleText;
    const n = state.productsLoaded ? getVisibleProducts().length : 0;
    if (els.catalogSubtitle) {
      els.catalogSubtitle.textContent = state.productsLoaded ? t('catalogCount', { n }) : t('loadingProducts');
    }
    if (els.catalogActiveFilter) {
      if (state.collection && !state.showFavoritesOnly && !q) {
        els.catalogActiveFilter.innerHTML = `
          <span class="active-filter-text"><span class="active-filter-kicker">${esc(t('catalogCollectionHint'))}</span><strong>${esc(t(collectionTitleKey(state.collection)))}</strong></span>
          <button type="button" class="clear-filter-btn" id="catalogClearCollection">
            <span>${esc(t('clearFilter'))}</span>
            <span aria-hidden="true">×</span>
          </button>`;
        const btn = document.getElementById('catalogClearCollection');
        if (btn) btn.addEventListener('click', () => {
          state.collection = '';
          renderTabs();
          renderCatalogHeading();
          renderProducts();
        });
        els.catalogActiveFilter.classList.remove('hidden');
      } else {
        els.catalogActiveFilter.innerHTML = '';
        els.catalogActiveFilter.classList.add('hidden');
      }
    }
  }

  function renderCatalogEmpty(items) {
    if (!els.catalogEmpty) return;
    if (!state.productsLoaded || items.length > 0) {
      els.catalogEmpty.innerHTML = '';
      els.catalogEmpty.classList.add('hidden');
      return;
    }
    const q = state.searchQuery.trim();
    let msg = t('emptyProducts');
    if (q) msg = t('searchNoResults', { q });
    else if (state.showFavoritesOnly) msg = t('favoritesEmpty');
    else if (state.activeCategory === SALE_CATEGORY_KEY) msg = t('saleEmpty');
    else if (state.collection) msg = t('homeSectionEmpty');
    const canClear = !!(q || state.collection || state.showFavoritesOnly || state.inStockOnly);
    els.catalogEmpty.innerHTML = `
      <div class="catalog-empty-mark" aria-hidden="true">tide</div>
      <h3>${esc(msg)}</h3>
      ${canClear ? `<div class="empty-state-actions"><button type="button" class="btn btn-ghost btn-small" id="catalogEmptyClear">${esc(t('clearFilter'))}</button></div>` : ''}`;
    const clearBtn = document.getElementById('catalogEmptyClear');
    if (clearBtn) clearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      state.collection = '';
      state.showFavoritesOnly = false;
      state.inStockOnly = false;
      if (els.catalogSearch) els.catalogSearch.value = '';
      if (els.catalogInStock) els.catalogInStock.checked = false;
      updateFavoritesUI();
      renderTabs();
      renderCatalogHeading();
      renderProducts();
    });
    els.catalogEmpty.classList.remove('hidden');
  }

  function bindProductCards(container) {
    if (!container) return;
    container.querySelectorAll('[data-open-product]').forEach(el => {
      el.addEventListener('click', () => openProductModal(el.getAttribute('data-open-product')));
    });
    container.querySelectorAll('[data-add-product]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        quickAddToCart(btn.getAttribute('data-add-product'));
      });
    });
    container.querySelectorAll('[data-fav]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        toggleFavorite(btn.getAttribute('data-fav'));
      });
    });
  }

  function renderProducts() {
    if (!els.productsGrid) return;
    const items = getVisibleProducts();
    renderCatalogHeading();
    if (!state.productsLoaded) {
      setStatus(els.catalogStatus, t('loadingProducts'));
      show(els.catalogStatus);
      els.productsGrid.innerHTML = '';
      renderCatalogEmpty(items);
      updateFavoritesUI();
      return;
    }
    if (items.length === 0) {
      hide(els.catalogStatus);
      els.productsGrid.innerHTML = '';
      renderCatalogEmpty(items);
      updateFavoritesUI();
      return;
    }
    hide(els.catalogStatus);
    if (els.catalogEmpty) els.catalogEmpty.classList.add('hidden');
    els.productsGrid.innerHTML = items.map(p => productCardHTML(p)).join('');
    bindProductCards(els.productsGrid);
    updateFavoritesUI();
  }

  // ---------- Home (storefront) ----------
  function renderHomeCategories() {
    if (!els.homeCategories) return;
    const all = state.products.filter(p => p && p.is_active);
    const catCount = (cat) => all.filter(p => cat === SALE_CATEGORY_KEY ? isSaleProduct(p) : p.category === cat).length;
    const cats = [{ key: SALE_CATEGORY_KEY, label: t('category_sale'), sale: true }, ...CATEGORIES.map(cat => ({ key: cat, label: categoryLabel(cat), sale: false }))];
    els.homeCategories.innerHTML = cats.map(c => {
      const count = state.productsLoaded ? catCount(c.key) : null;
      return `<button type="button" class="home-cat-chip ${c.sale ? 'sale' : ''}" data-home-cat="${esc(c.key)}">
        <span class="home-cat-mark" aria-hidden="true"></span>
        <span class="home-cat-name">${esc(c.label)}</span>
        ${count === null ? '' : `<span class="home-cat-count">${count}</span>`}
      </button>`;
    }).join('');
    els.homeCategories.querySelectorAll('[data-home-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        tgHaptic('selection');
        openCatalog({ reset: true, category: btn.getAttribute('data-home-cat') });
      });
    });
  }

  function renderHome() {
    if (!els.homeDynamicSections) return;
    renderHomeCategories();
    const active = state.products.filter(p => p && p.is_active);
    const sale = active.filter(p => isSaleProduct(p));
    if (els.homeSaleCount) els.homeSaleCount.textContent = String(state.productsLoaded ? sale.length : 0);
    if (!state.productsLoaded) {
      els.homeDynamicSections.innerHTML = `
        <div class="home-section home-section-loading">
          <div class="section-head">
            <div><div class="skeleton skeleton-title"></div></div>
          </div>
          <div class="product-rail" aria-hidden="true">
            ${[0, 1, 2, 3].map(() => `<div class="skeleton-card"><div class="skeleton skeleton-media"></div><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line short"></div></div>`).join('')}
          </div>
        </div>`;
      return;
    }
    if (active.length === 0) {
      els.homeDynamicSections.innerHTML = `<div class="home-empty"><p class="eyebrow">tide store</p><h3>${esc(t('emptyProducts'))}</h3></div>`;
      return;
    }
    const sections = [];
    const add = (key, titleKey, items, action) => {
      if (items.length > 0) sections.push({ key, titleKey, items, action });
    };
    add('hit', 'homeHitTitle', active.filter(p => productInCollection(p, 'hit')), { type: 'collection', value: 'hit' });
    add('new', 'homeNewTitle', active.filter(p => productInCollection(p, 'new')), { type: 'collection', value: 'new' });
    add('discount', 'homeDiscountTitle', active.filter(p => productInCollection(p, 'discount')), { type: 'collection', value: 'discount' });
    add('sale', 'category_sale', sale, { type: 'category', value: SALE_CATEGORY_KEY });
    if (sections.length === 0) {
      add('all', 'catalogAll', sortVisibleProducts(active), { type: 'catalog' });
    }
    els.homeDynamicSections.innerHTML = sections.map(sec => {
      const actionAttr = sec.action.type === 'collection' ? `data-home-collection="${esc(sec.action.value)}"`
        : sec.action.type === 'category' ? `data-home-category="${esc(sec.action.value)}"` : 'data-home-catalog="1"';
      const cardClass = sec.key === 'sale' ? 'product-rail product-rail-sale' : 'product-rail';
      return `
        <section class="home-section home-section-${esc(sec.key)}">
          <div class="section-head">
            <div>
              <h2>${esc(t(sec.titleKey))}</h2>
              <span class="section-count">${sec.items.length}</span>
            </div>
            <button type="button" class="text-link" ${actionAttr}>
              <span>${esc(t('homeViewAll'))}</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </button>
          </div>
          <div class="${cardClass}">${sec.items.map(p => productCardHTML(p)).join('')}</div>
        </section>`;
    }).join('');
    els.homeDynamicSections.querySelectorAll('.product-rail').forEach(rail => bindProductCards(rail));
    els.homeDynamicSections.querySelectorAll('[data-home-collection]').forEach(btn => {
      btn.addEventListener('click', () => { tgHaptic('selection'); openCollection(btn.getAttribute('data-home-collection')); });
    });
    els.homeDynamicSections.querySelectorAll('[data-home-category]').forEach(btn => {
      btn.addEventListener('click', () => { tgHaptic('selection'); openCatalog({ reset: true, category: btn.getAttribute('data-home-category') }); });
    });
    els.homeDynamicSections.querySelectorAll('[data-home-catalog]').forEach(btn => {
      btn.addEventListener('click', () => { tgHaptic('selection'); openCatalog({ reset: true }); });
    });
  }

  // ---------- Profile ----------
  function heroNoteText() {
    const freeFrom = toInt(state.settings.free_from, 0);
    const fee = toInt(state.settings.delivery_fee, 0);
    const loc = state.lang === 'en' ? 'en-US' : 'ru-RU';
    if (freeFrom > 0 && fee > 0) return t('heroNotePaid', { fee: fee.toLocaleString(loc), from: freeFrom.toLocaleString(loc) });
    if (freeFrom > 0) return t('heroNoteFree', { from: freeFrom.toLocaleString(loc) });
    return t('heroNotePaidNoFree', { fee: fee.toLocaleString(loc) });
  }

  function renderProfile() {
    if (!els.profileView) return;
    const user = getTgUser();
    const displayName = user ? ([user.first_name, user.last_name].filter(Boolean).join(' ') || (user.username ? '@' + user.username : t('profileGuest'))) : t('profileGuest');
    const handle = user ? ('@' + (user.username || ('id' + user.id))) : t('profileGuestHandle');
    if (els.profileName) els.profileName.textContent = displayName;
    if (els.profileHandle) els.profileHandle.textContent = handle;
    if (els.profileAvatar) {
      const letter = user ? String(user.first_name || user.username || 't').trim().charAt(0).toUpperCase() : 't';
      els.profileAvatar.textContent = letter || 't';
    }
    if (els.profileThemeLabel) els.profileThemeLabel.textContent = themePrefLabel();
    if (els.profileLastOrder) {
      const lo = state.lastOrder;
      if (lo && Array.isArray(lo.items) && lo.items.length) {
        const qty = lo.items.reduce((s, it) => s + Math.max(1, toInt(it.qty, 1)), 0);
        const total = lo.items.reduce((s, it) => s + toInt(it.price, 0) * Math.max(1, toInt(it.qty, 1)), 0);
        els.profileLastOrder.innerHTML = `
          <div class="last-order-card">
            <div class="last-order-main">
              <p class="eyebrow">${esc(t('profileLastOrder'))}</p>
              <p class="last-order-title">${esc(t('orderNumber').replace('{n}', shortId(lo.id)))}</p>
              <p class="muted small">${esc(qty + ' ' + t('pcs') + ' · ' + money(total))}${lo.created_at ? ' · ' + esc(formatDate(lo.created_at)) : ''}</p>
            </div>
            <button type="button" class="btn btn-ghost btn-small" id="profileRepeatOrderBtn">${esc(t('profileRepeatOrder'))}</button>
          </div>`;
        const rep = document.getElementById('profileRepeatOrderBtn');
        if (rep) rep.addEventListener('click', repeatLastOrder);
      } else {
        els.profileLastOrder.innerHTML = '';
      }
    }
    if (els.profileAbout) {
      const hours = String(state.settings.working_hours || '').trim() || t('defaultWorkingHours');
      const eta = String(state.settings.delivery_eta || '').trim() || t('defaultDeliveryEta');
      els.profileAbout.innerHTML = `
        <div class="about-card">
          <p class="eyebrow">${esc(t('profileAboutTitle'))}</p>
          <p class="about-text">${esc(t('profileAboutText'))}</p>
          <dl class="about-list">
            <div><dt>${esc(t('profileAboutHours'))}</dt><dd>${esc(hours)}</dd></div>
            <div><dt>${esc(t('profileAboutDelivery'))}</dt><dd>${esc(eta)} · ${esc(heroNoteText())}</dd></div>
            <div><dt>${esc(t('profileAboutPickup'))}</dt><dd>${esc(t('profilePickupValue'))}</dd></div>
          </dl>
        </div>`;
    }
  }

  function productCardHTML(p) {
    const vars = activeVariantsFor(p.id);
    const hasVariants = vars.length > 0;
    const available = productIsAvailable(p);
    const stock = availableStock(p);
    const inCart = state.cart.some(i => String(i.product_id) === String(p.id));
    const isFav = isFavorite(p.id);
    const oldPrice = toInt(p.old_price, 0);
    const hasDiscount = oldPrice > 0 && oldPrice > toInt(p.price, 0);
    const img = p.image_url
      ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy" />`
      : `<div class="product-placeholder">${esc(p.name)}</div>`;
    const lowStock = available && stock > 0 && stock <= LOW_STOCK_THRESHOLD;
    const stockText = !available
      ? `<div class="product-stock out">${esc(t('outOfStock'))}</div>`
      : (stock > 0
          ? `<div class="product-stock ${lowStock ? 'low' : ''}">${esc(lowStock ? t('lowStockLeft', { n: stock }) : (t('inStock') + ': ' + stock))}</div>`
          : `<div class="product-stock">${esc(t('inStock'))}</div>`);

    const btnLabel = !available ? t('outOfStock') : (hasVariants ? t('choose') : (inCart ? t('inCartBtn') : t('add')));
    const btnClass = !available ? 'btn btn-add' : (hasVariants ? 'btn btn-add' : (inCart ? 'btn btn-add in-cart' : 'btn btn-add'));
    const btnAttrs = !available
      ? 'disabled'
      : (hasVariants
          ? `data-open-product="${esc(p.id)}"`
          : `data-add-product="${esc(p.id)}"`);
    const favLabel = isFav ? t('removeFromFavorites') : t('addToFavorites');

    return `
      <article class="product-card">
        <div class="product-media" data-open-product="${esc(p.id)}">
          ${productBadgesHTML(p)}
          ${img}
          <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav="${esc(p.id)}" aria-label="${esc(favLabel)}" title="${esc(favLabel)}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
          </button>
        </div>
        <div class="product-body">
          <h3 class="product-name">${esc(p.name)}</h3>
          <p class="product-desc">${esc(p.description || '')}</p>
          <div class="product-meta">
            <div class="product-price">
              ${hasDiscount ? `<span class="price-old">${oldPrice.toLocaleString(state.lang === 'en' ? 'en-US' : 'ru-RU')} ${esc(state.settings.currency || '₽')}</span>` : ''}
              <span class="price-current">${toInt(p.price, 0).toLocaleString(state.lang === 'en' ? 'en-US' : 'ru-RU')} <span class="currency">${esc(state.settings.currency || '₽')}</span></span>
            </div>
            ${stockText}
            <button class="${btnClass}" ${btnAttrs}>${esc(btnLabel)}</button>
          </div>
        </div>
      </article>
    `;
  }
  // ---------- Product modal ----------
  let modalProduct = null;
  let modalQty = 1;
  let modalVariantId = null;

  function openProductModal(productId) {
    const p = productById(productId);
    if (!p) return;
    modalProduct = p;
    modalQty = 1;
    const vars = activeVariantsFor(p.id);
    modalVariantId = vars.length > 0 ? (vars.find(v => v.in_stock && toInt(v.stock_qty,0) > 0) || vars[0]).id : null;
    renderProductModal();
    show(els.productModal);
    document.body.style.overflow = 'hidden';
    syncTelegramBackButton();
  }
  function closeProductModal() {
    hide(els.productModal);
    modalProduct = null;
    const anyOpen = [els.settingsModal, els.chatModal, els.editorModal].some(m => m && !m.classList.contains('hidden'));
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    syncTelegramBackButton();
  }

  function renderProductModal() {
    const p = modalProduct;
    if (!p) return;
    const vars = activeVariantsFor(p.id);
    const hasVariants = vars.length > 0;
    const selected = hasVariants ? vars.find(v => String(v.id) === String(modalVariantId)) : null;
    const available = hasVariants ? (selected && selected.in_stock && toInt(selected.stock_qty,0) > 0) : productIsAvailable(p);
    const stock = hasVariants ? (selected ? toInt(selected.stock_qty,0) : 0) : availableStock(p);
    const isFav = isFavorite(p.id);
    const lowStock = available && stock > 0 && stock <= LOW_STOCK_THRESHOLD;
    const img = p.image_url
      ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" />`
      : `<div class="product-placeholder" style="height:100%">${esc(p.name)}</div>`;

    const variantBlock = hasVariants ? `
      <div class="variant-block">
        <span class="variant-label">${esc(t('variantsTitle'))}</span>
        <div class="variant-options">
          ${vars.map(v => {
            const out = !(v.in_stock && toInt(v.stock_qty,0) > 0);
            const active = String(v.id) === String(modalVariantId);
            return `<button type="button" class="variant-chip ${active ? 'active' : ''} ${out ? 'out' : ''}" data-variant-id="${esc(v.id)}" ${out ? `title="${esc(t('outOfStock'))}"` : ''}>${esc(v.name)}</button>`;
          }).join('')}
        </div>
      </div>
    ` : '';

    const stockLine = !available
      ? `<p class="product-stock out">${esc(t('outOfStock'))}</p>`
      : `<p class="product-stock ${lowStock ? 'low' : ''}">${esc(lowStock ? t('lowStockLeft', { n: stock }) : (t('inStock') + ': ' + stock))}</p>`;
    const oldPrice = toInt(p.old_price, 0);
    const hasDiscount = oldPrice > 0 && oldPrice > toInt(p.price, 0);
    const favLabel = isFav ? t('removeFromFavorites') : t('addToFavorites');

    els.productModalContent.innerHTML = `
      <div class="detail">
        <div class="detail-media">${productBadgesHTML(p, 'detail-badges')}${img}</div>
        <div class="detail-info">
          <div class="detail-cat-row">
            <div class="detail-category">${esc(categoryLabel(p.category))}</div>
            <div class="detail-head-actions">
              <button type="button" class="fav-btn fav-btn-inline share-btn-inline" data-modal-share="${esc(p.id)}" aria-label="${esc(t('shareProduct'))}" title="${esc(t('shareProduct'))}">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
              </button>
              <button type="button" class="fav-btn fav-btn-inline ${isFav ? 'active' : ''}" data-modal-fav="${esc(p.id)}" aria-label="${esc(favLabel)}" title="${esc(favLabel)}">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
              </button>
            </div>
          </div>
          <h2 class="detail-name">${esc(p.name)}</h2>
          <p class="detail-desc">${esc(p.description || t('noDesc'))}</p>
          <div class="detail-price">
            ${hasDiscount ? `<span class="price-old">${oldPrice.toLocaleString(state.lang === 'en' ? 'en-US' : 'ru-RU')} ${esc(state.settings.currency || '₽')}</span>` : ''}
            <span class="price-current">${money(p.price)}</span>
          </div>
          ${variantBlock}
          ${stockLine}
          <div class="detail-actions">
            <div class="qty-control">
              <button type="button" class="qty-btn" id="modalQtyMinus">−</button>
              <div class="qty-value" id="modalQtyValue">${modalQty}</div>
              <button type="button" class="qty-btn" id="modalQtyPlus">+</button>
            </div>
            <button type="button" class="btn btn-primary btn-full" id="modalAddBtn" ${!available ? 'disabled' : ''}>
              ${available ? esc(t('add')) : esc(t('outOfStock'))}
            </button>
          </div>
        </div>
      </div>
    `;

    els.productModalContent.querySelectorAll('[data-variant-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        modalVariantId = btn.getAttribute('data-variant-id');
        modalQty = 1;
        renderProductModal();
      });
    });

    const modalFav = els.productModalContent.querySelector('[data-modal-fav]');
    if (modalFav) modalFav.addEventListener('click', () => toggleFavorite(modalFav.getAttribute('data-modal-fav')));
    const modalShare = els.productModalContent.querySelector('[data-modal-share]');
    if (modalShare) modalShare.addEventListener('click', () => {
      const prod = productById(modalShare.getAttribute('data-modal-share')) || modalProduct;
      if (prod) shareProduct(prod);
    });

    const minus = $('modalQtyMinus');
    const plus = $('modalQtyPlus');
    const qtyVal = $('modalQtyValue');
    const addBtn = $('modalAddBtn');
    if (minus) minus.addEventListener('click', () => {
      modalQty = Math.max(1, modalQty - 1);
      if (qtyVal) qtyVal.textContent = String(modalQty);
    });
    if (plus) plus.addEventListener('click', () => {
      const max = Math.max(1, stock || 99);
      modalQty = Math.min(max, modalQty + 1);
      if (qtyVal) qtyVal.textContent = String(modalQty);
    });
    if (addBtn) addBtn.addEventListener('click', () => {
      addToCart(p.id, modalVariantId, modalQty);
      closeProductModal();
    });
  }

  // ---------- Cart ops ----------
  function quickAddToCart(productId) {
    const p = productById(productId);
    if (!p) return;
    const vars = activeVariantsFor(p.id);
    if (vars.length > 0) { openProductModal(productId); return; }
    addToCart(productId, null, 1);
  }

  function addToCart(productId, variantId, qty, opts = {}) {
    const p = productById(productId);
    if (!p) return;
    const vars = activeVariantsFor(p.id);
    let variantName = null;
    if (vars.length > 0) {
      const v = vars.find(x => String(x.id) === String(variantId));
      if (!v) { toast(t('selectVariant'), true); return; }
      if (!(v.in_stock && toInt(v.stock_qty,0) > 0)) { toast(t('variantUnavailable'), true); return; }
      variantId = v.id;
      variantName = v.name;
    } else {
      if (!productIsAvailable(p)) { toast(t('outOfStock'), true); return; }
      variantId = null;
      variantName = null;
    }

    const max = availableStock(p, variantId);
    const addQty = Math.max(1, toInt(qty, 1));
    const key = `${productId}__${variantId || ''}`;
    const existing = state.cart.find(i => i.key === key);
    const currentQty = existing ? toInt(existing.qty, 0) : 0;
    const nextQty = Math.min(currentQty + addQty, Math.max(1, max || 99));

    if (existing) {
      existing.qty = nextQty;
    } else {
      state.cart.push({
        key,
        product_id: p.id,
        variant_id: variantId,
        variant_name: variantName,
        name: p.name,
        price: toInt(p.price, 0),
        qty: nextQty,
        image_url: p.image_url || '',
        category: p.category || '',
      });
    }
    saveCart();
    syncCartBadge();
    renderProducts();
    renderHome();
    if (!(opts && opts.silent)) {
      tgHaptic('impact', 'light');
      toast(t('addedToCart'));
    }
  }

  function setCartQty(key, qty) {
    const item = state.cart.find(i => i.key === key);
    if (!item) return;
    const p = productById(item.product_id);
    const max = p ? Math.max(1, availableStock(p, item.variant_id) || 99) : 99;
    item.qty = Math.max(1, Math.min(max, toInt(qty, 1)));
    saveCart();
    renderCart();
    syncCartBadge();
  }

  function removeFromCart(key) {
    state.cart = state.cart.filter(i => i.key !== key);
    saveCart();
    renderCart();
    syncCartBadge();
    renderProducts();
  }

  function clearCart() {
    state.cart = [];
    saveCart();
    syncCartBadge();
  }

  function repeatLastOrder() {
    const snapshot = state.lastOrder;
    if (!snapshot || !Array.isArray(snapshot.items) || !snapshot.items.length) {
      toast(t('repeatNothing'), true);
      return;
    }
    let added = 0;
    snapshot.items.forEach(it => {
      const p = productById(it.product_id);
      if (!p || !p.is_active) return;
      const vars = activeVariantsFor(p.id);
      let variantId = null;
      if (vars.length > 0) {
        let v = it.variant_id ? vars.find(x => String(x.id) === String(it.variant_id)) : null;
        if (!v && it.variant_name) v = vars.find(x => String(x.name) === String(it.variant_name));
        if (!v || !(v.in_stock && toInt(v.stock_qty, 0) > 0)) return;
        variantId = v.id;
      } else if (!productIsAvailable(p)) {
        return;
      }
      addToCart(p.id, variantId, Math.max(1, toInt(it.qty, 1)), { silent: true });
      added++;
    });
    if (!added) {
      toast(t('repeatNothing'), true);
      return;
    }
    syncCartBadge();
    renderProducts();
    renderHome();
    tgHaptic('notify', 'success');
    toast(t('repeatAdded'));
    goCart();
  }

  function syncCartBadge() {
    const n = cartCount();
    [els.cartCount, els.tabCartCount].forEach(el => {
      if (!el) return;
      el.textContent = String(n);
      el.classList.toggle('empty', n === 0);
    });
  }
  // ---------- Cart render ----------
  function renderCart() {
    if (state.cart.length === 0) {
      const canRepeat = !!(state.lastOrder && Array.isArray(state.lastOrder.items) && state.lastOrder.items.length);
      els.cartItems.innerHTML = `
        <div class="empty-state">
          <h3>${esc(t('cartEmpty'))}</h3>
          <p>${esc(t('cartEmptyHint'))}</p>
          <div class="empty-state-actions">
            <button class="btn btn-primary" id="emptyCartToCatalog">${esc(t('goToCatalog'))}</button>
            ${canRepeat ? `<button class="btn btn-ghost" id="emptyCartRepeatBtn">${esc(t('repeatLastOrder'))}</button>` : ''}
          </div>
        </div>
      `;
      els.cartSummary.innerHTML = '';
      els.cartSummary.classList.add('hidden');
      const btn = $('emptyCartToCatalog');
      if (btn) btn.addEventListener('click', goCatalog);
      const repeatBtn = $('emptyCartRepeatBtn');
      if (repeatBtn) repeatBtn.addEventListener('click', repeatLastOrder);
      return;
    }

    els.cartItems.innerHTML = state.cart.map(item => {
      const img = item.image_url
        ? `<img class="cart-item-img" src="${esc(item.image_url)}" alt="${esc(item.name)}" />`
        : `<div class="cart-item-img placeholder">tide</div>`;
      const variantLine = item.variant_name
        ? `${esc(t('flavor'))}: ${esc(item.variant_name)}`
        : esc(categoryLabel(item.category || ''));
      return `
        <div class="cart-item">
          ${img}
          <div class="cart-item-main">
            <p class="cart-item-name">${esc(item.name)}</p>
            <p class="cart-item-variant">${variantLine}</p>
            <div class="cart-item-price">${money(item.price)} × ${toInt(item.qty,1)}</div>
          </div>
          <div class="cart-item-controls">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-cart-dec="${esc(item.key)}">−</button>
              <div class="qty-value">${toInt(item.qty,1)}</div>
              <button type="button" class="qty-btn" data-cart-inc="${esc(item.key)}">+</button>
            </div>
            <button type="button" class="cart-item-remove" data-cart-remove="${esc(item.key)}">${esc(t('delete'))}</button>
          </div>
        </div>
      `;
    }).join('');

    els.cartItems.querySelectorAll('[data-cart-dec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-cart-dec');
        const item = state.cart.find(i => i.key === key);
        if (item) setCartQty(key, toInt(item.qty,1) - 1);
      });
    });
    els.cartItems.querySelectorAll('[data-cart-inc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-cart-inc');
        const item = state.cart.find(i => i.key === key);
        if (item) setCartQty(key, toInt(item.qty,1) + 1);
      });
    });
    els.cartItems.querySelectorAll('[data-cart-remove]').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(btn.getAttribute('data-cart-remove')));
    });

    const subtotal = cartSubtotal();
    const delivery = deliveryFeeFor(subtotal, 'delivery');
    const service = serviceFeeFor();
    const total = subtotal + delivery + service;
    const freeFrom = toInt(state.settings.free_from, 0);
    const note = freeFrom > 0
      ? (subtotal >= freeFrom
          ? (state.lang === 'en' ? 'Delivery will be free.' : 'Доставка будет бесплатной.')
          : (state.lang === 'en'
              ? `Add ${money(freeFrom - subtotal)} more for free delivery.`
              : `До бесплатной доставки не хватает ${money(freeFrom - subtotal)}.`))
      : (state.lang === 'en' ? 'Delivery cost is calculated at checkout.' : 'Стоимость доставки рассчитывается при оформлении.');

    els.cartSummary.classList.remove('hidden');
    els.cartSummary.innerHTML = `
      <div class="summary-row"><span>${esc(t('subtotal'))}</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>${esc(t('delivery'))}</span><span>${delivery === 0 ? esc(t('deliveryFree')) : money(delivery)}</span></div>
      ${service > 0 ? `<div class="summary-row"><span>${esc(t('serviceFee'))}</span><span>${money(service)}</span></div>` : ''}
      <div class="summary-row total"><span>${esc(t('total'))}</span><span>${money(total)}</span></div>
      <p class="summary-note">${esc(note)} ${state.lang === 'en' ? 'Pickup is free.' : 'Самовывоз — бесплатно.'}</p>
      <button class="btn btn-primary btn-full" id="goCheckoutBtn">${esc(t('checkout'))}</button>
    `;
    const go = $('goCheckoutBtn');
    if (go) go.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      goCheckout();
    });
  }
  // ---------- Checkout ----------
  function getDeliveryType() {
    const checked = document.querySelector('input[name="deliveryType"]:checked');
    return checked ? checked.value : 'delivery';
  }

  function renderCheckout() {
    // Prefill from Telegram profile if available
    const user = getTgUser();
    if (user && !els.orderName.value) {
      const name = [user.first_name, user.last_name].filter(Boolean).join(' ');
      if (name) els.orderName.value = name;
    }
    syncAddressVisibility();
    renderCheckoutTotals();
  }

  function syncAddressVisibility() {
    const type = getDeliveryType();
    const isDelivery = type === 'delivery';
    els.addressField.style.display = isDelivery ? '' : 'none';
    els.orderAddress.required = isDelivery;
    updateDeliveryLabels();
  }

  function renderCheckoutTotals() {
    const subtotal = cartSubtotal();
    const deliveryType = getDeliveryType();
    const delivery = deliveryFeeFor(subtotal, deliveryType);
    const service = serviceFeeFor();
    const total = subtotal + delivery + service;
    const freeFrom = toInt(state.settings.free_from, 0);

    let deliveryNote = '';
    if (deliveryType === 'pickup') {
      deliveryNote = state.lang === 'en' ? 'Pickup in Yekaterinburg (we will confirm details in chat).' : '\u0421\u0430\u043c\u043e\u0432\u044b\u0432\u043e\u0437 \u043f\u043e \u0415\u043a\u0430\u0442\u0435\u0440\u0438\u043d\u0431\u0443\u0440\u0433\u0443 (\u0430\u0434\u0440\u0435\u0441 \u0443\u0442\u043e\u0447\u043d\u0438\u043c \u0432 \u0447\u0430\u0442\u0435).';
    } else if (freeFrom > 0 && subtotal >= freeFrom) {
      deliveryNote = state.lang === 'en'
        ? ('Free delivery (order total from ' + money(freeFrom) + ').')
        : ('\u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430 \u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u0430\u044f (\u0441\u0443\u043c\u043c\u0430 \u0437\u0430\u043a\u0430\u0437\u0430 \u043e\u0442 ' + money(freeFrom) + ').');
    } else if (freeFrom > 0) {
      deliveryNote = state.lang === 'en'
        ? ('Delivery ' + money(toInt(state.settings.delivery_fee,0)) + '. Free from ' + money(freeFrom) + '.')
        : ('\u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430 ' + money(toInt(state.settings.delivery_fee,0)) + '. \u0411\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u043e \u043e\u0442 ' + money(freeFrom) + '.');
    } else {
      deliveryNote = state.lang === 'en'
        ? ('Delivery in Yekaterinburg: ' + money(delivery) + '.')
        : ('\u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430 \u043f\u043e \u0415\u043a\u0430\u0442\u0435\u0440\u0438\u043d\u0431\u0443\u0440\u0433\u0443: ' + money(delivery) + '.');
    }

    const deliveryLabel = deliveryType === 'pickup' ? t('pickup') : t('delivery');
    const deliveryValue = deliveryType === 'pickup' ? t('free') : (delivery === 0 ? esc(t('deliveryFree')) : money(delivery));
    els.checkoutTotals.innerHTML = `
      <div class="summary-row"><span>${esc(t('subtotal'))}</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>${esc(deliveryLabel)}</span><span>${deliveryValue}</span></div>
      ${service > 0 ? `<div class="summary-row"><span>${esc(t('serviceFee'))}</span><span>${money(service)}</span></div>` : ''}
      <div class="summary-row total"><span>${esc(t('toPay'))}</span><span>${money(total)}</span></div>
      <p class="summary-note" style="margin-bottom:0">${esc(deliveryNote)}</p>
    `;
  }

  function buildOrderMessage(order) {
    const en = state.lang === 'en';
    const lines = [];
    lines.push((en ? '\uD83D\uDED2 Order ' : '\uD83D\uDED2 \u0417\u0430\u043a\u0430\u0437 ') + order.short_id + ' \u2014 ' + (CFG.SHOP_NAME || 'tide store'));
    lines.push('');
    lines.push(en ? 'Items:' : '\u0421\u043e\u0441\u0442\u0430\u0432:');
    order.items.forEach((it, idx) => {
      const variant = it.variant_name ? ' (' + it.variant_name + ')' : '';
      lines.push((idx + 1) + '. ' + it.name + variant + ' \u2014 ' + it.qty + (en ? ' pcs \u00d7 ' : ' \u0448\u0442 \u00d7 ') + it.price + ' \u20bd');
    });
    lines.push('');
    lines.push((en ? 'Items total: ' : '\u0422\u043e\u0432\u0430\u0440\u044b: ') + order.subtotal + ' \u20bd');
    lines.push((en ? 'Delivery: ' : '\u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430: ') + (order.delivery_fee === 0 ? (en ? 'free' : '\u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u043e') : order.delivery_fee + ' \u20bd'));
    if (toInt(order.service_fee,0) > 0) lines.push((en ? 'Service fee: ' : '\u0421\u0435\u0440\u0432\u0438\u0441\u043d\u044b\u0439 \u0441\u0431\u043e\u0440: ') + order.service_fee + ' \u20bd');
    lines.push((en ? 'Total: ' : '\u0418\u0442\u043e\u0433\u043e: ') + order.total + ' \u20bd');
    lines.push('');
    lines.push((en ? 'Method: ' : '\u041f\u043e\u043b\u0443\u0447\u0435\u043d\u0438\u0435: ') + (order.delivery_type === 'pickup' ? (en ? 'Pickup' : '\u0421\u0430\u043c\u043e\u0432\u044b\u0432\u043e\u0437') : (en ? 'Delivery' : '\u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430')));
    lines.push((en ? 'City: ' : '\u0413\u043e\u0440\u043e\u0434: ') + (CFG.CITY || (en ? 'Yekaterinburg' : '\u0415\u043a\u0430\u0442\u0435\u0440\u0438\u043d\u0431\u0443\u0440\u0433')));
    if (order.address) lines.push((en ? 'Address: ' : '\u0410\u0434\u0440\u0435\u0441: ') + order.address);
    lines.push((en ? 'Name: ' : '\u0418\u043c\u044f: ') + order.customer_name);
    lines.push((en ? 'Phone: ' : '\u0422\u0435\u043b\u0435\u0444\u043e\u043d: ') + order.customer_phone);
    if (order.customer_username) lines.push('Telegram: @' + order.customer_username);
    if (order.comment) lines.push((en ? 'Comment: ' : '\u041a\u043e\u043c\u043c\u0435\u043d\u0442\u0430\u0440\u0438\u0439: ') + order.comment);
    return lines.join('\n');
  }

  async function submitOrder(e) {
    e.preventDefault();
    if (state.cart.length === 0) {
      toast(t('cartEmptyToast'), true);
      return;
    }

    const name = els.orderName.value.trim();
    const phone = els.orderPhone.value.trim();
    const deliveryType = getDeliveryType();
    const address = els.orderAddress.value.trim();
    const comment = els.orderComment.value.trim();

    if (!name) { toast(t('nameRequired'), true); return; }
    if (!phone) { toast(t('phoneRequired'), true); return; }
    if (deliveryType === 'delivery' && !address) { toast(t('addressRequired'), true); return; }

    const subtotal = cartSubtotal();
    const deliveryFee = deliveryFeeFor(subtotal, deliveryType);
    const serviceFee = serviceFeeFor();
    const total = subtotal + deliveryFee + serviceFee;
    const tgUser = getTgUser();

    const orderPayload = {
      customer_name: name,
      customer_phone: phone,
      customer_username: tgUser && tgUser.username ? tgUser.username : '',
      customer_tg_id: tgUser && tgUser.id ? Number(tgUser.id) : null,
      delivery_type: deliveryType,
      address: deliveryType === 'delivery' ? address : '',
      comment,
      items: state.cart.map(i => ({
        product_id: i.product_id,
        variant_id: i.variant_id,
        name: i.name,
        variant_name: i.variant_name,
        price: toInt(i.price,0),
        qty: toInt(i.qty,0),
      })),
      subtotal,
      delivery_fee: deliveryFee,
      service_fee: serviceFee,
      total,
      status: 'new',
    };

    els.submitOrderBtn.disabled = true;
    els.submitOrderBtn.textContent = t('placingOrder');

    try {
      let savedOrder = { ...orderPayload, id: uid(), created_at: new Date().toISOString() };
      if (sb) {
        // Основной способ: безопасная RPC-функция (работает для всех покупателей)
        const { data, error } = await sb.rpc('place_order', { p_payload: orderPayload });
        if (error) {
          console.warn('place_order RPC failed, fallback to insert', error);
          // Fallback на прямую вставку (если RPC ещё не установлен)
          const ins = await sb.from('orders').insert(orderPayload);
          if (ins.error) throw ins.error;
          // id/created_at остаются локальными (для текста заказа этого достаточно)
        } else {
          // RPC возвращает {id, created_at, status}
          savedOrder = { ...orderPayload, ...(data || {}) };
        }
      } else {
        // Local fallback (no supabase configured)
        const local = JSON.parse(localStorage.getItem('tide_local_orders') || '[]');
        local.unshift(savedOrder);
        localStorage.setItem('tide_local_orders', JSON.stringify(local));
      }

      state.lastOrder = {
        id: savedOrder.id || '',
        created_at: savedOrder.created_at || new Date().toISOString(),
        items: orderPayload.items.map(i => ({ ...i })),
      };
      saveLastOrder(state.lastOrder);

      const short = shortId(savedOrder.id);
      const message = buildOrderMessage({ ...savedOrder, short_id: short });
      const username = (state.settings.order_username || CFG.ORDER_USERNAME || 'snaketether').replace(/^@/, '');
      const tgLink = `https://t.me/${encodeURIComponent(username)}?text=${encodeURIComponent(message)}`;

      // Save last order message for copy
      state.lastOrderMessage = message;
      state.lastOrderLink = tgLink;

      els.successOrderId.textContent = short;
      els.successTgLink.href = tgLink;
      els.successTgLink.onclick = (ev) => {
        // В Telegram Mini App открываем ссылку через openLink (надёжнее)
        if (state.tg && typeof state.tg.openLink === 'function') {
          ev.preventDefault();
          try { state.tg.openLink(tgLink); } catch (_) { window.open(tgLink, '_blank'); }
        }
        // В обычном браузере сработает обычный переход по ссылке
      };

      clearCart();
      renderProducts();
      goSuccess();

      // Try to open chat immediately
      try {
        if (state.tg && typeof state.tg.openLink === 'function') {
          state.tg.openLink(tgLink);
        } else {
          // don't force-popup-block; user can click button
        }
      } catch (_) {}

    } catch (err) {
      console.error(err);
      toast(t('orderSendError'), true);
    } finally {
      els.submitOrderBtn.disabled = false;
      els.submitOrderBtn.textContent = t('placeOrder');
    }
  }
  // ---------- Data loading ----------
  state.productsLoaded = false;

  function applyStatsResetFromLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_STATS_RESET_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        const at = normalizeResetTs(raw.at);
        if (at) state.settings.stats_reset_at = at; else delete state.settings.stats_reset_at;
        if (raw.hasPrev) state.settings.stats_reset_prev = normalizeResetTs(raw.prev);
        else delete state.settings.stats_reset_prev;
      } else {
        delete state.settings.stats_reset_at;
        delete state.settings.stats_reset_prev;
      }
    } catch (_) {
      delete state.settings.stats_reset_at;
      delete state.settings.stats_reset_prev;
    }
  }
  function applyStatsResetFromSettings(value) {
    const src = (value && typeof value === 'object') ? value : {};
    const at = normalizeResetTs(src.stats_reset_at);
    if (at) state.settings.stats_reset_at = at; else delete state.settings.stats_reset_at;
    if (Object.prototype.hasOwnProperty.call(src, 'stats_reset_prev')) state.settings.stats_reset_prev = normalizeResetTs(src.stats_reset_prev);
    else delete state.settings.stats_reset_prev;
  }
  async function loadSettings() {
    if (!sb) {
      applyStatsResetFromLocal();
      return;
    }
    try {
      const { data, error } = await sb.from('settings').select('key,value').eq('key', 'shop').maybeSingle();
      if (error) throw error;
      applyStatsResetFromSettings((data && data.value) || {});
      if (data && data.value) {
        const v = data.value || {};
        if (v.delivery_fee !== undefined) state.settings.delivery_fee = toInt(v.delivery_fee, state.settings.delivery_fee);
        if (v.free_from !== undefined) state.settings.free_from = toInt(v.free_from, state.settings.free_from);
        if (v.service_fee !== undefined) state.settings.service_fee = toInt(v.service_fee, state.settings.service_fee);
        if (v.order_username) state.settings.order_username = String(v.order_username).replace(/^@/, '');
        if (v.currency) state.settings.currency = v.currency;
        if (v.name) state.settings.name = v.name;
        if (v.working_hours !== undefined) state.settings.working_hours = String(v.working_hours || '');
        if (v.delivery_eta !== undefined) state.settings.delivery_eta = String(v.delivery_eta || '');
        if (v.reviews_url !== undefined) state.settings.reviews_url = String(v.reviews_url || '').trim();
        if (v.accent_color !== undefined) state.settings.accent_color = normalizeHex(v.accent_color) || DEFAULT_ACCENT;
      }
      applyAccent(state.settings.accent_color || DEFAULT_ACCENT, true);
      renderHeroNote();
      renderStoreInfo();
      renderHome();
      renderProfile();
      if (els.adminSettingsTab && !els.adminSettingsTab.classList.contains('hidden')) fillSettingsForm();
    } catch (e) {
      console.warn('loadSettings error', e);
    }
  }

  async function loadCatalog() {
    if (!sb) {
      // Demo fallback
      state.products = getDemoProducts();
      state.variantsByProduct = getDemoVariants();
      state.productsLoaded = true;
      renderTabs();
      renderProducts();
      renderHome();
      handleDeepLinkProduct();
      return;
    }
    try {
      setStatus(els.catalogStatus, t('loadingProducts'));
      show(els.catalogStatus);
      const { data: products, error: pErr } = await sb
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (pErr) throw pErr;

      const { data: variants, error: vErr } = await sb
        .from('product_variants')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (vErr) throw vErr;

      state.products = Array.isArray(products) ? products : [];
      const map = {};
      (Array.isArray(variants) ? variants : []).forEach(v => {
        const pid = v.product_id;
        if (!map[pid]) map[pid] = [];
        map[pid].push(v);
      });
      state.variantsByProduct = map;
      state.productsLoaded = true;
      if (els.catalogEmpty) els.catalogEmpty.classList.add('hidden');
      renderTabs();
      renderProducts();
      renderHome();
      handleDeepLinkProduct();
    } catch (e) {
      console.error('loadCatalog error', e);
      state.productsLoaded = true;
      setStatus(els.catalogStatus, t('noProductsFound'));
      show(els.catalogStatus);
      if (els.catalogEmpty) els.catalogEmpty.classList.add('hidden');
      renderHome();
      handleDeepLinkProduct();
    }
  }

  function getDemoProducts() {
    return [
      { id: 'demo-1', name: 'WAKA 20.000', category: 'Одноразки', price: 1750, description: '20 000 затяжек', image_url: '', badge: 'NEW', in_stock: true, stock_qty: 10, sort_order: 1, is_active: true },
      { id: 'demo-2', name: 'ЗЛАЯ МОНАШКА 30.000', category: 'Одноразки', price: 2100, description: 'Самая крепкая одноразка в России', image_url: '', badge: 'HIT', in_stock: true, stock_qty: 10, sort_order: 2, is_active: true },
      { id: 'demo-3', name: 'Жидкость (пример)', category: 'Жидкости', price: 450, description: 'Пример жидкости, замените в админке', image_url: '', badge: null, in_stock: true, stock_qty: 20, sort_order: 3, is_active: true },
    ];
  }
  function getDemoVariants() {
    return {
      'demo-3': [
        { id: 'demo-v1', product_id: 'demo-3', name: 'Арбуз', stock_qty: 5, in_stock: true, sort_order: 1 },
        { id: 'demo-v2', product_id: 'demo-3', name: 'Виноград', stock_qty: 5, in_stock: true, sort_order: 2 },
        { id: 'demo-v3', product_id: 'demo-3', name: 'Манго', stock_qty: 5, in_stock: true, sort_order: 3 },
      ]
    };
  }
  // ---------- Admin auth ----------
  async function verifyAdmin() {
    // Must be the configured Telegram user
    if (!isOwnerById()) return false;
    // If no supabase, allow local demo for owner (UI only)
    if (!sb) { state.adminVerified = true; return true; }

    const initData = getInitData();
    // If opened outside Telegram (browser testing) we cannot verify initData.
    // Allow only when there's no initData AND we are in local dev? No.
    // Safe fallback: if initData exists, verify via RPC. If not, deny.
    if (!initData) {
      // Allow browser preview for the owner ID only when not in Telegram? Can't know ID outside TG.
      // So deny admin actions that need server verification.
      console.warn('No Telegram initData; admin server verification unavailable.');
      state.adminVerified = false;
      return false;
    }

    try {
      const { data, error } = await sb.rpc('admin_check', { init_data: initData });
      if (error) {
        console.warn('admin_check rpc error', error);
        // Fallback: if RPC not installed yet, allow UI but warn (DB writes will fail if policies strict)
        // We'll treat as not verified for writes.
        state.adminVerified = false;
        return false;
      }
      state.adminVerified = !!data;
      return state.adminVerified;
    } catch (e) {
      console.warn('admin_check failed', e);
      state.adminVerified = false;
      return false;
    }
  }

  async function adminRpc(fnName, args = {}) {
    if (!sb) throw new Error(state.lang==='en' ? 'Supabase is not configured' : 'Supabase \u043d\u0435 \u043d\u0430\u0441\u0442\u0440\u043e\u0435\u043d');
    const initData = getInitData();
    if (!initData) throw new Error(t('adminOpenFromTg'));
    const payload = { init_data: initData, ...args };
    const { data, error } = await sb.rpc(fnName, payload);
    if (error) throw error;
    return data;
  }

  // ---------- Telegram helpers ----------
  function tgHaptic(type, style) {
    try {
      if (!state.tg || !state.tg.HapticFeedback) return;
      if (type === 'impact') state.tg.HapticFeedback.impactOccurred(style || 'light');
      else if (type === 'notify') state.tg.HapticFeedback.notificationOccurred(style || 'success');
      else if (type === 'selection') state.tg.HapticFeedback.selectionChanged();
    } catch (_) {}
  }
  function tgMainButton(show, text, onClick) {
    try {
      if (!state.tg || !state.tg.MainButton) return;
      const mb = state.tg.MainButton;
      mb.offClick(tgMainButton._handler || (()=>{}));
      if (show) {
        tgMainButton._handler = onClick;
        mb.setText(text || 'Продолжить');
        mb.onClick(onClick);
        mb.show();
      } else {
        mb.hide();
      }
    } catch (_) {}
  }

  // ---------- Chat (customer) ----------
  function chatStorageKey() {
    const uid = getTgUser()?.id;
    return uid ? ('tide_chat_cache_' + uid) : 'tide_chat_cache_anon';
  }
  function loadChatCache() {
    try { return JSON.parse(localStorage.getItem(chatStorageKey()) || '[]'); } catch (_) { return []; }
  }
  function saveChatCache(msgs) {
    try { localStorage.setItem(chatStorageKey(), JSON.stringify((msgs || []).slice(-120))); } catch (_) {}
  }
  function renderChatMessages(msgs, container, mineSender) {
    if (!container) return;
    const list = Array.isArray(msgs) ? msgs : [];
    if (list.length === 0) {
      container.innerHTML = '<div class="chat-empty">' + esc(t('chatEmpty')) + '</div>';
      return;
    }
    container.innerHTML = list.map(m => {
      const mine = m.sender === mineSender;
      const who = mine ? t('you') : (m.sender === 'admin' ? (CFG.SHOP_NAME || 'tide store') : t('client'));
      const tm = m.created_at ? formatTime(m.created_at) : '';
      return '<div class="chat-msg ' + (mine ? 'mine' : 'theirs') + '">' +
        '<div class="chat-msg-text">' + esc(m.text || '') + '</div>' +
        '<span class="chat-msg-meta">' + esc(who) + (tm ? ' \u00b7 ' + esc(tm) : '') + '</span>' +
      '</div>';
    }).join('');
    container.scrollTop = container.scrollHeight;
  }

  function setChatBadge(count) {
    const n = toInt(count, 0);
    if (els.chatBadge) {
      els.chatBadge.textContent = n > 99 ? '99+' : String(n);
      els.chatBadge.classList.toggle('hidden', n <= 0);
    }
  }

  async function syncChatBadge() {
    if (!sb) return;
    if ((state.chat.disabled)) return;
    const initData = getInitData();
    if (!initData) return;
    try {
      const thread = await sb.rpc('chat_get_my_thread', { init_data: initData }).then(r => { if (r.error) throw r.error; return r.data; });
      setChatBadge(thread && thread.unread_for_customer ? thread.unread_for_customer : 0);
      // cache thread id
      if (thread && thread.tg_user_id) state.chat.threadId = thread.tg_user_id;
    } catch (e) {
      // If chat SQL isn't applied yet, stop noisy retries.
      const msg = String((e && (e.message || e.error_description || e.details)) || e || '').toLowerCase();
      if (msg.includes('chat_get_my_thread') || msg.includes('schema cache') || msg.includes('function') && msg.includes('does not exist')) {
        state.chat.disabled = true;
      }
    }
  }

  async function loadMyChat(opts) {
    const silent = !!(opts && opts.silent);
    if (!els.chatMessages) return;
    const initData = getInitData();
    if (!initData) {
      const local = loadChatCache();
      state.chat.messages = local;
      renderChatMessages(local, els.chatMessages, 'customer');
      const note = els.chatMessages.querySelector('.chat-empty');
      if (note) note.textContent = state.lang === 'en' ? 'Chat is available inside the Telegram Mini App. Message us on Telegram.' : '\u0427\u0430\u0442 \u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d \u0432\u043d\u0443\u0442\u0440\u0438 Telegram Mini App. \u041d\u0430\u043f\u0438\u0448\u0438\u0442\u0435 \u043d\u0430\u043c \u0432 Telegram.';
      return;
    }
    if (!sb) {
      renderChatMessages(loadChatCache(), els.chatMessages, 'customer');
      return;
    }
    if (!silent) {
      els.chatMessages.innerHTML = '<div class="chat-empty">' + esc(t('chatLoading')) + '</div>';
    }
    try {
      const res = await sb.rpc('chat_list_messages', { init_data: initData, p_limit: 120 }).then(r => { if (r.error) throw r.error; return r.data; });
      state.chat.disabled = false;
      const msgs = (res && Array.isArray(res.messages)) ? res.messages : [];
      const sig = msgs.length + ':' + (msgs[msgs.length-1]?.id || '') + ':' + (msgs[msgs.length-1]?.created_at || '');
      if (sig !== state.chat.lastSig || !silent) {
        state.chat.messages = msgs;
        state.chat.lastSig = sig;
        renderChatMessages(msgs, els.chatMessages, 'customer');
        saveChatCache(msgs);
      }
      sb.rpc('chat_mark_read_customer', { init_data: initData }).then(r => { if (!r.error) setChatBadge(0); }).catch(()=>{});
    } catch (e) {
      console.error('chat load error', e);
      const cached = loadChatCache();
      if (cached.length) renderChatMessages(cached, els.chatMessages, 'customer');
      else els.chatMessages.innerHTML = '<div class="chat-empty">' + esc(t('chatLoadError')) + '</div>';
    }
  }

  async function sendMyChatMessage(text) {
    const msg = String(text || '').trim();
    if (!msg) return;
    const initData = getInitData();
    if (!initData) { toast(t('adminOpenFromTg'), true); return; }
    if (!sb) { toast(t('adminSupabaseNotConnected'), true); return; }
    if (state.chat.sending) return;
    state.chat.sending = true;
    if (els.chatSendBtn) { els.chatSendBtn.disabled = true; els.chatSendBtn.textContent = '...'; }
    try {
      const res = await sb.rpc('chat_send_customer_message', { init_data: initData, p_text: msg }).then(r => { if (r.error) throw r.error; return r.data; });
      if (els.chatInput) els.chatInput.value = '';
      tgHaptic('impact', 'light');
      state.chat.messages = (state.chat.messages || []).concat([{ id: res?.id || uid(), sender: 'customer', text: msg, created_at: res?.created_at || new Date().toISOString() }]);
      state.chat.lastSig = '';
      renderChatMessages(state.chat.messages, els.chatMessages, 'customer');
      saveChatCache(state.chat.messages);
      await loadMyChat({ silent: true });
    } catch (e) {
      console.error('chat send error', e);
      toast(t('chatSendError'), true);
    } finally {
      state.chat.sending = false;
      if (els.chatSendBtn) { els.chatSendBtn.disabled = false; els.chatSendBtn.textContent = t('send'); }
    }
  }

  function openChat(prefill) {
    if (!els.chatModal) return;
    if (els.chatModalTitle) els.chatModalTitle.textContent = (state.lang === 'en' ? 'Chat with ' : '\u0427\u0430\u0442 \u0441 ') + (CFG.SHOP_NAME || 'tide store');
    els.chatModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (els.chatTgLink) {
      const username = (state.settings.order_username || CFG.ORDER_USERNAME || 'snaketether').replace(/^@/,'');
      const url = 'https://t.me/' + encodeURIComponent(username);
      els.chatTgLink.href = url;
      els.chatTgLink.textContent = '@' + username;
      els.chatTgLink.onclick = (e) => {
        if (state.tg && (state.tg.openTelegramLink || state.tg.openLink)) {
          e.preventDefault();
          try {
            if (state.tg.openTelegramLink) state.tg.openTelegramLink(url);
            else state.tg.openLink(url);
          } catch (_) { window.open(url, '_blank'); }
        }
      };
    }
    if (prefill && els.chatInput && !els.chatInput.value) {
      els.chatInput.value = prefill;
    }
    loadMyChat();
    startChatPolling();
    syncTelegramBackButton();
  }
  function closeChat() {
    if (!els.chatModal) return;
    els.chatModal.classList.add('hidden');
    const anyOpen = [els.settingsModal, els.productModal, els.editorModal].some(m => m && !m.classList.contains('hidden'));
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    syncTelegramBackButton();
    // keep polling running (admin chat may be open) but refresh badge now
    syncChatBadge();
  }
  function startChatPolling() {
    stopChatPolling();
    state.chat.poll = setInterval(() => {
      const chatOpen = els.chatModal && !els.chatModal.classList.contains('hidden');
      const adminChatOpen = state.adminTab === 'chat' && !els.adminView.classList.contains('hidden');
      if (chatOpen) loadMyChat({ silent: true });
      if (adminChatOpen) { loadAdminChatThreads({ silent: true }); if (state.adminChat.activeThreadId) loadAdminChatMessages(state.adminChat.activeThreadId, { silent: true }); }
      if (!chatOpen && !adminChatOpen) syncChatBadge();
    }, 6000);
  }
  function stopChatPolling() {
    if (state.chat.poll) { clearInterval(state.chat.poll); state.chat.poll = null; }
  }

  // ---------- Admin chat ----------
  function renderAdminChatThreads() {
    if (!els.adminChatThreads) return;
    const list = state.adminChat.threads || [];
    if (!list.length) {
      els.adminChatThreads.innerHTML = '<div class="chat-empty">' + esc(t('adminChatsEmpty')) + '</div>';
      return;
    }
    els.adminChatThreads.innerHTML = list.map(th => {
      const name = [th.first_name, th.last_name].filter(Boolean).join(' ') || (th.tg_username ? '@'+th.tg_username : t('client'));
      const uname = th.tg_username ? '@' + th.tg_username : (th.tg_user_id ? 'ID ' + th.tg_user_id : '');
      const active = String(state.adminChat.activeThreadId) === String(th.tg_user_id);
      const unread = toInt(th.unread_for_admin, 0);
      const preview = (th.last_message || '').slice(0, 60);
      const time = th.last_message_at ? formatTime(th.last_message_at) : '';
      return '<button type="button" class="chat-thread-item ' + (active ? 'active' : '') + '" data-chat-thread="' + esc(String(th.tg_user_id)) + '">' +
        '<div class="chat-thread-top">' +
          '<div class="chat-thread-name">' + esc(name) + '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;">' + (unread>0 ? '<span class="chat-thread-unread">' + unread + '</span>' : '') + '<span class="chat-thread-time">' + esc(time) + '</span></div>' +
        '</div>' +
        '<div class="chat-thread-preview">' + esc(uname ? uname + (preview ? ' \u00b7 ' + preview : '') : (preview || t('noMessagesYet'))) + '</div>' +
      '</button>';
    }).join('');
    els.adminChatThreads.querySelectorAll('[data-chat-thread]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-chat-thread');
        state.adminChat.activeThreadId = id;
        renderAdminChatThreads();
        loadAdminChatMessages(id);
      });
    });
  }

  async function loadAdminChatThreads(opts) {
    const silent = !!(opts && opts.silent);
    if (!sb) { if (els.adminChatsStatus) els.adminChatsStatus.textContent = t('adminSupabaseNotConnected'); return; }
    if (!silent && els.adminChatsStatus) els.adminChatsStatus.textContent = state.lang === 'en' ? 'Loading chats...' : '\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u0447\u0430\u0442\u043e\u0432...';
    try {
      const rows = await adminRpc('admin_list_chat_threads');
      state.adminChat.threads = Array.isArray(rows) ? rows : [];
      renderAdminChatThreads();
      const totalUnread = state.adminChat.threads.reduce((n,th)=>n + toInt(th.unread_for_admin,0), 0);
      if (els.adminChatBadge) { els.adminChatBadge.textContent = totalUnread > 99 ? '99+' : String(totalUnread); els.adminChatBadge.classList.toggle('hidden', totalUnread <= 0); }
      if (els.adminChatsStatus) {
        els.adminChatsStatus.textContent = state.adminChat.threads.length
          ? ((state.lang === 'en' ? 'Chats: ' : '\u0427\u0430\u0442\u043e\u0432: ') + state.adminChat.threads.length)
          : t('adminChatsEmpty');
      }
      if (state.adminChat.activeThreadId) {
        const exists = state.adminChat.threads.some(th => String(th.tg_user_id) === String(state.adminChat.activeThreadId));
        if (!exists) { state.adminChat.activeThreadId = null; if (els.adminChatMessages) els.adminChatMessages.innerHTML = '<div class="chat-empty">' + esc(t('chatNotSelected')) + '</div>'; }
      }
    } catch (e) {
      console.error('admin chat threads error', e);
      if (els.adminChatsStatus) els.adminChatsStatus.textContent = t('adminChatsLoadError');
    }
  }

  async function loadAdminChatMessages(threadId, opts) {
    const silent = !!(opts && opts.silent);
    if (!threadId || !sb) return;
    const th = (state.adminChat.threads || []).find(x => String(x.tg_user_id) === String(threadId));
    if (th) {
      const name = [th.first_name, th.last_name].filter(Boolean).join(' ') || (th.tg_username ? '@'+th.tg_username : t('client'));
      if (els.adminChatTitle) els.adminChatTitle.textContent = name;
      if (els.adminChatSub) els.adminChatSub.textContent = (th.tg_username ? '@'+th.tg_username + ' \u00b7 ' : '') + 'ID ' + th.tg_user_id;
      if (els.adminChatOpenTg) {
        if (th.tg_username) { els.adminChatOpenTg.href = 'https://t.me/' + encodeURIComponent(th.tg_username); els.adminChatOpenTg.classList.remove('hidden'); }
        else { els.adminChatOpenTg.classList.add('hidden'); }
      }
    }
    if (!silent && els.adminChatMessages) els.adminChatMessages.innerHTML = '<div class="chat-empty">' + esc(t('chatLoading')) + '</div>';
    try {
      const res = await adminRpc('admin_list_chat_messages', { p_thread_id: Number(threadId), p_limit: 200 });
      const msgs = (res && Array.isArray(res.messages)) ? res.messages : (Array.isArray(res) ? res : []);
      state.adminChat.messages = msgs;
      if (els.adminChatMessages) {
        if (!msgs.length) {
          els.adminChatMessages.innerHTML = '<div class="chat-empty">' + esc(t('noMessagesYet')) + '</div>';
        } else {
          els.adminChatMessages.innerHTML = msgs.map(m => {
            const mine = m.sender === 'admin';
            const who = mine ? t('you') : t('client');
            const tstr = m.created_at ? formatTime(m.created_at) : '';
            return '<div class="chat-msg ' + (mine ? 'mine' : 'theirs') + '">' +
              '<div class="chat-msg-text">' + esc(m.text || '') + '</div>' +
            '<span class="chat-msg-meta">' + esc(who) + (tstr ? ' \u00b7 ' + esc(tstr) : '') + '</span>' +
            '</div>';
          }).join('');
          els.adminChatMessages.scrollTop = els.adminChatMessages.scrollHeight;
        }
      }
      adminRpc('admin_mark_chat_read', { p_thread_id: Number(threadId) }).then(() => {
        const thr = (state.adminChat.threads||[]).find(x => String(x.tg_user_id) === String(threadId));
        if (thr) thr.unread_for_admin = 0;
        renderAdminChatThreads();
        const totalUnread = (state.adminChat.threads||[]).reduce((n,tt)=>n + toInt(tt.unread_for_admin,0), 0);
        if (els.adminChatBadge) { els.adminChatBadge.textContent = totalUnread > 99 ? '99+' : String(totalUnread); els.adminChatBadge.classList.toggle('hidden', totalUnread <= 0); }
      }).catch(()=>{});
    } catch (e) {
      console.error('admin chat messages error', e);
      if (els.adminChatMessages) els.adminChatMessages.innerHTML = '<div class="chat-empty">' + esc(t('chatLoadError')) + '</div>';
    }
  }

  async function sendAdminChatMessage() {
    const threadId = state.adminChat.activeThreadId;
    const text = (els.adminChatInput?.value || '').trim();
    if (!threadId) { toast(t('selectChatHint'), true); return; }
    if (!text) return;
    if (state.adminChat.sending) return;
    state.adminChat.sending = true;
    if (els.adminChatSendBtn) { els.adminChatSendBtn.disabled = true; els.adminChatSendBtn.textContent = '...'; }
    try {
      await adminRpc('admin_send_chat_message', { p_thread_id: Number(threadId), p_text: text });
      if (els.adminChatInput) els.adminChatInput.value = '';
      tgHaptic('impact', 'light');
      await loadAdminChatMessages(threadId, { silent: true });
      await loadAdminChatThreads({ silent: true });
    } catch (e) {
      console.error('admin chat send error', e);
      toast(t('chatSendError'), true);
    } finally {
      state.adminChat.sending = false;
      if (els.adminChatSendBtn) { els.adminChatSendBtn.disabled = false; els.adminChatSendBtn.textContent = t('send'); }
    }
  }

  async function openAdminChatForUser(tgUserId, nameHint) {
    if (!tgUserId) { toast(t('noTgIdForChat'), true); return; }
    state.adminTab = 'chat';
    state.adminChat.activeThreadId = String(tgUserId);
    showView('adminView');
    await renderAdmin();
    if (els.adminChatTitle) els.adminChatTitle.textContent = nameHint || t('client');
    if (els.adminChatSub) els.adminChatSub.textContent = 'ID ' + tgUserId;
    // ensure thread appears even if not loaded yet
    const exists = (state.adminChat.threads||[]).some(t => String(t.tg_user_id) === String(tgUserId));
    if (!exists) {
      state.adminChat.threads = [{ tg_user_id: Number(tgUserId), tg_username: '', first_name: nameHint || t('client'), last_name: '', last_message: '', last_message_at: new Date().toISOString(), last_sender: '', unread_for_admin: 0 }].concat(state.adminChat.threads||[]);
      renderAdminChatThreads();
    }
    loadAdminChatMessages(tgUserId);
  }

  // ---------- Admin: Orders ----------
  async function loadOrders() {
    setStatus(els.ordersStatus, t('loadingOrders'));
    els.ordersList.innerHTML = '';
    if (!sb) {
      const local = JSON.parse(localStorage.getItem('tide_local_orders') || '[]');
      state.orders = local.filter(o => !!o.archived === !!state.ordersArchived);
      await renderOrders();
      return;
    }
    try {
      let orders;
      try {
        orders = await adminRpc('admin_list_orders', { p_archived: !!state.ordersArchived });
      } catch (e) {
        orders = await adminRpc('admin_list_orders');
        orders = (Array.isArray(orders) ? orders : []).filter(o => !!o.archived === !!state.ordersArchived);
      }
      state.orders = Array.isArray(orders) ? orders : [];
      await renderOrders();
    } catch (e) {
      console.error(e);
      setStatus(els.ordersStatus, t('loadError'));
    }
  }

  async function renderOrders() {
    const list = state.orders || [];
    if (list.length === 0) {
      setStatus(els.ordersStatus, state.ordersArchived ? t('noArchivedOrders') : t('noActiveOrders'));
      els.ordersList.innerHTML = '';
      return;
    }
    setStatus(els.ordersStatus, (state.ordersArchived ? t('archivedOrdersCount') : t('activeOrdersCount')).replace('{n}', String(list.length)));
    els.ordersList.innerHTML = list.map(o => orderCardHTML(o)).join('');
    els.ordersList.querySelectorAll('[data-order-status]').forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = sel.getAttribute('data-order-status');
        const status = sel.value;
        const prevOrder = state.orders.find(x => String(x.id) === String(id));
        const prevStatus = prevOrder ? (prevOrder.status || 'new') : null;
        sel.disabled = true;
        try {
          await adminRpc('admin_update_order_status', { p_order_id: id, p_status: status });
          if (prevOrder && prevOrder.customer_tg_id && prevStatus !== status) {
            const statusLabel = status === 'new' ? t('statusNew') : status === 'done' ? t('statusDone') : status === 'canceled' ? t('statusCanceled') : status;
            const autoText = t('statusAutoMessage', { short: shortId(prevOrder.id), status: statusLabel });
            try {
              await adminRpc('admin_send_chat_message', { p_thread_id: Number(prevOrder.customer_tg_id), p_text: autoText });
              if (state.adminChat.activeThreadId && String(state.adminChat.activeThreadId) === String(prevOrder.customer_tg_id)) {
                loadAdminChatMessages(prevOrder.customer_tg_id, { silent: true });
              }
              loadAdminChatThreads({ silent: true });
            } catch (autoErr) {
              console.warn('status auto message failed', autoErr);
            }
          }
          toast(state.lang==='en'?'Status updated':'\u0421\u0442\u0430\u0442\u0443\u0441 \u043e\u0431\u043d\u043e\u0432\u043b\u0451\u043d');
          await loadOrders();
          if (state.adminTab === 'products') await loadAdminProducts();
          await loadCatalog();
        } catch (e) {
          console.error(e);
          toast((state.lang==='en'?'Could not update status: ':'\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0431\u043d\u043e\u0432\u0438\u0442\u044c \u0441\u0442\u0430\u0442\u0443\u0441: ') + ((e && e.message) || ''), true);
          sel.disabled = false;
          await loadOrders();
        }
      });
    });
    els.ordersList.querySelectorAll('[data-order-copy]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-order-copy');
        const o = state.orders.find(x => String(x.id) === String(id));
        if (!o) return;
        const msg = buildOrderMessage({ ...o, short_id: shortId(o.id) });
        await copyText(msg);
        tgHaptic('notify', 'success');
        toast(t('copyDone'));
      });
    });
    els.ordersList.querySelectorAll('[data-order-chat]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const tgId = btn.getAttribute('data-order-chat');
        const name = btn.getAttribute('data-order-chat-name') || '';
        const username = btn.getAttribute('data-order-chat-username') || '';
        if (tgId) {
          openAdminChatForUser(tgId, name);
          return;
        }
        if (username) { openLink('https://t.me/' + encodeURIComponent(username)); return; }
        toast(t('chatNoTg'), true);
      });
    });

    els.ordersList.querySelectorAll('[data-order-archive]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-order-archive');
        const archived = btn.getAttribute('data-archived') === '1';
        btn.disabled = true;
        try {
          await adminRpc('admin_set_order_archived', { p_order_id: id, p_archived: archived });
          toast(archived ? (state.lang==='en'?'Order archived':'\u0417\u0430\u043a\u0430\u0437 \u043f\u0435\u0440\u0435\u043d\u0435\u0441\u0451\u043d \u0432 \u0430\u0440\u0445\u0438\u0432') : (state.lang==='en'?'Order restored':'\u0417\u0430\u043a\u0430\u0437 \u0432\u043e\u0437\u0432\u0440\u0430\u0449\u0451\u043d \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430'));
          await loadOrders();
        } catch (e) {
          console.error(e);
          toast((state.lang==='en'?'Could not update archive: ':'\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0438\u0437\u043c\u0435\u043d\u0438\u0442\u044c \u0430\u0440\u0445\u0438\u0432: ') + ((e && e.message) || ''), true);
          btn.disabled = false;
        }
      });
    });
  }

  function orderCardHTML(o) {
    const items = Array.isArray(o.items) ? o.items : [];
    const status = o.status || 'new';
    const statusLabel = status === 'new' ? t('statusNew') : status === 'done' ? t('statusDone') : status === 'canceled' ? t('statusCanceled') : status;
    const customerUsername = (o.customer_username || '').replace(/^@/, '');
    const itemsHTML = items.map(it => {
      const v = it.variant_name ? ' (' + esc(it.variant_name) + ')' : '';
      return '<li>' + esc(it.name) + v + ' \u2014 ' + toInt(it.qty,0) + ' ' + esc(t('pcs')) + ' \u00d7 ' + money(it.price) + '</li>';
    }).join('');

    return `
      <article class="order-card">
        <div class="order-top">
          <div>
            <p class="order-id">${esc(t('orderNumber').replace('{n}', shortId(o.id)))}</p>
            <div class="order-date">${esc(formatDate(o.created_at))}</div>
          </div>
          <span class="order-status ${esc(status)}">${esc(statusLabel)}</span>
        </div>
        <div class="order-grid">
          <div class="order-block">
            <h4>${esc(state.lang === 'en' ? 'Items' : '\u0421\u043e\u0441\u0442\u0430\u0432')}</h4>
            <ul class="order-lines">${itemsHTML || '<li>\u2014</li>'}</ul>
          </div>
          <div class="order-block">
            <h4>${esc(t('client'))}</h4>
            <div class="order-customer">
              <div><strong>${esc(o.customer_name || '\u2014')}</strong></div>
              <div>${esc(o.customer_phone || '\u2014')}</div>
              <div>${o.delivery_type === 'pickup' ? esc(t('pickup')) : esc(t('delivery'))}${o.address ? ', ' + esc(o.address) : ''}</div>
              ${customerUsername ? '<div>@' + esc(customerUsername) + '</div>' : '<div class="muted">' + esc(state.lang === 'en' ? 'No username' : 'Username \u043d\u0435 \u0443\u043a\u0430\u0437\u0430\u043d') + '</div>'}
              ${o.comment ? '<div class="muted">' + esc(state.lang === 'en' ? 'Comment: ' : '\u041a\u043e\u043c\u043c\u0435\u043d\u0442\u0430\u0440\u0438\u0439: ') + esc(o.comment) + '</div>' : ''}
            </div>
          </div>
        </div>
        <div class="order-total">
          <div class="order-total-sum">${money(o.total)}</div>
          <div class="order-actions">
            <select data-order-status="${esc(o.id)}">
              <option value="new" ${status === 'new' ? 'selected' : ''}>${esc(t('statusNew'))}</option>
              <option value="done" ${status === 'done' ? 'selected' : ''}>${esc(t('statusDone'))}</option>
              <option value="canceled" ${status === 'canceled' ? 'selected' : ''}>${esc(t('statusCanceled'))}</option>
            </select>
            <button class="btn btn-ghost btn-small" data-order-copy="${esc(o.id)}">${esc(state.lang==='en'?'Copy':'\u0421\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c')}</button>
            <button class="btn btn-ghost btn-small" data-order-chat="${esc(o.customer_tg_id || '')}" data-order-chat-name="${esc(o.customer_name || '')}" data-order-chat-username="${esc(customerUsername)}">${esc(t('orderActionOpenChat'))}</button>
            <a class="btn btn-ghost btn-small ${!customerUsername ? 'disabled-link' : ''}" ${customerUsername ? 'href="https://t.me/' + encodeURIComponent(customerUsername) + '" target="_blank" rel="noopener"' : 'href="#" tabindex="-1" aria-disabled="true"'}>Telegram</a>
            <button class="btn btn-ghost btn-small" data-order-archive="${esc(o.id)}" data-archived="${state.ordersArchived ? '0' : '1'}">${state.ordersArchived ? esc(state.lang==='en'?'Restore':'\u0412\u0435\u0440\u043d\u0443\u0442\u044c \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430') : esc(state.lang==='en'?'Archive':'\u0412 \u0430\u0440\u0445\u0438\u0432')}</button>
          </div>
        </div>
      </article>
    `;
  }

  // ---------- Admin: Products ----------
  async function loadAdminProducts() {
    setStatus(els.adminProductsStatus, t('loadingProducts'));
    els.adminProductsList.innerHTML = '';
    // Use already loaded catalog if present, but refresh from server for admin
    if (!sb) {
      renderAdminProducts();
      return;
    }
    try {
      await loadCatalog();
      renderAdminProducts();
    } catch (e) {
      console.error(e);
      setStatus(els.adminProductsStatus, t('noProductsFound'));
    }
  }

  function renderAdminProducts() {
    const list = state.products.slice().sort((a,b) => {
      const ca = CATEGORIES.indexOf(a.category);
      const cb = CATEGORIES.indexOf(b.category);
      return (ca === -1 ? 999 : ca) - (cb === -1 ? 999 : cb)
        || toInt(a.sort_order,100) - toInt(b.sort_order,100)
        || String(a.name).localeCompare(String(b.name));
    });

    if (list.length === 0) {
      setStatus(els.adminProductsStatus, t('emptyProducts'));
      els.adminProductsList.innerHTML = '';
      return;
    }
    setStatus(els.adminProductsStatus, (state.lang==='en' ? 'Products: ' : '\u0422\u043e\u0432\u0430\u0440\u043e\u0432: ') + list.length);
    els.adminProductsList.innerHTML = list.map(p => {
      const vars = activeVariantsFor(p.id);
      const stock = vars.length > 0
        ? vars.reduce((s2,v)=>s2+toInt(v.stock_qty,0),0)
        : toInt(p.stock_qty,0);
      const stockLabel = vars.length > 0
        ? ((state.lang==='en' ? 'Stock: ' : '\u041e\u0441\u0442\u0430\u0442\u043e\u043a: ') + stock + ' (' + vars.length + (state.lang==='en' ? ' variants)' : ' \u0432\u043a\u0443\u0441\u043e\u0432)'))
        : ((state.lang==='en' ? 'Stock: ' : '\u041e\u0441\u0442\u0430\u0442\u043e\u043a: ') + stock);
      const lowStock = stock > 0 && stock <= LOW_STOCK_THRESHOLD;
      const img = p.image_url
        ? '<img class="admin-product-thumb" src="' + esc(p.image_url) + '" alt="">'
        : '<div class="admin-product-thumb placeholder">' + esc(state.lang==='en'?'photo':'\u0444\u043e\u0442\u043e') + '</div>';
      return `
        <div class="admin-product-row">
          ${img}
          <div>
            <p class="admin-product-name">${esc(p.name)}</p>
            <div class="admin-product-meta">
              <span>${esc(categoryLabel(p.category))}</span>
              <span>${money(p.price)}</span>
              <span>${esc(stockLabel)}</span>
              <span class="pill ${p.is_active ? 'green' : 'gray'}">${p.is_active ? esc(state.lang==='en'?'In catalog':'\u0412 \u043a\u0430\u0442\u0430\u043b\u043e\u0433\u0435') : esc(t('hidden'))}</span>
              ${!p.in_stock ? '<span class="pill red">' + esc(t('outOfStock')) + '</span>' : ''}
              ${lowStock ? '<span class="pill amber">' + esc(t('lowStockBadge')) + ': ' + stock + '</span>' : ''}
              ${productBadgeItems(p).map(it => '<span class="badge admin-badge' + (it.cls ? ' ' + it.cls : '') + '">' + esc(it.text) + '</span>').join('')}
            </div>
          </div>
          <div class="admin-product-actions">
            <button class="btn btn-ghost btn-small" data-edit-product="${esc(p.id)}">${esc(t('edit'))}</button>
          </div>
        </div>
      `;
    }).join('');

    els.adminProductsList.querySelectorAll('[data-edit-product]').forEach(btn => {
      btn.addEventListener('click', () => openProductEditor(btn.getAttribute('data-edit-product')));
    });
  }
  // ---------- Admin: Product editor ----------
  function openProductEditor(productId = null) {
    state.editingProductId = productId;
    const p = productId ? productById(productId) : null;
    els.editorTitle.textContent = p ? t('edit') + ' \u2014 ' + (p.name || t('productTitle')) : t('newProduct');
    els.editorStatus.textContent = '';
    hide(els.deleteProductBtn);

    // Localize category options
    if (els.productCategory) {
      const opts = [
        { value: '\u041e\u0434\u043d\u043e\u0440\u0430\u0437\u043a\u0438', key: 'category_disposable' },
        { value: '\u0416\u0438\u0434\u043a\u043e\u0441\u0442\u0438', key: 'category_liquids' },
        { value: 'POD-\u0441\u0438\u0441\u0442\u0435\u043c\u044b', key: 'category_pod' },
        { value: '\u0416\u0435\u0432\u0430\u0442\u0435\u043b\u044c\u043d\u044b\u0439 \u0442\u0430\u0431\u0430\u043a', key: 'category_chew' },
      ];
      const current = els.productCategory.value;
      els.productCategory.innerHTML = opts.map(o => '<option value="' + esc(o.value) + '">' + esc(t(o.key)) + '</option>').join('');
      if (current) els.productCategory.value = current;
    }

    if (p) {
      els.productId.value = p.id;
      els.productName.value = p.name || '';
      els.productCategory.value = p.category || CATEGORIES[0];
      els.productPrice.value = toInt(p.price, 0);
      if (els.productOldPrice) els.productOldPrice.value = toInt(p.old_price, 0) || '';
      els.productDescription.value = p.description || '';
      setBadgePicker(p.badge || '');
      els.productStockQty.value = toInt(p.stock_qty, 0);
      els.productInStock.checked = !!p.in_stock;
      els.productActive.checked = !!p.is_active;
      els.productImageUrl.value = p.image_url || '';
      setImagePreview(p.image_url || '');
      state.editingVariants = activeVariantsFor(p.id).map(v => ({
        id: v.id,
        name: v.name || '',
        stock_qty: toInt(v.stock_qty, 0),
        in_stock: !!v.in_stock,
        sort_order: toInt(v.sort_order, 100),
      }));
      show(els.deleteProductBtn);
    } else {
      els.productId.value = '';
      els.productName.value = '';
      els.productCategory.value = CATEGORIES.includes(state.activeCategory) ? state.activeCategory : CATEGORIES[0];
      els.productPrice.value = 0;
      if (els.productOldPrice) els.productOldPrice.value = '';
      els.productDescription.value = '';
      setBadgePicker('');
      els.productStockQty.value = 0;
      els.productInStock.checked = true;
      els.productActive.checked = true;
      els.productImageUrl.value = '';
      els.productImageFile.value = '';
      setImagePreview('');
      state.editingVariants = [];
    }

    renderVariantEditor();
    updateDiscountPreview();
    show(els.editorModal);
    document.body.style.overflow = 'hidden';
    syncTelegramBackButton();
  }

  function closeEditor() {
    hide(els.editorModal);
    state.editingProductId = null;
    state.editingVariants = [];
    els.productImageFile.value = '';
    const anyOpen = [els.settingsModal, els.chatModal, els.productModal].some(m => m && !m.classList.contains('hidden'));
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    syncTelegramBackButton();
  }

  function setImagePreview(url) {
    if (url) {
      els.productImagePreview.src = url;
      els.productImagePreview.classList.remove('empty');
      els.productImagePreview.style.display = '';
    } else {
      els.productImagePreview.src = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="100%" height="100%" fill="#f0f0f0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#aaa" font-family="Arial" font-size="14">' + (state.lang==='en'?'No photo':'\u041d\u0435\u0442 \u0444\u043e\u0442\u043e') + '</text></svg>');
      els.productImagePreview.classList.add('empty');
      els.productImagePreview.style.display = '';
    }
  }

  function setBadgePicker(badge) {
    const tokens = orderedBadges(badge);
    const upper = tokens.map(x => x.toUpperCase());
    if (els.productBadgePicker) {
      els.productBadgePicker.querySelectorAll('input[name="productBadgeOpt"]').forEach(inp => {
        inp.checked = upper.includes(inp.value.toUpperCase());
      });
    }
    state.editorCustomBadges = tokens.filter(x => !BADGE_ORDER.includes(x.toUpperCase()));
  }

  function getSelectedBadges() {
    const picked = [];
    if (els.productBadgePicker) {
      els.productBadgePicker.querySelectorAll('input[name="productBadgeOpt"]:checked').forEach(inp => {
        picked.push(inp.value.toUpperCase());
      });
    }
    const known = BADGE_ORDER.filter(b => picked.includes(b));
    const custom = (state.editorCustomBadges || []).filter(b => !known.includes(String(b).toUpperCase()));
    return known.concat(custom);
  }

  function updateDiscountPreview() {
    if (!els.productDiscountPreview) return;
    const price = toInt(els.productPrice.value, 0);
    const oldPrice = toInt(els.productOldPrice ? els.productOldPrice.value : 0, 0);
    const inSale = oldPrice > 0 && price >= 0 && oldPrice > price && (oldPrice - price) * 100 > SALE_MIN_DISCOUNT_PCT * oldPrice;
    if (oldPrice > 0 && price > 0 && oldPrice > price) {
      const pct = Math.round((1 - price / oldPrice) * 100);
      els.productDiscountPreview.value = '-' + pct + '% (' + (oldPrice - price).toLocaleString(state.lang === 'en' ? 'en-US' : 'ru-RU') + ' \u20bd)';
    } else if (oldPrice > 0 && oldPrice <= price) {
      els.productDiscountPreview.value = state.lang === 'en' ? 'Old price must be higher than new price' : '\u0421\u0442\u0430\u0440\u0430\u044f \u0446\u0435\u043d\u0430 \u0434\u043e\u043b\u0436\u043d\u0430 \u0431\u044b\u0442\u044c \u0431\u043e\u043b\u044c\u0448\u0435 \u043d\u043e\u0432\u043e\u0439';
    } else {
      els.productDiscountPreview.value = '\u2014';
    }
    if (els.productSaleHint) {
      if (inSale) {
        const pct = Math.round((1 - price / oldPrice) * 100);
        els.productSaleHint.textContent = t('saleQualifies', { pct });
        els.productSaleHint.classList.add('qualifies');
      } else {
        els.productSaleHint.textContent = t('saleHint');
        els.productSaleHint.classList.remove('qualifies');
      }
    }
  }

  function renderVariantEditor() {
    if (!state.editingVariants.length) {
      els.variantsList.innerHTML = '<p class="muted small">' + esc(t('variantsHint')) + '</p>';
      return;
    }
    els.variantsList.innerHTML = state.editingVariants.map((v, idx) => `
      <div class="variant-row" data-variant-idx="${idx}">
        <input type="text" placeholder="${esc(t('variantName'))}" value="${esc(v.name)}" data-v-name="${idx}" />
        <input type="number" min="0" step="1" placeholder="${esc(t('variantStock'))}" value="${toInt(v.stock_qty,0)}" data-v-qty="${idx}" />
        <label class="variant-stock-label">
          <input type="checkbox" ${v.in_stock ? 'checked' : ''} data-v-stock="${idx}" />
          ${esc(t('inStock'))}
        </label>
        <button type="button" class="variant-remove" data-v-remove="${idx}" title="${esc(t('delete'))}">\u00d7</button>
      </div>
    `).join('');

    els.variantsList.querySelectorAll('[data-v-name]').forEach(inp => {
      inp.addEventListener('input', () => { state.editingVariants[Number(inp.getAttribute('data-v-name'))].name = inp.value; });
    });
    els.variantsList.querySelectorAll('[data-v-qty]').forEach(inp => {
      inp.addEventListener('input', () => { state.editingVariants[Number(inp.getAttribute('data-v-qty'))].stock_qty = toInt(inp.value, 0); });
    });
    els.variantsList.querySelectorAll('[data-v-stock]').forEach(inp => {
      inp.addEventListener('change', () => { state.editingVariants[Number(inp.getAttribute('data-v-stock'))].in_stock = inp.checked; });
    });
    els.variantsList.querySelectorAll('[data-v-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-v-remove'));
        state.editingVariants.splice(idx, 1);
        renderVariantEditor();
      });
    });
  }

  function addVariantRow() {
    state.editingVariants.push({
      id: null,
      name: '',
      stock_qty: 0,
      in_stock: true,
      sort_order: (state.editingVariants.length + 1) * 10,
    });
    renderVariantEditor();
  }
  async function uploadProductImageIfNeeded(productId) {
    const file = els.productImageFile.files && els.productImageFile.files[0];
    if (!file) return null;
    if (!sb) throw new Error(state.lang==='en' ? 'Supabase is not configured for photo upload' : 'Supabase \u043d\u0435 \u043d\u0430\u0441\u0442\u0440\u043e\u0435\u043d \u0434\u043b\u044f \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0438 \u0444\u043e\u0442\u043e');
    if (!state.adminVerified) throw new Error(t('adminOpenFromTg'));

    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `products/${productId || 'new'}_${Date.now()}.${ext}`;

    const { data, error } = await sb.storage.from('product-images').upload(path, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || undefined,
    });
    if (error) throw error;
    const { data: pub } = sb.storage.from('product-images').getPublicUrl(data.path);
    return pub.publicUrl;
  }

  async function saveProduct(e) {
    e.preventDefault();
    const id = els.productId.value || null;
    const name = els.productName.value.trim();
    const category = els.productCategory.value;
    const price = toInt(els.productPrice.value, 0);
    const oldPrice = Math.max(0, toInt(els.productOldPrice ? els.productOldPrice.value : 0, 0));
    const description = els.productDescription.value.trim();
    const badge = getSelectedBadges().join(',') || null;
    const stockQty = toInt(els.productStockQty.value, 0);
    const inStock = !!els.productInStock.checked;
    const isActive = !!els.productActive.checked;
    let imageUrl = els.productImageUrl.value.trim();

    if (!name) { toast(t('fillNamePrice'), true); return; }
    if (price < 0) { toast(t('fillNamePrice'), true); return; }

    const cleanVariants = state.editingVariants
      .map((v, idx) => ({
        id: v.id || null,
        name: (v.name || '').trim(),
        stock_qty: Math.max(0, toInt(v.stock_qty, 0)),
        in_stock: !!v.in_stock,
        sort_order: (idx + 1) * 10,
      }))
      .filter(v => v.name.length > 0);

    els.saveProductBtn.disabled = true;
    els.saveProductBtn.textContent = state.lang==='en' ? 'Saving...' : '\u0421\u043e\u0445\u0440\u0430\u043d\u044f\u0435\u043c...';
    els.editorStatus.textContent = state.lang==='en' ? 'Saving...' : '\u0421\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0438\u0435...';

    try {
      const uploadedUrl = await uploadProductImageIfNeeded(id || 'new');
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
        els.productImageUrl.value = uploadedUrl;
        setImagePreview(uploadedUrl);
      }

      const payload = {
        name,
        category,
        price,
        old_price: oldPrice,
        description,
        badge,
        stock_qty: stockQty,
        in_stock: inStock,
        is_active: isActive,
        image_url: imageUrl,
      };

      const saved = await adminRpc('admin_upsert_product', {
        p_product_id: id,
        p_payload: payload,
        p_variants: cleanVariants,
      });

      toast(t('productSaved'));
      await loadCatalog();
      renderAdminProducts();
      if (saved && saved.id) {
        els.productId.value = saved.id;
        state.editingProductId = saved.id;
        els.editorTitle.textContent = t('edit') + ' \u2014 ' + (payload.name || t('productTitle'));
        show(els.deleteProductBtn);
        state.editingVariants = activeVariantsFor(saved.id).map(v => ({
          id: v.id, name: v.name || '', stock_qty: toInt(v.stock_qty,0), in_stock: !!v.in_stock, sort_order: toInt(v.sort_order,100)
        }));
        renderVariantEditor();
      }
      els.editorStatus.textContent = t('productSaved');
    } catch (err) {
      console.error(err);
      const msg = (err && err.message) ? err.message : (state.lang === 'en' ? 'Save error' : '\u041e\u0448\u0438\u0431\u043a\u0430 \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0438\u044f');
      els.editorStatus.textContent = (state.lang==='en' ? 'Error: ' : '\u041e\u0448\u0438\u0431\u043a\u0430: ') + msg;
      toast(t('productSaveError') + msg, true);
    } finally {
      els.saveProductBtn.disabled = false;
      els.saveProductBtn.textContent = t('save');
    }
  }

  async function deleteProduct() {
    const id = els.productId.value;
    if (!id) return;
    const p = productById(id);
    const name = p ? p.name : (state.lang === 'en' ? 'product' : '\u0442\u043e\u0432\u0430\u0440');
    if (!confirm(t('deleteProductConfirm').replace('{name}', name))) return;

    els.deleteProductBtn.disabled = true;
    try {
      await adminRpc('admin_delete_product', { p_product_id: id });
      toast(t('productDeleted'));
      closeEditor();
      await loadCatalog();
      renderAdminProducts();
    } catch (e) {
      console.error(e);
      toast(t('productDeleteError') + ((e && e.message) || ''), true);
    } finally {
      els.deleteProductBtn.disabled = false;
    }
  }

  function syncAccentPresetUI(hex) {
    if (!els.accentPresets) return;
    const norm = normalizeHex(hex) || DEFAULT_ACCENT;
    els.accentPresets.querySelectorAll('[data-accent-preset]').forEach(btn => {
      const on = normalizeHex(btn.getAttribute('data-accent-preset')) === norm;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function previewAccentInput(hex) {
    const norm = normalizeHex(hex);
    if (!norm) return false;
    applyAccent(norm, false);
    if (els.settingAccent) els.settingAccent.value = norm;
    syncAccentPresetUI(norm);
    return true;
  }

  // ---------- Admin: Settings ----------
  function fillSettingsForm() {
    els.settingDeliveryFee.value = toInt(state.settings.delivery_fee, 0);
    els.settingFreeFrom.value = toInt(state.settings.free_from, 0);
    els.settingServiceFee.value = toInt(state.settings.service_fee, 0);
    els.settingOrderUsername.value = (state.settings.order_username || '').replace(/^@/, '');
    if (els.settingWorkingHours) els.settingWorkingHours.value = state.settings.working_hours || '';
    if (els.settingDeliveryEta) els.settingDeliveryEta.value = state.settings.delivery_eta || '';
    if (els.settingReviewsUrl) els.settingReviewsUrl.value = state.settings.reviews_url || '';
    const accent = normalizeHex(state.settings.accent_color) || DEFAULT_ACCENT;
    if (els.settingAccent) els.settingAccent.value = accent;
    if (els.settingAccentHex) els.settingAccentHex.value = accent;
    syncAccentPresetUI(accent);
  }

  async function saveSettings(e) {
    e.preventDefault();
    const reviewsRaw = (els.settingReviewsUrl ? els.settingReviewsUrl.value : '').trim().slice(0, 300);
    if (reviewsRaw && !/^https?:\/\//i.test(reviewsRaw)) {
      toast(t('reviewsUrlInvalid'), true);
      return;
    }
    const accentInput = els.settingAccentHex ? els.settingAccentHex.value.trim() : '';
    let accent = accentInput ? normalizeHex(accentInput) : normalizeHex(els.settingAccent ? els.settingAccent.value : '');
    if (!accent) {
      toast(t('accentInvalid'), true);
      return;
    }
    const payload = {
      name: CFG.SHOP_NAME || 'tide store',
      city: CFG.CITY || '\u0415\u043a\u0430\u0442\u0435\u0440\u0438\u043d\u0431\u0443\u0440\u0433',
      currency: CFG.CURRENCY || '\u20bd',
      delivery_fee: Math.max(0, toInt(els.settingDeliveryFee.value, 0)),
      free_from: Math.max(0, toInt(els.settingFreeFrom.value, 0)),
      service_fee: Math.max(0, toInt(els.settingServiceFee.value, 0)),
      order_username: (els.settingOrderUsername.value || '').trim().replace(/^@/, '') || 'snaketether',
      working_hours: (els.settingWorkingHours ? els.settingWorkingHours.value : '').trim().slice(0, 120),
      delivery_eta: (els.settingDeliveryEta ? els.settingDeliveryEta.value : '').trim().slice(0, 120),
      reviews_url: reviewsRaw,
      accent_color: accent,
    };
    if (state.settings.stats_reset_at) payload.stats_reset_at = state.settings.stats_reset_at;
    if (Object.prototype.hasOwnProperty.call(state.settings, 'stats_reset_prev')) payload.stats_reset_prev = state.settings.stats_reset_prev || '';

    els.settingsSaveStatus.textContent = state.lang==='en' ? 'Saving...' : '\u0421\u043e\u0445\u0440\u0430\u043d\u044f\u0435\u043c...';
    try {
      await adminRpc('admin_save_settings', { p_value: payload });
      state.settings = { ...state.settings, ...payload };
      applyAccent(accent, true);
      if (els.settingAccent) els.settingAccent.value = accent;
      if (els.settingAccentHex) els.settingAccentHex.value = accent;
      syncAccentPresetUI(accent);
      els.settingsSaveStatus.textContent = t('settingsSaved');
      toast(t('settingsSaved'));
      renderHeroNote();
      renderStoreInfo();
      renderHome();
      renderProfile();
      renderCart();
      if (els.checkoutView && !els.checkoutView.classList.contains('hidden')) renderCheckoutTotals();
    } catch (err) {
      console.error(err);
      els.settingsSaveStatus.textContent = (state.lang==='en' ? 'Error: ' : '\u041e\u0448\u0438\u0431\u043a\u0430: ') + ((err && err.message) || '');
      toast(t('settingsSaveError') + ((err && err.message) || ''), true);
    }
  }

  // ---------- Admin: Overview / dashboard ----------
  function normalizeDashboardPeriod(v) {
    return (v === 'today' || v === '30d' || v === 'all') ? v : '7d';
  }
  function periodI18nKey(v) {
    const p = normalizeDashboardPeriod(v);
    if (p === 'today') return 'periodToday';
    if (p === '30d') return 'period30d';
    if (p === 'all') return 'periodAll';
    return 'period7d';
  }
  function syncDashboardPeriodButtons() {
    const period = normalizeDashboardPeriod(state.dashboardPeriod);
    document.querySelectorAll('[data-dash-period]').forEach(btn => {
      const on = btn.getAttribute('data-dash-period') === period;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function parseOrderDate(value) {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  function localDayKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function normalizedOrderStatus(o) {
    const s = String((o && o.status) || 'new').toLowerCase();
    if (s === 'canceled' || s === 'done') return s;
    return 'new';
  }
  function normalizeResetTs(value) {
    if (!value) return '';
    const d = parseOrderDate(value);
    return d ? d.toISOString() : '';
  }
  function getStatsResetState() {
    const hasPrevKey = Object.prototype.hasOwnProperty.call(state.settings, 'stats_reset_prev');
    const at = normalizeResetTs(state.settings.stats_reset_at);
    const prev = hasPrevKey ? normalizeResetTs(state.settings.stats_reset_prev) : '';
    return {
      at,
      hasPrev: hasPrevKey && !!(at || prev),
      prev,
      busy: !!state.statsResetBusy,
    };
  }
  async function persistStatsResetState(next) {
    const at = normalizeResetTs(next && next.at);
    const hasPrev = !!(next && next.hasPrev);
    const prev = hasPrev ? normalizeResetTs(next.prev) : '';
    if (sb) {
      // Merge into the latest stored settings so other keys are never lost.
      const { data, error } = await sb.from('settings').select('value').eq('key', 'shop').maybeSingle();
      if (error) throw error;
      const payload = (data && data.value && typeof data.value === 'object' && !Array.isArray(data.value)) ? { ...data.value } : {};
      if (at) payload.stats_reset_at = at; else delete payload.stats_reset_at;
      if (hasPrev) payload.stats_reset_prev = prev; else delete payload.stats_reset_prev;
      await adminRpc('admin_save_settings', { p_value: payload });
    } else if (at || hasPrev) {
      localStorage.setItem(STORAGE_STATS_RESET_KEY, JSON.stringify({ at, hasPrev, prev }));
    } else {
      localStorage.removeItem(STORAGE_STATS_RESET_KEY);
    }
    if (at) state.settings.stats_reset_at = at; else delete state.settings.stats_reset_at;
    if (hasPrev) state.settings.stats_reset_prev = prev; else delete state.settings.stats_reset_prev;
  }
  function focusDashboardControl(selector) {
    if (!els.dashboardContent) return;
    const target = els.dashboardContent.querySelector(selector);
    if (!target) return;
    try { target.focus({ preventScroll: true }); } catch (_) { try { target.focus(); } catch (__) {} }
  }
  function openStatsResetConfirm() {
    if (state.statsResetBusy) return;
    state.dashResetConfirm = true;
    renderDashboard();
    focusDashboardControl('[data-dash-reset-cancel]');
  }
  function cancelStatsResetConfirm() {
    if (state.statsResetBusy) return;
    state.dashResetConfirm = false;
    renderDashboard();
    focusDashboardControl('[data-dash-reset-open]');
  }
  async function confirmStatsReset() {
    if (state.statsResetBusy) return;
    const prev = getStatsResetState();
    state.statsResetBusy = true;
    renderDashboard();
    try {
      await persistStatsResetState({ at: new Date().toISOString(), hasPrev: true, prev: prev.at });
      state.dashResetConfirm = false;
      state.statsResetBusy = false;
      toast(t('dashResetDone'));
      tgHaptic('notify', 'success');
      renderDashboard();
      focusDashboardControl('[data-dash-reset-undo]');
    } catch (e) {
      console.error('stats reset error', e);
      state.statsResetBusy = false;
      renderDashboard();
      focusDashboardControl('[data-dash-reset-confirm]');
      toast(t('dashResetError') + ((e && e.message) || ''), true);
      tgHaptic('notify', 'error');
    }
  }
  async function undoStatsReset() {
    if (state.statsResetBusy) return;
    const prev = getStatsResetState();
    if (!prev.hasPrev) return;
    state.statsResetBusy = true;
    renderDashboard();
    try {
      await persistStatsResetState({ at: prev.prev, hasPrev: false });
      state.dashResetConfirm = false;
      state.statsResetBusy = false;
      toast(t('dashResetUndone'));
      tgHaptic('notify', 'success');
      renderDashboard();
      focusDashboardControl('[data-dash-reset-open]');
    } catch (e) {
      console.error('stats undo error', e);
      state.statsResetBusy = false;
      renderDashboard();
      focusDashboardControl('[data-dash-reset-undo]');
      toast(t('dashResetError') + ((e && e.message) || ''), true);
      tgHaptic('notify', 'error');
    }
  }

  function renderDashboard() {
    if (!els.dashboardContent) return;
    syncDashboardPeriodButtons();
    const period = normalizeDashboardPeriod(state.dashboardPeriod);
    const locale = state.lang === 'en' ? 'en-US' : 'ru-RU';
    const allOrders = Array.isArray(state.dashboardOrders) ? state.dashboardOrders : [];
    // Orders placed before the last statistics reset stay intact but are left out of all overview figures.
    const resetState = getStatsResetState();
    const resetDate = resetState.at ? parseOrderDate(resetState.at) : null;
    const countedOrders = resetDate ? allOrders.filter(o => {
      const d = parseOrderDate(o && o.created_at);
      return !!d && d >= resetDate;
    }) : allOrders;
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let start = null;
    if (period === 'today') start = todayStart;
    else if (period === '7d') start = new Date(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate() - 6);
    else if (period === '30d') start = new Date(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate() - 29);

    const inPeriod = countedOrders.filter(o => {
      const d = parseOrderDate(o && o.created_at);
      return !!d && (!start || d >= start);
    });
    const valid = inPeriod.filter(o => normalizedOrderStatus(o) !== 'canceled');
    const canceled = inPeriod.filter(o => normalizedOrderStatus(o) === 'canceled');
    const revenue = valid.reduce((s, o) => s + toInt(o.total, 0), 0);
    const avg = valid.length ? Math.round(revenue / valid.length) : 0;
    const canceledSum = canceled.reduce((s, o) => s + toInt(o.total, 0), 0);
    const periodLabel = t(periodI18nKey(period));
    const periodSub = period === 'all' ? t('dashAllTime') : t('dashPeriodNow', { label: periodLabel });

    // 14-day revenue chart (canceled orders excluded)
    const dayBuckets = [];
    const dayMap = new Map();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate() - i);
      const key = localDayKey(d);
      const bucket = { key, date: d, revenue: 0 };
      dayBuckets.push(bucket);
      dayMap.set(key, bucket);
    }
    valid.forEach(o => {
      const d = parseOrderDate(o && o.created_at);
      if (!d) return;
      const bucket = dayMap.get(localDayKey(d));
      if (bucket) bucket.revenue += toInt(o.total, 0);
    });
    const maxDay = Math.max(1, ...dayBuckets.map(b => b.revenue));
    const chartHTML = dayBuckets.map(b => {
      const h = b.revenue > 0 ? Math.max(5, Math.round((b.revenue / maxDay) * 100)) : 0;
      const label = b.date.toLocaleDateString(locale, { day: 'numeric', month: 'long' });
      return `<div class="dash-col" title="${esc(label)}: ${esc(money(b.revenue))}">` +
        `<div class="dash-col-track"><div class="dash-col-bar${b.revenue === 0 ? ' zero' : ''}" style="height:${h}%"></div></div>` +
        `<span class="dash-col-label">${b.date.getDate()}</span></div>`;
    }).join('');

    // Top products
    const prodMap = new Map();
    valid.forEach(o => {
      (Array.isArray(o.items) ? o.items : []).forEach(it => {
        const qty = Math.max(0, toInt(it && it.qty, 0));
        if (qty <= 0) return;
        const name = String((it && it.name) || (state.lang === 'en' ? 'Item' : 'Товар'));
        const key = name.toLowerCase();
        const row = prodMap.get(key) || { name, qty: 0, revenue: 0 };
        row.qty += qty;
        row.revenue += qty * Math.max(0, toInt(it.price, 0));
        prodMap.set(key, row);
      });
    });
    const top = Array.from(prodMap.values()).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 5);
    const maxTopQty = top.length ? Math.max(1, ...top.map(x => x.qty)) : 1;
    const topHTML = top.length
      ? top.map((it, idx) => `
          <div class="dash-top-row">
            <span class="dash-top-rank">${idx + 1}</span>
            <div class="dash-top-main">
              <div class="dash-top-head">
                <span class="dash-top-name">${esc(it.name)}</span>
                <span class="dash-top-value">${esc(money(it.revenue))}</span>
              </div>
              <div class="dash-progress dash-tone-top"><span style="width:${Math.max(5, Math.round((it.qty / maxTopQty) * 100))}%"></span></div>
              <span class="dash-top-qty">${esc(t('dashUnits', { n: it.qty }))}</span>
            </div>
          </div>`).join('')
      : `<p class="dash-empty">${esc(t('dashTopEmpty'))}</p>`;

    // Status breakdown
    const statusCounts = { new: 0, done: 0, canceled: 0 };
    inPeriod.forEach(o => { statusCounts[normalizedOrderStatus(o)]++; });
    const statusTotal = Math.max(1, inPeriod.length);
    const statusDefs = [
      { label: t('statusNew'), cls: 'dash-tone-new', count: statusCounts.new },
      { label: t('statusDone'), cls: 'dash-tone-done', count: statusCounts.done },
      { label: t('statusCanceled'), cls: 'dash-tone-canceled', count: statusCounts.canceled },
    ];
    const statusHTML = statusDefs.map(s => {
      const pct = inPeriod.length ? Math.round((s.count / statusTotal) * 100) : 0;
      return `<div class="dash-breakdown-row">
        <div class="dash-breakdown-head">
          <span class="dash-dot ${s.cls}"></span>
          <span class="dash-breakdown-label">${esc(s.label)}</span>
          <span class="dash-breakdown-val">${s.count}</span>
        </div>
        <div class="dash-progress ${s.cls}"><span style="width:${s.count > 0 ? Math.max(4, pct) : 0}%"></span></div>
      </div>`;
    }).join('');

    // Delivery / pickup breakdown (non-canceled)
    let deliveryCount = 0;
    let pickupCount = 0;
    valid.forEach(o => { if (o.delivery_type === 'pickup') pickupCount++; else deliveryCount++; });
    const deliveryTotal = Math.max(1, valid.length);
    const deliveryDefs = [
      { label: t('delivery'), cls: 'dash-tone-delivery', count: deliveryCount },
      { label: t('pickup'), cls: 'dash-tone-pickup', count: pickupCount },
    ];
    const deliveryHTML = deliveryDefs.map(s => {
      const pct = valid.length ? Math.round((s.count / deliveryTotal) * 100) : 0;
      return `<div class="dash-breakdown-row">
        <div class="dash-breakdown-head">
          <span class="dash-dot ${s.cls}"></span>
          <span class="dash-breakdown-label">${esc(s.label)}</span>
          <span class="dash-breakdown-val">${s.count}</span>
        </div>
        <div class="dash-progress ${s.cls}"><span style="width:${s.count > 0 ? Math.max(4, pct) : 0}%"></span></div>
      </div>`;
    }).join('');

    if (els.dashboardStatus) {
      els.dashboardStatus.textContent = state.dashboardLoadedAt
        ? t('dashUpdated', { time: formatTime(state.dashboardLoadedAt) })
        : '';
    }

    const resetInfo = resetState.at
      ? t('dashResetInfoSince', { date: formatDate(resetState.at) })
      : t('dashResetInfoDefault');
    const resetBarHTML = state.dashResetConfirm ? `
      <div class="dash-reset-bar dash-reset-bar-confirm" role="alertdialog" aria-label="${esc(t('dashResetConfirmTitle'))}">
        <div class="dash-reset-info">
          <strong class="dash-reset-title">${esc(t('dashResetConfirmTitle'))}</strong>
          <p class="dash-reset-text">${esc(t(resetState.hasPrev ? 'dashResetConfirmTextUndo' : 'dashResetConfirmText'))}</p>
        </div>
        <div class="dash-reset-actions">
          <button type="button" class="btn btn-ghost btn-small" data-dash-reset-cancel${resetState.busy ? ' disabled' : ''}>${esc(t('cancel'))}</button>
          <button type="button" class="btn btn-danger btn-small" data-dash-reset-confirm${resetState.busy ? ' disabled' : ''}>${esc(t(resetState.busy ? 'dashResetBusy' : 'dashResetConfirmBtn'))}</button>
        </div>
      </div>` : `
      <div class="dash-reset-bar">
        <div class="dash-reset-info">
          <strong class="dash-reset-title">${esc(t('dashResetTitle'))}</strong>
          <p class="dash-reset-text">${esc(resetInfo)}</p>
        </div>
        <div class="dash-reset-actions">
          ${resetState.hasPrev ? `<button type="button" class="btn btn-ghost btn-small" data-dash-reset-undo${resetState.busy ? ' disabled' : ''}>${esc(t('dashResetUndo'))}</button>` : ''}
          <button type="button" class="btn btn-danger btn-small" data-dash-reset-open${resetState.busy ? ' disabled' : ''}>${esc(t('dashResetBtn'))}</button>
        </div>
      </div>`;

    els.dashboardContent.innerHTML = `
      ${resetBarHTML}
      ${inPeriod.length === 0 ? `<div class="dash-empty-banner">${esc(t(resetDate ? 'dashNoDataAfterReset' : 'dashNoData'))}</div>` : ''}
      <div class="dash-cards">
        <div class="dash-card dash-card-accent">
          <span class="dash-card-label">${esc(t('dashRevenue'))}</span>
          <strong class="dash-card-value">${esc(money(revenue))}</strong>
          <span class="dash-card-sub">${esc(periodSub)}</span>
        </div>
        <div class="dash-card">
          <span class="dash-card-label">${esc(t('dashOrders'))}</span>
          <strong class="dash-card-value">${inPeriod.length}</strong>
          <span class="dash-card-sub">${esc(t('dashWithoutCanceled'))}: ${valid.length}</span>
        </div>
        <div class="dash-card">
          <span class="dash-card-label">${esc(t('dashAvgCheck'))}</span>
          <strong class="dash-card-value">${esc(money(avg))}</strong>
          <span class="dash-card-sub">${esc(t('dashByPaid', { n: valid.length }))}</span>
        </div>
        <div class="dash-card">
          <span class="dash-card-label">${esc(t('dashCanceled'))}</span>
          <strong class="dash-card-value">${canceled.length}</strong>
          <span class="dash-card-sub">${esc(t('dashCanceledSum', { sum: money(canceledSum) }))}</span>
        </div>
      </div>

      <div class="dash-panel dash-panel-chart">
        <div class="dash-panel-head">
          <h3>${esc(t('dashRevenueChart'))}</h3>
          <span class="muted small">${esc(t('dashChartHint'))}</span>
        </div>
        <div class="dash-chart">${chartHTML}</div>
      </div>

      <div class="dash-grid">
        <div class="dash-panel">
          <div class="dash-panel-head"><h3>${esc(t('dashTopProducts'))}</h3></div>
          <div class="dash-top-list">${topHTML}</div>
        </div>
        <div class="dash-side">
          <div class="dash-panel">
            <div class="dash-panel-head"><h3>${esc(t('dashStatusTitle'))}</h3></div>
            ${statusHTML}
          </div>
          <div class="dash-panel">
            <div class="dash-panel-head"><h3>${esc(t('dashDeliveryTitle'))}</h3></div>
            ${deliveryHTML}
          </div>
        </div>
      </div>
    `;
  }

  async function loadDashboard() {
    if (!els.adminOverviewTab || els.adminOverviewTab.classList.contains('hidden')) return;
    if (state.dashboardLoading) return;
    state.dashboardLoading = true;
    syncDashboardPeriodButtons();
    if (els.dashboardStatus) els.dashboardStatus.textContent = t('loadingDashboard');
    if (els.refreshDashboardBtn) els.refreshDashboardBtn.disabled = true;
    try {
      let all = [];
      if (!sb) {
        const local = JSON.parse(localStorage.getItem('tide_local_orders') || '[]');
        all = Array.isArray(local) ? local : [];
      } else {
        const results = await Promise.allSettled([
          adminRpc('admin_list_orders', { p_archived: false }),
          adminRpc('admin_list_orders', { p_archived: true }),
        ]);
        let ok = 0;
        results.forEach(r => {
          if (r.status === 'fulfilled' && Array.isArray(r.value)) {
            ok++;
            all = all.concat(r.value);
          } else if (r.status === 'rejected') {
            console.warn('dashboard orders fetch warning', r.reason);
          }
        });
        if (!ok) {
          const rows = await adminRpc('admin_list_orders');
          if (!Array.isArray(rows)) throw new Error('Unexpected orders response');
          all = rows;
        }
      }
      const map = new Map();
      all.forEach(o => {
        if (!o) return;
        const key = (o.id !== undefined && o.id !== null) ? String(o.id) : uid();
        map.set(key, o);
      });
      state.dashboardOrders = Array.from(map.values());
      state.dashboardLoadedAt = new Date().toISOString();
      state.dashboardLoading = false;
      renderDashboard();
    } catch (e) {
      console.error('dashboard load error', e);
      state.dashboardLoading = false;
      if (els.dashboardStatus) els.dashboardStatus.textContent = t('dashLoadError');
      if (els.dashboardContent) els.dashboardContent.innerHTML = `<div class="dash-empty-banner">${esc(t('dashLoadError'))}</div>`;
    } finally {
      state.dashboardLoading = false;
      if (els.refreshDashboardBtn) els.refreshDashboardBtn.disabled = false;
    }
  }

  // ---------- Admin tabs / render ----------
  function adminTabTitleKey() {
    const tab = state.adminTab || 'overview';
    if (tab === 'orders') return 'adminOrdersTitle';
    if (tab === 'products') return 'adminProductsTitle';
    if (tab === 'chat') return 'adminChatTitle';
    if (tab === 'settings') return 'adminSettingsTitle';
    return 'adminOverviewTitle';
  }
  function syncAdminTabTitle() {
    if (els.adminSectionTitle) els.adminSectionTitle.textContent = t(adminTabTitleKey());
  }
  async function renderAdmin() {
    // tabs
    document.querySelectorAll('.admin-tab').forEach(btn => {
      const on = btn.getAttribute('data-admin-tab') === state.adminTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    syncAdminTabTitle();
    if (state.adminTab !== 'overview') state.dashResetConfirm = false;
    if (els.adminOverviewTab) els.adminOverviewTab.classList.toggle('hidden', state.adminTab !== 'overview');
    els.adminOrdersTab.classList.toggle('hidden', state.adminTab !== 'orders');
    els.adminProductsTab.classList.toggle('hidden', state.adminTab !== 'products');
    if (els.adminChatTab) els.adminChatTab.classList.toggle('hidden', state.adminTab !== 'chat');
    els.adminSettingsTab.classList.toggle('hidden', state.adminTab !== 'settings');

    if (els.ordersTabActive) els.ordersTabActive.classList.toggle('active', !state.ordersArchived);
    if (els.ordersTabArchived) els.ordersTabArchived.classList.toggle('active', !!state.ordersArchived);

    if (state.adminTab === 'overview') loadDashboard();
    if (state.adminTab === 'orders') { loadOrders(); loadAdminChatThreads({ silent: true }); }
    if (state.adminTab === 'products') loadAdminProducts();
    if (state.adminTab === 'chat') { loadAdminChatThreads(); if (state.adminChat.activeThreadId) loadAdminChatMessages(state.adminChat.activeThreadId); startChatPolling(); }
    if (state.adminTab === 'settings') fillSettingsForm();
    syncBottomNav();
  }
  // ---------- Helpers ----------
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      return true;
    }
  }

  // ---------- Sharing ----------
  function buildAppUrl(extra = {}) {
    try {
      const url = new URL(location.href);
      url.hash = '';
      let build = url.searchParams.get('v') || '';
      url.search = '';
      if (!build) {
        const sc = document.querySelector('script[src*="app.js"]');
        const m = sc && String(sc.getAttribute('src') || '').match(/[?&]v=(\d+)/);
        if (m) build = m[1];
      }
      if (build) url.searchParams.set('v', build);
      Object.keys(extra || {}).forEach(k => {
        if (extra[k] !== undefined && extra[k] !== null && extra[k] !== '') url.searchParams.set(k, String(extra[k]));
      });
      return url.toString();
    } catch (_) {
      return location.href;
    }
  }
  function productSharePayload(p) {
    const en = state.lang === 'en';
    const url = buildAppUrl({ product: p.id });
    const price = toInt(p.price, 0);
    let title = t('shareProductText', { name: p.name, price: money(price) });
    const oldPrice = toInt(p.old_price, 0);
    const pct = discountPercent(p);
    if (oldPrice > 0 && oldPrice > price) {
      title += ' (' + t('shareProductOld', { old: money(oldPrice), pct }) + ')';
    }
    const desc = String(p.description || '').trim();
    const lines = [title];
    if (desc) lines.push(desc.length > 160 ? desc.slice(0, 157).trimEnd() + '…' : desc);
    lines.push((en ? 'Order in ' : 'Заказать в ') + (CFG.SHOP_NAME || 'tide store') + (en ? ' Mini App.' : ' (Mini App).'));
    return { url, title, text: lines.join('\n') };
  }
  function shopSharePayload() {
    const shop = CFG.SHOP_NAME || 'tide store';
    return { url: buildAppUrl(), title: shop, text: t('shareShopText', { shop }) };
  }
  async function shareLink(payload) {
    if (!payload) return;
    try { tgHaptic('selection'); } catch (_) {}
    const inTelegram = !!(state.tg && state.tg.initData);
    if (inTelegram) {
      const shareUrl = 'https://t.me/share/url?url=' + encodeURIComponent(payload.url) + '&text=' + encodeURIComponent(payload.text);
      try {
        if (typeof state.tg.openTelegramLink === 'function') { state.tg.openTelegramLink(shareUrl); return; }
        if (typeof state.tg.openLink === 'function') { state.tg.openLink(shareUrl); return; }
      } catch (_) {}
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: payload.title || document.title, text: payload.text, url: payload.url });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    await copyText(payload.text + '\n' + payload.url);
    try { tgHaptic('notify', 'success'); } catch (_) {}
    toast(t('linkCopied'));
  }
  function shareProduct(p) {
    if (!p) return;
    shareLink(productSharePayload(p));
  }
  function shareShop() {
    shareLink(shopSharePayload());
  }

  function openLink(url) {
    try {
      if (state.tg && typeof state.tg.openTelegramLink === 'function' && url.startsWith('https://t.me/')) {
        state.tg.openTelegramLink(url);
        return;
      }
      if (state.tg && typeof state.tg.openLink === 'function') {
        state.tg.openLink(url);
        return;
      }
    } catch (_) {}
    window.open(url, '_blank');
  }

  // ---------- Events ----------
  async function bindEvents() {
    // Header + bottom navigation
    els.cartBtn.addEventListener('click', () => { tgHaptic('selection'); goCart(); });
    if (els.brandHomeBtn) els.brandHomeBtn.addEventListener('click', () => { tgHaptic('selection'); goHome(); });
    if (els.headerSearchBtn) els.headerSearchBtn.addEventListener('click', () => { tgHaptic('selection'); openCatalog({ reset: true, focusSearch: true }); });
    if (els.tabHome) els.tabHome.addEventListener('click', () => { if (getCurrentView() === 'homeView') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; } tgHaptic('selection'); goHome(); });
    if (els.tabCatalog) els.tabCatalog.addEventListener('click', () => { tgHaptic('selection'); goCatalogTab(); });
    if (els.tabCart) els.tabCart.addEventListener('click', () => { tgHaptic('selection'); goCart(); });
    if (els.tabFavorites) els.tabFavorites.addEventListener('click', () => { tgHaptic('selection'); openFavorites(); });
    if (els.tabProfile) els.tabProfile.addEventListener('click', () => { tgHaptic('selection'); goProfile(); });
    els.backToCatalogFromCart.addEventListener('click', returnFromCart);
    els.backToCartFromCheckout.addEventListener('click', backToCart);
    els.backToCatalogFromAdmin.addEventListener('click', goBackFromAdmin);

    // Home
    if (els.homeCatalogBtn) els.homeCatalogBtn.addEventListener('click', () => { tgHaptic('selection'); openCatalog({ reset: true }); });
    if (els.homeSaleBtn) els.homeSaleBtn.addEventListener('click', () => { tgHaptic('selection'); openCatalog({ reset: true, category: SALE_CATEGORY_KEY }); });
    if (els.homeAllCategoriesBtn) els.homeAllCategoriesBtn.addEventListener('click', () => { tgHaptic('selection'); openCatalog({ reset: true }); });
    if (els.homeEditorialChatBtn) els.homeEditorialChatBtn.addEventListener('click', () => { tgHaptic('selection'); openChat(); });

    // Profile
    if (els.profileFavoritesBtn) els.profileFavoritesBtn.addEventListener('click', () => { tgHaptic('selection'); openFavorites(); });
    if (els.profileChatBtn) els.profileChatBtn.addEventListener('click', () => { tgHaptic('selection'); openChat(); });
    if (els.profileShareBtn) els.profileShareBtn.addEventListener('click', () => { tgHaptic('selection'); shareShop(); });

    els.productModalBackdrop.addEventListener('click', closeProductModal);
    els.productModalClose.addEventListener('click', closeProductModal);
    els.editorModalBackdrop.addEventListener('click', closeEditor);
    els.editorModalClose.addEventListener('click', closeEditor);
    els.cancelEditBtn.addEventListener('click', closeEditor);

    // Settings
    if (els.settingsBtn) els.settingsBtn.addEventListener('click', () => { tgHaptic('selection'); openSettings(); });
    if (els.settingsModalBackdrop) els.settingsModalBackdrop.addEventListener('click', closeSettings);
    if (els.settingsModalClose) els.settingsModalClose.addEventListener('click', closeSettings);
    if (els.shareShopBtn) els.shareShopBtn.addEventListener('click', () => shareShop());
    document.querySelectorAll('input[name="appLang"]').forEach((inp) => {
      inp.addEventListener('change', () => { if (inp.checked) setLang(inp.value); });
    });
    document.querySelectorAll('input[name="appTheme"]').forEach((inp) => {
      inp.addEventListener('change', () => { if (inp.checked) setTheme(inp.value); });
    });

    // Catalog: search + sort + stock filter
    if (els.catalogSearch) {
      els.catalogSearch.addEventListener('input', () => {
        state.searchQuery = els.catalogSearch.value || '';
        updateFavoritesUI();
        renderCatalogHeading();
        renderProducts();
      });
    }
    if (els.catalogSearchClear) {
      els.catalogSearchClear.addEventListener('click', () => {
        state.searchQuery = '';
        if (els.catalogSearch) { els.catalogSearch.value = ''; els.catalogSearch.focus(); }
        updateFavoritesUI();
        renderCatalogHeading();
        renderProducts();
      });
    }
    if (els.catalogSort) {
      els.catalogSort.addEventListener('change', () => {
        state.sortBy = els.catalogSort.value || 'default';
        tgHaptic('selection');
        renderProducts();
      });
    }
    if (els.catalogInStock) {
      els.catalogInStock.addEventListener('change', () => {
        state.inStockOnly = !!els.catalogInStock.checked;
        tgHaptic('selection');
        renderProducts();
      });
    }
    if (els.favoritesToggle) {
      els.favoritesToggle.addEventListener('click', () => {
        state.showFavoritesOnly = !state.showFavoritesOnly;
        tgHaptic('selection');
        updateFavoritesUI();
        renderTabs();
        renderProducts();
      });
    }
    if (els.successRepeatBtn) els.successRepeatBtn.addEventListener('click', repeatLastOrder);

    // Chat
    if (els.chatBtn) els.chatBtn.addEventListener('click', () => { tgHaptic('selection'); openChat(); });
    if (els.chatModalBackdrop) els.chatModalBackdrop.addEventListener('click', closeChat);
    if (els.chatModalClose) els.chatModalClose.addEventListener('click', closeChat);
    if (els.chatForm) els.chatForm.addEventListener('submit', async (e) => { e.preventDefault(); await sendMyChatMessage(els.chatInput ? els.chatInput.value : ''); });
    document.querySelectorAll('[data-chat-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-chat-quick') || btn.textContent || '';
        if (els.chatInput) { els.chatInput.value = text; els.chatInput.focus(); }
      });
    });
    if (els.successOpenChatBtn) els.successOpenChatBtn.addEventListener('click', () => openChat(state.lastOrderMessage ? (state.lang === 'en' ? 'Hi! I placed an order.' : '\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435! \u042f \u043e\u0444\u043e\u0440\u043c\u0438\u043b(\u0430) \u0437\u0430\u043a\u0430\u0437.') : '')); 

    // Admin chat
    if (els.refreshChatsBtn) els.refreshChatsBtn.addEventListener('click', () => loadAdminChatThreads());
    if (els.adminChatForm) els.adminChatForm.addEventListener('submit', async (e) => { e.preventDefault(); await sendAdminChatMessage(); });
    document.querySelectorAll('[data-admin-quick]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!els.adminChatInput) return;
        els.adminChatInput.value = (btn.textContent || '').trim();
        els.adminChatInput.focus();
        try { els.adminChatInput.setSelectionRange(els.adminChatInput.value.length, els.adminChatInput.value.length); } catch (_) {}
      });
    });

    document.querySelectorAll('input[name="deliveryType"]').forEach(r => {
      r.addEventListener('change', () => { syncAddressVisibility(); renderCheckoutTotals(); updateDeliveryLabels(); });
    });

    els.checkoutForm.addEventListener('submit', submitOrder);

    els.successCopyBtn.addEventListener('click', async () => {
      if (state.lastOrderMessage) {
        await copyText(state.lastOrderMessage);
        tgHaptic('notify', 'success');
        toast(t('copyDone'));
      }
    });
    els.successBackBtn.addEventListener('click', () => { goCatalogTab(); });

    // Admin
    els.adminBtn.addEventListener('click', async () => {
      if (!isOwnerById()) { toast(t('adminAccessDenied'), true); return; }
      const ok = await verifyAdmin();
      if (!ok) {
        toast(t('adminAccessDenied'), true);
      }
      const inTg = !!getInitData();
      if (!inTg) {
        toast(t('adminOpenFromTg'), true);
        return;
      }
      if (!state.adminVerified) {
        toast(t('adminAccessDenied'), true);
        return;
      }
      goAdmin();
    });

    document.querySelectorAll('[data-admin-tab]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.adminTab = btn.getAttribute('data-admin-tab');
        await renderAdmin();
      });
    });

    document.querySelectorAll('[data-orders-view]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.ordersArchived = btn.getAttribute('data-orders-view') === 'archived';
        await renderAdmin();
      });
    });

    document.querySelectorAll('[data-dash-period]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.dashboardPeriod = btn.getAttribute('data-dash-period') || '7d';
        if (!state.statsResetBusy) state.dashResetConfirm = false;
        tgHaptic('selection');
        syncDashboardPeriodButtons();
        if (!state.dashboardLoadedAt && !state.dashboardLoading) loadDashboard();
        else renderDashboard();
      });
    });
    if (els.refreshDashboardBtn) els.refreshDashboardBtn.addEventListener('click', () => loadDashboard());
    if (els.dashboardContent) {
      els.dashboardContent.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!btn || !els.dashboardContent.contains(btn)) return;
        if (btn.hasAttribute('data-dash-reset-open')) {
          tgHaptic('selection');
          openStatsResetConfirm();
        } else if (btn.hasAttribute('data-dash-reset-cancel')) {
          tgHaptic('selection');
          cancelStatsResetConfirm();
        } else if (btn.hasAttribute('data-dash-reset-confirm')) {
          tgHaptic('impact', 'medium');
          confirmStatsReset();
        } else if (btn.hasAttribute('data-dash-reset-undo')) {
          tgHaptic('selection');
          undoStatsReset();
        }
      });
    }
    els.refreshOrdersBtn.addEventListener('click', loadOrders);
    els.refreshProductsBtn.addEventListener('click', loadAdminProducts);
    els.addProductBtn.addEventListener('click', () => openProductEditor(null));
    els.addVariantBtn.addEventListener('click', addVariantRow);
    els.productForm.addEventListener('submit', saveProduct);
    els.deleteProductBtn.addEventListener('click', deleteProduct);
    els.settingsForm.addEventListener('submit', saveSettings);

    // Accent color (admin → Settings)
    if (els.settingAccent) {
      els.settingAccent.addEventListener('input', () => {
        const hex = normalizeHex(els.settingAccent.value);
        if (!hex) return;
        if (els.settingAccentHex) els.settingAccentHex.value = hex;
        previewAccentInput(hex);
      });
    }
    if (els.settingAccentHex) {
      els.settingAccentHex.addEventListener('input', () => {
        const norm = normalizeHex(els.settingAccentHex.value);
        if (!norm) return;
        if (els.settingAccent) els.settingAccent.value = norm;
        previewAccentInput(norm);
      });
      els.settingAccentHex.addEventListener('blur', () => {
        const norm = normalizeHex(els.settingAccentHex.value);
        if (norm) {
          els.settingAccentHex.value = norm;
          previewAccentInput(norm);
        } else {
          const cur = normalizeHex(els.settingAccent ? els.settingAccent.value : '') || DEFAULT_ACCENT;
          els.settingAccentHex.value = cur;
          previewAccentInput(cur);
        }
      });
    }
    if (els.accentPresets) {
      els.accentPresets.querySelectorAll('[data-accent-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const hex = normalizeHex(btn.getAttribute('data-accent-preset'));
          if (!hex) return;
          if (els.settingAccent) els.settingAccent.value = hex;
          if (els.settingAccentHex) els.settingAccentHex.value = hex;
          previewAccentInput(hex);
          tgHaptic('selection');
        });
      });
    }

    els.productImageFile.addEventListener('change', () => {
      const file = els.productImageFile.files && els.productImageFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => { setImagePreview(String(ev.target.result || '')); };
      reader.readAsDataURL(file);
    });
    els.productImageUrl.addEventListener('input', () => {
      const url = els.productImageUrl.value.trim();
      if (url) setImagePreview(url);
    });
    if (els.productPrice) els.productPrice.addEventListener('input', updateDiscountPreview);
    if (els.productOldPrice) els.productOldPrice.addEventListener('input', updateDiscountPreview);
  }
  // ---------- Bootstrap ----------
  function updateAdminEntry() {
    if (!els.adminBtn) return;
    const allowed = !!(isOwnerById() && getInitData());
    els.adminBtn.classList.toggle('hidden', !allowed);
  }
  async function init() {
    state.lang = loadLang();
    state.themePref = loadThemePref();
    applyAccent(DEFAULT_ACCENT, false);
    applyTheme();
    applyI18n();
    initTelegram();
    initAgeGate();
    sb = initSupabase();
    updateAdminEntry();

    try {
      if (window.matchMedia) {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onScheme = () => { if (state.themePref === 'auto') applyTheme(); };
        if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onScheme);
        else if (typeof mq.addListener === 'function') mq.addListener(onScheme);
      }
    } catch (_) {}

    // Default settings from config
    state.settings.delivery_fee = toInt(CFG.DEFAULT_DELIVERY_FEE, state.settings.delivery_fee);
    state.settings.free_from = toInt(CFG.DEFAULT_FREE_FROM, state.settings.free_from);
    state.settings.service_fee = toInt(CFG.DEFAULT_SERVICE_FEE, state.settings.service_fee);
    state.settings.order_username = (CFG.ORDER_USERNAME || state.settings.order_username || 'snaketether').replace(/^@/, '');
    state.settings.currency = CFG.CURRENCY || '₽';

    renderTabs();
    renderCatalogHeading();
    renderHome();
    renderHeroNote();
    renderProfile();
    syncCartBadge();
    await bindEvents();
    showView('homeView');

    await loadSettings();
    applyI18n();
    await loadCatalog();
    renderCart(); // keep totals in sync
    updateAdminEntry();

    // chat: quick badge sync + light polling (safe no-op without supabase/initData)
    syncChatBadge();
    startChatPolling();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

