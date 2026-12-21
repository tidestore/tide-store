// =============================================
// НАСТРОЙКИ МАГАЗИНА (заполните перед запуском)
// =============================================
window.APP_CONFIG = {
  SHOP_NAME: 'tide store',
  CITY: 'Екатеринбург',
  CURRENCY: '₽',

  // Ваш Telegram username БЕЗ @ (куда будут приходить заказы)
  ORDER_USERNAME: 'snaketether',

  // Ваш числовой Telegram ID (админка откроется только ему)
  // Узнать можно у @userinfobot
  ADMIN_TG_ID: 8113789446,

  // Supabase (Project Settings -> API Keys)
  // Project URL:
  SUPABASE_URL: 'https://huagwhcqhuqqszalvgdn.supabase.co',
  // Publishable / anon key (НЕ secret key!):
  SUPABASE_ANON_KEY: 'sb_publishable_lw4-LNiTqxthScBXymBO2w_XSQ6fVkX',

  // Настройки по умолчанию (потом можно менять в админке)
  DEFAULT_DELIVERY_FEE: 250,   // ₽ за доставку
  DEFAULT_FREE_FROM: 1000,     // Бесплатная доставка от суммы (₽). 0 = выключено
  DEFAULT_SERVICE_FEE: 0,      // Сервисный сбор (₽)

  // Категории (порядок важен)
  CATEGORIES: ['Одноразки', 'Жидкости', 'POD-системы', 'Жевательный табак'],
};
