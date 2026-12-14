/* ITPUNK PIZZA — мок-бэкенд. Работает в Service Worker (запросы видны в Network) или прямо в странице. */
(function (root) {
  'use strict';
  const INK = '#141414';
  const SAME_DESC = 'Томатный соус, моцарелла, пепперони, халапеньо, итальянские травы'; // BUG 12: API отдаёт одинаковое описание
  const ING = {
    1: ['Сырный бортик', 179, '#F2C14E'], 2: ['Моцарелла', 79, '#FFF1BF'], 3: ['Чеддер и пармезан', 79, '#F5B93A'], 4: ['Халапеньо', 59, '#3E8E3E'],
    5: ['Цыплёнок', 79, '#E8B27A'], 6: ['Шампиньоны', 59, '#B9A38A'], 7: ['Томаты', 59, '#E2412F'], 8: ['Красный лук', 59, '#8E3B8E'],
    9: ['Ананасы', 59, '#F9D648'], 10: ['Итальянские травы', 39, '#5E8C3A'], 11: ['Сладкий перец', 59, '#F08A24'], 12: ['Брынза', 79, '#FAFAF2'],
    13: ['Митболы', 79, '#7A3E1D'], 14: ['Пепперони', 79, '#C0392B'], 15: ['Ветчина', 79, '#E79AA0'], 16: ['Бекон', 79, '#B5523B']
  };
  const EXTRAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const CATEGORIES = [{ id: 1, slug: 'pizza', name: 'Пицца' }, { id: 2, slug: 'breakfast', name: 'Завтрак' }, { id: 3, slug: 'snacks', name: 'Закуски' }, { id: 4, slug: 'shakes', name: 'Коктейли' }, { id: 5, slug: 'drinks', name: 'Напитки' }];
  const P = (id, name, cat, price, art, x) => Object.assign({ id, name, cat, price, art }, x);
  const PRODUCTS = [
    P(1, 'Чоризо фреш', 'pizza', 399, 'pizza', { tops: ['#B0302A', '#3E8E3E', '#8E3B8E'], ings: [2, 11, 8, 7] }),
    P(2, 'Сырная', 'pizza', 289, 'pizza', { tops: ['#FFF1BF', '#F5B93A'], ings: [2, 3, 1], variantPrice: 349 }), // BUG 4
    P(3, 'Пепперони фреш', 'pizza', 349, 'pizza', { tops: ['#C0392B'], ings: [14, 2, 7] }),
    P(4, 'Ветчина и грибы', 'pizza', 379, 'pizza', { tops: ['#E79AA0', '#B9A38A'], ings: [15, 6, 2] }),
    P(5, 'Четыре сыра', 'pizza', 459, 'pizza', { tops: ['#FFF1BF', '#F5B93A', '#FAFAF2'], ings: [2, 3, 12, 1] }),
    P(6, 'Цыплёнок барбекю', 'pizza', 429, 'pizza', { tops: ['#E8B27A', '#8E3B8E', '#5A2E0E'], ings: [5, 8, 2, 16] }),
    P(7, 'Гавайская', 'pizza', 399, 'pizza', { tops: ['#F9D648', '#E79AA0'], ings: [5, 9, 15, 2] }),
    P(8, 'Панк-острая', 'pizza', 449, 'pizza', { tops: ['#C0392B', '#3E8E3E', INK], ings: [14, 4, 11, 13], isNew: 1 }),
    P(9, 'Омлет с ветчиной', 'breakfast', 219, 'omelet', { tops: ['#E79AA0', '#B9A38A'], ings: [15, 6, 2], portion: '1 шт · 210 г', isNew: 1 }),
    P(10, 'Омлет с пепперони', 'breakfast', 239, 'omelet', { tops: ['#C0392B', '#E2412F'], ings: [14, 7, 2], portion: '1 шт · 220 г' }),
    P(11, 'Сырники со сгущёнкой', 'breakfast', 199, 'syrniki', { ings: [], portion: '4 шт · 180 г' }),
    P(12, 'Ролл с цыплёнком', 'snacks', 259, 'roll', { ings: [5, 7, 2], portion: '1 шт · 230 г' }),
    P(13, 'Острый ролл', 'snacks', 279, 'roll', { ings: [5, 4, 7], portion: '1 шт · 230 г', isNew: 1, hot: 1 }),
    P(14, 'Картофель из печи', 'snacks', 189, 'fries', { ings: [10], portion: '160 г' }),
    P(15, 'Куриные наггетсы', 'snacks', 229, 'nuggets', { ings: [5], portion: '8 шт' }),
    P(16, 'Молочный коктейль', 'shakes', 249, 'cup', { color: '#F4EBDD', foam: 1, ings: [], portion: '0,3 л' }),
    P(17, 'Шоколадный коктейль', 'shakes', 269, 'cup', { color: '#6B3E26', foam: 1, ings: [], portion: '0,3 л' }),
    P(18, 'Клубничный коктейль', 'shakes', 269, 'cup', { color: '#F49AB0', foam: 1, ings: [], portion: '0,3 л' }),
    P(19, 'Кофе латте', 'drinks', 189, 'cup', { color: '#C89B6D', foam: 1, ings: [], portion: '0,4 л' }),
    P(20, 'Американо', 'drinks', 149, 'cup', { color: '#3B2418', ings: [], portion: '0,3 л' }),
    P(21, 'Капучино', 'drinks', 179, 'cup', { color: '#B07A4F', foam: 1, ings: [], portion: '0,3 л' }),
    P(22, 'Клюквенный морс', 'drinks', 129, 'cup', { color: '#B3203A', ings: [], portion: '0,5 л' })
  ];
  const ONLY_SMALL_ON_TRAD = new Set([1, 3]); // BUG 10
  const SIZE_FILTER_SET = new Set([1, 3, 4]); // BUG 17
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const DEFAULT_USERS = [{ id: 1, email: 'student@itpunk.ru', fullName: 'Падаван Тестов', password: 'punk1234', role: 'USER' }];

  function variants(p) {
    const base = p.variantPrice || p.price;
    if (p.cat !== 'pizza') return [{ size: 0, dough: 'trad', price: base, available: true }];
    const out = [];
    for (const dough of ['trad', 'thin']) for (let size = 0; size < 3; size++) {
      // BUG 8: цена варианта не зависит от размера (должно быть base × 1 / 1,3 / 1,6)
      out.push({ size, dough, price: base, available: !(ONLY_SMALL_ON_TRAD.has(p.id) && dough === 'trad' && size > 0) });
    }
    return out;
  }
  function pub(p, full) {
    const o = { id: p.id, name: p.name, category: p.cat, price: p.price, description: SAME_DESC, isNew: !!p.isNew, ingredients: p.ings, portion: p.portion || null, image: { art: p.art, tops: p.tops || null, color: p.color || null, foam: !!p.foam, hot: !!p.hot } };
    if (full) { o.variants = variants(p); o.extras = p.cat === 'pizza' ? EXTRAS : []; }
    return o;
  }

  function createServer(store) {
    const get = async (k, d) => { const v = await store.get(k); return v === undefined || v === null ? d : v; };
    const J = (status, body, delay) => ({ status, body, delay: delay == null ? 120 + Math.floor(Math.random() * 280) : delay });
    const pubUser = u => ({ id: u.id, email: u.email, fullName: u.fullName, role: u.role });
    const users = () => get('users', DEFAULT_USERS);
    async function userBy(auth) {
      if (!auth) return null;
      const tok = String(auth).replace(/^Bearer\s+/i, '');
      const ses = await get('sessions', {}); const id = ses[tok]; if (!id) return null;
      return (await users()).find(u => u.id === id) || null;
    }
    async function cartOf(t) { const c = await get('carts', {}); return c[t] || []; }
    async function setCart(t, items) { const c = await get('carts', {}); c[t] = items; await store.set('carts', c); }
    const cartDTO = items => ({ items, totalAmount: items.reduce((s, i) => s + i.price * i.quantity, 0) });
    const token = () => 'eyJhbGciOiJIUzI1NiJ9.' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);

    async function handle(req) {
      const method = req.method.toUpperCase(), path = req.path.replace(/^\/+|\/+$/g, ''), seg = path.split('/'), q = req.query, b = req.body || {};
      try {
        /* ---------- каталог ---------- */
        if (method === 'GET' && path === 'categories') return J(200, CATEGORIES);
        if (method === 'GET' && path === 'ingredients') return J(200, Object.entries(ING).map(([id, i]) => ({ id: +id, name: i[0], price: i[1], color: i[2] })));
        if (method === 'GET' && path === 'products/search') {
          const s = (q.get('query') || '').trim().toLowerCase();
          return J(200, s ? PRODUCTS.filter(p => p.name.toLowerCase().includes(s)).slice(0, 6).map(p => pub(p)) : []);
        }
        if (method === 'GET' && path === 'products') {
          let list = PRODUCTS.slice();
          // BUG 16: параметр doughTypes сервер игнорирует
          if (q.get('sizes')) list = list.filter(p => SIZE_FILTER_SET.has(p.id)); // BUG 17
          const pf = q.get('priceFrom'), pt = q.get('priceTo');
          if (pf) list = list.filter(p => p.price >= Number(pf));
          if (pt) list = list.filter(p => p.price <= Number(pt));
          if (q.get('ingredients')) { const s = new Set(q.get('ingredients').split(',').map(Number)); list = list.filter(p => p.ings.some(i => s.has(i))); }
          return J(200, { items: list.map(p => pub(p)), total: list.length });
        }
        if (method === 'GET' && seg[0] === 'products' && seg.length === 2) {
          const p = PRODUCTS.find(x => x.id === +seg[1]);
          return p ? J(200, pub(p, true)) : J(404, { message: 'Product not found' });
        }
        /* ---------- авторизация ---------- */
        if (method === 'POST' && path === 'auth/login') {
          const u = (await users()).find(x => x.email.toLowerCase() === String(b.email || '').toLowerCase() && x.password === b.password);
          if (!u) return J(401, { message: 'Неверная почта или пароль' }, 600);
          const t = token(), ses = await get('sessions', {}); ses[t] = u.id; await store.set('sessions', ses);
          return J(200, { token: t, user: pubUser(u) }, 600);
        }
        if (method === 'POST' && path === 'auth/register') {
          const list = await users(), errors = {};
          if (!EMAIL_RE.test(b.email || '')) errors.email = 'Введите корректный e-mail';
          else if (list.some(u => u.email.toLowerCase() === b.email.toLowerCase())) return J(409, { message: 'Пользователь с такой почтой уже существует', errors: { email: 'Пользователь с такой почтой уже есть' } }, 500);
          if (String(b.fullName || '').trim().length < 2) errors.fullName = 'Введите имя';
          // BUG 2: правило — 10 символов, а текст ошибки — «не менее 6»
          if (String(b.password || '').length < 10) errors.password = 'Пароль должен быть не менее 6 символов';
          if (!b.confirmPassword || b.confirmPassword !== b.password) errors.confirmPassword = 'Пароли не совпадают';
          if (Object.keys(errors).length) return J(400, { message: 'Validation failed', errors }, 500);
          const u = { id: list.reduce((m, x) => Math.max(m, x.id), 0) + 1, email: b.email.trim(), fullName: b.fullName.trim(), password: b.password, role: 'USER' };
          list.push(u); await store.set('users', list);
          const t = token(), ses = await get('sessions', {}); ses[t] = u.id; await store.set('sessions', ses);
          return J(201, { token: t, user: pubUser(u) }, 700);
        }
        if (method === 'GET' && seg[0] === 'auth' && seg[1] === 'oauth') {
          // BUG 3: OAuth через GitHub и Google сломан
          return J(500, { error: 'OAuthCallbackError', message: 'State cookie was missing. Provider: ' + (seg[2] || 'unknown') }, 1400);
        }
        if (method === 'GET' && path === 'auth/me' && q.get('expand')) {
          // BUG 1 (часть): профиль с адресами для оформления заказа не отдаётся
          return J(500, { message: '[USER_GET] Internal Server Error', detail: 'relation "user_addresses" does not exist' }, 450);
        }
        if (method === 'GET' && path === 'auth/me') {
          const u = await userBy(req.auth); return u ? J(200, pubUser(u)) : J(401, { message: 'Unauthorized' });
        }
        if (method === 'PATCH' && path === 'auth/me') {
          const u = await userBy(req.auth); if (!u) return J(401, { message: 'Unauthorized' });
          const list = await users(), me = list.find(x => x.id === u.id), errors = {};
          if (b.email !== undefined) { if (!EMAIL_RE.test(b.email)) errors.email = 'Введите корректный e-mail'; else if (list.some(x => x.id !== me.id && x.email.toLowerCase() === b.email.toLowerCase())) errors.email = 'Эта почта уже занята'; }
          if (b.fullName !== undefined && String(b.fullName).trim().length < 2) errors.fullName = 'Введите имя';
          if (Object.keys(errors).length) return J(400, { message: 'Validation failed', errors });
          if (b.email !== undefined) me.email = b.email.trim();
          if (b.fullName !== undefined) me.fullName = b.fullName.trim();
          // BUG 7: поле password принимается, но не сохраняется
          await store.set('users', list);
          return J(200, pubUser(me), 700);
        }
        if (method === 'POST' && path === 'auth/logout') {
          const ses = await get('sessions', {}); delete ses[String(req.auth || '').replace(/^Bearer\s+/i, '')]; await store.set('sessions', ses);
          return J(204, null);
        }
        /* ---------- корзина ---------- */
        if (path.startsWith('cart') && !req.cart) return J(400, { message: 'X-Cart-Token header is required' });
        if (method === 'GET' && path === 'cart') return J(200, cartDTO(await cartOf(req.cart)));
        if (method === 'POST' && path === 'cart/items') {
          const p = PRODUCTS.find(x => x.id === +b.productId); if (!p) return J(404, { message: 'Product not found' });
          const v = variants(p).find(x => x.size === (+b.size || 0) && x.dough === (b.dough || 'trad'));
          if (!v || !v.available) return J(422, { message: 'Variant is not available' });
          const extras = (b.extras || []).map(Number).filter(i => EXTRAS.includes(i)).sort((x, y) => x - y);
          const items = await cartOf(req.cart);
          const same = items.find(i => i.productId === p.id && i.size === v.size && i.dough === v.dough && i.extras.join() === extras.join());
          // BUG 9: при повторном добавлении количество не увеличивается
          if (!same) items.push({ id: Date.now() % 1e9 + Math.floor(Math.random() * 1000), productId: p.id, name: p.name, size: v.size, dough: v.dough, extras, quantity: 1, price: v.price + extras.reduce((s, i) => s + ING[i][1], 0) });
          await setCart(req.cart, items);
          return J(200, cartDTO(items), 450);
        }
        if (seg[0] === 'cart' && seg[1] === 'items' && seg[2]) {
          const items = await cartOf(req.cart), it = items.find(i => i.id === +seg[2]);
          if (!it) return J(404, { message: 'Cart item not found' });
          if (method === 'PATCH') {
            const qn = Math.floor(Number(b.quantity));
            if (!(qn >= 1 && qn <= 99)) return J(400, { message: 'quantity must be between 1 and 99' });
            it.quantity = qn; await setCart(req.cart, items);
            return J(200, cartDTO(items), 5600); // BUG 15: ответ дольше 5 секунд
          }
          if (method === 'DELETE') { const rest = items.filter(i => i !== it); await setCart(req.cart, rest); return J(200, cartDTO(rest), 300); }
        }
        if (method === 'DELETE' && path === 'cart') { await setCart(req.cart, []); return J(200, cartDTO([])); }
        /* ---------- заказ и оплата ---------- */
        if (method === 'POST' && path === 'orders') {
          const items = await cartOf(req.cart); if (!items.length) return J(400, { message: 'Cart is empty' });
          const errors = {};
          // BUG 20, 21: firstName / lastName проверяются только на пустоту
          if (!String(b.firstName || '').trim()) errors.firstName = 'Введите имя';
          if (!String(b.lastName || '').trim()) errors.lastName = 'Введите фамилию';
          if (!EMAIL_RE.test(b.email || '')) errors.email = 'Введите корректный e-mail';
          if (String(b.phone || '').replace(/\D/g, '').length < 10) errors.phone = 'Введите номер телефона — минимум 10 цифр';
          if (String(b.address || '').trim().length < 5) errors.address = 'Введите адрес доставки';
          if (Object.keys(errors).length) return J(400, { message: 'Validation failed', errors });
          const goods = items.reduce((s, i) => s + i.price * i.quantity, 0), seq = (await get('orderSeq', 1040)) + 1; await store.set('orderSeq', seq);
          const orders = await get('orders', []); const order = { id: seq, status: 'PENDING', totalAmount: goods + Math.round(goods * .05) + 250, createdAt: new Date().toISOString() };
          orders.push(Object.assign({ items, customer: b }, order)); await store.set('orders', orders);
          return J(201, order, 900);
        }
        if (method === 'POST' && path === 'payments') {
          // BUG 1: платёжный сервис падает, фронт молча остаётся на месте
          return J(502, { message: '[PAYMENT_CREATE] Bad Gateway: provider did not respond', orderId: b.orderId || null }, 1500);
        }
        return J(404, { message: 'Route ' + method + ' /api/' + path + ' not found' });
      } catch (e) {
        return J(500, { message: 'Internal Server Error', detail: String(e && e.message || e) });
      }
    }
    return { handle };
  }
  root.ITPUNK_SERVER = { createServer, SIZES: [['25 см', 'Маленькая'], ['30 см', 'Средняя'], ['35 см', 'Большая']], DOUGH: { trad: 'традиционное', thin: 'тонкое' }, CATEGORIES };
})(typeof self !== 'undefined' ? self : this);
