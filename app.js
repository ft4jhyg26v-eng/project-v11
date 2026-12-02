/* =========================================================
   SplitPay
   Main application logic/المنطق الرئيسي للتطبيق
   ========================================================= */

const IC = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  send: 'M21 3L10 14M21 3l-7 18-4-8-8-4z',
  card: 'M3 6h18v12H3zM3 10h18M7 15h3',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-3v3M16 14h2',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-2-3-2 1-2-1V6h-4v2l-2 1-2-1-2 3 2 1v2l-2 1 2 3 2-1 2 1v2h4v-2l2-1 2 1 2-3-2-1z',
  back: 'M15 6l-6 6 6 6',
  chev: 'M15 6l-6 6 6 6',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0',
  chk: 'M5 12l4 4 10-10',
  game: 'M6 9h12a3 3 0 0 1 3 3v4a2 2 0 0 1-3.5 1.3L16 16H8l-1.5 1.3A2 2 0 0 1 3 16v-4a3 3 0 0 1 3-3zM8 11v3M6.5 12.5h3',
  dn: 'M12 4v12M6 12l6 6 6-6',
  up: 'M12 20V8M6 12l6-6 6 6',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeo: 'M3 3l18 18M10 6a9 9 0 0 1 12 6c-.7 1.3-1.7 2.5-3 3.5M6.5 7C4 8.6 2.6 10.5 2 12c1.5 3.5 5.5 7 10 7 1.6 0 3-.4 4.3-1',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
  plus: 'M12 5v14M5 12h14',
  list: 'M4 6h16M4 12h16M4 18h10',
  bag: 'M6 7h12l1 13H5zM9 7a3 3 0 0 1 6 0',
  phone: 'M7 3h10v18H7zM11 18h2'
};

const ic = name => `
  <svg class="i" viewBox="0 0 24 24">
    <path d="${IC[name]}"></path>
  </svg>
`;

const DAILY = 1000000;
const MIN = 1000;

const wfee = amount =>
  amount > 0 ? Math.max(500, Math.round(amount * 0.015)) : 0;

/* =========================================================
   Application state/حالة التطبيق
   ========================================================= */

const S = {
  me: null,
  pg: 'login',
  st: [],
  tab: 'games',
  ctab: 'v',
  cm: null,
  pk: 0,
  prod: 0,
  sel: null,
  fresh: false,
  tf: 'all',
  tn: 8,
  hide: false,
  pend: null,
  dm: 'card',
  xt: '',
  theme: 'auto',

  profile: null,

  tx: [],
  orders: [],
  cards: [],
  eo: [],
  role: null,
  vouchers: [],
  cp: 0,
  ca: 10000
};

// Compatibility adapter: the legacy UI expects S.users, but only the authenticated user exists now.
Object.defineProperty(S, 'users', {
  enumerable: false,
  configurable: false,
  get() { return S.profile ? [S.profile] : []; }
});

/* =========================================================
  //  Theme management/ادارت السمات او المضهر
   ========================================================= */

try {
  S.theme = localStorage.getItem('sp-theme') || 'auto';
} catch (error) {
  // Local storage may be unavailable in private browsing.
}

function applyTheme() {
  const rootElement = document.documentElement;

  if (S.theme === 'auto') {
    rootElement.removeAttribute('data-theme');
  } else {
    rootElement.dataset.theme = S.theme;
  }

  const isDark =
    S.theme === 'dark' ||
    (
      S.theme === 'auto' &&
      matchMedia('(prefers-color-scheme: dark)').matches
    );

  const themeColor = document.querySelector('meta[name="theme-color"]');

  if (themeColor) {
    themeColor.content = isDark ? '#15110e' : '#f5f1ec';
  }
}

applyTheme();

matchMedia('(prefers-color-scheme: dark)')
  .addEventListener?.('change', applyTheme);

function setTheme(mode) {
  S.theme = mode;

  try {
    localStorage.setItem('sp-theme', mode);
  } catch (error) {
    // Continue without saving the preference.
  }

  applyTheme();
  render();
}

/* =========================================================
   General helper functions /دوال مساعدة عامه 
   ========================================================= */

const me = () => S.profile;

const usr = id => S.profile && S.profile.id === id ? S.profile : null;

const $ = id => document.getElementById(id);

const F = number =>
  Number(number).toLocaleString('en-US');

const M = amount => `${F(amount)} د.ع`;

const rid = () =>
  Math.random().toString(36).slice(2, 8);

const v = id => $(id)?.value;

const ref = () =>
  'SP' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');

const D = timestamp => {
  const date = new Date(timestamp);

  return (
    date.toLocaleDateString('en-GB') +
    ' ' +
    date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    })
  );
};

/* =========================================================
   Notifications and navigation/الإشعارات والتنقل
   ========================================================= */

function toast(message) {
  const element = $('toast');

  element.textContent = message;
  element.style.display = 'block';

  clearTimeout(element.t);

  element.t = setTimeout(() => {
    element.style.display = 'none';
  }, 2600);
}

function err(message) {
  toast(message);
  throw 0;
}

function act(callback) {
  try {
    callback();
  } catch (error) {
    if (error) {
      console.error(error);
    }
  }

  render();
}

function go(page) {
  S.fresh = false;
  S.st.push(S.pg);
  S.pg = page;

  render();
  scrollTo(0, 0);
}

function root(page) {
  S.fresh = false;
  S.st = [];

  if (page === 'escrow') {
    S.role = null;
  }

  S.pg = page;

  render();
  scrollTo(0, 0);
}

function back() {
  S.fresh = false;
  S.pg = S.st.pop() || 'home';

  render();
}

/* =========================================================
   Transaction management/ادارة المعاملات
   ========================================================= */

function log(userId, type, description, amount, extra = {}) {
  const transaction = {
    id: rid(),
    ref: ref(),
    u: userId,
    ty: type,
    d: description,
    a: amount,
    fee: 0,
    st: 'ok',
    at: Date.now(),
    bal: usr(userId)?.bal ?? 0,
    ...extra
  };

  S.tx.unshift(transaction);

  return transaction;
}

const num = (id, min = MIN) => {
  const amount = +v(id);

  if (!(amount > 0)) {
    err('أدخل مبلغًا صحيحًا');
  }

  if (amount < min) {
    err('الحد الأدنى للعملية ' + M(min));
  }

  return amount;
};

function debit(user, amount) {
  if (user.bal < amount) {
    err('الرصيد غير كافٍ');
  }

  user.bal -= amount;
}

const mine = () =>
  S.tx.filter(transaction => transaction.u === S.me);

function todayOut() {
  const today = new Date().toDateString();

  return mine()
    .filter(transaction =>
      (
        transaction.ty === 'out' ||
        transaction.ty === 'wd'
      ) &&
      new Date(transaction.at).toDateString() === today
    )
    .reduce((total, transaction) => total - transaction.a, 0);
}

function limit(amount) {
  if (todayOut() + amount > DAILY) {
    const remaining = Math.max(
      0,
      DAILY - todayOut()
    );

    err('تجاوزت الحد اليومي. المتبقي ' + M(remaining));
  }
}

/* =========================================================
   Transaction confirmation/تأكيد المعاملات
   ========================================================= */

function guard(title, rows, run) {
  S.pend = {
    title,
    rows,
    run
  };

  go('review');
}

function confirmPend() {
  const user = me();

  if (user.pinOn && v('rpin') !== user.pin) {
    err('رمز PIN غير صحيح');
  }

  const result = S.pend.run();

  S.pend = null;

  if (result && result.go) {
    S.fresh = false;
    S.sel = result.sel;
    S.st = result.st || ['home'];
    S.pg = result.go;
  } else if (result) {
    S.fresh = true;
    S.sel = result.id;
    S.st = ['home'];
    S.pg = 'tx';
  } else {
    S.pg = S.st.pop() || 'home';
  }

  render();
  scrollTo(0, 0);
}

/* =========================================================
   Authentication/المصادقة
   ========================================================= */

function getSupabaseClient() {
  if (!window.supabase?.createClient) {
    throw new Error('تعذر تحميل مكتبة Supabase. تحقق من الاتصال بالإنترنت.');
  }
  if (!window.SPLITPAY_SUPABASE_CONFIG?.url || !window.SPLITPAY_SUPABASE_CONFIG?.anonKey) {
    throw new Error('إعدادات Supabase غير مكتملة في ملف supabase-config.js');
  }
  if (!window.__splitpaySupabase) {
    window.__splitpaySupabase = window.supabase.createClient(
      window.SPLITPAY_SUPABASE_CONFIG.url,
      window.SPLITPAY_SUPABASE_CONFIG.anonKey,
      { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
    );
  }
  return window.__splitpaySupabase;
}

function profileFromAuth(authUser) {
  if (!authUser) return null;
  const metadata = authUser.user_metadata || {};
  const previous = S.profile?.id === authUser.id ? S.profile : {};
  return {
    ...previous,
    id: authUser.id,
    n: metadata.full_name || previous.n || authUser.email?.split('@')[0] || 'مستخدم SplitPay',
    e: authUser.email || '',
    ph: metadata.phone || previous.ph || '',
    // هذه القيم تخص واجهة المعاينة المحلية فقط وليست رصيداً مالياً حقيقياً.
    pin: previous.pin || '0000',
    pinOn: previous.pinOn ?? false,
    nt: previous.nt ?? true,
    promo: previous.promo ?? false,
    bal: previous.bal ?? 0,
    seen: previous.seen ?? 0
  };
}

let authBusy = false;

async function login() {
  if (authBusy) return;
  const email = v('li')?.trim().toLowerCase();
  const password = v('lp') || '';
  if (!email || !password) return toast('أدخل البريد الإلكتروني وكلمة المرور');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('أدخل بريداً إلكترونياً صحيحاً');
  authBusy = true;
  const button = $('login-submit');
  if (button) { button.disabled = true; button.textContent = 'جارٍ التحقق…'; }
  try {
    const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
    if (error) throw error;
    S.profile = profileFromAuth(data.user);
    S.me = data.user.id;
    S.st = [];
    S.pg = 'home';
    render();
  } catch (error) {
    console.error('[SplitPay auth] login:', error);
    const message = (error.message || '').toLowerCase();
    toast(message.includes('invalid login credentials')
      ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
      : message.includes('email not confirmed')
        ? 'تحقق من بريدك الإلكتروني لتفعيل الحساب أولاً.'
        : error.message || 'تعذر تسجيل الدخول');
  } finally {
    authBusy = false;
    const currentButton = $('login-submit');
    if (currentButton) { currentButton.disabled = false; currentButton.textContent = 'دخول'; }
  }
}

async function reg() {
  if (authBusy) return;
  const name = v('rn')?.trim();
  const email = v('re')?.trim().toLowerCase();
  const password = v('rp') || '';
  const phone = v('rph')?.trim();
  const pin = v('rpn') || '';
  if (!name || !email || !phone) return toast('أكمل جميع الحقول');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('أدخل بريداً إلكترونياً صحيحاً');
  if (password.length < 6) return toast('كلمة المرور 6 أحرف على الأقل');
  if (!/^\d{4}$/.test(pin)) return toast('رمز PIN يتكون من 4 أرقام');
  authBusy = true;
  const button = $('register-submit');
  if (button) { button.disabled = true; button.textContent = 'جارٍ إنشاء الحساب…'; }
  try {
    const { data, error } = await getSupabaseClient().auth.signUp({
      email,
      password,
      options: { data: { full_name: name, phone } }
    });
    if (error) throw error;
    if (data.session && data.user) {
      S.profile = profileFromAuth(data.user);
      S.me = data.user.id;
      S.pg = 'home';
      S.st = [];
      render();
      return;
    }
    S.pg = 'login';
    render();
    toast('تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتفعيل الحساب ثم سجّل الدخول.');
  } catch (error) {
    console.error('[SplitPay auth] signup:', error);
    toast(error.message || 'تعذر إنشاء الحساب');
  } finally {
    authBusy = false;
    const currentButton = $('register-submit');
    if (currentButton) { currentButton.disabled = false; currentButton.textContent = 'إنشاء الحساب'; }
  }
}

async function resetPassword() {
  if (authBusy) return;
  const email = v('li')?.trim().toLowerCase();
  if (!email) return toast('أدخل بريدك الإلكتروني أولاً');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('أدخل بريداً إلكترونياً صحيحاً');
  authBusy = true;
  const button = $('reset-submit');
  if (button) { button.disabled = true; button.textContent = 'جارٍ الإرسال…'; }
  try {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
    toast('إذا كان البريد مسجلاً، ستصلك رسالة لإعادة تعيين كلمة المرور.');
  } catch (error) {
    console.error('[SplitPay auth] password reset:', error);
    toast(error.message || 'تعذر إرسال رابط إعادة التعيين');
  } finally {
    authBusy = false;
    const currentButton = $('reset-submit');
    if (currentButton) { currentButton.disabled = false; currentButton.textContent = 'إعادة إرسال الرابط'; }
  }
}

async function updatePassword() {
  if (authBusy) return;
  const password = v('newPassword') || '';
  const confirmation = v('confirmPassword') || '';
  if (password.length < 8) return toast('كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل');
  if (password !== confirmation) return toast('كلمتا المرور غير متطابقتين');
  authBusy = true;
  const button = $('update-password-submit');
  if (button) { button.disabled = true; button.textContent = 'جارٍ الحفظ…'; }
  try {
    const { error } = await getSupabaseClient().auth.updateUser({ password });
    if (error) throw error;
    S.st = [];
    S.pg = 'home';
    render();
    toast('تم تحديث كلمة المرور.');
  } catch (error) {
    console.error('[SplitPay auth] password update:', error);
    toast(error.message || 'تعذر تحديث كلمة المرور');
  } finally {
    authBusy = false;
    const currentButton = $('update-password-submit');
    if (currentButton) { currentButton.disabled = false; currentButton.textContent = 'حفظ كلمة المرور'; }
  }
}

async function logout() {
  try {
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('[SplitPay auth] logout:', error);
    toast(error.message || 'تعذر تسجيل الخروج');
    return;
  }
  S.me = null;
  S.profile = null;
  S.st = [];
  S.pg = 'login';
  render();
}

async function restoreSupabaseSession() {
  try {
    const client = getSupabaseClient();
    const recoveryType = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery'
      || new URLSearchParams(window.location.search).get('type') === 'recovery';
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (data.session?.user) {
      S.profile = profileFromAuth(data.session.user);
      S.me = data.session.user.id;
      S.pg = recoveryType ? 'passwordReset' : 'home';
    }
    render();
    client.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session?.user) {
        S.profile = profileFromAuth(session.user);
        S.me = session.user.id;
        S.pg = 'passwordReset';
      } else if (event === 'SIGNED_OUT' || !session?.user) {
        S.me = null;
        S.profile = null;
        S.pg = 'login';
      } else {
        S.profile = profileFromAuth(session.user);
        S.me = session.user.id;
        if (S.pg === 'login') S.pg = 'home';
      }
      render();
    });
  } catch (error) {
    console.error('[SplitPay auth] session restore:', error);
    toast(error.message || 'تعذر الاتصال بخدمة تسجيل الدخول');
    render();
  }
}

/* =========================================================
   Deposit, withdrawal and transfers/الإيداع والسحب والتحويلات
   ========================================================= */

const METH = {
  card: ['بطاقة مصرفية', 'فوري'],
  wallet: ['محفظة إلكترونية', 'فوري'],
  bank: ['تحويل بنكي', 'خلال دقائق']
};

function doDeposit() {
  const amount = num('ia');
  const method = METH[S.dm];

  guard(
    'مراجعة الإيداع',
    [
      ['المبلغ', M(amount)],
      ['الطريقة', method[0]],
      ['الرسوم', 'مجانًا'],
      ['المدة', method[1]]
    ],
    () => {
      const user = me();

      if (S.dm === 'bank') {
        const transaction = log(
          user.id,
          'dep',
          'إيداع عبر ' + method[0],
          amount,
          { st: 'p' }
        );

        setTimeout(() => {
          user.bal += amount;
          transaction.st = 'ok';
          transaction.bal = user.bal;
          render();
        }, 5000);

        return transaction;
      }

      user.bal += amount;

      return log(
        user.id,
        'dep',
        'إيداع عبر ' + method[0],
        amount
      );
    }
  );
}

function fe() {
  const amount = +v('wa') || 0;

  $('wf').textContent = M(wfee(amount));
  $('wn').textContent = M(amount + wfee(amount));
}

function doWithdraw() {
  const amount = num('wa');
  const fee = wfee(amount);
  const account = v('wi').trim();

  if (account.length < 8) {
    err('أدخل رقم الحساب أو IBAN');
  }

  limit(amount);

  if (me().bal < amount + fee) {
    err('الرصيد لا يغطي المبلغ مع الرسوم');
  }

  guard(
    'مراجعة السحب',
    [
      ['المبلغ', M(amount)],
      ['الرسوم', M(fee)],
      ['الإجمالي المخصوم', M(amount + fee)],
      ['إلى', account],
      ['المدة', 'حتى يوم عمل واحد']
    ],
    () => {
      const user = me();

      debit(user, amount + fee);

      const transaction = log(
        user.id,
        'wd',
        'سحب إلى حساب بنكي',
        -amount,
        {
          fee,
          st: 'p'
        }
      );

      setTimeout(() => {
        transaction.st = 'ok';
        render();
      }, 6000);

      return transaction;
    }
  );
}

function doSend() {
  const recipient = usr(v('xt'));
  const amount = num('xa');

  if (!recipient) {
    err('اختر المستلم');
  }

  limit(amount);

  if (me().bal < amount) {
    err('الرصيد غير كافٍ');
  }

  const note = v('xm').trim();

  guard(
    'مراجعة التحويل',
    [
      ['المستلم', recipient.n],
      ['الهاتف', recipient.ph],
      ['المبلغ', M(amount)],
      ['الرسوم', 'مجانًا'],
      ['الرسالة', note || '—']
    ],
    () => {
      const sender = me();

      debit(sender, amount);
      recipient.bal += amount;

      const transaction = log(
        sender.id,
        'out',
        'تحويل إلى ' + recipient.n,
        -amount,
        {
          to: recipient.id,
          note
        }
      );

      log(
        recipient.id,
        'in',
        'استلام من ' + sender.n,
        amount,
        { note }
      );

      return transaction;
    }
  );
}

/* =========================================================
   Products and digital services/المنتجات والخدمات الرقمية
   ========================================================= */

const PR = {
  games: [
    [
      'PUBG Mobile',
      'Game Top Up',
      'pubg',
      [
        ['60 UC', 1500],
        ['325 UC', 7500],
        ['660 UC', 15000],
        ['1800 UC', 37500]
      ]
    ],
    [
      'Free Fire',
      'Free Fire',
      'ff',
      [
        ['100 جوهرة', 1400],
        ['520 جوهرة', 7000],
        ['1080 جوهرة', 14000]
      ]
    ],
    [
      'Mobile Legends',
      'Diamonds',
      'ml',
      [
        ['86', 2000],
        ['257', 6000],
        ['514', 12000]
      ]
    ],
    [
      'Roblox',
      'Robux',
      'rb',
      [
        ['400', 6000],
        ['800', 12000],
        ['1700', 24000]
      ]
    ]
  ],

  cards: [
    [
      'Apple Gift Card',
      'Apple',
      'ap',
      [
        ['10$', 15500],
        ['25$', 38000],
        ['50$', 75000]
      ]
    ],
    [
      'Google Play',
      'Google Play',
      'gp',
      [
        ['10$', 15500],
        ['25$', 38000],
        ['50$', 75000]
      ]
    ],
    [
      'App Store',
      'App Store',
      'as',
      [
        ['10$', 15500],
        ['25$', 38000]
      ]
    ],
    [
      'Steam',
      'Steam',
      'st',
      [
        ['10$', 15500],
        ['20$', 31000]
      ]
    ]
  ]
};

function mark(key) {
  const marks = {
    pubg: `
      <div class="mk">
        <span style="
          color:#d9a441;
          border:3px solid #d9a441;
          border-radius:6px;
          padding:0 8px;
          font-size:21px
        ">PUBG</span>
      </div>
    `,

    ff: `
      <div class="mk"
        style="background:linear-gradient(135deg,#6b4bd8,#e9742e)">
        FF
      </div>
    `,

    ml: `
      <div class="mk"
        style="background:#2a2060;color:#9b8afb">
        ML
      </div>
    `,

    rb: `
      <div class="mk" style="background:#1d2230">
        R
      </div>
    `,

    ap: `
      <div class="mk" style="font-size:40px">
        A
      </div>
    `,

    gp: `
      <div class="mk">
        <div style="
          width:44px;
          height:50px;
          background:linear-gradient(
            135deg,
            #00c4ff,
            #3bd36e 40%,
            #ffd400 68%,
            #ff4b5c
          );
          clip-path:polygon(0 0,100% 50%,0 100%)
        "></div>
      </div>
    `,

    as: `
      <div class="mk">
        <div style="
          width:58px;
          height:58px;
          border-radius:14px;
          background:linear-gradient(#3aa0ff,#1a60e8);
          display:grid;
          place-items:center;
          font-size:30px
        ">A</div>
      </div>
    `,

    st: `
      <div class="mk" style="background:#1b4f7a">
        S
      </div>
    `
  };

  return marks[key] || '';
}

function buy() {
  const product = PR[S.tab][S.prod];
  const option = product[3][S.pk];
  const gameId = (v('gid') || '').trim();

  if (S.tab === 'games' && gameId.length < 5) {
    err('أدخل معرّف اللاعب (5 أرقام على الأقل)');
  }

  if (me().bal < option[1]) {
    err('الرصيد غير كافٍ');
  }

  guard(
    'مراجعة الطلب',
    [
      ['المنتج', product[0]],
      ['الحزمة', option[0]],
      ...(S.tab === 'games'
        ? [['معرّف اللاعب', gameId]]
        : []),
      ['السعر', M(option[1])]
    ],
    () => {
      const user = me();

      debit(user, option[1]);

      const transaction = log(
        user.id,
        'game',
        product[0] + ' ' + option[0],
        -option[1]
      );

      const order = {
        id: rid(),
        tx: transaction.id,
        u: user.id,
        n: product[0] + ' ' + option[0],
        a: option[1],
        st: 0,
        at: Date.now(),
        ref: transaction.ref
      };

      S.orders.unshift(order);

      setTimeout(() => {
        order.st = 1;
        render();
      }, 3000);

      setTimeout(() => {
        order.st = 2;
        render();
      }, 6500);

      return transaction;
    }
  );
}

/* =========================================================
   Virtual cards/البطاقات الافتراضية
   ========================================================= */

function lun() {
  let number = '9';

  for (let i = 0; i < 14; i++) {
    number += Math.floor(Math.random() * 10);
  }

  let sum = 0;

  for (let i = 0; i < number.length; i++) {
    let digit = +number[number.length - 1 - i];

    if (i % 2 === 0) {
      digit *= 2;

      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
  }

  return number + ((10 - sum % 10) % 10);
}

const myCards = () =>
  S.cards.filter(card => card.u === S.me);

function newCard() {
  const limit = num('cl', 10000);

  S.cards.push({
    id: rid(),
    u: S.me,
    n: 'بطاقة افتراضية',
    l: limit,
    sp: 0,
    st: 'Active',
    no: lun(),
    cv: String(Math.floor(Math.random() * 1000)).padStart(3, '0'),
    ex: '10/29',
    show: false
  });

  toast('أُصدرت البطاقة');
}

function cardAct(action) {
  const card = myCards()[0];

  if (!card) {
    return toast('لا توجد بطاقة');
  }

  if (action === 'show') {
    if (card.show) {
      card.show = false;
      return;
    }

    return guard(
      'إظهار بيانات البطاقة',
      [['الإجراء', 'إظهار الرقم وCVV']],
      () => {
        card.show = true;
        return null;
      }
    );
  }

  if (action === 'fr') {
    card.st = card.st === 'Frozen' ? 'Active' : 'Frozen';
  }

  if (action === 'cl') {
    card.st = 'Closed';
  }

  if (action === 'top') {
    card.l += num('ct', 1000);
    S.cm = null;
    toast('رُفع حد البطاقة');
  }
}

/* =========================================================
   Profile and security settings/إعدادات الملف الشخصي والأمان
   ========================================================= */

function togg(key) {
  const user = me();

  if (key === 'pinOn' && user.pinOn) {
    return guard(
      'إيقاف طلب رمز PIN',
      [['الإجراء', 'لن يُطلب الرمز عند العمليات']],
      () => {
        user.pinOn = false;
        toast('أُوقف طلب الرمز');
        return null;
      }
    );
  }

  user[key] = !user[key];
}

function saveProfile() {
  const name = v('pn').trim();
  const phone = v('pph').trim();

  if (!name || phone.length < 10) {
    err('تحقق من الاسم ورقم الهاتف');
  }

  me().n = name;
  me().ph = phone;

  toast('تم حفظ التغييرات');
  back();
}

function chPin() {
  const user = me();

  if (v('o1') !== user.pin) {
    err('رمز PIN الحالي غير صحيح');
  }

  if (!/^\d{4}$/.test(v('n1'))) {
    err('الرمز الجديد 4 أرقام');
  }

  if (v('n1') !== v('n2')) {
    err('الرمزان غير متطابقين');
  }

  user.pin = v('n1');

  toast('تم تغيير رمز PIN');
  back();
}

/* =========================================================
   Transaction display helpers/دوال مساعدة لعرض المعاملات
   ========================================================= */

const TYL = {
  dep: 'إيداع',
  in: 'استلام',
  out: 'تحويل',
  wd: 'سحب',
  game: 'شحن',
  cr: 'شراء رصيد'
};

const TYI = {
  dep: 'dn',
  in: 'dn',
  out: 'send',
  wd: 'up',
  game: 'game',
  cr: 'phone'
};

const HD = (title, left, right) => `
  <div class="hd">
    ${left || '<span></span>'}
    <h1>${title}</h1>
    ${right || '<span></span>'}
  </div>
`;

const BK = `
  <button class="ib"
    onclick="back()"
    aria-label="رجوع">
    ${ic('back')}
  </button>
`;

const A = (fn, ...args) =>
  `act(()=>${fn}(${args.map(arg =>
    JSON.stringify(arg).replace(/"/g, "'")
  ).join(',')}))`;

const stTag = transaction =>
  transaction.st === 'p'
    ? '<span class="tag w">قيد المعالجة</span>'
    : '<span class="tag">مكتمل</span>';

const txRow = transaction => `
  <button class="row"
    onclick="S.sel='${transaction.id}';go('tx')">

    <span class="txi">
      ${ic(TYI[transaction.ty])}
    </span>

    <span style="flex:1">
      ${esc(transaction.d)}
      <br>
      <span class="m">
        ${D(transaction.at)}
        ${transaction.st === 'p'
          ? '• <span class="tag w">قيد المعالجة</span>'
          : ''}
      </span>
    </span>

    <span class="${transaction.a > 0 ? 'p' : 'n'}">
      ${transaction.a > 0 ? '+' : '-'}${F(Math.abs(transaction.a))}
    </span>

  </button>
`;

const BAL = () => {
  const user = me();

  return `
    <div class="bal">

      <div class="l">
        <span>الرصيد المتاح</span>

        <button class="ib"
          style="width:32px;height:32px"
          onclick="S.hide=!S.hide;render()"
          aria-label="إظهار أو إخفاء الرصيد">

          ${ic(S.hide ? 'eyeo' : 'eye')}

        </button>
      </div>

      <div class="v">
        ${S.hide ? '••••••' : M(user.bal)}
      </div>

    </div>
  `;
};

const QA = () => `
  <div class="qa">

    ${[
      ['إيداع', 'dn', "go('deposit')"],
      ['سحب', 'up', "go('withdraw')"],
      ['تحويل', 'send', "go('send')"],
      ['شحن', 'game', "root('services')"]
    ].map(item => `
      <button onclick="${item[2]}">
        <i>${ic(item[1])}</i>
        ${item[0]}
      </button>
    `).join('')}

  </div>
`;

const SC = [
  '#ef5b5b',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#6366f1'
];

const ABR = {
  'PUBG Mobile': 'PUBG',
  'Free Fire': 'FF',
  'Mobile Legends': 'ML',
  'Roblox': 'RB',
  'Apple Gift Card': 'Gift',
  'Google Play': 'Play',
  'App Store': 'App',
  'Steam': 'ST'
};

const tile = (color, text, label, action) => `
  <button class="tle" onclick="${action}">
    <i style="background:${color}">${text}</i>
    <span>${label}</span>
  </button>
`;

const SV = () => [
  tile('#8b5e3c', ic('phone'), 'شراء الرصيد', "go('credit')"),

  ...PR.games.map((product, index) =>
    tile(
      SC[index],
      ABR[product[0]],
      product[0],
      `S.tab='games';S.prod=${index};S.pk=0;go('charge')`
    )
  ),

  ...PR.cards.map((product, index) =>
    tile(
      SC[index + 4],
      ABR[product[0]],
      product[0],
      `S.tab='cards';S.prod=${index};S.pk=0;go('charge')`
    )
  ),

  tile('#64748b', ic('list'), 'المعاملات', "go('wallet')"),
  tile('#0ea5e9', ic('bag'), 'طلباتي', "go('orders')"),
  tile('#a855f7', ic('bell'), 'الإشعارات', "go('notif')")
].join('');

/* =========================================================
   Escrow service helpers/دوال مساعدة لخدمة الوساطة
   ========================================================= */

const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

const fee2 = amount => Math.round(amount * 0.02);

const code8 = () =>
  String(Math.floor(Math.random() * 1e8)).padStart(8, '0');

const EST = {
  Open: ['بانتظار الدفع', 'w'],
  Held: ['المبلغ محجوز', 'w'],
  Released: ['تم التسليم', ''],
  Disputed: ['نزاع', 'b'],
  Declined: ['مرفوض', 'b']
};

S.eo.push(
  {
    id: '50001',
    t: 'هاتف مستعمل',
    a: 150000,
    s: 'u2',
    b: 'u1',
    st: 'Open',
    code: null,
    at: T0 - 3 * H,
    terms: 'التسليم داخل بغداد'
  },
  {
    id: '50002',
    t: 'طاولة خشبية',
    a: 90000,
    s: 'u1',
    b: 'u3',
    st: 'Held',
    code: '12345678',
    at: T0 - 5 * H
  }
);

const C39 = {
  '0': 'nnnwwnwnn',
  '1': 'wnnwnnnnw',
  '2': 'nnwwnnnnw',
  '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn',
  '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn',
  '9': 'nnwwnnwnn',
  '*': 'nwnnwnwnn'
};

function bars(code) {
  let x = 0;
  let output = '';

  ('*' + code + '*').split('').forEach(character => {
    C39[character].split('').forEach((element, index) => {
      const width = element === 'w' ? 3 : 1;

      if (index % 2 === 0) {
        output += `
          <rect
            x="${x}"
            y="0"
            width="${width}"
            height="60"
            fill="#000"
          />
        `;
      }

      x += width;
    });

    x += 1;
  });

  return `
    <svg
      viewBox="-12 0 ${x + 24} 60"
      preserveAspectRatio="none"
      role="img"
      aria-label="رمز شريطي ${code}"
      style="
        width:100%;
        height:84px;
        background:#fff;
        border-radius:10px;
        display:block
      "
    >
      ${output}
    </svg>
  `;
}

function mkSale() {
  const title = v('sti').trim();
  const amount = num('spp');
  const buyer = usr(v('sbb'));

  if (!title) {
    err('أدخل وصف السلعة أو الخدمة');
  }

  if (!buyer) {
    err('اختر المشتري');
  }

  const order = {
    id: String(50000 + Math.floor(Math.random() * 9999)),
    t: title,
    a: amount,
    s: S.me,
    b: buyer.id,
    st: 'Open',
    code: null,
    at: Date.now(),
    terms: v('sts')
  };

  S.eo.unshift(order);

  toast('أُرسل طلب البيع للمشتري');

  S.st = ['home'];
  S.pg = 'escrow';

  setTimeout(() => {
    const currentBuyer = usr(order.b);

    if (
      order.st === 'Open' &&
      currentBuyer.bal >= order.a
    ) {
      currentBuyer.bal -= order.a;
      order.st = 'Held';
      order.code = code8();

      log(
        currentBuyer.id,
        'out',
        'حجز مبلغ لدى الوساطة: ' + order.t,
        -order.a
      );

      toast('دفع المشتري وحُجز المبلغ');
      render();
    }
  }, 5000);
}

function payEo(id) {
  const order = S.eo.find(item => item.id === id);

  if (
    !order ||
    order.b !== S.me ||
    order.st !== 'Open'
  ) {
    err('الطلب غير متاح');
  }

  if (me().bal < order.a) {
    err('الرصيد غير كافٍ');
  }

  guard(
    'دفع الطلب إلى الوساطة',
    [
      ['الطلب', order.t],
      ['البائع', usr(order.s).n],
      ['المبلغ الذي سيُحجز', M(order.a)],
      ['رسوم الخدمة', '2% تُخصم من البائع'],
      ['الإفراج عن المبلغ', 'عند مسح رمز التسليم']
    ],
    () => {
      debit(me(), order.a);

      order.st = 'Held';
      order.code = code8();

      log(
        S.me,
        'out',
        'حجز مبلغ لدى الوساطة: ' + order.t,
        -order.a
      );

      return {
        go: 'eo',
        st: ['escrow'],
        sel: order.id
      };
    }
  );
}

function doScan() {
  const code = v('sc').replace(/\D/g, '');

  const order = S.eo.find(item =>
    item.code === code &&
    item.st === 'Held'
  );

  if (!order) {
    err('الرمز غير صحيح أو الطلب غير محجوز');
  }

  if (order.s !== S.me) {
    err('هذا الرمز ليس لطلب بيع باسمك');
  }

  const netAmount = order.a - fee2(order.a);

  usr(order.s).bal += netAmount;

  log(
    order.s,
    'in',
    'استلام من الوساطة: ' + order.t,
    netAmount,
    { fee: fee2(order.a) }
  );

  order.st = 'Released';

  toast('تم تأكيد التسليم وحُوّل المبلغ إليك');

  S.sel = order.id;
  S.st = ['escrow'];
  S.pg = 'eo';
}

function eoAct(id, action) {
  const order = S.eo.find(item => item.id === id);

  if (
    action === 'dec' &&
    order.b === S.me &&
    order.st === 'Open'
  ) {
    order.st = 'Declined';
    return toast('رُفض الطلب');
  }

  if (
    action === 'dis' &&
    order.st === 'Held' &&
    (
      order.b === S.me ||
      order.s === S.me
    )
  ) {
    order.st = 'Disputed';
    return toast('رُفع النزاع والمبلغ مجمّد للمراجعة');
  }
}

const eoRow = order => `
  <button
    class="cd"
    style="
      display:block;
      width:100%;
      text-align:right;
      color:inherit
    "
    onclick="S.sel='${order.id}';go('eo')"
  >

    <div class="row" style="border:0;padding:0">
      <b>${esc(order.t)}</b>

      <span class="tag ${EST[order.st][1]}">
        ${EST[order.st][0]}
      </span>
    </div>

    <div class="row" style="border:0;padding:4px 0 0">
      <span class="m">
        ${
          S.role === 'seller'
            ? 'المشتري ' + esc(usr(order.b).n)
            : 'البائع ' + esc(usr(order.s).n)
        }
      </span>

      <b>${M(order.a)}</b>
    </div>

  </button>
`;

const ELOGO = `
  <svg
    viewBox="0 0 120 120"
    role="img"
    aria-label="شعار الوساطة المالية"
  >
    <path
      d="M60 8L102 24V58C102 86 84 104 60 112C36 104 18 86 18 58V24Z"
      fill="var(--t)"
    />

    <path
      d="M45 36C31 46 31 70 45 80M75 36C89 46 89 70 75 80"
      fill="none"
      stroke="var(--ac)"
      stroke-width="5"
      stroke-linecap="round"
    />

    <circle
      cx="60"
      cy="58"
      r="17"
      fill="var(--ac)"
    />

    <path
      d="M52 58l6 6 11-12"
      fill="none"
      stroke="var(--acT)"
      stroke-width="5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
`;

const CRP = [
  ['شبكة أ', '#c2483c', 'A'],
  ['شبكة ب', '#6d4bd8', 'B'],
  ['شبكة ج', '#1b8f6a', 'C']
];

function doCredit() {
  const provider = CRP[S.cp];
  const amount = S.ca;

  if (me().bal < amount) {
    err('الرصيد غير كافٍ');
  }

  guard(
    'مراجعة شراء الرصيد',
    [
      ['الشبكة', provider[0]],
      ['الفئة', M(amount)],
      ['السعر', M(amount)]
    ],
    () => {
      const user = me();

      debit(user, amount);

      const transaction = log(
        user.id,
        'cr',
        'شراء كارت رصيد ' + provider[0] + ' ' + F(amount),
        -amount
      );

      const voucher = {
        id: rid(),
        u: user.id,
        p: provider[0],
        col: provider[1],
        a: amount,
        code: [1, 2, 3, 4]
          .map(() =>
            String(Math.floor(Math.random() * 1e4)).padStart(4, '0')
          )
          .join(' '),
        serial: String(
          Math.floor(Math.random() * 1e10)
        ).padStart(10, '0'),
        at: Date.now(),
        tx: transaction.id
      };

      S.vouchers.unshift(voucher);

      return {
        go: 'voucher',
        st: ['home'],
        sel: voucher.id
      };
    }
  );
}

function copyCode(text) {
  try {
    navigator.clipboard.writeText(text).then(
      () => toast('تم نسخ الكود'),
      () => toast('تعذّر النسخ')
    );
  } catch (error) {
    toast('تعذّر النسخ');
  }
}

const VL = () => {
  const vouchers = S.vouchers.filter(
    voucher => voucher.u === S.me
  );

  if (!vouchers.length) {
    return '';
  }

  return `
    <div class="sec">كروت الرصيد</div>

    ${
      vouchers.map(voucher => `
        <button
          class="cd"
          style="
            display:flex;
            width:100%;
            justify-content:space-between;
            text-align:right;
            color:inherit
          "
          onclick="S.sel='${voucher.id}';go('voucher')"
        >

          <span>
            ${esc(voucher.p)}
            <br>
            <span class="m">${D(voucher.at)}</span>
          </span>

          <b>${M(voucher.a)}</b>

        </button>
      `).join('')
    }
  `;
}
const PG = {

  escrow() {
    const role = S.role;

    if (!role) {
      return HD('الوساطة المالية') + `
        <div class="bd">

          <div class="elogo">
            ${ELOGO}
            <b>الوساطة المالية</b>
            <span>SPLITPAY ESCROW</span>
          </div>

          <div class="cd m" style="text-align:center">
            يُحجز المبلغ لدى SplitPay ولا يصل إلى البائع إلا بعد تسليم الطلب.
          </div>

          <div class="lb">اختر دورك في الصفقة</div>

          <div class="g2r">

            <button class="role"
              onclick="S.role='seller';render()">
              <i>${ic('bag')}</i>
              <b>بائع</b>
              <span>أنشئ طلب بيع واستلم أموالك عند التسليم</span>
            </button>

            <button class="role"
              onclick="S.role='buyer';render()">
              <i>${ic('card')}</i>
              <b>مشتري</b>
              <span>ادفع بأمان واحصل على رمز التسليم</span>
            </button>

          </div>
        </div>
      `;
    }

    const orders = S.eo.filter(order =>
      role === 'seller'
        ? order.s === S.me
        : order.b === S.me
    );

    return HD(
      role === 'seller' ? 'البائع' : 'المشتري',
      `
        <button class="ib"
          onclick="S.role=null;render()"
          aria-label="تغيير الدور">
          ${ic('back')}
        </button>
      `
    ) + `
      <div class="bd">

        ${
          role === 'seller'
            ? `
              <div class="g2r">

                <button class="role" onclick="go('saleNew')">
                  <i>${ic('plus')}</i>
                  <b>إنشاء طلب بيع</b>
                </button>

                <button class="role" onclick="go('scan')">
                  <i>${ic('send')}</i>
                  <b>مسح رمز التسليم</b>
                </button>

              </div>
            `
            : ''
        }

        <div class="sec">
          ${role === 'seller' ? 'طلبات البيع' : 'طلبات الشراء'}
          <span>${orders.length}</span>
        </div>

        ${
          orders.map(eoRow).join('') ||
          `
            <div class="m">
              ${
                role === 'seller'
                  ? 'لا توجد طلبات بيع بعد.'
                  : 'لا توجد طلبات شراء. عندما ينشئ البائع طلبًا باسمك يظهر هنا.'
              }
            </div>
          `
        }

      </div>
    `;
  },

  saleNew() {
    return HD('طلب بيع جديد', BK) + `
      <div class="bd">

        <div class="lb">وصف السلعة أو الخدمة</div>
        <input
          class="in"
          id="sti"
          placeholder="مثال: هاتف مستعمل"
        >

        <div class="lb">السعر</div>
        <input
          class="in"
          id="spp"
          type="number"
          inputmode="numeric"
          placeholder="150000"
        >

        <div class="lb">المشتري</div>
        <select class="in" id="sbb">

          ${
            S.users
              .filter(user => user.id !== S.me)
              .map(user => `
                <option value="${user.id}">
                  ${esc(user.n)}، ${esc(user.ph)}
                </option>
              `)
              .join('')
          }

        </select>

        <div class="lb">شروط التسليم (اختياري)</div>
        <textarea
          class="in"
          id="sts"
          placeholder="اكتب شروط التسليم"
        ></textarea>

        <div class="m" style="margin-top:8px">
          رسوم الخدمة 2% تُخصم من البائع عند إتمام التسليم.
        </div>

        <div class="pbs">
          <button class="pb" onclick="act(mkSale)">
            إنشاء الطلب
          </button>
        </div>

      </div>
    `;
  },

  scan() {
    const heldOrders = S.eo.filter(order =>
      order.s === S.me &&
      order.st === 'Held'
    );

    return HD('مسح رمز التسليم', BK) + `
      <div class="bd">

        <div class="cd m">
          اطلب من المشتري إظهار رمز التسليم، ثم أدخل الرقم المطبوع تحته.
          المسح بالكاميرا غير متاح في المعاينة.
        </div>

        <div class="lb">رمز التسليم</div>

        <input
          class="in"
          id="sc"
          inputmode="numeric"
          maxlength="8"
          placeholder="00000000"
          style="
            text-align:center;
            letter-spacing:6px;
            font-size:20px
          "
        >

        <div class="pbs">
          <button class="pb" onclick="act(doScan)">
            تأكيد التسليم
          </button>
        </div>

        ${
          heldOrders.length
            ? `
              <div class="m" style="margin-top:12px">
                للمعاينة فقط:
                ${
                  heldOrders
                    .map(order => esc(order.t) + ' ← ' + order.code)
                    .join('، ')
                }
              </div>
            `
            : ''
        }

      </div>
    `;
  },

  eo() {
    const order = S.eo.find(item => item.id === S.sel);

    if (!order) {
      return HD('الطلب غير موجود', BK) +
        '<div class="bd"><p class="m">تعذر العثور على الطلب.</p></div>';
    }

    const isBuyer = order.b === S.me;
    const isSeller = order.s === S.me;
    const status = EST[order.st];

    const completed = order.st === 'Released';

    const paid = [
      'Held',
      'Released',
      'Disputed'
    ].includes(order.st);

    const steps = [
      ['إنشاء الطلب', true],
      ['دفع المشتري وحجز المبلغ', paid],
      ['تسليم الطلب ومسح الرمز', completed],
      ['تحويل المبلغ إلى البائع', completed]
    ];

    return HD('تفاصيل الطلب', BK) + `
      <div class="bd">

        <div class="cd">

          <div class="row">
            <span class="m">الطلب</span>

            <span style="text-align:left">
              <b>${esc(order.t)}</b>
              <br>
              <span class="m">رقم ${order.id}</span>
            </span>
          </div>

          <div class="row">
            <span class="m">الحالة</span>

            <span class="tag ${status[1]}">
              ${status[0]}
            </span>
          </div>

          <div class="row">
            <span class="m">المبلغ</span>
            <b>${M(order.a)}</b>
          </div>

          <div class="row">
            <span class="m">البائع</span>
            <b>${esc(usr(order.s).n)}</b>
          </div>

          <div class="row">
            <span class="m">المشتري</span>
            <b>${esc(usr(order.b).n)}</b>
          </div>

          ${
            order.terms
              ? `
                <div class="row">
                  <span class="m">الشروط</span>
                  <span style="text-align:left">
                    ${esc(order.terms)}
                  </span>
                </div>
              `
              : ''
          }

          ${
            isSeller
              ? `
                <div class="row">
                  <span class="m">صافي ما ستستلمه</span>
                  <b>${M(order.a - fee2(order.a))}</b>
                </div>
              `
              : ''
          }

        </div>

        <div class="cd ms">

          ${
            steps.map(step => `
              <div class="it">

                <div class="dot2 ${step[1] ? 'ok' : ''}">
                  ${step[1] ? ic('chk') : ''}
                </div>

                <span>${step[0]}</span>

              </div>
            `).join('')
          }

        </div>

        ${
          isBuyer && order.st === 'Open'
            ? `
              <div class="pbs">
                <button class="pb"
                  onclick="act(()=>payEo('${order.id}'))">
                  ادفع وأمّن المبلغ
                </button>
              </div>

              <button class="pb o"
                onclick="${A('eoAct', order.id, 'dec')}">
                رفض الطلب
              </button>
            `
            : ''
        }

        ${
          isBuyer && order.st === 'Held'
            ? `
              <div class="cd" style="text-align:center">

                <b>رمز التسليم</b>

                <div class="m" style="margin-bottom:8px">
                  أظهر هذا الرمز للمندوب عند الاستلام ليمسحه
                </div>

                ${bars(order.code)}

                <div class="vcode"
                  style="
                    text-align:center;
                    margin-top:8px;
                    letter-spacing:6px
                  ">
                  ${order.code}
                </div>

              </div>
            `
            : ''
        }

        ${
          isSeller && order.st === 'Held'
            ? `
              <button class="pb" onclick="go('scan')">
                مسح رمز التسليم
              </button>

              <div class="m" style="margin-top:8px">
                للمعاينة فقط: رمز المشتري ${order.code}
              </div>
            `
            : ''
        }

        ${
          order.st === 'Held' && (isBuyer || isSeller)
            ? `
              <div style="margin-top:12px">
                <button class="sm am"
                  onclick="${A('eoAct', order.id, 'dis')}">
                  رفع نزاع
                </button>
              </div>
            `
            : ''
        }

        ${
          order.st === 'Disputed'
            ? `
              <div class="cd m">
                النزاع قيد المراجعة والمبلغ مجمّد.
              </div>
            `
            : ''
        }

      </div>
    `;
  },

  credit() {
    return HD('شراء الرصيد', BK) + `
      <div class="bd">

        <div class="lb">الشبكة</div>

        <div class="tiles3">

          ${
            CRP.map((provider, index) => `
              <button
                class="tle"
                onclick="S.cp=${index};render()"
              >

                <i style="
                  background:${provider[1]};
                  ${
                    S.cp === index
                      ? 'outline:3px solid var(--t);outline-offset:2px'
                      : 'opacity:.6'
                  }
                ">
                  ${provider[2]}
                </i>

                <span>${provider[0]}</span>

              </button>
            `).join('')
          }

        </div>

        <div class="lb">فئة الكارت</div>

        ${
          [5000, 10000, 25000, 50000]
            .map(amount => `
              <button
                class="opt ${S.ca === amount ? 'on' : ''}"
                onclick="S.ca=${amount};render()"
              >
                <span class="rd"></span>
                <span>كارت ${F(amount)}</span>
                <span>${M(amount)}</span>
              </button>
            `).join('')
        }

        <div class="pbs">
          <button class="pb" onclick="act(doCredit)">
            متابعة
          </button>
        </div>

      </div>
    `;
  },

  voucher() {
    const voucher = S.vouchers.find(item => item.id === S.sel);

    if (!voucher) {
      return HD('الكارت غير موجود', BK);
    }

    return HD('كارت الرصيد', BK) + `
      <div class="bd">

        <div class="vc" style="--vc:${voucher.col}">

          <div style="
            display:flex;
            justify-content:space-between
          ">
            <b>${esc(voucher.p)}</b>
            <b>${M(voucher.a)}</b>
          </div>

          <div class="vcode">
            ${voucher.code}
          </div>

          <div style="
            display:flex;
            justify-content:space-between;
            font-size:12px;
            opacity:.9
          ">
            <span>الرقم التسلسلي ${voucher.serial}</span>
            <span>${D(voucher.at)}</span>
          </div>

        </div>

        <button class="pb o"
          onclick="copyCode('${voucher.code}')">
          نسخ الكود
        </button>

        <button class="pb" onclick="root('home')">
          العودة للرئيسية
        </button>

      </div>
    `;
  },

  home() {
    const user = me();

    const unread = mine().filter(
      transaction => transaction.at > user.seen
    ).length;

    const balance = S.hide
      ? '••••••'
      : F(user.bal);

    return `
      <div class="hh">

        <div class="chipu">
          <span class="avd">${esc(user.n[0])}</span>
          ${esc(user.n)}
        </div>

        <div class="hi">

          <button
            class="ib ${user.nt && unread ? 'dot' : ''}"
            onclick="go('notif')"
            aria-label="الإشعارات"
          >
            ${ic('bell')}
          </button>

          <button
            class="ib"
            onclick="go('deposit')"
            aria-label="إيداع"
          >
            ${ic('plus')}
          </button>

        </div>

      </div>

      <div class="bd">

        <div class="ycard">

          <div class="yt">

            <span class="acc">
              ${ic('wallet')}
              المحفظة الرئيسية
            </span>

            <button
              class="eyeb"
              onclick="S.hide=!S.hide;render()"
              aria-label="إظهار أو إخفاء الرصيد"
            >
              رصيد الحساب
              ${ic(S.hide ? 'eyeo' : 'eye')}
            </button>

          </div>

          <div class="yb">
            <small>د.ع</small>
            ${balance}
          </div>

          <div class="yact">

            ${
              [
                ['إرسال', 'send', "go('send')"],
                ['إيداع', 'dn', "go('deposit')"],
                ['سحب', 'up', "go('withdraw')"],
                ['السجل', 'list', "go('wallet')"]
              ].map(item => `
                <button onclick="${item[2]}">
                  ${ic(item[1])}
                  <span>${item[0]}</span>
                </button>
              `).join('')
            }

          </div>

        </div>

        <div class="svc">

          <div class="sh">
            <b>خدمات SplitPay</b>

            <button onclick="root('services')">
              عرض الكل ›
            </button>
          </div>

          <div class="sg">
            ${SV()}
          </div>

        </div>

        <div class="sec">
          آخر المعاملات

          <button onclick="go('wallet')">
            عرض الكل
          </button>
        </div>

        <div class="cd" style="padding:2px 14px">

          ${
            mine().slice(0, 4).map(txRow).join('') ||
            '<div class="m" style="padding:14px 0">لا معاملات بعد.</div>'
          }

        </div>

      </div>
    `;
  },

  wallet() {
    const used = todayOut();
    const filter = S.tf;

    const transactions = mine().filter(transaction =>
      filter === 'all' ||
      transaction.ty === filter
    );

    return HD('المحفظة') + `
      <div class="bd">

        ${BAL()}
        ${QA()}

        <div class="cd">

          <div class="row" style="border:0;padding:0">
            <span class="m">المستخدم من الحد اليومي</span>
            <b>${F(used)} / ${F(DAILY)}</b>
          </div>

          <div class="prg" style="margin-top:8px">
            <i style="width:${Math.min(100, used / DAILY * 100)}%"></i>
          </div>

        </div>

        <div class="sec">سجل المعاملات</div>

        <div class="chips">

          ${
            [
              ['all', 'الكل'],
              ['dep', 'إيداع'],
              ['wd', 'سحب'],
              ['out', 'تحويل'],
              ['in', 'استلام'],
              ['game', 'شحن']
            ].map(item => `
              <button
                class="chip ${filter === item[0] ? 'on' : ''}"
                onclick="S.tf='${item[0]}';S.tn=8;render()"
              >
                ${item[1]}
              </button>
            `).join('')
          }

        </div>

        <div class="cd" style="padding:2px 14px">

          ${
            transactions.slice(0, S.tn).map(txRow).join('') ||
            '<div class="m" style="padding:14px 0">لا توجد معاملات.</div>'
          }

        </div>

        ${
          transactions.length > S.tn
            ? `
              <button
                class="pb o"
                onclick="S.tn+=8;render()"
              >
                عرض المزيد
              </button>
            `
            : ''
        }

      </div>
    `;
  },

  deposit() {
    return HD('إيداع', BK) + `
      <div class="bd">

        <div class="lb">
          المبلغ
          <small>الحد الأدنى ${F(MIN)}</small>
        </div>

        <input
          class="in"
          id="ia"
          type="number"
          inputmode="numeric"
          placeholder="0"
        >

        <div class="chips" style="margin-top:8px">

          ${
            [10000, 25000, 50000, 100000]
              .map(amount => `
                <button
                  class="chip"
                  onclick="$('ia').value=${amount}"
                >
                  ${F(amount)}
                </button>
              `).join('')
          }

        </div>

        <div class="lb">طريقة الإيداع</div>

        ${
          Object.entries(METH)
            .map(([key, method]) => `
              <button
                class="opt ${S.dm === key ? 'on' : ''}"
                onclick="S.dm='${key}';render()"
              >
                <span class="rd"></span>
                <span>${method[0]}</span>
                <span>${method[1]}</span>
              </button>
            `).join('')
        }

        <div class="m">
          الإيداع مجاني. هذه محاكاة لمزود دفع، والربط الفعلي يتم عبر مزود معتمد.
        </div>

        <div class="pbs">
          <button class="pb" onclick="act(doDeposit)">
            متابعة
          </button>
        </div>

      </div>
    `;
  },

  withdraw() {
    return HD('سحب', BK) + `
      <div class="bd">

        <div class="cd">
          <span class="m">الرصيد المتاح</span>
          <br>
          <b style="font-size:20px">${M(me().bal)}</b>
        </div>

        <div class="lb">
          المبلغ
          <small>الحد الأدنى ${F(MIN)}</small>
        </div>

        <input
          class="in"
          id="wa"
          type="number"
          inputmode="numeric"
          placeholder="0"
          oninput="fe()"
        >

        <div class="lb">رقم الحساب أو IBAN</div>

        <input
          class="in"
          id="wi"
          dir="ltr"
          placeholder="IQ00 0000 0000 0000 0000"
        >

        <div class="cd" style="margin-top:12px">

          <div class="row">
            <span class="m">
              الرسوم (1.5% وبحد أدنى 500)
            </span>
            <b id="wf">0 د.ع</b>
          </div>

          <div class="row">
            <span class="m">الإجمالي</span>
            <b id="wn">0 د.ع</b>
          </div>

        </div>

        <div class="pbs">
          <button class="pb" onclick="act(doWithdraw)">
            متابعة
          </button>
        </div>

      </div>
    `;
  },

  send() {
    const recentRecipients = [
      ...new Set(
        mine()
          .filter(transaction => transaction.to)
          .map(transaction => transaction.to)
      )
    ].slice(0, 3);

    return HD('تحويل الأموال', BK) + `
      <div class="bd">

        <div class="lb">المستلم</div>

        <select class="in" id="xt">

          <option value="">اختر المستلم</option>

          ${
            S.users
              .filter(user => user.id !== S.me)
              .map(user => `
                <option value="${user.id}">
                  ${esc(user.n)} - ${esc(user.ph)}
                </option>
              `).join('')
          }

        </select>

        ${
          recentRecipients.length
            ? `
              <div class="chips" style="margin-top:8px">

                ${
                  recentRecipients.map(id => `
                    <button
                      class="chip"
                      onclick="S.xt='${id}';render()"
                    >
                      ${usr(id).n}
                    </button>
                  `).join('')
                }

              </div>
            `
            : ''
        }

        <div class="lb">
          المبلغ
          <small>التحويل بين المستخدمين مجاني</small>
        </div>

        <input
          class="in"
          id="xa"
          type="number"
          inputmode="numeric"
          placeholder="0"
        >

        <div class="lb">رسالة للمستلم (اختياري)</div>

        <textarea
          class="in"
          id="xm"
          placeholder="اكتب ملاحظة"
        ></textarea>

        <div class="lb">مصدر الأموال</div>

        <select class="in" disabled>
          <option>المحفظة، ${M(me().bal)}</option>
        </select>

        <div class="pbs">
          <button class="pb" onclick="act(doSend)">
            متابعة التحويل
          </button>
        </div>

      </div>
    `;
  },

  review() {
    const pending = S.pend;

    if (!pending) {
      return HD('مراجعة العملية', BK);
    }

    const user = me();

    return HD(pending.title, BK) + `
      <div class="bd">

        <div class="cd">

          ${
            pending.rows.map(row => `
              <div class="row">
                <span class="m">${row[0]}</span>
                <b style="text-align:left">${esc(row[1])}</b>
              </div>
            `).join('')
          }

        </div>

        ${
          user.pinOn
            ? `
              <div class="lb">رمز PIN للتأكيد</div>

              <input
                class="in"
                id="rpin"
                type="password"
                inputmode="numeric"
                maxlength="4"
                placeholder="••••"
              >
            `
            : ''
        }

        <div class="pbs">
          <button class="pb" onclick="act(confirmPend)">
            تأكيد العملية
          </button>
        </div>

      </div>
    `;
  },

  tx() {
    const transaction = S.tx.find(
      item => item.id === S.sel
    );

    if (!transaction) {
      return HD('العملية غير موجودة', BK);
    }

    return HD('تفاصيل العملية', BK) + `
      <div class="bd">

        ${
          S.fresh
            ? `
              <div style="text-align:center">
                <div class="okc">
                  ${ic('chk')}
                </div>
                <b>تم تسجيل العملية</b>
              </div>
            `
            : ''
        }

        <div class="cd" style="text-align:center">

          <div class="m">${TYL[transaction.ty]}</div>

          <div
            class="${transaction.a > 0 ? 'p' : 'n'}"
            style="font-size:30px"
          >
            ${transaction.a > 0 ? '+' : '-'}
            ${F(Math.abs(transaction.a))} د.ع
          </div>

          ${stTag(transaction)}

        </div>

        <div class="cd">

          ${
            [
              ['التفاصيل', transaction.d],
              ['رقم المرجع', transaction.ref],
              ['التاريخ', D(transaction.at)],
              [
                'الرسوم',
                transaction.fee
                  ? M(transaction.fee)
                  : 'مجانًا'
              ],
              ['الرصيد بعد العملية', M(transaction.bal)]
            ].map(row => `
              <div class="row">
                <span class="m">${row[0]}</span>
                <b>${esc(row[1])}</b>
              </div>
            `).join('')
          }

        </div>

        ${
          S.fresh
            ? `
              <button class="pb" onclick="root('home')">
                العودة للرئيسية
              </button>
            `
            : ''
        }

      </div>
    `;
  },
    /* =======================================================
     Notifications/ الاشعارات 
     ======================================================= */

  notif() {
    const user = me();

    user.seen = Date.now();

    const transactions = mine().slice(0, 15);

    const messages = {
      dep: 'تم إيداع مبلغ في محفظتك',
      in: 'استلمت مبلغًا جديدًا',
      out: 'تم تنفيذ تحويلك',
      wd: 'تم تسجيل طلب السحب',
      game: 'تم تسجيل طلب الشحن',
      cr: 'تم شراء كارت رصيد'
    };

    return HD('الإشعارات', BK) + `
      <div class="bd">

        <div class="cd" style="padding:2px 14px">

          ${
            transactions.map(transaction => `
              <button
                class="row"
                onclick="S.sel='${transaction.id}';go('tx')"
              >

                <span class="txi">
                  ${ic(TYI[transaction.ty])}
                </span>

                <span style="flex:1">

                  ${messages[transaction.ty] || 'عملية جديدة'}

                  <br>

                  <span class="m">
                    ${esc(transaction.d)} • ${D(transaction.at)}
                  </span>

                </span>

              </button>
            `).join('') ||
            '<div class="m" style="padding:14px 0">لا إشعارات.</div>'
          }

        </div>

      </div>
    `;
  },

  /* =======================================================
     Cards/ البطاقات
     ======================================================= */

  cards() {
    const card = myCards()[0];

    return HD('بطاقاتي') + `
      <div class="bd">

        <div class="tbs">

          <button
            class="${S.ctab === 'v' ? 'on' : ''}"
            onclick="S.ctab='v';render()"
          >
            افتراضية
          </button>

          <button
            class="${S.ctab === 'p' ? 'on' : ''}"
            onclick="S.ctab='p';render()"
          >
            فعلية
          </button>

        </div>

        ${
          S.ctab === 'p'
            ? `
              <div class="cd m">
                البطاقات الفعلية تتطلب مزود إصدار مرخّصًا وتحققًا من الهوية.
                الواجهة جاهزة للربط عند توفره.
              </div>
            `
            : card
              ? `
                <div class="cc ${card.st !== 'Active' ? 'off' : ''}">

                  <div style="
                    display:flex;
                    justify-content:space-between
                  ">
                    <b>${card.n}</b>

                    <span style="opacity:.85">
                      ${
                        {
                          Active: 'فعالة',
                          Frozen: 'مجمّدة',
                          Closed: 'مغلقة'
                        }[card.st]
                      }
                    </span>
                  </div>

                  <div>

                    <div class="no">
                      ${
                        card.show
                          ? card.no.replace(/(.{4})/g, '$1 ')
                          : '**** ' + card.no.slice(-4)
                      }
                    </div>

                    <div style="
                      direction:ltr;
                      text-align:left;
                      font-size:13px;
                      opacity:.9
                    ">
                      ${card.ex}
                      ${card.show ? ' CVV ' + card.cv : ''}
                    </div>

                  </div>

                  <div style="
                    display:flex;
                    justify-content:space-between;
                    align-items:end
                  ">

                    <span>
                      الرصيد المتاح
                      <br>

                      <b style="font-size:18px">
                        ${
                          M(
                            Math.max(
                              0,
                              Math.min(
                                card.l - card.sp,
                                me().bal
                              )
                            )
                          )
                        }
                      </b>
                    </span>

                    <span class="net">
                      <i></i>
                      <i></i>
                    </span>

                  </div>

                </div>

                <div style="display:flex;gap:10px">

                  <button
                    class="pb"
                    style="margin-top:0"
                    onclick="S.cm=S.cm==='top'?null:'top';render()"
                  >
                    شحن
                  </button>

                  <button
                    class="pb"
                    style="margin-top:0"
                    onclick="S.cm=S.cm==='mng'?null:'mng';render()"
                  >
                    إدارة
                  </button>

                </div>

                ${
                  S.cm === 'top'
                    ? `
                      <div class="lb">زيادة حد الصرف</div>

                      <input
                        class="in"
                        id="ct"
                        type="number"
                        placeholder="المبلغ"
                      >

                      <button
                        class="pb o"
                        onclick="${A('cardAct', 'top')}"
                      >
                        تأكيد الزيادة
                      </button>
                    `
                    : ''
                }

                ${
                  S.cm === 'mng'
                    ? `
                      <div class="cd"
                        style="
                          margin-top:12px;
                          display:flex;
                          gap:8px;
                          flex-wrap:wrap
                        ">

                        <button
                          class="sm"
                          onclick="${A('cardAct', 'show')}"
                        >
                          ${card.show ? 'إخفاء' : 'إظهار'} البيانات
                        </button>

                        <button
                          class="sm am"
                          onclick="${A('cardAct', 'fr')}"
                        >
                          ${card.st === 'Frozen' ? 'تفعيل' : 'تجميد'}
                        </button>

                        <button
                          class="sm rd"
                          onclick="${A('cardAct', 'cl')}"
                        >
                          إغلاق
                        </button>

                      </div>
                    `
                    : ''
                }

                <div class="m" style="margin-top:10px">
                  البطاقة تعمل داخل شبكة SplitPay فقط،
                  وتسحب من رصيد محفظتك ضمن حد الصرف.
                </div>
              `
              : `
                <div class="cd m">
                  لا توجد بطاقة بعد. حدد حد الصرف وأصدر بطاقتك الأولى.
                </div>

                <div class="lb">حد الصرف</div>

                <input
                  class="in"
                  id="cl"
                  type="number"
                  value="200000"
                >

                <button class="pb" onclick="act(newCard)">
                  إصدار بطاقة افتراضية
                </button>
              `
        }

      </div>
    `;
  },

  /* =======================================================
     Services/ الخدمات
     ======================================================= */

  services() {
    const products = PR[S.tab];
    const offset = S.tab === 'cards' ? 4 : 0;

    return HD('الخدمات') + `
      <div class="bd">

        <div class="tbs">

          <button
            class="${S.tab === 'games' ? 'on' : ''}"
            onclick="S.tab='games';render()"
          >
            شحن الألعاب
          </button>

          <button
            class="${S.tab === 'cards' ? 'on' : ''}"
            onclick="S.tab='cards';render()"
          >
            بطاقات
          </button>

        </div>

        <div class="sg big">

          ${
            products.map((product, index) =>
              tile(
                SC[index + offset],
                ABR[product[0]],
                product[0],
                `S.prod=${index};S.pk=0;go('charge')`
              )
            ).join('')
          }

        </div>

        <button class="pb o" onclick="go('orders')">
          طلباتي
        </button>

      </div>
    `;
  },

  /* =======================================================
     Product details/ تفاصيل المنتج
     ======================================================= */

  charge() {
    const product = PR[S.tab][S.prod];

    return HD('تفاصيل الشحن', BK) + `
      <div class="bd">

        <div
          class="ban"
          style="
            background:${
              {
                pubg: 'linear-gradient(120deg,#3a5a7a,#d9a441)',
                ff: 'linear-gradient(120deg,#4b2fb0,#e9742e)'
              }[product[2]] ||
              'linear-gradient(120deg,#1c6d72,#3a9f9d)'
            }
          "
        >
          ${product[0].toUpperCase()}
        </div>

        ${
          S.tab === 'games'
            ? `
              <div class="lb">
                معرّف اللاعب
                <small>Player ID</small>
              </div>

              <input
                class="in"
                id="gid"
                inputmode="numeric"
                placeholder="أدخل معرّف اللاعب"
              >
            `
            : `
              <div class="cd m" style="margin-top:12px">
                سيظهر الكود في «طلباتي» بعد إتمام الدفع.
              </div>
            `
        }

        <div class="lb">حزمة الشحن</div>

        ${
          product[3].map((option, index) => `
            <button
              class="opt ${S.pk === index ? 'on' : ''}"
              onclick="S.pk=${index};render()"
            >

              <span class="rd"></span>
              <span>${option[0]}</span>
              <span>${M(option[1])}</span>

            </button>
          `).join('')
        }

        <div class="pbs">
          <button class="pb" onclick="act(buy)">
            متابعة
          </button>
        </div>

      </div>
    `;
  },

  /* =======================================================
     Orders/   طلباتي او الطلبات 
     ======================================================= */

  orders() {
    const orders = S.orders.filter(
      order => order.u === S.me
    );

    return HD('طلباتي', BK) + `
      <div class="bd">

        ${
          orders.map(order => `
            <div class="cd">

              <div class="row"
                style="border:0;padding:0"
              >
                <b>${order.n}</b>
                <b>${M(order.a)}</b>
              </div>

              <div class="m">
                ${order.ref} • ${D(order.at)}
              </div>

              <div class="ms">

                <div class="it">
                  <div class="dot2 ok">
                    ${ic('chk')}
                  </div>
                  تم الإنشاء
                </div>

                <div class="it">
                  <div class="dot2 ${order.st > 0 ? 'ok' : ''}">
                    ${order.st > 0 ? ic('chk') : ''}
                  </div>
                  قيد التنفيذ
                </div>

                <div class="it">
                  <div class="dot2 ${order.st > 1 ? 'ok' : ''}">
                    ${order.st > 1 ? ic('chk') : ''}
                  </div>
                  تم التسليم
                </div>

              </div>

            </div>
          `).join('') ||
          '<div class="m">لا طلبات بعد.</div>'
        }

        ${VL()}

      </div>
    `;
  },

  /* =======================================================
     Settings/ الإعدادات
     ======================================================= */

  settings() {
    const user = me();
    const theme = S.theme;

    const switchRow = (key, label, description) => `
      <div class="row">

        <span>
          ${label}
          <br>
          <span class="m">${description}</span>
        </span>

        <button
          class="sw ${user[key] ? 'on' : ''}"
          role="switch"
          aria-checked="${!!user[key]}"
          aria-label="${label}"
          onclick="${A('togg', key)}"
        ></button>

      </div>
    `;

    return HD('الإعدادات') + `
      <div class="bd">

        <button
          class="cd"
          style="
            display:flex;
            width:100%;
            align-items:center;
            gap:12px;
            text-align:right;
            color:inherit
          "
          onclick="go('profileEdit')"
        >

          <div
            class="av"
            style="width:52px;height:52px;font-size:22px"
          >
            ${esc(user.n[0])}
          </div>

          <span style="flex:1">
            <b>${esc(user.n)}</b>
            <br>
            <span class="m">${esc(user.e)}</span>
          </span>

          ${ic('chev')}

        </button>

        <div class="sec">المظهر</div>

        <div class="cd">

          <div class="seg">

            ${
              [
                ['auto', 'تلقائي'],
                ['light', 'فاتح'],
                ['dark', 'داكن']
              ].map(item => `
                <button
                  class="${theme === item[0] ? 'on' : ''}"
                  onclick="setTheme('${item[0]}')"
                >
                  ${item[1]}
                </button>
              `).join('')
            }

          </div>

          <div class="m" style="margin-top:8px;font-size:12px">
            الوضع التلقائي يتبع إعداد هاتفك.
          </div>

        </div>

        <div class="sec">الأمان</div>

        <div class="cd" style="padding:2px 14px">

          ${switchRow(
            'pinOn',
            'طلب رمز PIN',
            'عند التحويل والسحب والشراء وإظهار البطاقة'
          )}

          <button class="row" onclick="go('pinChange')">
            <span>تغيير رمز PIN</span>
            ${ic('chev')}
          </button>

        </div>

        <div class="sec">الإشعارات</div>

        <div class="cd" style="padding:2px 14px">

          ${switchRow(
            'nt',
            'إشعارات المعاملات',
            'تنبيه عند كل عملية'
          )}

          ${switchRow(
            'promo',
            'العروض والتحديثات',
            'رسائل ترويجية'
          )}

        </div>

        <div class="sec">الحدود والرسوم</div>

        <div class="cd">

          ${
            [
              ['حد التحويل والسحب اليومي', M(DAILY)],
              ['الحد الأدنى للعملية', M(MIN)],
              ['رسوم التحويل بين المستخدمين', 'مجانًا'],
              ['رسوم الإيداع', 'مجانًا'],
              ['رسوم السحب البنكي', '1.5% (حد أدنى 500)']
            ].map(row => `
              <div class="row">
                <span class="m">${row[0]}</span>
                <b>${row[1]}</b>
              </div>
            `).join('')
          }

        </div>

        <div class="sec">عام</div>

        <div class="cd">

          ${
            [
              ['العملة', 'الدينار العراقي (د.ع)'],
              ['اللغة', 'العربية'],
              ['الإصدار', '1.0.0']
            ].map(row => `
              <div class="row">
                <span class="m">${row[0]}</span>
                <b>${row[1]}</b>
              </div>
            `).join('')
          }

        </div>

        <button
          class="pb rd"
          onclick="logout()"
        >
          تسجيل الخروج
        </button>

      </div>
    `;
  },

  /* =======================================================
     Profile editing/ تحرير الملف الشخصي
     ======================================================= */

  passwordReset() {
    return HD('تعيين كلمة مرور جديدة') + `
      <div class="bd">
        <div class="cd m">استخدم كلمة مرور جديدة لا تقل عن 8 أحرف.</div>
        <form onsubmit="event.preventDefault();updatePassword()">
          <label class="lb" for="newPassword">كلمة المرور الجديدة</label>
          <input class="in" id="newPassword" type="password" autocomplete="new-password" minlength="8" required>
          <label class="lb" for="confirmPassword">تأكيد كلمة المرور</label>
          <input class="in" id="confirmPassword" type="password" autocomplete="new-password" minlength="8" required>
          <button class="pb" id="update-password-submit" type="submit">حفظ كلمة المرور</button>
        </form>
      </div>
    `;
  },

  profileEdit() {
    const user = me();

    return HD('الملف الشخصي', BK) + `
      <div class="bd">

        <div class="lb">الاسم</div>

        <input
          class="in"
          id="pn"
          value="${esc(user.n)}"
        >

        <div class="lb">رقم الهاتف</div>

        <input
          class="in"
          id="pph"
          dir="ltr"
          value="${esc(user.ph)}"
        >

        <div class="lb">البريد الإلكتروني</div>

        <input
          class="in"
          disabled
          value="${esc(user.e)}"
          dir="ltr"
        >

        <button class="pb" onclick="act(saveProfile)">
          حفظ التغييرات
        </button>

      </div>
    `;
  },

  /* =======================================================
     PIN change/ تغيير رمز PIN
     ======================================================= */

  pinChange() {
    return HD('تغيير رمز PIN', BK) + `
      <div class="bd">

        <div class="lb">الرمز الحالي</div>

        <input
          class="in"
          id="o1"
          type="password"
          inputmode="numeric"
          maxlength="4"
        >

        <div class="lb">الرمز الجديد</div>

        <input
          class="in"
          id="n1"
          type="password"
          inputmode="numeric"
          maxlength="4"
        >

        <div class="lb">تأكيد الرمز الجديد</div>

        <input
          class="in"
          id="n2"
          type="password"
          inputmode="numeric"
          maxlength="4"
        >

        <button class="pb" onclick="act(chPin)">
          حفظ
        </button>

      </div>
    `;
  }

};

/* =========================================================
   Main navigation/ التنقل الرئيسي
   ========================================================= */

const TABS = [
  ['home', 'home', 'الرئيسية'],
  ['escrow', 'shield', 'الوساطة المالية'],
  ['send', 'send', 'تحويل', 1],
  ['cards', 'card', 'البطاقات'],
  ['settings', 'gear', 'الإعدادات']
];

const OWN = {
  wallet: 'home',
  deposit: 'home',
  withdraw: 'home',
  review: 'home',
  tx: 'home',
  notif: 'home',
  passwordReset: 'home',
  services: 'home',
  charge: 'home',
  orders: 'home',
  credit: 'home',
  voucher: 'home',
  saleNew: 'escrow',
  scan: 'escrow',
  eo: 'escrow',
  profileEdit: 'settings',
  pinChange: 'settings'
};

/* =========================================================
   Login and registration interface/ واجهة تسجيل الدخول والتسجيل
   ========================================================= */

function authUI() {
  const isLogin = S.pg === 'login';
  const isPasswordReset = S.pg === 'passwordReset';

  return `
    <div class="auth">

      <div style="
        text-align:center;
        font-size:34px;
        font-weight:800;
        direction:ltr
      ">
        SplitPay
      </div>

      <div class="m" style="text-align:center">
        سهولة - سرعة - أمان
      </div>

      <div
        class="m"
        style="
          text-align:center;
          font-size:11px;
          margin-top:8px
        "
      >
        نسخة تجريبية — لا تنفّذ تحويلات أو مدفوعات حقيقية
      </div>

      <h2>${isLogin ? 'تسجيل الدخول' : isPasswordReset ? 'استعادة كلمة المرور' : 'إنشاء حساب جديد'}</h2>

      ${
        isPasswordReset
          ? `
            <div class="cd m" style="text-align:center">
              افتح رابط إعادة التعيين الذي وصلك عبر البريد على رابط الموقع نفسه، ثم أدخل كلمة المرور الجديدة.
            </div>
            <button class="lnk" onclick="S.pg='login';render()">العودة لتسجيل الدخول</button>
          `
          : isLogin
          ? `
            <form onsubmit="event.preventDefault();login()">
              <label class="lb" for="li">البريد الإلكتروني</label>
              <input class="in" id="li" type="email" autocomplete="email" inputmode="email" placeholder="name@example.com" required>
              <label class="lb" for="lp">كلمة المرور</label>
              <input class="in" id="lp" type="password" autocomplete="current-password" placeholder="كلمة المرور" required>
              <button class="pb" id="login-submit" type="submit">دخول</button>
              <button class="lnk" id="reset-submit" type="button" onclick="resetPassword()">نسيت كلمة المرور؟</button>
            </form>

            <p style="text-align:center" class="m">
              سجّل الدخول باستخدام حسابك المسجل.

              <button
                class="lnk"
                onclick="S.pg='register';render()"
              >
                حساب جديد
              </button>
            </p>
          `
          : `
            <form onsubmit="event.preventDefault();reg()">
              <label class="lb" for="rn">الاسم الكامل</label>
              <input class="in" id="rn" autocomplete="name" required>
              <label class="lb" for="re">البريد الإلكتروني</label>
              <input class="in" id="re" type="email" dir="ltr" autocomplete="email" inputmode="email" required>
              <label class="lb" for="rph">رقم الهاتف</label>
              <input class="in" id="rph" type="tel" dir="ltr" autocomplete="tel" required>
              <label class="lb" for="rp">كلمة المرور</label>
              <input class="in" id="rp" type="password" autocomplete="new-password" minlength="6" required>
              <label class="lb" for="rpn">رمز PIN للعمليات <small>4 أرقام</small></label>
              <input class="in" id="rpn" type="password" inputmode="numeric" maxlength="4" autocomplete="off" required>
              <button class="pb" id="register-submit" type="submit">إنشاء الحساب</button>
            </form>

            <p style="text-align:center" class="m">
              لديك حساب؟

              <button
                class="lnk"
                onclick="S.pg='login';render()"
              >
                دخول
              </button>
            </p>
          `
      }

    </div>
  `;
}

/* =========================================================
   Application renderer/ عارض التطبيق
   ========================================================= */

let LP = '';

function render() {
  const activeElementId = document.activeElement?.id;
  const savedValues = {};

  document
    .querySelectorAll('#root input[id], #root textarea[id]')
    .forEach(element => {
      savedValues[element.id] = element.value;
    });

  const rootElement = $('root');

  if (!S.me) {
    rootElement.innerHTML = authUI();
    return;
  }

  const currentTab = OWN[S.pg] || S.pg;

  rootElement.innerHTML = `
    <div class="ph">
      ${PG[S.pg]()}
    </div>

    <nav class="nv" aria-label="التنقل">

      ${
        TABS.map(tab => {
          if (tab[3]) {
            return `
              <button
                class="fab"
                onclick="root('${tab[0]}')"
                aria-label="${tab[2]}"
              >
                <i>${ic(tab[1])}</i>
                ${tab[2]}
              </button>
            `;
          }

          return `
            <button
              class="${currentTab === tab[0] ? 'on' : ''}"
              onclick="root('${tab[0]}')"
            >
              ${ic(tab[1])}
              ${tab[2]}
            </button>
          `;
        }).join('')
      }

    </nav>
  `;

  if (LP !== S.pg) {
    rootElement.firstElementChild?.classList.add('enter');
  }

  if (LP === S.pg) {
    for (const id in savedValues) {
      const element = $(id);

      if (
        element &&
        savedValues[id] !== '' &&
        !element.readOnly &&
        id !== 'rpin'
      ) {
        element.value = savedValues[id];
      }
    }
  }

  LP = S.pg;

  if (S.pg === 'withdraw') {
    fe();
  }

  if (
    activeElementId &&
    $(activeElementId) &&
    /INPUT|TEXTAREA/.test($(activeElementId).tagName)
  ) {
    $(activeElementId).focus();
  }
}

/* =========================================================
   Start application/ بدء التطبيق
   ========================================================= */

restoreSupabaseSession();
