/* QFORM — نقطة استقبال طلبات المواقع.
   كل طلب بيتحفظ في شيت عند صاحب المواقع، وبيوصله بريد من حسابه هو نفسه.
   مفيش وسيط بريد تالت طرف، فمفيش سبام. */
var QFORM = (function () {
  var URL = 'https://script.google.com/macros/s/AKfycbw3fU9VHVd9YzD7nPCxQSh5SZqvLqXXOEkNzSjlmUiDmdhr5C62ba9LsJzamLESYcUy/exec';
  var T = 'qf-2026-9c41d7b2';
  function send(site, form, fields) {
    var f = {}, k;
    fields = fields || {};
    for (k in fields) {
      if (!Object.prototype.hasOwnProperty.call(fields, k)) continue;
      if (k === 'access_key' || k === 'from_name' || k === 'subject') continue;
      f[k] = fields[k];
    }
    var name = form || fields.subject || 'طلب جديد';
    return fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ t: T, site: site, form: name, fields: f })
    }).then(function (r) {
      if (!r.ok) return bad(r.status);
      return r.json().then(function (j) {
        var ok = !!(j && j.ok);
        return { ok: ok, status: r.status, json: function () { return Promise.resolve({ success: ok }); } };
      }, function () {
        return { ok: true, status: r.status, json: function () { return Promise.resolve({ success: true }); } };
      });
    }).catch(function () { return bad(0); });
  }
  function bad(status) {
    return { ok: false, status: status, json: function () { return Promise.resolve({ success: false }); } };
  }
  return { send: send };
})();

(function () {
  'use strict';
  var D = window.DATA;
  var LANG = (function () {
    try {
      var q = /[?&]lang=([a-z]{2})/.exec(location.search);
      if (q) { var v = q[1] === 'en' ? 'en' : 'ar'; localStorage.setItem('capontra-lang', v); return v; }
      return localStorage.getItem('capontra-lang') === 'en' ? 'en' : 'ar';
    } catch (e) { return 'ar'; }
  })();
  function t(s) {
    if (LANG !== 'en' || s == null) return s;
    var d = window.I18N_EN || {};
    return Object.prototype.hasOwnProperty.call(d, s) ? d[s] : s;
  }
  'use strict';
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var VID = D.video || { src: 'demo.mp4', poster: 'poster.jpg' };
  var S = {
    home: { role: 'investor' },
    reg: { role: 'entrepreneur', name: '', step: 1, agree: false, doc: 'id', docDone: false, selfie: false, cr: false, idNo: '', submitted: false },
    proj: { sector: 'all', q: '', open: null, saved: [], intro: [], demo: false },
    inv: { cheque: 'all', sector: 'all', stage: 'all', kind: 'all' },
    feed: { filter: 'all', sort: 'new', q: '', liked: [], openC: [], expanded: [], contact: [], shared: [], reported: [], saved: [], drafts: {}, extra: {}, mine: [], post: '' },
    chat: { id: 1, consent: {}, msgs: {}, draft: '' },
    wl: { email: '', name: '', status: '', hp: '', t0: 0 },
    inst: { kind: 'all', open: null, q: '' },
    cons: { spec: 'all', to: '', q: '', mine: [], joined: false, jname: '', jspec: 'تقييم الشركات', jyears: '', jbio: '' },
    reports: [], modal: null
  };
  var REASONS = ['محتوى مزعج أو إعلاني', 'احتيال أو انتحال صفة', 'محتوى مسيء', 'معلومات مضللة', 'سبب آخر'];
  var routes = [['/', 'الرئيسية'], ['/projects', 'المشاريع'], ['/investors', 'المستثمرون'], ['/account', 'حسابي'], ['/institutions', 'المؤسسات والبنوك'], ['/consultants', 'المستشارون'], ['/forum', 'المنتدى'], ['/chat', 'المحادثات'], ['/register', 'التسجيل'], ['/problems', 'المشاكل'], ['/plan', 'الخطة'], ['/waitlist', 'قائمة الانتظار']];

  function normAr(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\u064B-\u0652\u0640\u0670]/g, '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/[^\w\u0600-\u06FF ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function has(a, x) { return a.indexOf(x) !== -1; }
  function flip(a, x) { var i = a.indexOf(x); if (i === -1) a.push(x); else a.splice(i, 1); }
  function btn(label, action, o) {
    label = t(label);
    o = o || {};
    var cls = [o.primary ? 'primary' : '', o.sel ? 'sel' : '', o.compact ? 'compact' : ''].join(' ').trim();
    return '<button type="button" data-a="' + action + '"' + (o.arg !== undefined ? ' data-arg="' + esc(o.arg) + '"' : '') + (cls ? ' class="' + cls + '"' : '') + (o.disabled ? ' disabled' : '') + '>' + esc(label) + '</button>';
  }
  function chips(options, value, action) {
    return '<div class="chips">' + options.map(function (o) { return btn(o.label, action, { arg: o.value, sel: o.value === value }); }).join('') + '</div>';
  }
  function field(label, key, value) {
    return '<label class="field"><span class="label">' + esc(t(label)) + '</span><input type="text" data-key="' + esc(key) + '" value="' + esc(value) + '"></label>';
  }
  function callout(title, text, warn) { return '<div class="callout' + (warn ? ' warn' : '') + '"><b>' + esc(t(title)) + '</b>' + t(text) + '</div>'; }
  function facts(items) { return '<div class="facts">' + items.map(function (i) { return '<div><span>' + esc(i[0]) + '</span><span>' + esc(i[1]) + '</span></div>'; }).join('') + '</div>'; }
  function ol(items) { return '<ol class="list">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol>'; }
  function group(label, heading, body) { return '<section><div><div class="label">' + esc(t(label)) + '</div><h2>' + esc(t(heading)) + '</h2></div>' + body + '</section>'; }
  function av(name, sm) { return '<span class="av' + (sm ? ' sm' : '') + '" aria-hidden="true">' + esc((t(name) || name).trim().charAt(0)) + '</span>'; }
  function isReported(k) { return has(S.reports, k); }
  function rbtn(key, cls) { return '<button type="button" class="' + (cls || 'link') + '" data-a="report" data-arg="' + esc(key) + '"' + (isReported(key) ? ' disabled' : '') + '>' + t(isReported(key) ? 'تم الإبلاغ' : 'إبلاغ') + '</button>'; }
  function nameBtn(name) { return '<button type="button" class="name" data-a="profile" data-arg="' + esc(name) + '">' + esc(t(name)) + '</button>'; }
  function roleLabel(v) { return D.roles.filter(function (r) { return r.value === v; })[0].label; }

  function home() {
    var info = D.roleInfo[S.home.role];
    return '<div class="stats"><div><b>' + D.projects.length + '</b><span>' + t('مشاريع نموذجية') + '</span></div><div><b>' + D.roles.length + '</b><span>' + t('أنواع حسابات') + '</span></div><div><b>' + D.institutions.length + '</b><span>' + t('مؤسسة وبنك في العرض') + '</span></div><div><b>' + D.consultants.length + '</b><span>' + t('مستشار في العرض') + '</span></div></div>' +
      group('جديد', 'قسمان جديدان', '<div class="grid">' +
        '<div class="panel"><h3>' + t('المؤسسات والبنوك') + '</h3><p>' + t('برامج تمويل وضمان من بنوك وصناديق ومؤسسات تمويل، وطلب تعارف من شركات موثقة.') + '</p><a class="btn" href="#/institutions">' + t('افتح القسم') + '</a></div>' +
        '<div class="panel"><h3>' + t('المستشارون') + '</h3><p>' + t('مستشارون يقدّمون طلب انضمام بملف وخبرة، والناس تسألهم ويجيبون. الاتفاق على الأجر خارج المنصة.') + '</p><a class="btn" href="#/consultants">' + t('افتح القسم') + '</a></div>' +
        '</div>') +
      (LANG === 'en' ? '' : group('شاهد', 'شرح قصير للمنصة', '<video class="demo" src="' + esc(VID.src) + '" poster="' + esc(VID.poster) + '" muted autoplay loop playsinline controls preload="metadata" aria-label="فيديو يشرح كابنترا"></video><p class="muted">' + t('الفيديو بدون صوت، ومدته أقل من دقيقة.') + '</p>')) +
      group('ابدأ', 'من أنت على المنصة؟', chips(D.roles, S.home.role, 'home-role') +
        '<div class="panel"><h3>' + esc(t(info.title)) + '</h3><p>' + esc(t(info.text)) + '</p>' + ol(info.steps.map(t)) + '<a class="btn" href="#/register">' + t('ابدأ التسجيل') + '</a></div>') +
      group('لماذا', 'كل الأطراف في مكان واحد', '<div class="grid">' + [
        ['حسابات موثقة', 'الهوية والترخيص يُراجعان قبل ظهور الحساب.'], ['مشاريع واضحة', 'صفحة لكل مشروع فيها المبلغ والمرحلة والفريق.'],
        ['نقاش منظم', 'منتدى بأقسام، وإشراف بالفلترة والبلاغات.'], ['محادثة بموافقة', 'لا تبدأ المحادثة الخاصة إلا بموافقة الطرفين.']
      ].map(function (c) { return '<div class="panel"><h3>' + t(c[0]) + '</h3><p>' + t(c[1]) + '</p></div>'; }).join('') + '</div>') +
      callout('لا نمسك أموالًا', t('المنصة تجمع الأطراف فقط. أي اتفاق أو تحويل مالي يتم بين الطرفين مباشرة أو عبر جهة مرخصة.'), true);
  }

  function registerSim() {
    var r = S.reg, labels = ['بيانات الحساب', 'توثيق الهوية (KYC)', 'الموافقة'];
    var body = '<div class="steps">' + labels.map(function (l, i) { return '<span class="' + (i + 1 <= r.step ? 'on' : '') + '">' + (i + 1) + '. ' + t(l) + '</span>'; }).join('') + '</div>';
    if (r.step === 1) body += chips(D.roles, r.role, 'reg-role') + field('الاسم أو اسم المؤسسة', 'reg.name', r.name) + btn('التالي', 'reg-go', { arg: 2, disabled: r.name.trim().length < 2, primary: true });
    var idOk = /^[0-9]{8,14}$/.test(r.idNo);
    var ready = r.docDone && r.selfie && idOk && (r.role === 'investor' || r.cr);
    var status = r.submitted ? 'قيد المراجعة' : (ready ? 'جاهز للإرسال' : 'لم يكتمل');
    if (r.step === 2) body += callout('عرض تجريبي فقط', 'لا تُدخل رقم هوية حقيقيًا ولا ترفع مستندات حقيقية. لا يُحفظ شيء ولا يُرسل إلى أي جهة، ويُمسح الرقم عند الانتقال للخطوة التالية. في النسخة الحقيقية يتم التحقق عبر مزوّد مرخص.', true) +
      chips([{ value: 'id', label: 'بطاقة هوية' }, { value: 'passport', label: 'جواز سفر' }, { value: 'license', label: 'رخصة قيادة' }], r.doc, 'reg-doc') +
      '<label class="field"><span class="label">رقم المستند (من 8 إلى 14 رقمًا، مثال: 12345678)</span><input type="text" inputmode="numeric" autocomplete="off" data-key="reg.idNo" value="' + esc(r.idNo) + '"' + (r.submitted ? ' disabled' : '') + '></label>' +
      (r.idNo && !idOk ? '<p class="muted">الرقم يجب أن يكون من 8 إلى 14 رقمًا.</p>' : '') +
      '<div class="item"><b>1. صورة المستند</b>' + btn(r.docDone ? 'تم الرفع (محاكاة)' : 'ارفع صورة المستند', 'reg-tog', { arg: 'docDone', compact: true, sel: r.docDone, disabled: r.submitted }) + '</div>' +
      '<div class="item"><b>2. صورة شخصية حية</b>' + btn(r.selfie ? 'تم التقاط الصورة (محاكاة)' : 'التقط صورة', 'reg-tog', { arg: 'selfie', compact: true, sel: r.selfie, disabled: r.submitted }) + '</div>' +
      (r.role !== 'investor' ? '<div class="item"><b>3. السجل التجاري أو الترخيص</b>' + btn(r.cr ? 'تم الرفع (محاكاة)' : 'ارفع المستند', 'reg-tog', { arg: 'cr', compact: true, sel: r.cr, disabled: r.submitted }) + '</div>' : '') +
      '<div class="facts"><div><span>حالة التحقق</span><span class="badge' + (r.submitted ? ' pend' : '') + '">' + status + '</span></div><div><span>مدة المراجعة</span><span>تقديرية: 1 إلى 3 أيام</span></div></div>' +
      (r.submitted ? callout('قيد المراجعة', 'استلمنا بياناتك (محاكاة). تظهر حالة حسابك "قيد المراجعة" حتى يُكمل المزوّد التحقق.') : '') +
      '<div class="row">' + btn('رجوع', 'reg-go', { arg: 1 }) + (r.submitted ? '' : btn('إرسال للمراجعة', 'reg-submit', { disabled: !ready, primary: true })) + btn('التالي', 'reg-go', { arg: 3, disabled: !r.submitted, primary: r.submitted }) + '</div>';
    if (r.step === 3) body += '<p>المحادثات الخاصة لا تُراقب إلا بموافقة الطرفين صراحة. تُسجل الموافقة بالوقت.</p>' +
      btn(r.agree ? 'وافقت على الشروط' : 'أوافق على الشروط وسياسة الخصوصية', 'reg-agree', { sel: r.agree }) +
      '<div class="row">' + btn('رجوع', 'reg-go', { arg: 2 }) + btn('إنهاء', 'reg-go', { arg: 4, disabled: !r.agree, primary: true }) + '</div>';
    if (r.step === 4) body += callout('تم استلام الطلب', 'شكرًا ' + esc(r.name) + t('. حسابك (') + roleLabel(r.role) + t(') قيد المراجعة.') + ' ' + t('دي محاكاة: مفيش رقم عضوية ومفيش بيانات اتحفظت. لما المنصة تفتح، هتلاقيها على قائمة الانتظار.')) + btn('ابدأ من جديد', 'reg-reset', { compact: true });
    return group('التسجيل', r.step > 3 ? 'تم الإرسال' : t('الخطوة ') + r.step + t(' من 3: ') + t(labels[r.step - 1]), body);
  }

  var OWNERS = ['صاحب مشروع (مثال ١)', 'صاحبة مشروع (مثال ٢)', 'صاحب مشروع (مثال ٣)', 'صاحبة مشروع (مثال ٤)', 'صاحب مشروع (مثال ٥)', 'صاحبة مشروع (مثال ٦)'];
  function owner(x) { return OWNERS[(x.number - 1) % OWNERS.length]; }
  function demoProjects() {
    var p = S.proj;
    var list = D.projects.filter(function (x) { return (p.sector === 'all' || x.sector === p.sector) && (p.q === '' || x.name.indexOf(p.q) !== -1 || x.country.indexOf(p.q) !== -1); });
    var cards = list.map(function (x) {
      var open = p.open === x.number;
      return '<div class="panel"><div><span class="pnum">' + x.number + '.</span><b>' + esc(t(x.name)) + '</b><div class="muted">' + esc(t(x.sector) + ' · ' + t(x.country) + ' · ' + t(x.stage)) + '</div><div class="muted">' + t('صاحب المشروع') + ': ' + nameBtn(owner(x)) + '</div></div>' +
        '<p>' + t('المبلغ المطلوب') + ': ' + x.ask.toLocaleString('en-US') + ' ' + t('ألف دولار') + '</p>' +
        (open ? '<p>' + esc(t(x.summary)) + '</p>' + projReviewsHtml(x.number) + facts([[t('الإيرادات'), t(x.revenue)], [t('الفريق'), t(x.team)], [t('المرحلة'), t(x.stage)]]) + btn(has(p.intro, x.number) ? 'تم إرسال طلب التعارف' : 'اطلب التعارف', 'p-intro', { arg: x.number, primary: has(p.intro, x.number) }) : '') +
        '<div class="row">' + btn(open ? 'إخفاء التفاصيل' : 'التفاصيل', 'p-open', { arg: x.number, compact: true }) + btn(has(p.saved, x.number) ? 'محفوظ' : 'احفظ', 'p-save', { arg: x.number, compact: true, sel: has(p.saved, x.number) }) + rbtn('project:' + x.number, 'link') + '</div></div>';
    }).join('');
    return group('المشاريع', list.length + ' ' + t('مشاريع موثقة'), field('بحث بالاسم أو الدولة', 'proj.q', p.q) + chips(D.sectors, p.sector, 'p-sector') +
      (list.length ? '' : callout('لا نتائج', t('غيّر البحث أو القطاع.'))) + '<div class="grid">' + cards + '</div>' +
      '<p class="muted">' + t('المحفوظ') + ': ' + p.saved.length + ' · ' + t('طلبات التعارف') + ': ' + p.intro.length + '. ' + t('كل المشاريع أمثلة للعرض، والمبالغ بالألف دولار.') + '</p>');
  }

  function forum() {
    var f = S.feed;
    var opts = [{ value: 'all', label: 'الكل' }, { value: 'saved', label: 'المحفوظات' }].concat(D.forumSections.map(function (x) { return { value: x.name, label: x.name }; }));
    var mine = f.mine.map(function (m) { return { id: m.id, name: 'أنت', role: 'عضو موثق', place: 'غير محدد', time: 'الآن', section: m.section, text: m.text, likes: 0, comments: [] }; });
    var nq = normAr(f.q || '');
    var all = mine.concat(D.feedPosts).filter(function (p) { return (f.filter === 'all' || (f.filter === 'saved' ? has(f.saved, p.id) : p.section === f.filter)) && (!nq || normAr(p.text + ' ' + (p.name || '') + ' ' + p.section).indexOf(nq) !== -1); });
    if ((f.sort || 'new') === 'top') {
      all = all.slice().sort(function (a, b) {
        var ea = a.likes + a.comments.length + (has(f.liked, a.id) ? 1 : 0) + (f.extra[a.id] || []).length;
        var eb = b.likes + b.comments.length + (has(f.liked, b.id) ? 1 : 0) + (f.extra[b.id] || []).length;
        return eb - ea;
      });
    }
    var posts = all.map(function (p) {
      var comments = p.comments.concat(f.extra[p.id] || []);
      var liked = has(f.liked, p.id), exp = has(f.expanded, p.id), openC = has(f.openC, p.id), draft = f.drafts[p.id] || '';
      return '<article class="post"><div class="head">' + (p.demo ? '<span class="exbadge">' + t('مثال توضيحي') + '</span><div class="who"><span>' + esc(t(p.section)) + '</span></div>' : av(p.name) + '<div class="who">' + nameBtn(p.name) + '<span>' + esc(t(p.role) + ' · ' + t(p.place)) + '</span><span>' + esc(t(p.time) + ' · ' + t(p.section)) + '</span></div>' + rbtn('post:' + p.id, 'link rep')) + '</div>' +
        '<p class="text' + (exp ? '' : ' clamp') + '">' + esc(t(p.text)) + '</p>' +
        (p.text.length > 90 ? '<button type="button" class="link" data-a="f-exp" data-arg="' + p.id + '">' + (exp ? 'عرض أقل' : 'عرض المزيد') + '</button>' : '') +
        '<div class="counts"><span>' + (p.likes + (liked ? 1 : 0)) + ' ' + t('إعجاب') + '</span><span>' + comments.length + ' ' + t('تعليقات') + '</span></div>' +
        '<div class="actions">' +
        '<button type="button" class="' + (liked ? 'on' : '') + '" data-a="f-like" data-arg="' + p.id + '">' + (liked ? 'أعجبني ✓' : 'أعجبني') + '</button>' +
        '<button type="button" data-a="f-cm" data-arg="' + p.id + '">' + t('تعليق') + '</button>' +
        '<button type="button" class="' + (has(f.shared, p.id) ? 'on' : '') + '" data-a="f-share" data-arg="' + p.id + '">' + (has(f.shared, p.id) ? 'تمت المشاركة' : 'مشاركة') + '</button>' +
        '<button type="button" class="' + (has(f.saved, p.id) ? 'on' : '') + '" data-a="f-save" data-arg="' + p.id + '">' + (has(f.saved, p.id) ? t('محفوظ ✓') : t('حفظ')) + '</button>' +
        '<button type="button" class="' + (has(f.contact, p.id) ? 'on' : '') + '" data-a="f-contact" data-arg="' + p.id + '"' + (p.demo ? ' disabled title="مثال توضيحي"' : '') + '>' + (has(f.contact, p.id) ? 'تم الطلب' : 'تواصل') + '</button></div>' +
        (has(f.contact, p.id) ? '<p class="muted">' + (p.demo ? 'ده مثال توضيحي، مفيش جهة فعلية للتواصل.' : 'أُرسل طلب تواصل إلى ' + esc(p.name) + '. تُفتح المحادثة الخاصة بعد موافقة الطرفين على الإشراف.') + '</p>' : '') +
        (openC ? '<div class="comments">' + comments.map(function (c, ci) { return '<div class="comment">' + av(p.demo ? 'عضو' : c.n, true) + '<div class="bubble">' + (p.demo ? '<span class="exmini">' + t('مثال توضيحي') + '</span>' : nameBtn(c.n) + '<span>' + esc(t(c.r)) + '</span>') + '<p>' + esc(t(c.t)) + '</p>' + (p.demo ? '' : rbtn('comment:' + p.id + ':' + ci, 'link')) + '</div></div>'; }).join('') +
          field('اكتب تعليقًا', 'feed.draft.' + p.id, draft) + btn('نشر التعليق', 'f-addc', { arg: p.id, compact: true, disabled: !draft.trim() }) + '</div>' : '') + '</article>';
    }).join('');
    return group('المنتدى', 'آخر المنشورات',
      '<div class="post composer"><div class="head">' + av('أنت') + '<div class="who"><b>أنت</b></div></div>' + field('شارك فكرة أو سؤالًا مع الأعضاء', 'feed.post', f.post) + btn('نشر', 'f-post', { compact: true, disabled: !f.post.trim() }) + '</div>' +
      chips(opts, f.filter, 'f-filter') + chips([{ value: 'new', label: 'الأحدث' }, { value: 'top', label: 'الأكثر تفاعلًا' }], f.sort || 'new', 'f-sort') + field('ابحث في المنشورات أو الأسماء', 'feed.q', f.q || '') + (posts ? '' : callout('لا نتائج', 'غيّر البحث أو القسم.')) + posts + callout('الإشراف', 'المحتوى العام يُراقب بفلترة آلية وبلاغات المستخدمين ويراجعه مشرفون. المنشورات المعروضة أمثلة توضيحية بدون أسماء أعضاء، وكل ما تكتبه أنت هنا محاكاة لا تُحفظ.'));
  }

  function chat() {
    var c = S.chat, ch = D.chats.filter(function (x) { return x.id === c.id; })[0];
    var cs = c.consent[c.id] || [false, false], both = cs[0] && cs[1];
    var body = chips(D.chats.map(function (x) { return { value: x.id, label: x.who }; }), c.id, 'c-pick') +
      facts([['العضو الآخر', ch.who], ['الموضوع', ch.about], ['موافقتك (الطرف الأول)', cs[0] ? 'تمت' : 'لم تتم'], ['موافقة الطرف الآخر', cs[1] ? 'تمت' : 'لم تتم']]) +
      '<div class="row">' + btn(cs[0] ? 'موافقتك مسجلة' : 'أوافق على الإشراف', 'c-consent', { arg: 0, compact: true, sel: cs[0] }) + btn(cs[1] ? 'الطرف الآخر وافق' : 'محاكاة: الطرف الآخر يوافق', 'c-consent', { arg: 1, compact: true, sel: cs[1] }) + '</div>';
    if (!both) body += callout('المحادثة مغلقة', 'تفتح بعد موافقة الطرفين. تُسجل الموافقة بالوقت لحماية حق الطرفين.', true);
    else body += '<div class="panel"><div class="msg"><div class="muted">' + nameBtn(ch.who) + '</div>' + esc(ch.first) + '<div>' + rbtn('msg:' + c.id + ':0', 'link') + '</div></div>' + (c.msgs[c.id] || []).map(function (m, i) { return '<div class="msg me">' + esc(m) + '<div>' + rbtn('msg:' + c.id + ':' + (i + 1), 'link light') + '</div></div>'; }).join('') +
      field('رسالتك', 'chat.draft', c.draft) + btn('إرسال', 'c-send', { compact: true, disabled: !c.draft.trim() }) + '<p class="muted">الإشراف بفلترة آلية فقط. تُفتح المحادثة للمراجعة عند وجود بلاغ.</p></div>';
    return group('المحادثات الخاصة', 'موافقة الطرفين أولًا', body);
  }

  function plan() {
    return group('الخطة', 'النسخة الأولى (MVP)', ol(['التسجيل مع توثيق الهوية (KYC) عبر مزوّد مرخص: مستثمر، رائد أعمال، بنك، رجل أعمال.', 'عرض المشاريع مع بحث وفلاتر وطلب تعارف.', 'خلاصة منشورات بأسلوب LinkedIn: منشورات وتعليقات وإعجاب وتواصل وإبلاغ.', 'دردشة داخلية بموافقة الطرفين المسجلة.'])) +
      group('المراحل', 'بعد النسخة الأولى', ol(['النسخة الأولى: كما فوق.', 'اللغات: العربية والإنجليزية، مع زر للتغيير.', 'أفكار تطوير: غرف بيانات آمنة للمستثمرين، تنبيهات حسب الاهتمام، تقارير للبنوك، تطبيق جوال، ولوحة إشراف وبلاغات.'])) +
      group('الانتشار', 'ترتيب الأسواق', ol(['أوروبا وأمريكا وكندا وأستراليا', 'آسيا', 'الخليج وباقي العالم'])) +
      callout('قبل الإطلاق الفعلي', 'الخصوصية (GDPR وغيره) والتراخيص المالية تحتاج مراجعة قانونية في كل دولة. واسم كابنترا يحتاج فحص علامة تجارية رسمي (فئات 9 و35 و36 و42) وتأكيد النطاق عند مسجّل نطاقات قبل الإطلاق.', true);
  }


  var REVIEWERS = ['Emma Clarke', 'أحمد سمير', 'Sara Mansour', 'خالد الراشد', 'Jonas Weber', 'نور الهدى', 'Omar Haddad'];
  var RDATES = ['2026-11-04', '2026-11-12', '2026-11-19', '2026-11-25'];
  function projReviews(num) {
    var n = Number(num) || 1;
    return [0, 1, 2].map(function (i) { return { who: REVIEWERS[(n + i * 2) % REVIEWERS.length], score: 3 + ((n + i) % 3), date: RDATES[(n + i) % RDATES.length], note: ['عرض واضح وأرقام مفهومة.', 'الفريق جاد والخطة قابلة للتنفيذ.', 'يحتاج مزيدًا من التفاصيل المالية.'][(n + i) % 3] }; });
  }
  function projRating(num) { var r = projReviews(num), t = 0; r.forEach(function (x) { t += x.score; }); return (t / r.length).toFixed(1); }
  function projReviewsHtml(num) {
    return '<div class="item"><b>' + t('تقييم المشروع') + ': ' + projRating(num) + ' ' + t('من 5') + '</b><span class="muted">تقييم للمشروع نفسه وليس للأشخاص. يظهر اسم المراجع ورقم عضويته وتاريخ المراجعة.</span>' +
      projReviews(num).map(function (r) { return '<div class="rev"><span>' + nameBtn(r.who) + ' · ' + t(r.date) + '</span><span>' + r.score + ' ' + t('من 5') + ' · ' + esc(t(r.note)) + '</span></div>'; }).join('') + '</div>';
  }

  function waitlist() {
    var w = S.wl;
    if (!w.t0) w.t0 = Date.now();
    var ready = Date.now() - w.t0 > 4000;
    if (!ready) setTimeout(function () { if (path() === '/waitlist') render(); }, 4200);
    if (w.status === 'done') return '<section class="card"><h2>' + esc(t('سجّلناك في قائمة الانتظار')) + '</h2><p>' + esc(t('شكرًا لك. هنكتبلك مرة واحدة لما التسجيل يفتح. ده مش شراء، ومفيش أي حاجة شغالة للجمهور لسه، ومفيش فلوس بتتحرك على الموقع.')) + '</p><p class="muted">' + esc(t('لو عايز نشيل بريدك في أي وقت، رد على أي رسالة مننا بكلمة «شيلوا بريدي» وبنشيله.')) + '</p></section>';
    return '<section class="card"><h2>' + esc(t('انضم إلى قائمة الانتظار')) + '</h2>' +
      '<p>' + esc(t('كابنترا فكرة في بدايتها: مكان يلتقي فيه المستثمرين وأصحاب المشاريع. لسه عرض تجريبي، ومش بيتعامل مع أي فلوس. سيب إيميلك ونكتبلك أول ما التسجيل يفتح.')) + '</p>' +
      '<p class="muted">' + esc(t('الانضمام مش شراء، ومفيش أي حاجة شغالة للجمهور لسه. بنحتفظ بالبريد عشان نكتبلك مرة واحدة، ولو عايز نشيله رد على أي رسالة مننا وبنشيله.')) + '</p>' +
      '<label class="field"><span class="label">' + esc(t('بريدك الإلكتروني')) + '</span><input type="text" dir="ltr" inputmode="email" autocomplete="email" data-key="wl.email" value="' + esc(w.email) + '"></label>' +
      '<div style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden" aria-hidden="true"><label>' + esc(t('لا تملأ هذا الحقل')) + '<input type="text" tabindex="-1" autocomplete="off" data-key="wl.hp" value="' + esc(w.hp || '') + '"></label></div>' +
      (w.status === 'error' ? '<p class="muted" role="alert">' + esc(t('تعذّر الإرسال. تأكد من البريد وحاول مرة أخرى.')) + '</p>' : '') +
      '<div class="row">' + btn(w.status === 'sending' ? 'جارٍ الإرسال...' : (ready ? 'انضم إلى القائمة' : 'لحظة...'), 'wl-send', { primary: true, disabled: w.status === 'sending' || !ready }) + '</div></section>';
  }

  var PROB = [{"label": "المستثمرون", "title": "ما الذي يتعبهم فعلًا", "items": [["قلة المشاريع الجيدة، وصعوبة الوصول إليها", "تقرير عن الملاك المستثمرين في الأسواق الناشئة يذكر ضعف تدفق الصفقات وتكلفة الاستثمار العالية وفجوات المعرفة. المصدر يغطي الأسواق الناشئة في أفريقيا وآسيا وأمريكا اللاتينية، وهذا أقرب ما وجدته لمصدر عالمي في هذا الموضوع.", "part", "مكان واحد فيه مشاريع بصفحة واضحة (المبلغ، الاستخدام، الفريق) وحسابات موثقة.", "لا نضمن جودة أي مشروع ولا نعد بعدد معين من المشاريع.", [["DGGF: angel investing in emerging markets", "https://triplejump.eu/wp-content/uploads/2025/12/DGGF-EM-Angel-Report-Updated.pdf"]]], ["الفحص النافي للجهالة يأخذ وقتًا", "الفحص (الإدارة والسوق ونموذج العمل) قد يأخذ أسابيع إلى شهور، بحسب دليل جامعة ديوك عن شبكات الملاك. القواعد القانونية للفحص تختلف من بلد إلى آخر.", "part", "نراجع هوية الحساب ونعرض ما رُفع من مستندات في مكان واحد.", "لا نقوم بالفحص القانوني أو المالي. هذا عمل محامٍ ومحاسب مرخصين. قد نربطك بهم لاحقًا.", [["Duke Fuqua: angel networks in emerging markets", "https://case.fuqua.duke.edu/wp-content/uploads/2025/03/Angel-Networks-in-Emerging-Markets-Guide_Final.pdf"]]], ["الاحتيال والمنصات المزيفة", "في 2024 كان الاحتيال الاستثماري أكثر الجرائم الإلكترونية كلفة في تقرير مكتب التحقيقات الأمريكي: نحو 6.6 مليار دولار من إجمالي 16.6 مليار. هذه شكاوى أمريكية، لكنها أكبر بيانات عامة متاحة. لم أجد رقمًا عالميًا موحدًا.", "part", "حسابات موثقة، وزر إبلاغ، ورسالة واضحة أن الاتفاق المالي يتم خارج المنصة.", "التوثيق ليس ضمانًا. لا نستطيع منع كل محاولة احتيال. تحقق دائمًا من الجهة في قائمة تحذيرات الجهة الرقابية في بلدها قبل أي تحويل.", [["FBI IC3: 2024 Internet Crime Report (US)", "https://www.fbi.gov/news/press-releases/fbi-releases-annual-internet-crime-report"], ["Cybersecurity Dive: investment fraud losses 2024", "https://www.cybersecuritydive.com/news/fbi-internet-crime-bec-scams-investment-fraud-losses/746181/"]]], ["الخروج وتحويل الاستثمار إلى سيولة", "محدودية فرص الخروج وطول المدة قبل استرداد الأموال من التحديات المتكررة للملاك المستثمرين في الأسواق الناشئة.", "no", "", "لا نقدر على هذه. هي مشكلة سوق وليست مشكلة منصة تعارف. لن نعد بحلها.", [["DGGF: angel investing in emerging markets", "https://triplejump.eu/wp-content/uploads/2025/12/DGGF-EM-Angel-Report-Updated.pdf"]]], ["الترخيص: من يحق له تسهيل جمع الأموال", "في نظامين قرأتهما: في الاتحاد الأوروبي لا يقدم خدمات التمويل الجماعي إلا كيان مؤسس في الاتحاد ومرخص، وفي أمريكا يجب أن تسجل بوابة التمويل لدى هيئة الأوراق المالية. أي أن الواجب يتبع الشركة التي تدير المنصة وأين تعمل، وليس أين يعيش المستخدمون.", "later", "نبقى منصة تعارف فقط: لا نمسك أموالًا ولا نعرض أسهمًا للجمهور.", "لو أردنا يومًا أن نكون جزءًا من التمويل نفسه سنحتاج ترخيصًا أو شريكًا مرخصًا في بلد تسجيل الشركة. لم أفحص كل الدول، وقد تنظم بعضها العروض الموجهة لسكانها أيضًا. يؤكد ذلك محامٍ قبل أي خطوة.", [["EU Regulation 2020/1503", "https://eur-lex.europa.eu/eli/reg/2020/1503/oj/eng"], ["Central Bank of Ireland: crowdfunding providers", "https://www.centralbank.ie/regulation/industry-market-sectors/crowdfunding-service-providers"], ["SEC: registration of funding portals", "https://www.sec.gov/resources-small-businesses/small-business-compliance-guides/registration-funding-portals"]]]]}, {"label": "أصحاب المشاريع والعاملون", "title": "ما الذي يتعبهم فعلًا", "items": [["إيجاد من يموّل المشروع", "فجوة تمويل المشاريع الصغيرة والمتوسطة الرسمية في الاقتصادات الناشئة والنامية بلغت نحو 4 تريليونات دولار في 2023، أي نحو 72٪ من الطلب المحتمل (البنك الدولي). هذا رقم للاقتصادات الناشئة والنامية وليس للعالم كله.", "part", "صفحة مشروع واضحة أمام مستثمرين جادين في مكان واحد.", "لا نعد بتمويل. نزيد فرصة أن يراك الشخص المناسب فقط.", [["World Bank: MSME credit gap", "https://blogs.worldbank.org/en/psd/gap-financing-msmes-jobs-growth"]]], ["التأخر في الدفع أو عدم الدفع", "في مسح Remote لعام 2025 قال 85٪ من العاملين الأحرار إن فواتيرهم تأخرت أحيانًا. وفي بريطانيا قال 35٪ إنهم لم يُدفع لهم في الموعد خلال 12 شهرًا (IPSE). وفي دراسة أمريكية قديمة (2014) قال واحد من كل اثنين إنهم واجهوا صعوبة في الحصول على أجرهم.", "no", "", "لا نقدر. المنصة لا تمسك أموالًا ولا تضمن الدفع، وهذا قرار ثابت. أقصى ما يمكن لاحقًا: ربط الطرفين بجهة ضمان مرخصة طرف ثالث، وهذا غير مبني الآن.", [["Remote: late payment culture (global survey)", "https://remote.com/blog/contractor-management/reversing-late-payment-culture"], ["IPSE: late payment in the self-employed sector (UK)", "https://www.ipse.co.uk/campaigns/prompt-payment/late-payment-within-the-self-employed-sector"], ["Freelancers Union: nonpayment study (US, 2014)", "https://www.onlabor.org/wp-content/uploads/2017/05/FU_NonpaymentReport_r3.pdf"]]], ["أن يثق بك أحد وليس لك سجل سابق", "من يبدأ بلا تاريخ يصعب عليه إقناع مستثمر أو عميل، خصوصًا مع حجم الاحتيال الاستثماري المذكور أعلاه. هذا استنتاج منطقي، ولم أجد رقمًا مستقلًا يقيسه.", "part", "شارة توثيق للهوية، وصفحة مشروع منظمة، ومحادثة خاصة لا تبدأ إلا بموافقة الطرفين.", "التوثيق يثبت من أنت وليس أنك ناجح. لا نبني تقييمات للأشخاص الآن.", [["FBI IC3: 2024 Internet Crime Report (US)", "https://www.fbi.gov/news/press-releases/fbi-releases-annual-internet-crime-report"]]], ["الدفع عبر الحدود والضرائب", "دليل منظمة العمل الدولية يذكر أن العاملين عبر الإنترنت مع عملاء في دول أخرى قد يواجهون ازدواجًا ضريبيًا ومشاكل عملة واختلاف قوانين الضرائب بين الدول.", "no", "", "خارج نطاقنا. هذه مشكلة بنوك وخدمات دفع ومحاسبين. لا نقدم استشارة ضريبية.", [["ILO: exploring the gig economy", "https://www.ilo.org/sites/default/files/2025-06/ILO%20-%20Mini%20Guide_%28Digital%29_13jun.pdf"]]], ["الأوراق والوضع القانوني والحماية", "تقرير لمنظمة العمل الدولية يقول إن عمال المنصات عادة أقل تغطية بالحماية الاجتماعية، لأنهم يُصنفون غالبًا كعاملين لحسابهم.", "later", "يمكن لاحقًا عرض قوالب إرشادية بسيطة وروابط للجهات الرسمية.", "لا نقدم استشارة قانونية. هذا مكان المستشارين المرخصين (انظر القسم التالي).", [["ILO: social protection for platform workers", "https://www.ilo.org/sites/default/files/wcmsp5/groups/public/%40dgreports/%40ddg_p/documents/publication/wcms_867535.pdf"]]]]}, {"label": "المستشارون (اتجاه، غير مبني)", "title": "أشخاص يعطون نصيحة مدفوعة", "items": [["هل البحث يدعم الفكرة؟", "المصطلح نفسه غامض: مستشار، مدرب، موجّه، مستشار شركة ناشئة. وأسواق الاستشارات الجاهزة تُوصف بأنها لقاءات منفصلة تبدأ كل مرة من الصفر، والنصيحة الجيدة تحتاج معرفة بالمؤسس والمشروع.", "later", "اتجاه معقول لأن مشكلتين فوق (الفحص والأوراق) تحتاجان خبراء. القسم يعرض مستشارين موثقين بمجال محدد وسعر يتفق عليه الطرفان خارج المنصة.", "لا نمسك أتعابهم، ولا نضمن جودة نصيحتهم، ولا نبنيه قبل قرار منك وقبل مراجعة قانونية لدور المنصة.", [["Startups.com: should you hire startup consultants", "https://www.startups.com/articles/should-you-hire-startup-consultants"], ["MentorMe: mentorship programs 2026", "https://mentorme.com/blog/best-startup-mentorship-programs-2026"]]]]}, {"label": "البنوك والمؤسسات المالية", "title": "مجهّزة في الهيكل، غير مبنية", "items": [["فجوة تمويل المشاريع الصغيرة والمتوسطة", "المشاريع الصغيرة والمتوسطة تمثل أكثر من 90٪ من الشركات وحوالي 70٪ من التوظيف عالميًا (IFC). وفجوة التمويل في الاقتصادات الناشئة والنامية نحو 4 تريليونات دولار (البنك الدولي).", "later", "جاهز الآن: «بنك / مؤسسة مالية» نوع حساب موجود، وصفحة المشروع يمكن أن تكفي لاحقًا لعرض بيانات منظمة على جهة تمويل.", "غير مبني: لا طلبات تمويل، لا تقييم ائتماني، لا اتصال بأي بنك. وأي دور مستقبلي يحتاج موافقة الجهة الرقابية في بلد تسجيل الشركة، ومستشارًا قانونيًا قبل البدء.", [["World Bank: MSME credit gap", "https://blogs.worldbank.org/en/psd/gap-financing-msmes-jobs-growth"], ["IFC: MSME finance gap", "https://www.ifc.org/content/dam/ifc/doclink/latest/msme-s-factsheet-ifc-financial-institutions-group.pdf"]]]]}];
  var LV = { part: ['نقدر نساعد جزئيًا', 'ok'], no: ['لا نقدر', 'pend'], later: ['اتجاه لاحق', 'pend'] };
  function problems() {
    return '<section><div><div class="label">' + esc(t('المشاكل الحقيقية')) + '</div><h2>' + esc(t('نبني على المشاكل وليس على الميزات')) + '</h2></div><div class="callout"><b>' + esc(t('قاعدة هذه الصفحة')) + '</b>' + esc(t('كل مشكلة عليها مصدر. وإن كنا لا نقدر على حلها نكتب ذلك صراحة. المصادر عالمية قدر الإمكان، وحيث الرقم لبلد أو لمجموعة دول نذكر ذلك بجانبه.')) + '</div><p class="muted">' + esc(t('بلد تسجيل الشركة لم يُحدد بعد. هو وحده الذي يحدد الجهة الرقابية المختصة.')) + '</p></section>' +
      PROB.map(function (g) {
        return group(g.label, g.title, g.items.map(function (i) {
          var lv = LV[i[2]];
          return '<div class="item"><h3>' + esc(t(i[0])) + '</h3><span class="badge ' + lv[1] + '">' + esc(t(lv[0])) + '</span><p>' + esc(t(i[1])) + '</p>' + (i[3] ? '<p><b>' + esc(t('ما نقدمه:')) + '</b> ' + esc(t(i[3])) + '</p>' : '') + '<p><b>' + esc(t('ما لا نقدر عليه:')) + '</b> ' + esc(t(i[4])) + '</p><p class="muted">' + esc(t('المصادر:')) + ' ' + i[5].map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener noreferrer"><bdi>' + esc(t(x[0])) + '</bdi></a>'; }).join(' · ') + '</p></div>';
        }).join(''));
      }).join('');
  }


  function instCard(x) {
    var open = String(S.inst.open) === String(x.id);
    return '<div class="item"><div class="tagrow"><span class="badge">' + esc(t(x.kind)) + '</span><span class="muted">' + esc(t(x.place)) + '</span></div>' +
      '<h3>' + esc(t(x.name)) + '</h3><p>' + esc(t(x.about)) + '</p>' +
      '<div class="tagrow">' + x.offers.map(function (o) { return '<span class="tag">' + esc(t(o)) + '</span>'; }).join('') + '</div>' +
      facts([[t('حجم التمويل'), t(x.size)], [t('ما تحتاجه من الشركة'), t(x.requires)]]) +
      (open ? '<div class="callout"><b>' + t('طلب تعارف (محاكاة)') + '</b>' + t('في النسخة الحقيقية يُرسل الطلب بعد توثيق حسابك، ويظهر للمؤسسة مع ملف شركتك. لم يُرسل شيء الآن.') + '</div>' : '') +
      '<div class="row">' + btn(open ? 'تم الطلب (محاكاة)' : 'اطلب تعارف', 'i-ask', { arg: x.id, compact: true, sel: open }) + '</div></div>';
  }

  function institutions() {
    var kinds = D.institutionKinds;
    var nq = normAr(S.inst.q || '');
    var list = D.institutions.filter(function (x) { return (S.inst.kind === 'all' || x.kind === S.inst.kind) && (!nq || normAr(x.name + ' ' + x.kind + ' ' + x.place + ' ' + x.about + ' ' + (x.offers || []).join(' ')).indexOf(nq) !== -1); });
    return group('المؤسسات والبنوك', 'قسم للمؤسسات المالية والبنوك', '<p>' + t('بنوك وصناديق ومؤسسات تمويل وضمان تعرض برامجها هنا، وتستقبل طلبات تعارف من شركات موثقة. كل الأسماء والأرقام في هذا العرض أمثلة.') + '</p>') +
      '<section><div class="stats"><div><b>' + D.institutions.length + '</b><span>' + t('مؤسسة في العرض') + '</span></div><div><b>' + (kinds.length - 1) + '</b><span>' + t('نوع مؤسسة') + '</span></div><div><b>0</b><span>' + t('مبلغ يُمسك على الموقع') + '</span></div></div></section>' +
      group('كيف يعمل', 'من التوثيق إلى الاتفاق', ol(['توثيق المؤسسة والترخيص قبل ظهور الحساب.', 'نشر برنامج تمويل أو منتج بشروطه وحدوده.', 'استقبال طلبات من شركات موثقة، ثم إتمام الاتفاق خارج المنصة أو عبر جهة مرخصة.'].map(t))) +
      group('الدليل', t('المؤسسات في العرض') + ' (' + list.length + ')', field('ابحث بالاسم أو النوع', 'inst.q', S.inst.q || '') + chips(kinds, S.inst.kind, 'i-kind') + (list.length ? '' : callout('لا نتائج', t('غيّر البحث أو النوع.'))) + '<div class="cards">' + list.map(instCard).join('') + '</div>') +
      callout('ما لا نفعله', t('لا نمسك أموالًا ولا نحوّلها، ولا نضمن مؤسسة أو برنامجًا. الشروط من المؤسسة نفسها، ومراجعة الاتفاق مسؤولية الطرفين.'), true) +
      '<section><div class="row"><a class="btn primary" href="#/register">' + t('سجّل مؤسستك') + '</a><a class="btn" href="#/consultants">' + t('قسم المستشارين') + '</a></div><p class="hint">' + t('التسجيل يمر بمراجعة الترخيص، ولا توجد رسوم على الموقع.') + '</p></section>';
  }

  function consOf(name) {
    var all = D.consultants, i;
    for (i = 0; i < all.length; i++) { if (all[i].name === name) return all[i]; }
    return null;
  }

  function consCard(c) {
    var sel = S.cons.to === c.name;
    return '<div class="item"><div class="tagrow"><span class="exbadge">' + t('مثال توضيحي') + '</span><span class="badge">' + esc(t(c.spec)) + '</span><span class="muted">' + esc(t(c.place)) + '</span></div>' +
      '<h3>' + esc(t(c.name)) + '</h3><p>' + esc(t(c.bio)) + '</p>' +
      '<div class="kv"><span>' + esc(t(c.years)) + '</span><span>' + esc(t(c.langs)) + '</span><span>' + esc(t(c.answers)) + '</span></div>' +
      '<div class="row">' + btn(sel ? 'مختار لسؤالك' : 'اسأل هذا المستشار', 'con-pick', { arg: c.name, compact: true, sel: sel }) + '</div></div>';
  }

  function qaHtml(q) {
    return '<div class="qa"><b>' + esc(t(q.text)) + '</b><div class="kv"><span>' + esc(t(q.spec)) + '</span><span>' + esc(t(q.by)) + '</span><span>' + esc(t(q.days)) + '</span></div>' +
      (q.answer ? '<div class="ans"><b>' + esc(t(q.answer.by)) + '</b><span>' + esc(t(q.answer.role)) + '</span><p>' + esc(t(q.answer.text)) + '</p></div>' : '<span class="badge pend">' + t('بانتظار الرد') + '</span>') + '</div>';
  }

  function consultants() {
    var specs = D.consultantSpecialties;
    var nq = normAr(S.cons.q || '');
    var list = D.consultants.filter(function (c) { return (S.cons.spec === 'all' || c.spec === S.cons.spec) && (!nq || normAr(c.name + ' ' + c.spec + ' ' + c.place + ' ' + c.bio + ' ' + c.langs).indexOf(nq) !== -1); });
    var qs = D.consultantQuestions.filter(function (q) { return S.cons.spec === 'all' || q.spec === S.cons.spec; });
    var answered = D.consultantQuestions.filter(function (q) { return q.answer; }).length;
    var mine = S.cons.mine.length ? '<div class="panel"><b>أسئلتك في هذا العرض</b>' + S.cons.mine.map(function (m) {
      return '<div class="qa"><b>' + esc(m.text) + '</b><div class="kv"><span>إلى ' + esc(m.to) + '</span><span class="badge pend">بانتظار الرد</span></div></div>';
    }).join('') + '<p class="hint">لم يُرسل شيء ولم يُحفظ. هذه نسخة تجريبية.</p></div>' : '';
    var picked = S.cons.to ? consOf(S.cons.to) : null;
    var ask = picked
      ? '<div class="facts"><div><span>إلى</span><span>' + esc(picked.name) + '</span></div><div><span>التخصص</span><span>' + esc(picked.spec) + '</span></div></div>' +
        '<label class="field"><span class="label">سؤالك</span><textarea data-key="cons.q" rows="4" placeholder="اكتب سؤالًا محددًا. لا تضع بيانات سرية أو أرقام حسابات.">' + esc(S.cons.q) + '</textarea></label>' +
        '<div class="row">' + btn('أرسل السؤال', 'con-ask', { primary: true, disabled: !S.cons.q.trim() }) + btn('اختيار غيره', 'con-clear') + '</div>'
      : '<p class="hint">اختر مستشارًا من القائمة (زر «اسأل هذا المستشار») ثم اكتب سؤالك.</p>';
    var join = S.cons.joined
      ? callout('طلبك قيد المراجعة', 'نراجع التخصص وسنوات الخبرة والمستندات قبل ظهور ملفك. بعد القبول تصلك الأسئلة وتجيب عنها علنًا أو في محادثة بموافقة الطرفين.') +
        '<p class="hint">محاكاة: لم يُحفظ شيء ولم يُرسل طلب.</p>' + btn('تعديل الطلب', 'con-unjoin', { compact: true })
      : field('اسمك أو اسم مكتبك', 'cons.jname', S.cons.jname) + chips(specs.slice(1), S.cons.jspec, 'con-jspec') + field('سنوات الخبرة', 'cons.jyears', S.cons.jyears) +
        '<label class="field"><span class="label">نبذة قصيرة</span><textarea data-key="cons.jbio" rows="3" placeholder="التخصص، أهم الأعمال، اللغات.">' + esc(S.cons.jbio) + '</textarea></label>' +
        '<div class="row">' + btn('أرسل طلب الانضمام', 'con-join', { primary: true, disabled: !S.cons.jname.trim() || !S.cons.jbio.trim() }) + '</div>';
    return group('المستشارون', 'قسم المستشارين', '<p>' + t('المستشار يقدّم طلب انضمام بملف فيه تخصصه وخبرته، ويظهر في الدليل، ويستقبل أسئلة من الزوار والمستثمرين ويجيب عنها. الاتفاق على الأجر يتم بين المستشار والعميل خارج المنصة.') + '</p>') +
      '<section><div class="stats"><div><b>' + D.consultants.length + '</b><span>' + t('مستشار في العرض') + '</span></div><div><b>' + (specs.length - 1) + '</b><span>' + t('تخصص') + '</span></div><div><b>' + answered + '</b><span>' + t('سؤالًا مجابًا') + '</span></div></div></section>' +
      group('كيف يعمل', 'أربع خطوات', ol(['يقدّم المستشار طلب انضمام: التخصص، سنوات الخبرة، والمستندات.', 'يُراجع الطلب ويظهر ملفه مع تخصصه ولغاته.', 'الزوار يرسلون أسئلة، والمستشار يجيب علنًا أو في محادثة بموافقة الطرفين.', 'الأجر والاتفاق بين المستشار والعميل خارج المنصة.'].map(t))) +
      group('الدليل', t('المستشارون في العرض') + ' (' + list.length + ')', field('ابحث بالاسم أو التخصص', 'cons.q', S.cons.q || '') + chips(specs, S.cons.spec, 'con-spec') + (list.length ? '' : callout('لا نتائج', t('غيّر البحث أو التخصص.'))) + '<div class="cards">' + list.map(consCard).join('') + '</div>') +
      group('اسأل', 'أرسل سؤالك', '<div class="split"><div class="panel">' + ask + '</div><div class="panel"><b>قبل أن ترسل</b><p class="hint">الأسئلة علنية في النسخة الحقيقية، فلا تضع بيانات شخصية أو أرقام حسابات. المنصة لا تضمن جودة الاستشارة، والمسؤولية على المستشار والعميل.</p></div></div>' + mine) +
      group('الأسئلة والأجوبة', t('أسئلة وصلت للمستشارين') + ' (' + qs.length + ')', qs.length ? qs.map(qaHtml).join('') : '<p class="hint">' + t('لا توجد أسئلة في هذا التخصص بعد.') + '</p>') +
      group('انضم', 'انضم كمستشار', join) +
      callout('لا مدفوعات على الموقع', t('لا توجد مدفوعات ولا حجوزات مدفوعة داخل المنصة. المستشار يتفق مع العميل مباشرة، وأي تحويل يتم خارج المنصة أو عبر جهة مرخصة.'), true);
  }

  /* الحسابات الحقيقية وملفات المشاريع: الشغل كله في auth.js */
  function projects() {
    var p = S.proj;
    var head = group('المشاريع', window.CapAuth ? CapAuth.projectsHeading() : '', window.CapAuth ? CapAuth.projectsHtml() : '');
    var demo = p.demo
      ? '<section><div class="label">' + t('عرض توضيحي') + '</div><div class="callout warn"><b>' + t('بيانات وهمية للعرض فقط') + '</b>' + t('دي ملفات مشاريع أمثلة من النسخة القديمة، بأرقام وهمية. مش حسابات حقيقية ومش عروض تمويل، ومفيش أي رقم عضوية.') + '</div></section>' + demoProjects()
      : '<section><div class="row">' + btn('عرض توضيحي ببيانات وهمية', 'p-demo', { compact: true }) + '</div></section>';
    return head + demo;
  }
  function register() { return window.CapAuth ? CapAuth.view('register') : ''; }
  function account() { return window.CapAuth ? CapAuth.view('account') : ''; }

  function tt(a, b) { return LANG === 'en' ? b : a; }
  function money(n) {
    if (n >= 1000000) return ' '/': home, '/register': register, '/register-sim': registerSim, '/account': account, '/projects': projects, '/investors': investors, '/institutions': institutions, '/consultants': consultants, '/forum': forum, '/chat': chat, '/plan': plan, '/waitlist': waitlist, '/problems': problems };
  function path() { var h = location.hash.replace(/^#/, ''); return views[h] ? h : '/'; }

  /* translate text nodes and attributes that were not routed through t() */
  function translateDom(root) {
    if (LANG !== 'en' || !root) return;
    var d = window.I18N_EN || {}, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var s = node.nodeValue, k = s.trim();
      if (!k) return;
      if (Object.prototype.hasOwnProperty.call(d, k)) { node.nodeValue = s.replace(k, d[k]); return; }
      /* whitespace inside a node can differ from the dictionary key: try a normalised match */
      var kn = k.replace(/\s+/g, ' ');
      if (kn !== k && Object.prototype.hasOwnProperty.call(d, kn)) node.nodeValue = s.replace(k, d[kn]);
    });
    [].forEach.call(root.querySelectorAll('[placeholder],[aria-label],[title]'), function (el) {
      ['placeholder', 'aria-label', 'title'].forEach(function (at) {
        var v = el.getAttribute(at);
        if (v && Object.prototype.hasOwnProperty.call(d, v)) el.setAttribute(at, d[v]);
      });
    });
  }

  function render() {
    var p = path();
    var st = S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق';
    var sample = !(S.reg.submitted || S.reg.step > 1 || String(S.reg.name || '').trim());
    document.getElementById('acct').innerHTML = window.CapAuth ? CapAuth.acct() : '';
    nav.innerHTML = routes.map(function (r) { return '<a href="#' + r[0] + '"' + (r[0] === p ? ' class="on" aria-current="page"' : '') + '>' + esc(t(r[1])) + '</a>'; }).join('');
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-key');
    var pos = focus ? document.activeElement.selectionStart : null;
    var y = window.scrollY;
    app.innerHTML = views[p]();
    translateDom(app);
    /* also translate the static markup that lives in index.html outside #app */
    translateDom(document.body);
    renderModal();
    window.scrollTo(0, y);
    if (focus) { var el = app.querySelector('[data-key="' + focus + '"]'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} } }
  }

  var ACTIONS = {
    'home-role': function (a) { S.home.role = a; },
    'i-kind': function (a) { S.inst.kind = a; S.inst.open = null; },
    'i-ask': function (a) { S.inst.open = String(S.inst.open) === String(a) ? null : a; },
    'con-spec': function (a) { S.cons.spec = a; },
    'con-pick': function (a) { S.cons.to = a; },
    'con-clear': function () { S.cons.to = ''; S.cons.q = ''; },
    'con-ask': function () { var t = S.cons.q.trim(); if (t && S.cons.to) { S.cons.mine.unshift({ to: S.cons.to, text: t }); S.cons.q = ''; } },
    'con-jspec': function (a) { S.cons.jspec = a; },
    'con-join': function () { if (S.cons.jname.trim() && S.cons.jbio.trim()) { S.cons.joined = true; S.cons.jname = ''; S.cons.jbio = ''; S.cons.jyears = ''; } },
    'con-unjoin': function () { S.cons.joined = false; },
    'wl-send': function () {
      var w = S.wl, em = (w.email || '').trim();
      if ((w.hp || '').trim()) { w.status = 'error'; return; }
      if (!w.t0 || Date.now() - w.t0 < 4000) { return; }
      var now = Date.now(), KEY = 'capontra-wl-sends', hist = [];
      try { hist = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { hist = []; }
      hist = hist.filter(function (x) { return now - x < 3600000; });
      if (hist.length >= 3) { w.status = 'error'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { w.status = 'error'; return; }
      hist.push(now);
      try { localStorage.setItem(KEY, JSON.stringify(hist)); } catch (e) {}
      w.status = 'sending';
      QFORM.send('capontra-site', null, { access_key: 'e7067274-05b6-41ab-8166-37b385cc2ce0', subject: 'Capontra \u2014 waitlist: ' + (w.source || 'website'), from_name: 'Capontra', name: 'Capontra waitlist', email: em, message: 'Waitlist signup from the Capontra page.' })
        .then(function (r) { return r.json(); })
        .then(function (j) { w.status = j && j.success ? 'done' : 'error'; render(); })
        .catch(function () { w.status = 'error'; render(); });
    },
    'reg-role': function (a) { S.reg.role = a; },
    'reg-go': function (a) { S.reg.step = Number(a); if (Number(a) >= 3) S.reg.idNo = ''; },
    'reg-doc': function (a) { S.reg.doc = a; },
    'reg-tog': function (a) { S.reg[a] = !S.reg[a]; },
    'reg-submit': function () { S.reg.submitted = true; },
    'reg-agree': function () { S.reg.agree = !S.reg.agree; },
    'reg-reset': function () { S.reg = { role: 'entrepreneur', name: '', step: 1, agree: false, doc: 'id', docDone: false, selfie: false, cr: false, idNo: '', submitted: false }; },
    'p-sector': function (a) { S.proj.sector = a; },
    'p-open': function (a) { a = Number(a); S.proj.open = S.proj.open === a ? null : a; },
    'p-save': function (a) { flip(S.proj.saved, Number(a)); },
    'p-intro': function (a) { flip(S.proj.intro, Number(a)); },
    'p-demo': function () { S.proj.demo = !S.proj.demo; },
    'f-filter': function (a) { S.feed.filter = a; },
    'f-sort': function (a) { S.feed.sort = a; },
    'f-exp': function (a) { flip(S.feed.expanded, Number(a)); },
    'f-like': function (a) { flip(S.feed.liked, Number(a)); },
    'f-cm': function (a) { flip(S.feed.openC, Number(a)); },
    'f-share': function (a) { flip(S.feed.shared, Number(a)); },
    'f-save': function (a) { flip(S.feed.saved, Number(a)); },
    'f-contact': function (a) { flip(S.feed.contact, Number(a)); },
    'f-addc': function (a) { var t = (S.feed.drafts[a] || '').trim(); if (t) { (S.feed.extra[a] = S.feed.extra[a] || []).push({ n: 'أنت', r: 'عضو موثق', t: t }); S.feed.drafts[a] = ''; } },
    'f-post': function () { var t = S.feed.post.trim(); if (t) { S.feed.mine.unshift({ id: 100 + S.feed.mine.length, text: t, section: S.feed.filter === 'all' ? D.forumSections[0].name : S.feed.filter }); S.feed.post = ''; } },
    'c-pick': function (a) { S.chat.id = Number(a); S.chat.draft = ''; },
    'c-consent': function (a) { var id = S.chat.id, c = S.chat.consent[id] || [false, false]; c = c.slice(); c[Number(a)] = !c[Number(a)]; S.chat.consent[id] = c; },
    'c-send': function () { var t = S.chat.draft.trim(); if (t) { (S.chat.msgs[S.chat.id] = S.chat.msgs[S.chat.id] || []).push(t); S.chat.draft = ''; } },
    'inv-kind': function (a) { S.inv.kind = a; },
    'inv-cheque': function (a) { S.inv.cheque = a; },
    'inv-sector': function (a) { S.inv.sector = a; },
    'inv-stage': function (a) { S.inv.stage = a; },
  };

  var modal = document.getElementById('modal');
  function renderModal() {
    var m = S.modal;
    if (!m) { modal.innerHTML = ''; modal.className = ''; return; }
    modal.className = 'open';
    var body;
    if (m.type === 'report') {
      body = m.done
        ? '<h3>تم الإبلاغ</h3><p>شكرًا. سيراجع المشرفون البلاغ. (عرض تجريبي: لم يُرسل شيء.)</p><div class="row">' + btn('إغلاق', 'm-close', { primary: true }) + '</div>'
        : '<h3>سبب الإبلاغ</h3><p class="muted">اختر السبب الأقرب.</p><div class="reasons">' + REASONS.map(function (r) { return btn(r, 'm-reason', { arg: r, sel: m.reason === r }); }).join('') + '</div><div class="row">' + btn('إرسال البلاغ', 'm-send', { primary: true, disabled: !m.reason }) + btn('إلغاء', 'm-close') + '</div>';
    } else {
      body = '<div class="head">' + av(m.name) + '<div class="who"><b>' + esc(m.name) + '</b><span>' + (m.name === 'أنت' ? 'حالتك: ' + (S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق') : 'عضو موثق (مثال)') + '</span>'  + '</div></div>' + '<p class="muted">ملف تجريبي ببيانات وهمية.</p><div class="row">' + (m.name === 'أنت' ? '' : rbtn('member:' + m.name, 'compact')) + btn('إغلاق', 'm-close') + '</div>';
    }
    modal.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + body + '</div>';
    translateDom(modal);
  }
  ACTIONS['report'] = function (a) { S.modal = { type: 'report', key: a, reason: null, done: false }; };
  ACTIONS['profile'] = function (a) { S.modal = { type: 'profile', name: a }; };
  ACTIONS['m-close'] = function () { S.modal = null; };
  ACTIONS['m-reason'] = function (a) { S.modal.reason = a; };
  ACTIONS['m-send'] = function () { if (S.modal.reason) { if (!has(S.reports, S.modal.key)) S.reports.push(S.modal.key); S.modal.done = true; } };
  modal.addEventListener('click', function (ev) {
    if (ev.target === modal) { S.modal = null; render(); return; }
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.modal) { S.modal = null; render(); } });

  document.getElementById('acct').addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (t && ACTIONS[t.getAttribute('data-a')]) { ACTIONS[t.getAttribute('data-a')](t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('input', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-key');
    if (!k) return;
    var v = ev.target.value;
    if (k === 'wl.email') { S.wl.email = v; if (S.wl.status === 'error') S.wl.status = ''; }
    else if (k === 'reg.name') S.reg.name = v;
    else if (k === 'reg.idNo') S.reg.idNo = v.replace(/[^0-9]/g, '');
    else if (k === 'cons.q') S.cons.q = v;
    else if (k === 'inst.q') S.inst.q = v;
    else if (k === 'cons.jname') S.cons.jname = v;
    else if (k === 'cons.jyears') S.cons.jyears = v;
    else if (k === 'cons.jbio') S.cons.jbio = v;
    else if (k === 'proj.q') S.proj.q = v;
    else if (k === 'feed.post') S.feed.post = v;
    else if (k === 'feed.q') S.feed.q = v;
    else if (k === 'chat.draft') S.chat.draft = v;
    else if (k.indexOf('feed.draft.') === 0) S.feed.drafts[k.slice(11)] = v;
    render();
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  if (LANG === 'en') { document.title = 'Capontra — connecting investors, founders and banks'; }
  document.documentElement.lang = LANG === 'en' ? 'en' : 'ar';
  document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
  var langA = document.getElementById('lang-switch');
  if (langA) {
    langA.textContent = LANG === 'en' ? 'العربية' : 'English';
    langA.setAttribute('href', LANG === 'en' ? '?lang=ar' : '?lang=en');
    langA.setAttribute('aria-label', LANG === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
  }
  window.addEventListener('hashchange', function () { window.scrollTo(0, 0); render(); });
  render();
})();
 + (Math.round(n / 100000) / 10) + 'M';
    if (n >= 1000) return ' '/': home, '/register': register, '/register-sim': registerSim, '/account': account, '/projects': projects, '/institutions': institutions, '/consultants': consultants, '/forum': forum, '/chat': chat, '/plan': plan, '/waitlist': waitlist, '/problems': problems };
  function path() { var h = location.hash.replace(/^#/, ''); return views[h] ? h : '/'; }

  /* translate text nodes and attributes that were not routed through t() */
  function translateDom(root) {
    if (LANG !== 'en' || !root) return;
    var d = window.I18N_EN || {}, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var s = node.nodeValue, k = s.trim();
      if (!k) return;
      if (Object.prototype.hasOwnProperty.call(d, k)) { node.nodeValue = s.replace(k, d[k]); return; }
      /* whitespace inside a node can differ from the dictionary key: try a normalised match */
      var kn = k.replace(/\s+/g, ' ');
      if (kn !== k && Object.prototype.hasOwnProperty.call(d, kn)) node.nodeValue = s.replace(k, d[kn]);
    });
    [].forEach.call(root.querySelectorAll('[placeholder],[aria-label],[title]'), function (el) {
      ['placeholder', 'aria-label', 'title'].forEach(function (at) {
        var v = el.getAttribute(at);
        if (v && Object.prototype.hasOwnProperty.call(d, v)) el.setAttribute(at, d[v]);
      });
    });
  }

  function render() {
    var p = path();
    var st = S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق';
    var sample = !(S.reg.submitted || S.reg.step > 1 || String(S.reg.name || '').trim());
    document.getElementById('acct').innerHTML = window.CapAuth ? CapAuth.acct() : '';
    nav.innerHTML = routes.map(function (r) { return '<a href="#' + r[0] + '"' + (r[0] === p ? ' class="on" aria-current="page"' : '') + '>' + esc(t(r[1])) + '</a>'; }).join('');
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-key');
    var pos = focus ? document.activeElement.selectionStart : null;
    var y = window.scrollY;
    app.innerHTML = views[p]();
    translateDom(app);
    /* also translate the static markup that lives in index.html outside #app */
    translateDom(document.body);
    renderModal();
    window.scrollTo(0, y);
    if (focus) { var el = app.querySelector('[data-key="' + focus + '"]'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} } }
  }

  var ACTIONS = {
    'home-role': function (a) { S.home.role = a; },
    'i-kind': function (a) { S.inst.kind = a; S.inst.open = null; },
    'i-ask': function (a) { S.inst.open = String(S.inst.open) === String(a) ? null : a; },
    'con-spec': function (a) { S.cons.spec = a; },
    'con-pick': function (a) { S.cons.to = a; },
    'con-clear': function () { S.cons.to = ''; S.cons.q = ''; },
    'con-ask': function () { var t = S.cons.q.trim(); if (t && S.cons.to) { S.cons.mine.unshift({ to: S.cons.to, text: t }); S.cons.q = ''; } },
    'con-jspec': function (a) { S.cons.jspec = a; },
    'con-join': function () { if (S.cons.jname.trim() && S.cons.jbio.trim()) { S.cons.joined = true; S.cons.jname = ''; S.cons.jbio = ''; S.cons.jyears = ''; } },
    'con-unjoin': function () { S.cons.joined = false; },
    'wl-send': function () {
      var w = S.wl, em = (w.email || '').trim();
      if ((w.hp || '').trim()) { w.status = 'error'; return; }
      if (!w.t0 || Date.now() - w.t0 < 4000) { return; }
      var now = Date.now(), KEY = 'capontra-wl-sends', hist = [];
      try { hist = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { hist = []; }
      hist = hist.filter(function (x) { return now - x < 3600000; });
      if (hist.length >= 3) { w.status = 'error'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { w.status = 'error'; return; }
      hist.push(now);
      try { localStorage.setItem(KEY, JSON.stringify(hist)); } catch (e) {}
      w.status = 'sending';
      QFORM.send('capontra-site', null, { access_key: 'e7067274-05b6-41ab-8166-37b385cc2ce0', subject: 'Capontra \u2014 waitlist: ' + (w.source || 'website'), from_name: 'Capontra', name: 'Capontra waitlist', email: em, message: 'Waitlist signup from the Capontra page.' })
        .then(function (r) { return r.json(); })
        .then(function (j) { w.status = j && j.success ? 'done' : 'error'; render(); })
        .catch(function () { w.status = 'error'; render(); });
    },
    'reg-role': function (a) { S.reg.role = a; },
    'reg-go': function (a) { S.reg.step = Number(a); if (Number(a) >= 3) S.reg.idNo = ''; },
    'reg-doc': function (a) { S.reg.doc = a; },
    'reg-tog': function (a) { S.reg[a] = !S.reg[a]; },
    'reg-submit': function () { S.reg.submitted = true; },
    'reg-agree': function () { S.reg.agree = !S.reg.agree; },
    'reg-reset': function () { S.reg = { role: 'entrepreneur', name: '', step: 1, agree: false, doc: 'id', docDone: false, selfie: false, cr: false, idNo: '', submitted: false }; },
    'p-sector': function (a) { S.proj.sector = a; },
    'p-open': function (a) { a = Number(a); S.proj.open = S.proj.open === a ? null : a; },
    'p-save': function (a) { flip(S.proj.saved, Number(a)); },
    'p-intro': function (a) { flip(S.proj.intro, Number(a)); },
    'p-demo': function () { S.proj.demo = !S.proj.demo; },
    'f-filter': function (a) { S.feed.filter = a; },
    'f-sort': function (a) { S.feed.sort = a; },
    'f-exp': function (a) { flip(S.feed.expanded, Number(a)); },
    'f-like': function (a) { flip(S.feed.liked, Number(a)); },
    'f-cm': function (a) { flip(S.feed.openC, Number(a)); },
    'f-share': function (a) { flip(S.feed.shared, Number(a)); },
    'f-save': function (a) { flip(S.feed.saved, Number(a)); },
    'f-contact': function (a) { flip(S.feed.contact, Number(a)); },
    'f-addc': function (a) { var t = (S.feed.drafts[a] || '').trim(); if (t) { (S.feed.extra[a] = S.feed.extra[a] || []).push({ n: 'أنت', r: 'عضو موثق', t: t }); S.feed.drafts[a] = ''; } },
    'f-post': function () { var t = S.feed.post.trim(); if (t) { S.feed.mine.unshift({ id: 100 + S.feed.mine.length, text: t, section: S.feed.filter === 'all' ? D.forumSections[0].name : S.feed.filter }); S.feed.post = ''; } },
    'c-pick': function (a) { S.chat.id = Number(a); S.chat.draft = ''; },
    'c-consent': function (a) { var id = S.chat.id, c = S.chat.consent[id] || [false, false]; c = c.slice(); c[Number(a)] = !c[Number(a)]; S.chat.consent[id] = c; },
    'c-send': function () { var t = S.chat.draft.trim(); if (t) { (S.chat.msgs[S.chat.id] = S.chat.msgs[S.chat.id] || []).push(t); S.chat.draft = ''; } },
  };

  var modal = document.getElementById('modal');
  function renderModal() {
    var m = S.modal;
    if (!m) { modal.innerHTML = ''; modal.className = ''; return; }
    modal.className = 'open';
    var body;
    if (m.type === 'report') {
      body = m.done
        ? '<h3>تم الإبلاغ</h3><p>شكرًا. سيراجع المشرفون البلاغ. (عرض تجريبي: لم يُرسل شيء.)</p><div class="row">' + btn('إغلاق', 'm-close', { primary: true }) + '</div>'
        : '<h3>سبب الإبلاغ</h3><p class="muted">اختر السبب الأقرب.</p><div class="reasons">' + REASONS.map(function (r) { return btn(r, 'm-reason', { arg: r, sel: m.reason === r }); }).join('') + '</div><div class="row">' + btn('إرسال البلاغ', 'm-send', { primary: true, disabled: !m.reason }) + btn('إلغاء', 'm-close') + '</div>';
    } else {
      body = '<div class="head">' + av(m.name) + '<div class="who"><b>' + esc(m.name) + '</b><span>' + (m.name === 'أنت' ? 'حالتك: ' + (S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق') : 'عضو موثق (مثال)') + '</span>'  + '</div></div>' + '<p class="muted">ملف تجريبي ببيانات وهمية.</p><div class="row">' + (m.name === 'أنت' ? '' : rbtn('member:' + m.name, 'compact')) + btn('إغلاق', 'm-close') + '</div>';
    }
    modal.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + body + '</div>';
    translateDom(modal);
  }
  ACTIONS['report'] = function (a) { S.modal = { type: 'report', key: a, reason: null, done: false }; };
  ACTIONS['profile'] = function (a) { S.modal = { type: 'profile', name: a }; };
  ACTIONS['m-close'] = function () { S.modal = null; };
  ACTIONS['m-reason'] = function (a) { S.modal.reason = a; };
  ACTIONS['m-send'] = function () { if (S.modal.reason) { if (!has(S.reports, S.modal.key)) S.reports.push(S.modal.key); S.modal.done = true; } };
  modal.addEventListener('click', function (ev) {
    if (ev.target === modal) { S.modal = null; render(); return; }
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.modal) { S.modal = null; render(); } });

  document.getElementById('acct').addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (t && ACTIONS[t.getAttribute('data-a')]) { ACTIONS[t.getAttribute('data-a')](t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('input', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-key');
    if (!k) return;
    var v = ev.target.value;
    if (k === 'wl.email') { S.wl.email = v; if (S.wl.status === 'error') S.wl.status = ''; }
    else if (k === 'reg.name') S.reg.name = v;
    else if (k === 'reg.idNo') S.reg.idNo = v.replace(/[^0-9]/g, '');
    else if (k === 'cons.q') S.cons.q = v;
    else if (k === 'inst.q') S.inst.q = v;
    else if (k === 'cons.jname') S.cons.jname = v;
    else if (k === 'cons.jyears') S.cons.jyears = v;
    else if (k === 'cons.jbio') S.cons.jbio = v;
    else if (k === 'proj.q') S.proj.q = v;
    else if (k === 'feed.post') S.feed.post = v;
    else if (k === 'feed.q') S.feed.q = v;
    else if (k === 'chat.draft') S.chat.draft = v;
    else if (k.indexOf('feed.draft.') === 0) S.feed.drafts[k.slice(11)] = v;
    render();
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  if (LANG === 'en') { document.title = 'Capontra — connecting investors, founders and banks'; }
  document.documentElement.lang = LANG === 'en' ? 'en' : 'ar';
  document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
  var langA = document.getElementById('lang-switch');
  if (langA) {
    langA.textContent = LANG === 'en' ? 'العربية' : 'English';
    langA.setAttribute('href', LANG === 'en' ? '?lang=ar' : '?lang=en');
    langA.setAttribute('aria-label', LANG === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
  }
  window.addEventListener('hashchange', function () { window.scrollTo(0, 0); render(); });
  render();
})();
 + Math.round(n / 1000) + 'K';
    return ' '/': home, '/register': register, '/register-sim': registerSim, '/account': account, '/projects': projects, '/institutions': institutions, '/consultants': consultants, '/forum': forum, '/chat': chat, '/plan': plan, '/waitlist': waitlist, '/problems': problems };
  function path() { var h = location.hash.replace(/^#/, ''); return views[h] ? h : '/'; }

  /* translate text nodes and attributes that were not routed through t() */
  function translateDom(root) {
    if (LANG !== 'en' || !root) return;
    var d = window.I18N_EN || {}, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var s = node.nodeValue, k = s.trim();
      if (!k) return;
      if (Object.prototype.hasOwnProperty.call(d, k)) { node.nodeValue = s.replace(k, d[k]); return; }
      /* whitespace inside a node can differ from the dictionary key: try a normalised match */
      var kn = k.replace(/\s+/g, ' ');
      if (kn !== k && Object.prototype.hasOwnProperty.call(d, kn)) node.nodeValue = s.replace(k, d[kn]);
    });
    [].forEach.call(root.querySelectorAll('[placeholder],[aria-label],[title]'), function (el) {
      ['placeholder', 'aria-label', 'title'].forEach(function (at) {
        var v = el.getAttribute(at);
        if (v && Object.prototype.hasOwnProperty.call(d, v)) el.setAttribute(at, d[v]);
      });
    });
  }

  function render() {
    var p = path();
    var st = S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق';
    var sample = !(S.reg.submitted || S.reg.step > 1 || String(S.reg.name || '').trim());
    document.getElementById('acct').innerHTML = window.CapAuth ? CapAuth.acct() : '';
    nav.innerHTML = routes.map(function (r) { return '<a href="#' + r[0] + '"' + (r[0] === p ? ' class="on" aria-current="page"' : '') + '>' + esc(t(r[1])) + '</a>'; }).join('');
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-key');
    var pos = focus ? document.activeElement.selectionStart : null;
    var y = window.scrollY;
    app.innerHTML = views[p]();
    translateDom(app);
    /* also translate the static markup that lives in index.html outside #app */
    translateDom(document.body);
    renderModal();
    window.scrollTo(0, y);
    if (focus) { var el = app.querySelector('[data-key="' + focus + '"]'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} } }
  }

  var ACTIONS = {
    'home-role': function (a) { S.home.role = a; },
    'i-kind': function (a) { S.inst.kind = a; S.inst.open = null; },
    'i-ask': function (a) { S.inst.open = String(S.inst.open) === String(a) ? null : a; },
    'con-spec': function (a) { S.cons.spec = a; },
    'con-pick': function (a) { S.cons.to = a; },
    'con-clear': function () { S.cons.to = ''; S.cons.q = ''; },
    'con-ask': function () { var t = S.cons.q.trim(); if (t && S.cons.to) { S.cons.mine.unshift({ to: S.cons.to, text: t }); S.cons.q = ''; } },
    'con-jspec': function (a) { S.cons.jspec = a; },
    'con-join': function () { if (S.cons.jname.trim() && S.cons.jbio.trim()) { S.cons.joined = true; S.cons.jname = ''; S.cons.jbio = ''; S.cons.jyears = ''; } },
    'con-unjoin': function () { S.cons.joined = false; },
    'wl-send': function () {
      var w = S.wl, em = (w.email || '').trim();
      if ((w.hp || '').trim()) { w.status = 'error'; return; }
      if (!w.t0 || Date.now() - w.t0 < 4000) { return; }
      var now = Date.now(), KEY = 'capontra-wl-sends', hist = [];
      try { hist = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { hist = []; }
      hist = hist.filter(function (x) { return now - x < 3600000; });
      if (hist.length >= 3) { w.status = 'error'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { w.status = 'error'; return; }
      hist.push(now);
      try { localStorage.setItem(KEY, JSON.stringify(hist)); } catch (e) {}
      w.status = 'sending';
      QFORM.send('capontra-site', null, { access_key: 'e7067274-05b6-41ab-8166-37b385cc2ce0', subject: 'Capontra \u2014 waitlist: ' + (w.source || 'website'), from_name: 'Capontra', name: 'Capontra waitlist', email: em, message: 'Waitlist signup from the Capontra page.' })
        .then(function (r) { return r.json(); })
        .then(function (j) { w.status = j && j.success ? 'done' : 'error'; render(); })
        .catch(function () { w.status = 'error'; render(); });
    },
    'reg-role': function (a) { S.reg.role = a; },
    'reg-go': function (a) { S.reg.step = Number(a); if (Number(a) >= 3) S.reg.idNo = ''; },
    'reg-doc': function (a) { S.reg.doc = a; },
    'reg-tog': function (a) { S.reg[a] = !S.reg[a]; },
    'reg-submit': function () { S.reg.submitted = true; },
    'reg-agree': function () { S.reg.agree = !S.reg.agree; },
    'reg-reset': function () { S.reg = { role: 'entrepreneur', name: '', step: 1, agree: false, doc: 'id', docDone: false, selfie: false, cr: false, idNo: '', submitted: false }; },
    'p-sector': function (a) { S.proj.sector = a; },
    'p-open': function (a) { a = Number(a); S.proj.open = S.proj.open === a ? null : a; },
    'p-save': function (a) { flip(S.proj.saved, Number(a)); },
    'p-intro': function (a) { flip(S.proj.intro, Number(a)); },
    'p-demo': function () { S.proj.demo = !S.proj.demo; },
    'f-filter': function (a) { S.feed.filter = a; },
    'f-sort': function (a) { S.feed.sort = a; },
    'f-exp': function (a) { flip(S.feed.expanded, Number(a)); },
    'f-like': function (a) { flip(S.feed.liked, Number(a)); },
    'f-cm': function (a) { flip(S.feed.openC, Number(a)); },
    'f-share': function (a) { flip(S.feed.shared, Number(a)); },
    'f-save': function (a) { flip(S.feed.saved, Number(a)); },
    'f-contact': function (a) { flip(S.feed.contact, Number(a)); },
    'f-addc': function (a) { var t = (S.feed.drafts[a] || '').trim(); if (t) { (S.feed.extra[a] = S.feed.extra[a] || []).push({ n: 'أنت', r: 'عضو موثق', t: t }); S.feed.drafts[a] = ''; } },
    'f-post': function () { var t = S.feed.post.trim(); if (t) { S.feed.mine.unshift({ id: 100 + S.feed.mine.length, text: t, section: S.feed.filter === 'all' ? D.forumSections[0].name : S.feed.filter }); S.feed.post = ''; } },
    'c-pick': function (a) { S.chat.id = Number(a); S.chat.draft = ''; },
    'c-consent': function (a) { var id = S.chat.id, c = S.chat.consent[id] || [false, false]; c = c.slice(); c[Number(a)] = !c[Number(a)]; S.chat.consent[id] = c; },
    'c-send': function () { var t = S.chat.draft.trim(); if (t) { (S.chat.msgs[S.chat.id] = S.chat.msgs[S.chat.id] || []).push(t); S.chat.draft = ''; } },
  };

  var modal = document.getElementById('modal');
  function renderModal() {
    var m = S.modal;
    if (!m) { modal.innerHTML = ''; modal.className = ''; return; }
    modal.className = 'open';
    var body;
    if (m.type === 'report') {
      body = m.done
        ? '<h3>تم الإبلاغ</h3><p>شكرًا. سيراجع المشرفون البلاغ. (عرض تجريبي: لم يُرسل شيء.)</p><div class="row">' + btn('إغلاق', 'm-close', { primary: true }) + '</div>'
        : '<h3>سبب الإبلاغ</h3><p class="muted">اختر السبب الأقرب.</p><div class="reasons">' + REASONS.map(function (r) { return btn(r, 'm-reason', { arg: r, sel: m.reason === r }); }).join('') + '</div><div class="row">' + btn('إرسال البلاغ', 'm-send', { primary: true, disabled: !m.reason }) + btn('إلغاء', 'm-close') + '</div>';
    } else {
      body = '<div class="head">' + av(m.name) + '<div class="who"><b>' + esc(m.name) + '</b><span>' + (m.name === 'أنت' ? 'حالتك: ' + (S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق') : 'عضو موثق (مثال)') + '</span>'  + '</div></div>' + '<p class="muted">ملف تجريبي ببيانات وهمية.</p><div class="row">' + (m.name === 'أنت' ? '' : rbtn('member:' + m.name, 'compact')) + btn('إغلاق', 'm-close') + '</div>';
    }
    modal.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + body + '</div>';
    translateDom(modal);
  }
  ACTIONS['report'] = function (a) { S.modal = { type: 'report', key: a, reason: null, done: false }; };
  ACTIONS['profile'] = function (a) { S.modal = { type: 'profile', name: a }; };
  ACTIONS['m-close'] = function () { S.modal = null; };
  ACTIONS['m-reason'] = function (a) { S.modal.reason = a; };
  ACTIONS['m-send'] = function () { if (S.modal.reason) { if (!has(S.reports, S.modal.key)) S.reports.push(S.modal.key); S.modal.done = true; } };
  modal.addEventListener('click', function (ev) {
    if (ev.target === modal) { S.modal = null; render(); return; }
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.modal) { S.modal = null; render(); } });

  document.getElementById('acct').addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (t && ACTIONS[t.getAttribute('data-a')]) { ACTIONS[t.getAttribute('data-a')](t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('input', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-key');
    if (!k) return;
    var v = ev.target.value;
    if (k === 'wl.email') { S.wl.email = v; if (S.wl.status === 'error') S.wl.status = ''; }
    else if (k === 'reg.name') S.reg.name = v;
    else if (k === 'reg.idNo') S.reg.idNo = v.replace(/[^0-9]/g, '');
    else if (k === 'cons.q') S.cons.q = v;
    else if (k === 'inst.q') S.inst.q = v;
    else if (k === 'cons.jname') S.cons.jname = v;
    else if (k === 'cons.jyears') S.cons.jyears = v;
    else if (k === 'cons.jbio') S.cons.jbio = v;
    else if (k === 'proj.q') S.proj.q = v;
    else if (k === 'feed.post') S.feed.post = v;
    else if (k === 'feed.q') S.feed.q = v;
    else if (k === 'chat.draft') S.chat.draft = v;
    else if (k.indexOf('feed.draft.') === 0) S.feed.drafts[k.slice(11)] = v;
    render();
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  if (LANG === 'en') { document.title = 'Capontra — connecting investors, founders and banks'; }
  document.documentElement.lang = LANG === 'en' ? 'en' : 'ar';
  document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
  var langA = document.getElementById('lang-switch');
  if (langA) {
    langA.textContent = LANG === 'en' ? 'العربية' : 'English';
    langA.setAttribute('href', LANG === 'en' ? '?lang=ar' : '?lang=en');
    langA.setAttribute('aria-label', LANG === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
  }
  window.addEventListener('hashchange', function () { window.scrollTo(0, 0); render(); });
  render();
})();
 + n;
  }
  var INV_BUCKETS = { s: [0, 50000], m: [50000, 250000], l: [250000, 1000000], xl: [1000000, Infinity] };
  function investors() {
    var v = S.inv, all = D.investors || [];
    function pairs(a) { return a.map(function (p) { return { value: p[0], label: p[1] }; }); }
    var kinds = pairs([['all', tt('كل الأنواع', 'All types')], ['angel', tt('مستثمر فردي', 'Angel')], ['vc', tt('صندوق رأس مال', 'VC fund')], ['family', tt('مكتب عائلة', 'Family office')], ['bank', tt('بنك', 'Bank')], ['accel', tt('مسرّعة', 'Accelerator')]]);
    var cheques = pairs([['all', tt('أي حجم شيك', 'Any cheque')], ['s', tt('حتى ٥٠ ألف', 'Up to 50K')], ['m', tt('٥٠–٢٥٠ ألف', '50K–250K')], ['l', tt('٢٥٠ ألف–١ مليون', '250K–1M')], ['xl', tt('أكثر من مليون', '1M+')]]);
    var secs = pairs([['all', tt('كل القطاعات', 'All sectors')]].concat(['تقنية', 'صحة', 'صناعة', 'طاقة'].map(function (s) { return [s, t(s)]; })));
    var stgs = pairs([['all', tt('كل المراحل', 'All stages')]].concat(['بذرة', 'نمو', 'توسعة'].map(function (s) { return [s, t(s)]; })));
    function fit(x) {
      if (v.kind !== 'all' && x.kind !== v.kind) return false;
      if (v.sector !== 'all' && has(x.sectors, v.sector) === false) return false;
      if (v.stage !== 'all' && has(x.stages, v.stage) === false) return false;
      if (v.cheque !== 'all') {
        var b = INV_BUCKETS[v.cheque];
        if (x.chequeMax <= b[0] || x.chequeMin >= b[1]) return false;
      }
      return true;
    }
    var out = all.filter(fit);
    var cards = out.map(function (x) {
      return '<div class="panel"><h3>' + esc(x.name) + '</h3>' +
        facts([[tt('النوع', 'Type'), x.kindLabel], [tt('المكان', 'Place'), x.place], [tt('حجم الشيك', 'Cheque'), money(x.chequeMin) + ' – ' + money(x.chequeMax)], [tt('القطاعات', 'Sectors'), x.sectors.join(' · ')], [tt('المراحل', 'Stages'), x.stages.join(' · ')]]) +
        '<p>' + esc(x.about) + '</p></div>';
    }).join('') || '<div class="panel"><p>' + esc(tt('مفيش مستثمر مطابق للفلاتر دي. وسّع الفلتر.', 'No investor matches these filters. Widen them.')) + '</p></div>';
    return group(tt('المستثمرون', 'Investors'), tt('فلترة المستثمرين بحجم الشيك والقطاع والمرحلة', 'Filter investors by cheque, sector and stage'),
      callout(tt('بيانات أمثلة', 'Sample data'), tt('الملفات دي أمثلة للعرض، مش مستثمرين مسجلين، ومفيش رقم هنا عرض تمويل. التعارف بيبدأ من صفحة المشروع.', 'These profiles are display samples, not registered investors, and no figure here is a funding offer. Introductions start from a project page.'), true) +
      '<div class="row"><div class="label">' + esc(tt('النوع', 'Type')) + '</div>' + chips(kinds, v.kind, 'inv-kind') + '</div>' +
      '<div class="row"><div class="label">' + esc(tt('حجم الشيك', 'Cheque size')) + '</div>' + chips(cheques, v.cheque, 'inv-cheque') + '</div>' +
      '<div class="row"><div class="label">' + esc(tt('القطاع', 'Sector')) + '</div>' + chips(secs, v.sector, 'inv-sector') + '</div>' +
      '<div class="row"><div class="label">' + esc(tt('المرحلة', 'Stage')) + '</div>' + chips(stgs, v.stage, 'inv-stage') + '</div>' +
      '<p class="muted">' + esc(tt('المعروض: ', 'Showing: ') + out.length + tt(' من ', ' of ') + all.length) + '</p>' +
      '<div class="grid">' + cards + '</div>');
  }

  var views = { '/': home, '/register': register, '/register-sim': registerSim, '/account': account, '/projects': projects, '/institutions': institutions, '/consultants': consultants, '/forum': forum, '/chat': chat, '/plan': plan, '/waitlist': waitlist, '/problems': problems };
  function path() { var h = location.hash.replace(/^#/, ''); return views[h] ? h : '/'; }

  /* translate text nodes and attributes that were not routed through t() */
  function translateDom(root) {
    if (LANG !== 'en' || !root) return;
    var d = window.I18N_EN || {}, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var s = node.nodeValue, k = s.trim();
      if (!k) return;
      if (Object.prototype.hasOwnProperty.call(d, k)) { node.nodeValue = s.replace(k, d[k]); return; }
      /* whitespace inside a node can differ from the dictionary key: try a normalised match */
      var kn = k.replace(/\s+/g, ' ');
      if (kn !== k && Object.prototype.hasOwnProperty.call(d, kn)) node.nodeValue = s.replace(k, d[kn]);
    });
    [].forEach.call(root.querySelectorAll('[placeholder],[aria-label],[title]'), function (el) {
      ['placeholder', 'aria-label', 'title'].forEach(function (at) {
        var v = el.getAttribute(at);
        if (v && Object.prototype.hasOwnProperty.call(d, v)) el.setAttribute(at, d[v]);
      });
    });
  }

  function render() {
    var p = path();
    var st = S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق';
    var sample = !(S.reg.submitted || S.reg.step > 1 || String(S.reg.name || '').trim());
    document.getElementById('acct').innerHTML = window.CapAuth ? CapAuth.acct() : '';
    nav.innerHTML = routes.map(function (r) { return '<a href="#' + r[0] + '"' + (r[0] === p ? ' class="on" aria-current="page"' : '') + '>' + esc(t(r[1])) + '</a>'; }).join('');
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-key');
    var pos = focus ? document.activeElement.selectionStart : null;
    var y = window.scrollY;
    app.innerHTML = views[p]();
    translateDom(app);
    /* also translate the static markup that lives in index.html outside #app */
    translateDom(document.body);
    renderModal();
    window.scrollTo(0, y);
    if (focus) { var el = app.querySelector('[data-key="' + focus + '"]'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} } }
  }

  var ACTIONS = {
    'home-role': function (a) { S.home.role = a; },
    'i-kind': function (a) { S.inst.kind = a; S.inst.open = null; },
    'i-ask': function (a) { S.inst.open = String(S.inst.open) === String(a) ? null : a; },
    'con-spec': function (a) { S.cons.spec = a; },
    'con-pick': function (a) { S.cons.to = a; },
    'con-clear': function () { S.cons.to = ''; S.cons.q = ''; },
    'con-ask': function () { var t = S.cons.q.trim(); if (t && S.cons.to) { S.cons.mine.unshift({ to: S.cons.to, text: t }); S.cons.q = ''; } },
    'con-jspec': function (a) { S.cons.jspec = a; },
    'con-join': function () { if (S.cons.jname.trim() && S.cons.jbio.trim()) { S.cons.joined = true; S.cons.jname = ''; S.cons.jbio = ''; S.cons.jyears = ''; } },
    'con-unjoin': function () { S.cons.joined = false; },
    'wl-send': function () {
      var w = S.wl, em = (w.email || '').trim();
      if ((w.hp || '').trim()) { w.status = 'error'; return; }
      if (!w.t0 || Date.now() - w.t0 < 4000) { return; }
      var now = Date.now(), KEY = 'capontra-wl-sends', hist = [];
      try { hist = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { hist = []; }
      hist = hist.filter(function (x) { return now - x < 3600000; });
      if (hist.length >= 3) { w.status = 'error'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { w.status = 'error'; return; }
      hist.push(now);
      try { localStorage.setItem(KEY, JSON.stringify(hist)); } catch (e) {}
      w.status = 'sending';
      QFORM.send('capontra-site', null, { access_key: 'e7067274-05b6-41ab-8166-37b385cc2ce0', subject: 'Capontra \u2014 waitlist: ' + (w.source || 'website'), from_name: 'Capontra', name: 'Capontra waitlist', email: em, message: 'Waitlist signup from the Capontra page.' })
        .then(function (r) { return r.json(); })
        .then(function (j) { w.status = j && j.success ? 'done' : 'error'; render(); })
        .catch(function () { w.status = 'error'; render(); });
    },
    'reg-role': function (a) { S.reg.role = a; },
    'reg-go': function (a) { S.reg.step = Number(a); if (Number(a) >= 3) S.reg.idNo = ''; },
    'reg-doc': function (a) { S.reg.doc = a; },
    'reg-tog': function (a) { S.reg[a] = !S.reg[a]; },
    'reg-submit': function () { S.reg.submitted = true; },
    'reg-agree': function () { S.reg.agree = !S.reg.agree; },
    'reg-reset': function () { S.reg = { role: 'entrepreneur', name: '', step: 1, agree: false, doc: 'id', docDone: false, selfie: false, cr: false, idNo: '', submitted: false }; },
    'p-sector': function (a) { S.proj.sector = a; },
    'p-open': function (a) { a = Number(a); S.proj.open = S.proj.open === a ? null : a; },
    'p-save': function (a) { flip(S.proj.saved, Number(a)); },
    'p-intro': function (a) { flip(S.proj.intro, Number(a)); },
    'p-demo': function () { S.proj.demo = !S.proj.demo; },
    'f-filter': function (a) { S.feed.filter = a; },
    'f-sort': function (a) { S.feed.sort = a; },
    'f-exp': function (a) { flip(S.feed.expanded, Number(a)); },
    'f-like': function (a) { flip(S.feed.liked, Number(a)); },
    'f-cm': function (a) { flip(S.feed.openC, Number(a)); },
    'f-share': function (a) { flip(S.feed.shared, Number(a)); },
    'f-save': function (a) { flip(S.feed.saved, Number(a)); },
    'f-contact': function (a) { flip(S.feed.contact, Number(a)); },
    'f-addc': function (a) { var t = (S.feed.drafts[a] || '').trim(); if (t) { (S.feed.extra[a] = S.feed.extra[a] || []).push({ n: 'أنت', r: 'عضو موثق', t: t }); S.feed.drafts[a] = ''; } },
    'f-post': function () { var t = S.feed.post.trim(); if (t) { S.feed.mine.unshift({ id: 100 + S.feed.mine.length, text: t, section: S.feed.filter === 'all' ? D.forumSections[0].name : S.feed.filter }); S.feed.post = ''; } },
    'c-pick': function (a) { S.chat.id = Number(a); S.chat.draft = ''; },
    'c-consent': function (a) { var id = S.chat.id, c = S.chat.consent[id] || [false, false]; c = c.slice(); c[Number(a)] = !c[Number(a)]; S.chat.consent[id] = c; },
    'c-send': function () { var t = S.chat.draft.trim(); if (t) { (S.chat.msgs[S.chat.id] = S.chat.msgs[S.chat.id] || []).push(t); S.chat.draft = ''; } },
  };

  var modal = document.getElementById('modal');
  function renderModal() {
    var m = S.modal;
    if (!m) { modal.innerHTML = ''; modal.className = ''; return; }
    modal.className = 'open';
    var body;
    if (m.type === 'report') {
      body = m.done
        ? '<h3>تم الإبلاغ</h3><p>شكرًا. سيراجع المشرفون البلاغ. (عرض تجريبي: لم يُرسل شيء.)</p><div class="row">' + btn('إغلاق', 'm-close', { primary: true }) + '</div>'
        : '<h3>سبب الإبلاغ</h3><p class="muted">اختر السبب الأقرب.</p><div class="reasons">' + REASONS.map(function (r) { return btn(r, 'm-reason', { arg: r, sel: m.reason === r }); }).join('') + '</div><div class="row">' + btn('إرسال البلاغ', 'm-send', { primary: true, disabled: !m.reason }) + btn('إلغاء', 'm-close') + '</div>';
    } else {
      body = '<div class="head">' + av(m.name) + '<div class="who"><b>' + esc(m.name) + '</b><span>' + (m.name === 'أنت' ? 'حالتك: ' + (S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق') : 'عضو موثق (مثال)') + '</span>'  + '</div></div>' + '<p class="muted">ملف تجريبي ببيانات وهمية.</p><div class="row">' + (m.name === 'أنت' ? '' : rbtn('member:' + m.name, 'compact')) + btn('إغلاق', 'm-close') + '</div>';
    }
    modal.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + body + '</div>';
    translateDom(modal);
  }
  ACTIONS['report'] = function (a) { S.modal = { type: 'report', key: a, reason: null, done: false }; };
  ACTIONS['profile'] = function (a) { S.modal = { type: 'profile', name: a }; };
  ACTIONS['m-close'] = function () { S.modal = null; };
  ACTIONS['m-reason'] = function (a) { S.modal.reason = a; };
  ACTIONS['m-send'] = function () { if (S.modal.reason) { if (!has(S.reports, S.modal.key)) S.reports.push(S.modal.key); S.modal.done = true; } };
  modal.addEventListener('click', function (ev) {
    if (ev.target === modal) { S.modal = null; render(); return; }
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.modal) { S.modal = null; render(); } });

  document.getElementById('acct').addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (t && ACTIONS[t.getAttribute('data-a')]) { ACTIONS[t.getAttribute('data-a')](t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-a]');
    if (!t || t.disabled) return;
    var fn = ACTIONS[t.getAttribute('data-a')];
    if (fn) { fn(t.getAttribute('data-arg')); render(); }
  });
  app.addEventListener('input', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-key');
    if (!k) return;
    var v = ev.target.value;
    if (k === 'wl.email') { S.wl.email = v; if (S.wl.status === 'error') S.wl.status = ''; }
    else if (k === 'reg.name') S.reg.name = v;
    else if (k === 'reg.idNo') S.reg.idNo = v.replace(/[^0-9]/g, '');
    else if (k === 'cons.q') S.cons.q = v;
    else if (k === 'inst.q') S.inst.q = v;
    else if (k === 'cons.jname') S.cons.jname = v;
    else if (k === 'cons.jyears') S.cons.jyears = v;
    else if (k === 'cons.jbio') S.cons.jbio = v;
    else if (k === 'proj.q') S.proj.q = v;
    else if (k === 'feed.post') S.feed.post = v;
    else if (k === 'feed.q') S.feed.q = v;
    else if (k === 'chat.draft') S.chat.draft = v;
    else if (k.indexOf('feed.draft.') === 0) S.feed.drafts[k.slice(11)] = v;
    render();
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  if (LANG === 'en') { document.title = 'Capontra — connecting investors, founders and banks'; }
  document.documentElement.lang = LANG === 'en' ? 'en' : 'ar';
  document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
  var langA = document.getElementById('lang-switch');
  if (langA) {
    langA.textContent = LANG === 'en' ? 'العربية' : 'English';
    langA.setAttribute('href', LANG === 'en' ? '?lang=ar' : '?lang=en');
    langA.setAttribute('aria-label', LANG === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
  }
  window.addEventListener('hashchange', function () { window.scrollTo(0, 0); render(); });
  render();
})();
