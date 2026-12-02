(function () {
  'use strict';
  var D = window.DATA;
  'use strict';
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var S = {
    home: { role: 'investor' },
    reg: { role: 'entrepreneur', name: '', step: 1, agree: false, doc: 'id', docDone: false, selfie: false, cr: false, idNo: '', submitted: false },
    proj: { sector: 'all', q: '', open: null, saved: [], intro: [] },
    feed: { filter: 'all', liked: [], openC: [], expanded: [], contact: [], shared: [], reported: [], drafts: {}, extra: {}, mine: [], post: '' },
    chat: { id: 1, consent: {}, msgs: {}, draft: '' },
    reports: [], modal: null
  };
  var REASONS = ['محتوى مزعج أو إعلاني', 'احتيال أو انتحال صفة', 'محتوى مسيء', 'معلومات مضللة', 'سبب آخر'];
  var routes = [['/', 'الرئيسية'], ['/register', 'التسجيل'], ['/projects', 'المشاريع'], ['/forum', 'المنتدى'], ['/chat', 'المحادثات'], ['/plan', 'الخطة']];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function has(a, x) { return a.indexOf(x) !== -1; }
  function flip(a, x) { var i = a.indexOf(x); if (i === -1) a.push(x); else a.splice(i, 1); }
  function btn(label, action, o) {
    o = o || {};
    var cls = [o.primary ? 'primary' : '', o.sel ? 'sel' : '', o.compact ? 'compact' : ''].join(' ').trim();
    return '<button type="button" data-a="' + action + '"' + (o.arg !== undefined ? ' data-arg="' + esc(o.arg) + '"' : '') + (cls ? ' class="' + cls + '"' : '') + (o.disabled ? ' disabled' : '') + '>' + esc(label) + '</button>';
  }
  function chips(options, value, action) {
    return '<div class="chips">' + options.map(function (o) { return btn(o.label, action, { arg: o.value, sel: o.value === value }); }).join('') + '</div>';
  }
  function field(label, key, value) {
    return '<label class="field"><span class="label">' + esc(label) + '</span><input type="text" data-key="' + esc(key) + '" value="' + esc(value) + '"></label>';
  }
  function callout(title, text, warn) { return '<div class="callout' + (warn ? ' warn' : '') + '"><b>' + esc(title) + '</b>' + text + '</div>'; }
  function facts(items) { return '<div class="facts">' + items.map(function (i) { return '<div><span>' + esc(i[0]) + '</span><span>' + esc(i[1]) + '</span></div>'; }).join('') + '</div>'; }
  function ol(items) { return '<ol class="list">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol>'; }
  function group(label, heading, body) { return '<section><div><div class="label">' + esc(label) + '</div><h2>' + esc(heading) + '</h2></div>' + body + '</section>'; }
  function av(name, sm) { return '<span class="av' + (sm ? ' sm' : '') + '" aria-hidden="true">' + esc(name.trim().charAt(0)) + '</span>'; }
  function mid(name) { var h = 0, i; for (i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 900000; return 'CP-' + String(100000 + h); }
  var MY_ID = 'CP-482913';
  function memberId(name) { return name === 'أنت' ? MY_ID : mid(name); }
  function isReported(k) { return has(S.reports, k); }
  function rbtn(key, cls) { return '<button type="button" class="' + (cls || 'link') + '" data-a="report" data-arg="' + esc(key) + '"' + (isReported(key) ? ' disabled' : '') + '>' + (isReported(key) ? 'تم الإبلاغ' : 'إبلاغ') + '</button>'; }
  function nameBtn(name) { return '<button type="button" class="name" data-a="profile" data-arg="' + esc(name) + '">' + esc(name) + '</button>'; }
  function roleLabel(v) { return D.roles.filter(function (r) { return r.value === v; })[0].label; }

  function home() {
    var info = D.roleInfo[S.home.role];
    return '<div class="stats"><div><b>6</b><span>مشاريع نموذجية</span></div><div><b>4</b><span>أنواع حسابات</span></div><div><b>12+</b><span>لغة (مرحلة لاحقة)</span></div></div>' +
      group('ابدأ', 'من أنت على المنصة؟', chips(D.roles, S.home.role, 'home-role') +
        '<div class="panel"><h3>' + esc(info.title) + '</h3><p>' + esc(info.text) + '</p>' + ol(info.steps) + '<a class="btn" href="#/register">ابدأ التسجيل</a></div>') +
      group('لماذا', 'كل الأطراف في مكان واحد', '<div class="grid">' + [
        ['حسابات موثقة', 'الهوية والترخيص يُراجعان قبل ظهور الحساب.'], ['مشاريع واضحة', 'صفحة لكل مشروع فيها المبلغ والمرحلة والفريق.'],
        ['نقاش منظم', 'منتدى بأقسام، وإشراف بالفلترة والبلاغات.'], ['محادثة بموافقة', 'لا تبدأ المحادثة الخاصة إلا بموافقة الطرفين.']
      ].map(function (c) { return '<div class="panel"><h3>' + c[0] + '</h3><p>' + c[1] + '</p></div>'; }).join('') + '</div>') +
      callout('لا نمسك أموالًا', 'المنصة تجمع الأطراف فقط. أي اتفاق أو تحويل مالي يتم بين الطرفين مباشرة أو عبر جهة مرخصة.', true);
  }

  function register() {
    var r = S.reg, labels = ['بيانات الحساب', 'توثيق الهوية (KYC)', 'الموافقة'];
    var body = '<div class="steps">' + labels.map(function (l, i) { return '<span class="' + (i + 1 <= r.step ? 'on' : '') + '">' + (i + 1) + '. ' + l + '</span>'; }).join('') + '</div>';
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
    if (r.step === 4) body += callout('تم استلام الطلب', 'شكرًا ' + esc(r.name) + '. حسابك (' + roleLabel(r.role) + ') قيد المراجعة، ورقم عضويتك ' + MY_ID + ' (مثال). هذه محاكاة ولم يُحفظ أي شيء.') + btn('ابدأ من جديد', 'reg-reset', { compact: true });
    return group('التسجيل', r.step > 3 ? 'تم الإرسال' : 'الخطوة ' + r.step + ' من 3: ' + labels[r.step - 1], body);
  }

  var OWNERS = ['كريم عادل', 'منى الشريف', 'خالد النجار', 'أنيا شميدت', 'مايكل ترودو', 'جيمس كارتر'];
  function owner(x) { return OWNERS[(x.number - 1) % OWNERS.length]; }
  function projects() {
    var p = S.proj;
    var list = D.projects.filter(function (x) { return (p.sector === 'all' || x.sector === p.sector) && (p.q === '' || x.name.indexOf(p.q) !== -1 || x.country.indexOf(p.q) !== -1); });
    var cards = list.map(function (x) {
      var open = p.open === x.number;
      return '<div class="panel"><div><span class="pnum">' + x.number + '.</span><b>' + esc(x.name) + '</b><div class="muted">' + esc(x.sector + ' · ' + x.country + ' · ' + x.stage) + '</div><div class="muted">صاحب المشروع: ' + nameBtn(owner(x)) + ' · رقم العضوية: <bdi>' + memberId(owner(x)) + '</bdi></div></div>' +
        '<p>المبلغ المطلوب: ' + x.ask.toLocaleString('en-US') + ' ألف دولار</p>' +
        (open ? '<p>' + esc(x.summary) + '</p>' + projReviewsHtml(x.number) + facts([['الإيرادات', x.revenue], ['الفريق', x.team], ['المرحلة', x.stage]]) + btn(has(p.intro, x.number) ? 'تم إرسال طلب التعارف' : 'اطلب التعارف', 'p-intro', { arg: x.number, primary: has(p.intro, x.number) }) : '') +
        '<div class="row">' + btn(open ? 'إخفاء التفاصيل' : 'التفاصيل', 'p-open', { arg: x.number, compact: true }) + btn(has(p.saved, x.number) ? 'محفوظ' : 'احفظ', 'p-save', { arg: x.number, compact: true, sel: has(p.saved, x.number) }) + rbtn('project:' + x.number, 'link') + '</div></div>';
    }).join('');
    return group('المشاريع', list.length + ' مشاريع موثقة', field('بحث بالاسم أو الدولة', 'proj.q', p.q) + chips(D.sectors, p.sector, 'p-sector') +
      (list.length ? '' : callout('لا نتائج', 'غيّر البحث أو القطاع.')) + '<div class="grid">' + cards + '</div>' +
      '<p class="muted">المحفوظ: ' + p.saved.length + ' · طلبات التعارف: ' + p.intro.length + '. كل المشاريع أمثلة للعرض، والمبالغ بالألف دولار.</p>');
  }

  function forum() {
    var f = S.feed;
    var opts = [{ value: 'all', label: 'الكل' }].concat(D.forumSections.map(function (x) { return { value: x.name, label: x.name }; }));
    var mine = f.mine.map(function (m) { return { id: m.id, name: 'أنت', role: 'عضو موثق', place: 'مصر', time: 'الآن', section: m.section, text: m.text, likes: 0, comments: [] }; });
    var all = mine.concat(D.feedPosts).filter(function (p) { return f.filter === 'all' || p.section === f.filter; });
    var posts = all.map(function (p) {
      var comments = p.comments.concat(f.extra[p.id] || []);
      var liked = has(f.liked, p.id), exp = has(f.expanded, p.id), openC = has(f.openC, p.id), draft = f.drafts[p.id] || '';
      return '<article class="post"><div class="head">' + av(p.name) + '<div class="who">' + nameBtn(p.name) + '<span>رقم العضوية: <bdi>' + memberId(p.name) + '</bdi></span><span>' + esc(p.role + ' · ' + p.place) + '</span><span>' + esc(p.time + ' · ' + p.section) + '</span></div>' + rbtn('post:' + p.id, 'link rep') + '</div>' +
        '<p class="text' + (exp ? '' : ' clamp') + '">' + esc(p.text) + '</p>' +
        (p.text.length > 90 ? '<button type="button" class="link" data-a="f-exp" data-arg="' + p.id + '">' + (exp ? 'عرض أقل' : 'عرض المزيد') + '</button>' : '') +
        '<div class="counts"><span>' + (p.likes + (liked ? 1 : 0)) + ' إعجاب</span><span>' + comments.length + ' تعليقات</span></div>' +
        '<div class="actions">' +
        '<button type="button" class="' + (liked ? 'on' : '') + '" data-a="f-like" data-arg="' + p.id + '">' + (liked ? 'أعجبني ✓' : 'أعجبني') + '</button>' +
        '<button type="button" data-a="f-cm" data-arg="' + p.id + '">تعليق</button>' +
        '<button type="button" class="' + (has(f.shared, p.id) ? 'on' : '') + '" data-a="f-share" data-arg="' + p.id + '">' + (has(f.shared, p.id) ? 'تمت المشاركة' : 'مشاركة') + '</button>' +
        '<button type="button" class="' + (has(f.contact, p.id) ? 'on' : '') + '" data-a="f-contact" data-arg="' + p.id + '">' + (has(f.contact, p.id) ? 'تم الطلب' : 'تواصل') + '</button></div>' +
        (has(f.contact, p.id) ? '<p class="muted">أُرسل طلب تواصل إلى ' + esc(p.name) + '. تُفتح المحادثة الخاصة بعد موافقة الطرفين على الإشراف.</p>' : '') +
        (openC ? '<div class="comments">' + comments.map(function (c, ci) { return '<div class="comment">' + av(c.n, true) + '<div class="bubble">' + nameBtn(c.n) + '<span>رقم العضوية: <bdi>' + memberId(c.n) + '</bdi> · ' + esc(c.r) + '</span><p>' + esc(c.t) + '</p>' + rbtn('comment:' + p.id + ':' + ci, 'link') + '</div></div>'; }).join('') +
          field('اكتب تعليقًا', 'feed.draft.' + p.id, draft) + btn('نشر التعليق', 'f-addc', { arg: p.id, compact: true, disabled: !draft.trim() }) + '</div>' : '') + '</article>';
    }).join('');
    return group('المنتدى', 'آخر المنشورات',
      '<div class="post composer"><div class="head">' + av('أنت') + '<div class="who"><b>أنت</b><span>رقم العضوية: <bdi>' + MY_ID + '</bdi></span></div></div>' + field('شارك فكرة أو سؤالًا مع الأعضاء', 'feed.post', f.post) + btn('نشر', 'f-post', { compact: true, disabled: !f.post.trim() }) + '</div>' +
      chips(opts, f.filter, 'f-filter') + posts + callout('الإشراف', 'المحتوى العام يُراقب بفلترة آلية وبلاغات المستخدمين ويراجعه مشرفون. المنشورات والأسماء هنا أمثلة.'));
  }

  function chat() {
    var c = S.chat, ch = D.chats.filter(function (x) { return x.id === c.id; })[0];
    var cs = c.consent[c.id] || [false, false], both = cs[0] && cs[1];
    var body = chips(D.chats.map(function (x) { return { value: x.id, label: x.who }; }), c.id, 'c-pick') +
      facts([['العضو الآخر', ch.who + ' · رقم العضوية ' + memberId(ch.who)], ['الموضوع', ch.about], ['موافقتك (الطرف الأول)', cs[0] ? 'تمت' : 'لم تتم'], ['موافقة الطرف الآخر', cs[1] ? 'تمت' : 'لم تتم']]) +
      '<div class="row">' + btn(cs[0] ? 'موافقتك مسجلة' : 'أوافق على الإشراف', 'c-consent', { arg: 0, compact: true, sel: cs[0] }) + btn(cs[1] ? 'الطرف الآخر وافق' : 'محاكاة: الطرف الآخر يوافق', 'c-consent', { arg: 1, compact: true, sel: cs[1] }) + '</div>';
    if (!both) body += callout('المحادثة مغلقة', 'تفتح بعد موافقة الطرفين. تُسجل الموافقة بالوقت لحماية حق الطرفين.', true);
    else body += '<div class="panel"><div class="msg"><div class="muted">' + nameBtn(ch.who) + ' · رقم العضوية: <bdi>' + memberId(ch.who) + '</bdi></div>' + esc(ch.first) + '<div>' + rbtn('msg:' + c.id + ':0', 'link') + '</div></div>' + (c.msgs[c.id] || []).map(function (m, i) { return '<div class="msg me">' + esc(m) + '<div>' + rbtn('msg:' + c.id + ':' + (i + 1), 'link light') + '</div></div>'; }).join('') +
      field('رسالتك', 'chat.draft', c.draft) + btn('إرسال', 'c-send', { compact: true, disabled: !c.draft.trim() }) + '<p class="muted">الإشراف بفلترة آلية فقط. تُفتح المحادثة للمراجعة عند وجود بلاغ.</p></div>';
    return group('المحادثات الخاصة', 'موافقة الطرفين أولًا', body);
  }

  function plan() {
    return group('الخطة', 'النسخة الأولى (MVP)', ol(['التسجيل مع توثيق الهوية (KYC) عبر مزوّد مرخص: مستثمر، رائد أعمال، بنك، رجل أعمال.', 'عرض المشاريع مع بحث وفلاتر وطلب تعارف.', 'خلاصة منشورات بأسلوب LinkedIn: منشورات وتعليقات وإعجاب وتواصل وإبلاغ.', 'دردشة داخلية بموافقة الطرفين المسجلة.'])) +
      group('المراحل', 'بعد النسخة الأولى', ol(['النسخة الأولى: كما فوق.', 'اللغات: أكثر من 12 لغة، واللغة حسب منطقة الزائر مع زر للتغيير.', 'أفكار تطوير: غرف بيانات آمنة للمستثمرين، تنبيهات حسب الاهتمام، تقارير للبنوك، تطبيق جوال، ولوحة إشراف وبلاغات.'])) +
      group('الانتشار', 'ترتيب الأسواق', ol(['أوروبا وأمريكا وكندا وأستراليا', 'آسيا', 'الخليج وباقي العالم'])) +
      callout('قبل الإطلاق الفعلي', 'الخصوصية (GDPR وغيره) والتراخيص المالية تحتاج مراجعة قانونية في كل دولة. واسم كابونترا يحتاج فحص علامة تجارية رسمي (فئات 9 و35 و36 و42) وتأكيد النطاق عند مسجّل نطاقات قبل الإطلاق.', true);
  }


  var REVIEWERS = ['Emma Clarke', 'أحمد سمير', 'Sara Mansour', 'خالد الراشد', 'Jonas Weber', 'نور الهدى', 'Omar Haddad'];
  var RDATES = ['2026-11-04', '2026-11-12', '2026-11-19', '2026-11-25'];
  function projReviews(num) {
    var n = Number(num) || 1;
    return [0, 1, 2].map(function (i) { return { who: REVIEWERS[(n + i * 2) % REVIEWERS.length], score: 3 + ((n + i) % 3), date: RDATES[(n + i) % RDATES.length], note: ['عرض واضح وأرقام مفهومة.', 'الفريق جاد والخطة قابلة للتنفيذ.', 'يحتاج مزيدًا من التفاصيل المالية.'][(n + i) % 3] }; });
  }
  function projRating(num) { var r = projReviews(num), t = 0; r.forEach(function (x) { t += x.score; }); return (t / r.length).toFixed(1); }
  function projReviewsHtml(num) {
    return '<div class="item"><b>تقييم المشروع: ' + projRating(num) + ' من 5</b><span class="muted">تقييم للمشروع نفسه وليس للأشخاص. يظهر اسم المراجع ورقم عضويته وتاريخ المراجعة.</span>' +
      projReviews(num).map(function (r) { return '<div class="rev"><span>' + nameBtn(r.who) + ' · <bdi>' + memberId(r.who) + '</bdi> · ' + r.date + '</span><span>' + r.score + ' من 5 · ' + esc(r.note) + '</span></div>'; }).join('') + '</div>';
  }

  var views = { '/': home, '/register': register, '/projects': projects, '/forum': forum, '/chat': chat, '/plan': plan };
  function path() { var h = location.hash.replace(/^#/, ''); return views[h] ? h : '/'; }

  function render() {
    var p = path();
    var st = S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق';
    document.getElementById('acct').innerHTML = '<span class="av sm" aria-hidden="true">أ</span><span><b>حسابك</b> · رقم العضوية <bdi>' + MY_ID + '</bdi> (مثال)</span><span class="badge' + (S.reg.step > 3 ? ' pend' : '') + '">' + st + '</span><button type="button" class="link" data-a="profile" data-arg="أنت">حسابي</button>';
    nav.innerHTML = routes.map(function (r) { return '<a href="#' + r[0] + '"' + (r[0] === p ? ' class="on" aria-current="page"' : '') + '>' + r[1] + '</a>'; }).join('');
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-key');
    var pos = focus ? document.activeElement.selectionStart : null;
    var y = window.scrollY;
    app.innerHTML = views[p]();
    renderModal();
    window.scrollTo(0, y);
    if (focus) { var el = app.querySelector('[data-key="' + focus + '"]'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} } }
  }

  var ACTIONS = {
    'home-role': function (a) { S.home.role = a; },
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
    'f-filter': function (a) { S.feed.filter = a; },
    'f-exp': function (a) { flip(S.feed.expanded, Number(a)); },
    'f-like': function (a) { flip(S.feed.liked, Number(a)); },
    'f-cm': function (a) { flip(S.feed.openC, Number(a)); },
    'f-share': function (a) { flip(S.feed.shared, Number(a)); },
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
      body = '<div class="head">' + av(m.name) + '<div class="who"><b>' + esc(m.name) + '</b><span>رقم العضوية: <bdi>' + memberId(m.name) + '</bdi></span><span>' + (m.name === 'أنت' ? 'حالتك: ' + (S.reg.step > 3 ? 'قيد المراجعة' : 'غير موثق') : 'عضو موثق (مثال)') + '</span>'  + '</div></div>' + '<p class="muted">ملف تجريبي ببيانات وهمية.</p><div class="row">' + (m.name === 'أنت' ? '' : rbtn('member:' + m.name, 'compact')) + btn('إغلاق', 'm-close') + '</div>';
    }
    modal.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + body + '</div>';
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
    if (k === 'reg.name') S.reg.name = v;
    else if (k === 'reg.idNo') S.reg.idNo = v.replace(/[^0-9]/g, '');
    else if (k === 'proj.q') S.proj.q = v;
    else if (k === 'feed.post') S.feed.post = v;
    else if (k === 'chat.draft') S.chat.draft = v;
    else if (k.indexOf('feed.draft.') === 0) S.feed.drafts[k.slice(11)] = v;
    render();
  });
  window.addEventListener('hashchange', function () { window.scrollTo(0, 0); render(); });
  render();
})();
