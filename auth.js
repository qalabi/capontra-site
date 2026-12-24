/* كابنترا — حسابات حقيقية.
   تسجيل ودخول بالبريد وكلمة السر على نفس مشروع قاعدة البيانات، ونوعان: صاحب مشروع ومستثمر.
   صاحب المشروع يعمل ملف مشروعه، والمستثمر يشوف الملفات ويبعت طلب تواصل.
   المنصة تعريف وتواصل: مفيش أرقام مالية ولا وعود بعائد ولا أموال بتعدي من هنا. */
(function () {
  'use strict';
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
  var SK = 'capontra.session';
  /* الوضع التجريبي: جلسة وهمية محلية، قراءة بس، ومفيش أي طلب بيوصل للخادم */
  var DK = 'capontra.demo';
  function isDemo() { try { return localStorage.getItem(DK) === '1'; } catch (e) { return false; } }
  function setDemo(on) { try { on ? localStorage.setItem(DK, '1') : localStorage.removeItem(DK); } catch (e) {} }

  var LANG = (function () {
    try {
      var q = /[?&]lang=([a-z]{2})/.exec(location.search);
      if (q) return q[1] === 'en' ? 'en' : 'ar';
      return localStorage.getItem('capontra-lang') === 'en' ? 'en' : 'ar';
    } catch (e) { return 'ar'; }
  })();
  function T(ar, en) { return LANG === 'en' ? en : ar; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var SECTORS = [
    { v: 'tech', ar: 'تقنية وبرمجيات', en: 'Technology' },
    { v: 'health', ar: 'صحة', en: 'Health' },
    { v: 'education', ar: 'تعليم', en: 'Education' },
    { v: 'agriculture', ar: 'زراعة وغذاء', en: 'Agriculture & food' },
    { v: 'logistics', ar: 'لوجستيات ونقل', en: 'Logistics' },
    { v: 'retail', ar: 'تجارة إلكترونية وتجزئة', en: 'Retail & e-commerce' },
    { v: 'manufacturing', ar: 'تصنيع', en: 'Manufacturing' },
    { v: 'energy', ar: 'طاقة', en: 'Energy' },
    { v: 'finance', ar: 'خدمات مالية', en: 'Financial services' },
    { v: 'realestate', ar: 'عقار', en: 'Real estate' },
    { v: 'tourism', ar: 'سياحة وضيافة', en: 'Tourism & hospitality' },
    { v: 'media', ar: 'إعلام ومحتوى', en: 'Media & content' },
    { v: 'other', ar: 'قطاع آخر', en: 'Other' }
  ];
  var STAGES = [
    { v: 'idea', ar: 'فكرة', en: 'Idea' },
    { v: 'prototype', ar: 'نموذج أولي', en: 'Prototype' },
    { v: 'operating', ar: 'شغّال وعندي عملاء', en: 'Operating with customers' },
    { v: 'growing', ar: 'بتوسّع', en: 'Growing' }
  ];
  function label(list, v) {
    var hit = list.filter(function (x) { return x.v === v; })[0];
    return hit ? (LANG === 'en' ? hit.en : hit.ar) : v;
  }

  var s = read();
  var me = null;          /* صف البروفايل */
  var projects = null;    /* المشاريع المنشورة */
  var inbox = null;       /* طلبات وصلت لصاحب المشروع */
  var sent = null;        /* طلبات بعتها المستثمر */
  var busy = false, msg = '', msgBad = false, note = '';
  var mode = 'in';        /* in | up */
  var form = { email: '', pass: '', name: '', type: 'founder', country: '', bio: '' };
  var draft = { id: '', name: '', sector: 'tech', country: '', stage: 'idea', summary: '', seeking: '' };
  var editing = false;
  var reqFor = '', reqMsg = '';

  /* ---------- الجلسة ---------- */
  function read() {
    if (isDemo()) return { demo: true, at: 'demo', rt: '', exp: 9999999999, uid: 'demo-user', email: '' };
    try { return JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) { return null; }
  }
  function save(v) {
    s = v;
    try { if (v) localStorage.setItem(SK, JSON.stringify(v)); else localStorage.removeItem(SK); } catch (e) {}
  }
  function authReq(path, body) {
    return fetch(SB + '/auth/v1/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error(j.msg || j.error_description || j.message || ('HTTP ' + r.status));
        return j;
      });
    });
  }
  function adopt(j, email) {
    if (!j || !j.access_token) throw new Error(T('الحساب اتعمل، بس محتاج تأكيد البريد الأول.', 'Account created, but the email needs confirming first.'));
    save({
      at: j.access_token, rt: j.refresh_token,
      exp: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      uid: (j.user && j.user.id) || '', email: (j.user && j.user.email) || email || ''
    });
  }

  /* ---------- فصل الحساب: كابنترا وباقي المواقع حسابهم مشترك، ومدار لوحده ---------- */
  function appGate() {
    var uid = s && s.uid, tok = s && s.at;
    if (!uid || !tok) return Promise.reject(new Error(T('تعذّر التحقق من الحساب.', 'Could not check the account.')));
    var H = { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
    return fetch(SB + '/rest/v1/app_accounts?select=app&user_id=eq.' + uid, { headers: H })
      .then(function (r) {
        return r.json().then(function (rows) {
          if (!r.ok) throw new Error(T('تعذّر التحقق من الحساب.', 'Could not check the account.'));
          rows = rows || [];
          if (rows.length && rows[0].app !== 'sites') {
            save(null);
            throw new Error(T('الحساب ده حساب مدار، مش حساب كابنترا. اعمل حساب جديد هنا أو ادخل بحساب كابنترا.', 'This is a Madar account, not a Capontra account. Create an account here or sign in with a Capontra account.'));
          }
          if (!rows.length) {
            return fetch(SB + '/rest/v1/app_accounts', { method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates' }, H), body: JSON.stringify([{ user_id: uid, app: 'sites' }]) })
              .then(function (r2) { if (!r2.ok) throw new Error(T('تعذّر تسجيل الحساب.', 'Could not register the account.')); });
          }
        });
      });
  }

  function fresh() {
    if (s && s.demo) return Promise.resolve();
    if (!s) return Promise.reject(new Error(T('مش مسجل دخول', 'Not signed in')));
    if (s.exp && s.exp - Math.floor(Date.now() / 1000) > 90) return Promise.resolve();
    return authReq('token?grant_type=refresh_token', { refresh_token: s.rt })
      .then(function (j) { adopt(j, s.email); })
      .catch(function (e) { save(null); throw e; });
  }
  var DEMO_ME = {
    id: 'demo-user', account_type: 'investor',
    display_name: T('حساب تجريبي', 'Demo account'), country: '',
    bio: T('حساب للعرض بس. البيانات وهمية، ومفيش حفظ ولا إرسال.', 'A preview account only. The data is invented, and nothing saves or sends.')
  };
  var DEMO_PROJECTS = [
    { id: 'demo-p1', owner_id: 'demo-a', owner_name: T('مشروع تجريبي أ', 'Demo project A'), name: T('مشروع تجريبي أ', 'Demo project A'), sector: 'tech', country: '', stage: 'idea', summary: T('ملف تجريبي للعرض: مشروع في مرحلة الفكرة بيدور على شريك تقني. كل الأسماء والأرقام هنا وهمية.', 'A preview profile: an idea-stage project looking for a technical partner. Every name and figure here is invented.'), seeking: T('شريك تقني', 'A technical partner'), updated_at: '2026-12-24' },
    { id: 'demo-p2', owner_id: 'demo-b', owner_name: T('مشروع تجريبي ب', 'Demo project B'), name: T('مشروع تجريبي ب', 'Demo project B'), sector: 'trade', country: '', stage: 'growth', summary: T('ملف تجريبي للعرض: نشاط قايم وبيعمل توسّع، بيدور على خبرة في التوزيع. البيانات وهمية.', 'A preview profile: an operating business expanding, looking for distribution expertise. The data is invented.'), seeking: T('خبرة في التوزيع', 'Distribution expertise'), updated_at: '2026-12-24' }
  ];
  function demoApi(path, opt) {
    if ((opt.method || 'GET').toUpperCase() !== 'GET') {
      return Promise.reject(new Error(T('الوضع التجريبي للقراءة بس: مفيش إرسال ولا حفظ ولا تعديل.', 'Demo mode is read-only: nothing sends, saves or edits.')));
    }
    if (path.indexOf('capontra_profiles') === 0) return Promise.resolve([DEMO_ME]);
    if (path.indexOf('capontra_projects') === 0) return Promise.resolve(DEMO_PROJECTS);
    return Promise.resolve([]);
  }
  function api(path, opt) {
    opt = opt || {};
    if (s && s.demo) return demoApi(path, opt);
    return fresh().then(function () {
      return fetch(SB + '/rest/v1/' + path, {
        method: opt.method || 'GET',
        headers: {
          'Content-Type': 'application/json', apikey: KEY,
          Authorization: 'Bearer ' + s.at, Prefer: opt.prefer || ''
        },
        body: opt.body
      }).then(function (r) {
        if (!r.ok) {
          return r.text().then(function (x) {
            var e = new Error(x || ('HTTP ' + r.status)); e.status = r.status; throw e;
          });
        }
        if (r.status === 204) return null;
        return r.text().then(function (x) { return x ? JSON.parse(x) : null; });
      });
    });
  }

  /* ---------- تحميل البيانات ---------- */
  function loadProfile() {
    if (!s) return Promise.resolve(null);
    return api('capontra_profiles?select=*&id=eq.' + encodeURIComponent(s.uid)).then(function (rows) {
      me = (rows && rows[0]) || null;
      return me;
    });
  }
  function loadProjects() {
    if (!s) return Promise.resolve([]);
    return api('capontra_projects?select=id,owner_id,owner_name,name,sector,country,stage,summary,seeking,created_at&published=is.true&order=created_at.desc&limit=60')
      .then(function (rows) { projects = rows || []; return projects; });
  }
  function loadInbox() {
    if (!s || !me || me.account_type !== 'founder') return Promise.resolve([]);
    return api('capontra_requests?select=id,project_id,investor_name,message,status,created_at&order=created_at.desc&limit=60')
      .then(function (rows) { inbox = rows || []; return inbox; });
  }
  function loadSent() {
    if (!s || !me || me.account_type !== 'investor') return Promise.resolve([]);
    return api('capontra_requests?select=id,project_id,investor_name,message,status,created_at&order=created_at.desc&limit=60')
      .then(function (rows) { sent = rows || []; return sent; });
  }
  function loadAll() {
    return loadProfile().then(function () {
      if (!me) return null;
      return Promise.all([loadProjects(), loadInbox(), loadSent()]);
    }).catch(function (e) {
      note = e.message || '';
    });
  }

  /* ---------- تسجيل ودخول ---------- */
  function doSignIn() {
    var email = (form.email || '').trim(), pass = form.pass || '';
    if (!email || !pass) { msg = T('اكتب البريد وكلمة السر', 'Enter the email and password'); msgBad = true; return; }
    busy = true; msg = T('بيدخل…', 'Signing in…'); msgBad = false; rerender();
    authReq('token?grant_type=password', { email: email, password: pass })
      .then(function (j) { adopt(j, email); return appGate().then(function () { return loadAll(); }); })
      .then(function () {
        busy = false;
        if (!me) {
          /* حساب من غير صف بروفايل: نكمله بأقل بيانات */
          return createProfile('investor').then(function () { return loadAll(); });
        }
        msg = ''; form.pass = '';
        rerender();
      })
      .catch(function (e) {
        busy = false;
        msg = /invalid|credentials/i.test(e.message) ? T('البريد أو كلمة السر غلط', 'Wrong email or password') : e.message;
        msgBad = true; rerender();
      });
  }

  function createProfile(type) {
    var row = {
      id: s.uid,
      account_type: type || form.type || 'investor',
      display_name: (form.name || '').trim() || (s.email || '').split('@')[0],
      country: (form.country || '').trim(),
      bio: (form.bio || '').trim()
    };
    return api('capontra_profiles', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=representation',
      body: JSON.stringify([row])
    }).then(function (rows) { me = (rows && rows[0]) || row; return me; });
  }

  function doSignUp() {
    var email = (form.email || '').trim(), pass = form.pass || '', name = (form.name || '').trim();
    if (!email || pass.length < 6) { msg = T('اكتب بريد وكلمة سر ٦ حروف على الأقل', 'Enter an email and a password of 6 characters or more'); msgBad = true; return; }
    if (name.length < 2) { msg = T('اكتب اسمك أو اسم المشروع', 'Enter your name or the project name'); msgBad = true; return; }
    busy = true; msg = T('بيعمل الحساب…', 'Creating the account…'); msgBad = false; rerender();
    authReq('signup', { email: email, password: pass })
      .then(function (j) { adopt(j, email); return appGate().then(function () { return createProfile(form.type); }); })
      .then(function () { return loadAll(); })
      .then(function () {
        busy = false; msg = ''; form.pass = '';
        note = T('الحساب جاهز. حدد نوع حسابك وكمّل ملفك.', 'Your account is ready. Finish your profile below.');
        rerender();
      })
      .catch(function (e) {
        busy = false;
        msg = /already|registered|exists/i.test(e.message) ? T('البريد ده معمول بيه حساب قبل كده. جرّب الدخول.', 'That email already has an account. Try signing in.') : e.message;
        msgBad = true; rerender();
      });
  }

  function doOut() {
    if (s && s.demo) { setDemo(false); location.reload(); return; }
    if (s) { try { authReq('logout', {}).catch(function () {}); } catch (e) {} }
    save(null); me = null; projects = null; inbox = null; sent = null;
    form = { email: '', pass: '', name: '', type: 'founder', country: '', bio: '' };
    msg = ''; note = ''; editing = false; draft = { id: '', name: '', sector: 'tech', country: '', stage: 'idea', summary: '', seeking: '' };
    rerender();
  }

  /* ---------- ملف المشروع ---------- */
  function startEdit(row) {
    editing = true;
    draft = row ? {
      id: row.id, name: row.name || '', sector: row.sector || 'tech', country: row.country || '',
      stage: row.stage || 'idea', summary: row.summary || '', seeking: row.seeking || ''
    } : { id: '', name: '', sector: 'tech', country: '', stage: 'idea', summary: '', seeking: '' };
    rerender();
  }
  function saveProject() {
    if (!me || me.account_type !== 'founder') { msg = T('ملف المشروع لصاحب المشروع بس.', 'Project profiles are for founder accounts.'); msgBad = true; return; }
    if (draft.name.trim().length < 2 || draft.summary.trim().length < 20 || draft.seeking.trim().length < 10) {
      msg = T('كمّل اسم المشروع، وملخص ٢٠ حرف على الأقل، واللي بتدور عليه.', 'Add the project name, a summary of at least 20 characters, and what you are looking for.');
      msgBad = true; rerender(); return;
    }
    busy = true; msg = T('بيتحفظ…', 'Saving…'); msgBad = false; rerender();
    var row = {
      owner_id: s.uid,
      owner_name: me.display_name || (s.email || '').split('@')[0],
      name: draft.name.trim(), sector: draft.sector, country: draft.country.trim(),
      stage: draft.stage, summary: draft.summary.trim(), seeking: draft.seeking.trim(),
      updated_at: new Date().toISOString()
    };
    var p;
    if (draft.id) {
      p = api('capontra_projects?id=eq.' + encodeURIComponent(draft.id), {
        method: 'PATCH', prefer: 'return=representation', body: JSON.stringify(row)
      });
    } else {
      p = api('capontra_projects', {
        method: 'POST', prefer: 'return=representation', body: JSON.stringify([row])
      });
    }
    p.then(function () {
      busy = false; editing = false; msg = T('اتحفظ ملف المشروع.', 'Project profile saved.'); msgBad = false;
      return loadProjects();
    }).then(rerender).catch(function (e) {
      busy = false; msg = e.message; msgBad = true; rerender();
    });
  }
  function deleteProject(id) {
    api('capontra_projects?id=eq.' + encodeURIComponent(id), { method: 'DELETE' })
      .then(function () { editing = false; msg = T('اتشال ملف المشروع.', 'Project profile removed.'); msgBad = false; return loadProjects(); })
      .then(rerender).catch(function (e) { msg = e.message; msgBad = true; rerender(); });
  }

  /* ---------- طلب تواصل ---------- */
  function openRequest(id) { reqFor = id; reqMsg = ''; rerender(); }
  function sendRequest() {
    if (!me) { msg = T('سجّل دخول الأول', 'Sign in first'); msgBad = true; rerender(); return; }
    if (me.account_type !== 'investor') { msg = T('طلب التواصل بيتعمل من حساب مستثمر.', 'Contact requests are sent from investor accounts.'); msgBad = true; rerender(); return; }
    if (reqMsg.trim().length < 10) { msg = T('اكتب رسالة قصيرة (١٠ حروف على الأقل).', 'Write a short message (at least 10 characters).'); msgBad = true; rerender(); return; }
    busy = true; msg = T('بيتبعت…', 'Sending…'); msgBad = false; rerender();
    api('capontra_requests', {
      method: 'POST', prefer: 'return=representation',
      body: JSON.stringify([{
        project_id: reqFor, investor_id: s.uid,
        investor_name: me.display_name || (s.email || '').split('@')[0],
        message: reqMsg.trim()
      }])
    }).then(function () {
      busy = false; reqFor = ''; reqMsg = '';
      msg = T('اتبعت طلب التواصل. صاحب المشروع هو اللي يرد.', 'Contact request sent. The founder replies.'); msgBad = false;
      return loadSent();
    }).then(rerender).catch(function (e) {
      busy = false; msg = e.message; msgBad = true; rerender();
    });
  }

  /* ---------- الواجهة ---------- */
  function rerender() {
    try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) {
      try { window.dispatchEvent(new Event('hashchange')); } catch (e2) {}
    }
  }

  function acct() {
    if (!s || !me) {
      return '<span class="av sm" aria-hidden="true">' + (LANG === 'en' ? 'G' : 'ز') + '</span>'
        + '<span><b>' + T('زائر', 'Visitor') + '</b></span>'
        + '<a class="link" href="#/register">' + T('دخول / حساب جديد', 'Sign in / Sign up') + '</a>'
        + '<button type="button" class="link" data-a="ca-demo">' + T('جرّب من غير تسجيل', 'Try without signing up') + '</button>';
    }
    var role = me.account_type === 'founder' ? T('صاحب مشروع', 'Founder') : T('مستثمر', 'Investor');
    return '<span class="av sm" aria-hidden="true">' + esc((me.display_name || '?').trim().charAt(0)) + '</span>'
      + '<span><b>' + esc(me.display_name || '') + '</b> · ' + role + '</span>'
      + '<button type="button" class="link" data-a="ca-account">' + T('حسابي', 'My account') + '</button>'
      + '<button type="button" class="link" data-a="ca-out">' + T('خروج', 'Sign out') + '</button>';
  }

  function msgHtml() {
    if (!msg) return '';
    return '<div class="callout' + (msgBad ? ' warn' : '') + '"><b>' + esc(msg) + '</b></div>';
  }

  function authForm() {
    var tabs = '<div class="chips">'
      + '<button type="button" class="' + (mode === 'in' ? 'sel' : '') + '" data-a="ca-mode" data-arg="in">' + T('دخول', 'Sign in') + '</button>'
      + '<button type="button" class="' + (mode === 'up' ? 'sel' : '') + '" data-a="ca-mode" data-arg="up">' + T('حساب جديد', 'Create account') + '</button>'
      + '</div>';
    var body = tabs
      + (mode === 'up'
        ? '<label class="field"><span class="label">' + T('الاسم أو اسم المشروع', 'Your name or project name') + '</span><input type="text" data-ca="name" value="' + esc(form.name) + '" autocomplete="name"></label>'
          + '<div class="label">' + T('نوع الحساب', 'Account type') + '</div>'
          + '<div class="chips">'
          + '<button type="button" class="' + (form.type === 'founder' ? 'sel' : '') + '" data-a="ca-type" data-arg="founder">' + T('صاحب مشروع / مؤسس', 'Founder') + '</button>'
          + '<button type="button" class="' + (form.type === 'investor' ? 'sel' : '') + '" data-a="ca-type" data-arg="investor">' + T('مستثمر', 'Investor') + '</button>'
          + '</div>'
        : '')
      + '<label class="field"><span class="label">' + T('البريد', 'Email') + '</span><input type="email" dir="ltr" data-ca="email" value="' + esc(form.email) + '" autocomplete="email"></label>'
      + '<label class="field"><span class="label">' + T('كلمة السر (٦ حروف على الأقل)', 'Password (6 characters or more)') + '</span><input type="password" dir="ltr" data-ca="pass" value="" autocomplete="' + (mode === 'up' ? 'new-password' : 'current-password') + '"></label>'
      + (mode === 'up'
        ? '<label class="field"><span class="label">' + T('الدولة (اختياري)', 'Country (optional)') + '</span><input type="text" data-ca="country" value="' + esc(form.country) + '"></label>'
        : '')
      + '<div class="row">'
      + (mode === 'up'
        ? '<button type="button" class="primary" data-a="ca-up"' + (busy ? ' disabled' : '') + '>' + T('أنشئ الحساب', 'Create account') + '</button>'
        : '<button type="button" class="primary" data-a="ca-in"' + (busy ? ' disabled' : '') + '>' + T('دخول', 'Sign in') + '</button>')
      + '</div>'
      + msgHtml();
    return '<section><div><div class="label">' + T('الحساب', 'Account') + '</div><h2>'
      + (mode === 'up' ? T('حساب جديد', 'Create an account') : T('دخول بحسابك', 'Sign in to your account'))
      + '</h2></div>'
      + '<p class="muted">' + T('بريد وكلمة سر. نوع الحساب يتحدد مرة واحدة: صاحب مشروع يعمل ملف مشروعه، ومستثمر يشوف الملفات ويبعت طلب تواصل.', 'Email and password. You pick one account type: a founder creates a project profile, an investor reads profiles and sends a contact request.') + '</p>'
      + '<div class="panel">' + body + '</div>'
      + '<div class="row"><button type="button" class="link" data-a="ca-demo">' + T('جرّب من غير تسجيل', 'Try it without signing up') + '</button></div>'
      + '<div class="callout warn"><b>' + T('المنصة تعريف وتواصل فقط', 'Introduction and contact only') + '</b>'
      + T('مفيش أرقام مالية ولا وعود بعائد، ومفيش أموال بتعدي من المنصة. أي اتفاق أو تحويل يتم بين الطرفين خارجها.', 'No financial figures, no return promises, and no money passes through the platform. Any agreement or transfer happens between the two sides outside it.') + '</div>'
      + '</section>';
  }

  function projectForm() {
    var body = '<label class="field"><span class="label">' + T('اسم المشروع', 'Project name') + '</span><input type="text" data-ca="p.name" value="' + esc(draft.name) + '"></label>'
      + '<div class="label">' + T('القطاع', 'Sector') + '</div><div class="chips">'
      + SECTORS.map(function (x) {
        return '<button type="button" class="' + (draft.sector === x.v ? 'sel' : '') + '" data-a="ca-sector" data-arg="' + x.v + '">' + (LANG === 'en' ? x.en : x.ar) + '</button>';
      }).join('') + '</div>'
      + '<div class="label">' + T('المرحلة', 'Stage') + '</div><div class="chips">'
      + STAGES.map(function (x) {
        return '<button type="button" class="' + (draft.stage === x.v ? 'sel' : '') + '" data-a="ca-stage" data-arg="' + x.v + '">' + (LANG === 'en' ? x.en : x.ar) + '</button>';
      }).join('') + '</div>'
      + '<label class="field"><span class="label">' + T('الدولة أو السوق', 'Country or market') + '</span><input type="text" data-ca="p.country" value="' + esc(draft.country) + '"></label>'
      + '<label class="field"><span class="label">' + T('ملخص المشروع (٢٠ حرف على الأقل، من غير أرقام مالية)', 'Project summary (20 characters or more, no financial figures)') + '</span><textarea rows="4" data-ca="p.summary">' + esc(draft.summary) + '</textarea></label>'
      + '<label class="field"><span class="label">' + T('اللي بتدور عليه (شريك، خبرة، عميل أول، مستشار)', 'What you are looking for (partner, expertise, first customer, adviser)') + '</span><textarea rows="3" data-ca="p.seeking">' + esc(draft.seeking) + '</textarea></label>'
      + '<div class="row"><button type="button" class="primary" data-a="ca-save"' + (busy ? ' disabled' : '') + '>' + T('احفظ الملف', 'Save profile') + '</button>'
      + '<button type="button" data-a="ca-cancel">' + T('إلغاء', 'Cancel') + '</button></div>'
      + msgHtml();
    return '<div class="panel"><h3>' + (draft.id ? T('تعديل ملف المشروع', 'Edit project profile') : T('ملف مشروع جديد', 'New project profile')) + '</h3>' + body + '</div>';
  }

  function dashboard() {
    if (!s) return authForm();
    if (!me) return '<section><p class="muted">' + T('بنقرأ حسابك…', 'Reading your account…') + '</p></section>';
    var out = '<section><div><div class="label">' + T('حسابي', 'My account') + '</div><h2>'
      + esc(me.display_name || '') + '</h2></div>'
      + '<div class="facts"><div><span>' + T('النوع', 'Type') + '</span><span>' + (me.account_type === 'founder' ? T('صاحب مشروع', 'Founder') : T('مستثمر', 'Investor')) + '</span></div>'
      + '<div><span>' + T('البريد', 'Email') + '</span><span dir="ltr">' + esc(s.email || '') + '</span></div>'
      + (me.country ? '<div><span>' + T('الدولة', 'Country') + '</span><span>' + esc(me.country) + '</span></div>' : '')
      + '</div>' + msgHtml() + '</section>';

    if (me.account_type === 'founder') {
      var mine = (projects || []).filter(function (p) { return p.owner_id === s.uid; });
      out += '<section><div><div class="label">' + T('مشروعي', 'My project') + '</div><h2>' + T('ملف المشروع', 'Project profile') + '</h2></div>';
      if (editing) out += projectForm();
      else if (!mine.length) {
        out += '<p class="muted">' + T('مفيش ملف مشروع لسه. الملف هو اللي المستثمرين بيشوفوه.', 'No project profile yet. It is what investors see.') + '</p>'
          + '<div class="row"><button type="button" class="primary" data-a="ca-new">' + T('اعمل ملف مشروع', 'Create a project profile') + '</button></div>';
      } else {
        out += mine.map(function (p) {
          return '<div class="panel"><b>' + esc(p.name) + '</b><div class="muted">' + esc(label(SECTORS, p.sector)) + (p.country ? ' · ' + esc(p.country) : '') + ' · ' + esc(label(STAGES, p.stage)) + '</div>'
            + '<p>' + esc(p.summary) + '</p>'
            + '<div class="facts"><div><span>' + T('بيدور على', 'Looking for') + '</span><span>' + esc(p.seeking) + '</span></div></div>'
            + '<div class="row"><button type="button" data-a="ca-edit" data-arg="' + esc(p.id) + '">' + T('تعديل', 'Edit') + '</button>'
            + '<button type="button" data-a="ca-del" data-arg="' + esc(p.id) + '">' + T('احذف الملف', 'Remove profile') + '</button></div></div>';
        }).join('');
      }
      out += '</section>';
      out += '<section><div><div class="label">' + T('الطلبات', 'Requests') + '</div><h2>' + T('طلبات تواصل وصلت', 'Contact requests received') + '</h2></div>';
      if (!inbox || !inbox.length) out += '<p class="muted">' + T('مفيش طلبات لسه.', 'No requests yet.') + '</p>';
      else out += inbox.map(function (r) {
        var pj = (projects || []).filter(function (x) { return x.id === r.project_id; })[0];
        return '<div class="panel"><b>' + esc(r.investor_name || T('مستثمر', 'Investor')) + '</b>'
          + '<div class="muted">' + esc(pj ? pj.name : '') + ' · ' + esc((r.created_at || '').slice(0, 10)) + '</div>'
          + '<p>' + esc(r.message) + '</p></div>';
      }).join('');
      out += '</section>';
    } else {
      out += '<section><div><div class="label">' + T('المشاريع', 'Projects') + '</div><h2>' + T('طلبات التواصل اللي بعتها', 'Contact requests you sent') + '</h2></div>';
      if (!sent || !sent.length) out += '<p class="muted">' + T('مفيش طلبات بعتها. افتح «المشاريع» وابعت طلب تواصل من أي ملف.', 'Nothing sent yet. Open Projects and send a contact request from a profile.') + '</p>';
      else out += sent.map(function (r) {
        var pj = (projects || []).filter(function (x) { return x.id === r.project_id; })[0];
        return '<div class="panel"><b>' + esc(pj ? pj.name : T('مشروع', 'Project')) + '</b>'
          + '<div class="muted">' + esc((r.created_at || '').slice(0, 10)) + '</div><p>' + esc(r.message) + '</p></div>';
      }).join('');
      out += '</section>';
      out += '<section><div class="row"><a class="link" href="#/projects">' + T('روح للمشاريع', 'Go to projects') + '</a></div></section>';
    }
    return out;
  }

  function projectsHeading() {
    if (!s) return T('سجّل دخولك تشوف ملفات المشاريع', 'Sign in to see project profiles');
    if (!me) return T('بنقرأ حسابك…', 'Reading your account…');
    var n = (projects || []).length;
    return n + ' ' + T('ملف مشروع', 'project profiles');
  }

  function projectsHtml() {
    var out = '';
    if (!s) {
      out += '<div class="panel"><b>' + T('ملفات المشاريع بتظهر للحسابات', 'Project profiles are for accounts') + '</b>'
        + '<p class="muted">' + T('صاحب المشروع يعمل ملفه، والمستثمر يشوفه ويبعت طلب تواصل. التسجيل بالبريد وكلمة السر.', 'A founder creates a profile; an investor reads it and sends a contact request. Sign-up is email and password.') + '</p>'
        + '<div class="row"><a class="link" href="#/register">' + T('دخول أو حساب جديد', 'Sign in or create an account') + '</a></div></div>';
      return out;
    }
    if (!me) return '<p class="muted">' + T('بنقرأ حسابك…', 'Reading your account…') + '</p>';
    if (me.account_type === 'founder') {
      out += '<div class="panel"><b>' + T('انت داخل كصاحب مشروع', 'You are signed in as a founder') + '</b>'
        + '<p class="muted">' + T('ملف مشروعك بيتعمل من «حسابي»، وهو اللي المستثمرين بيشوفوه هنا.', 'Your project profile is created in My account, and it is what investors see here.') + '</p>'
        + '<div class="row"><a class="link" href="#/account">' + T('روح لملف مشروعي', 'Go to my project profile') + '</a></div></div>';
    }
    if (!projects || !projects.length) {
      out += '<p class="muted">' + T('مفيش ملفات مشاريع منشورة لسه.', 'No published project profiles yet.') + '</p>';
      return out;
    }
    out += '<div class="grid">' + projects.map(function (p) {
      var mineOwn = p.owner_id === s.uid;
      var open = reqFor === p.id;
      return '<div class="panel"><div><b>' + esc(p.name) + '</b>'
        + '<div class="muted">' + esc(label(SECTORS, p.sector)) + (p.country ? ' · ' + esc(p.country) : '') + ' · ' + esc(label(STAGES, p.stage)) + '</div>'
        + '<div class="muted">' + T('صاحب المشروع', 'Founder') + ': ' + esc(p.owner_name || '') + '</div></div>'
        + '<p>' + esc(p.summary) + '</p>'
        + '<div class="facts"><div><span>' + T('بيدور على', 'Looking for') + '</span><span>' + esc(p.seeking) + '</span></div></div>'
        + (mineOwn ? '<p class="muted">' + T('ده ملفك انت.', 'This is your own profile.') + '</p>'
          : (me.account_type === 'investor'
            ? (open
              ? '<label class="field"><span class="label">' + T('رسالة قصيرة لصاحب المشروع', 'A short message to the founder') + '</span><textarea rows="3" data-ca="req.msg">' + esc(reqMsg) + '</textarea></label>'
                + '<div class="row"><button type="button" class="primary" data-a="ca-send"' + (busy ? ' disabled' : '') + '>' + T('ابعت الطلب', 'Send request') + '</button>'
                + '<button type="button" data-a="ca-req-cancel">' + T('إلغاء', 'Cancel') + '</button></div>'
              : '<div class="row"><button type="button" class="primary" data-a="ca-req" data-arg="' + esc(p.id) + '">' + T('اطلب تواصل', 'Request contact') + '</button></div>')
            : '<p class="muted">' + T('طلب التواصل بيتعمل من حساب مستثمر.', 'Contact requests come from investor accounts.') + '</p>'))
        + '</div>';
    }).join('') + '</div>';
    if (msg) out += msgHtml();
    return out;
  }

  /* ---------- الأحداث ---------- */
  function act(a, arg) {
    switch (a) {
      case 'ca-mode': mode = arg === 'up' ? 'up' : 'in'; msg = ''; break;
      case 'ca-type': form.type = arg === 'investor' ? 'investor' : 'founder'; break;
      case 'ca-in': doSignIn(); return;
      case 'ca-up': doSignUp(); return;
      case 'ca-out': doOut(); return;
      case 'ca-account': location.hash = '#/account'; return;
      case 'ca-demo': setDemo(true); location.reload(); return;
      case 'ca-demo-off': setDemo(false); location.reload(); return;
      case 'ca-new': startEdit(null); return;
      case 'ca-edit': {
        var row = (projects || []).filter(function (p) { return p.id === arg; })[0];
        startEdit(row || null); return;
      }
      case 'ca-cancel': editing = false; msg = ''; break;
      case 'ca-sector': draft.sector = arg; break;
      case 'ca-stage': draft.stage = arg; break;
      case 'ca-save': saveProject(); return;
      case 'ca-del': if (window.confirm(T('تحذف ملف المشروع؟', 'Remove the project profile?'))) { deleteProject(arg); return; } break;
      case 'ca-req': openRequest(arg); return;
      case 'ca-req-cancel': reqFor = ''; reqMsg = ''; msg = ''; break;
      case 'ca-send': sendRequest(); return;
      default: return;
    }
    rerender();
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest ? ev.target.closest('[data-a]') : null;
    if (!el) return;
    var a = el.getAttribute('data-a') || '';
    if (a.indexOf('ca-') !== 0) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    act(a, el.getAttribute('data-arg'));
  }, true);

  document.addEventListener('input', function (ev) {
    var el = ev.target, k = el && el.getAttribute && el.getAttribute('data-ca');
    if (!k) return;
    var v = el.value;
    if (k === 'email') form.email = v;
    else if (k === 'pass') form.pass = v;
    else if (k === 'name') form.name = v;
    else if (k === 'country') form.country = v;
    else if (k === 'p.name') draft.name = v;
    else if (k === 'p.country') draft.country = v;
    else if (k === 'p.summary') draft.summary = v;
    else if (k === 'p.seeking') draft.seeking = v;
    else if (k === 'req.msg') reqMsg = v;
    /* مش بنعيد الرسم مع كل حرف: الحقل بيفضل زي ما هو والكتابة مش بتتقطع */
  }, true);

  function demoBanner() {
    if (!isDemo() || document.getElementById('demo-banner')) return;
    var d = document.createElement('div');
    d.id = 'demo-banner';
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:9999;background:#0f5132;color:#fff;padding:10px 14px;font:600 13px/1.5 system-ui,-apple-system,Segoe UI,Tahoma,sans-serif;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center';
    d.innerHTML = '<span>' + T('وضع تجريبي: بيانات وهمية، والحساب للقراءة فقط — مفيش إرسال ولا حفظ ولا تعديل.', 'Demo mode: invented data, read-only account - nothing sends, saves or edits.') + '</span>'
      + '<button type="button" data-a="ca-demo-off" style="background:#fff;color:#0f5132;border:0;border-radius:999px;padding:5px 12px;font-weight:700;cursor:pointer">' + T('اخرج من التجربة', 'Leave the demo') + '</button>';
    document.body.appendChild(d);
  }
  if (document.body) demoBanner(); else document.addEventListener('DOMContentLoaded', demoBanner);

  /* تحميل أول مرة بعد ما التطبيق يرسم */
  if (s) {
    loadAll().then(function () { rerender(); }).catch(function (e) { note = e.message; rerender(); });
  }

  window.CapAuth = {
    acct: acct,
    view: function (name) { return name === 'register' ? (s ? dashboard() : authForm()) : dashboard(); },
    projectsHtml: projectsHtml,
    projectsHeading: projectsHeading,
    reload: loadAll,
    state: function () { return { signedIn: !!s, type: me && me.account_type, count: (projects || []).length }; }
  };
})();
