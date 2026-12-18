
const $ = id => document.getElementById(id);

const loginView = $('loginView');
const homeView = $('homeView');

const demoRules = [
  {
    id: '2.6',
    title: 'سرویس (Service)',
    source: 'ITTF Statutes 2026 · فصل ۲ · ماده ۲.۶',
    keywords: ['سرویس', 'پرتاب توپ', 'کف دست باز', 'service', 'ball toss'],
    note: 'نمونه نمایشی: این نتیجه فقط محل و شیوه نمایش قانون را نشان می‌دهد. متن رسمی ماده باید از سند معتبر وارد بانک قوانین شود.'
  },
  {
    id: '2.5',
    title: 'تعاریف (Definitions)',
    source: 'ITTF Statutes 2026 · فصل ۲ · ماده ۲.۵',
    keywords: ['تعریف', 'رالی', 'توپ در جریان بازی', 'definitions', 'rally'],
    note: 'نمونه نمایشی: در نسخه عملیاتی، متن کامل و ترجمه تأییدشده ماده در این قسمت نمایش داده خواهد شد.'
  },
  {
    id: '3.5',
    title: 'انضباط (Discipline)',
    source: 'ITTF Statutes 2026 · فصل ۳ · ماده ۳.۵',
    keywords: ['رفتار بازیکن', 'اخطار', 'کارت زرد', 'discipline', 'warning'],
    note: 'نمونه نمایشی: محتوای رسمی و آخرین وضعیت اعتبار سند باید پیش از انتشار بررسی شود.'
  }
];

function showHome() {
  loginView.hidden = true;
  homeView.hidden = false;
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const d = new Date();
  $('dateTime').textContent =
    d.toLocaleDateString('fa-IR') + ' | ' +
    d.toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
}

$('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const u = $('username').value.trim();
  const p = $('password').value;
  $('loginError').textContent = '';

  if (u === 'umpire' && p === '1234') {
    localStorage.setItem('ittf_demo_user', u);
    showHome();
  } else {
    $('loginError').textContent = 'اطلاعات ورود نمونه صحیح نیست.';
  }
});

$('logoutBtn').addEventListener('click', () => {
  homeView.hidden = true;
  loginView.hidden = false;
  $('password').value = '';
});

function openRule(rule) {
  
  let dialog = $('ruleDialog');

  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'ruleDialog';

    dialog.innerHTML = `
      <div style="padding:20px;max-width:500px">
        <h2 id="ruleTitle"></h2>
        <p id="ruleSource" class="meta"></p>
        <hr>
        <p id="ruleNote"></p>
        <button id="closeRule" type="button">بستن</button>
      </div>
    `;

    document.body.appendChild(dialog);

    $('closeRule').addEventListener('click', () => {
      dialog.close();
    });
  }

  $('ruleTitle').textContent =
    'ماده ' + rule.id + ' — ' + rule.title;
  $('ruleSource').textContent = rule.source;
  $('ruleNote').textContent = rule.note;

  dialog.showModal();
}

function search() {
  const q = $('searchInput').value.trim().toLocaleLowerCase();
  const out = $('results');

  if (!q) {
    out.innerHTML =
      '<div class="empty">لطفاً یک کلیدواژه وارد کنید.</div>';
    return;
  }

  const found = demoRules.filter(r =>
    (r.title + ' ' + r.id + ' ' + r.keywords.join(' '))
      .toLocaleLowerCase()
      .includes(q)
  );

  if (!found.length) {
    out.innerHTML =
      '<div class="empty">در بانک آزمایشی نتیجه‌ای پیدا نشد. در نسخه کامل، جست‌وجو در متن تمام مواد و تبصره‌ها انجام می‌شود.</div>';
    return;
  }

  out.innerHTML = found.map(r => `
    <article class="result-card">
      <h3>ماده ${r.id} — ${r.title}</h3>
      <div class="meta">${r.source}</div>
      <p>${r.note}</p>
      <div>
        ${r.keywords.map(k => `<span class="tag">${k}</span>`).join('')}
      </div>
      <button type="button" class="rule-open" data-rule-id="${r.id}">
        مشاهده جزئیات ماده
      </button>
    </article>
  `).join('');

  out.querySelectorAll('.rule-open').forEach(button => {
    button.addEventListener('click', () => {
      const rule = demoRules.find(
        r => r.id === button.dataset.ruleId
      );
      if (rule) openRule(rule);
    });
  });
}


// Voice search using the browser Web Speech API.
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceButton = $('voiceSearchBtn');
const voiceStatus = $('voiceStatus');
let recognition = null;

if (!SpeechRecognition) {
  voiceButton.disabled = true;
  voiceButton.title = 'مرورگر شما از تشخیص گفتار پشتیبانی نمی‌کند.';
  voiceStatus.textContent = 'جست‌وجوی صوتی در این مرورگر پشتیبانی نمی‌شود. از Chrome به‌روز استفاده کنید یا عبارت را تایپ کنید.';
} else {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    voiceButton.classList.add('listening');
    voiceButton.textContent = '🔴 در حال شنیدن…';
    voiceStatus.textContent = 'صحبت کنید؛ پس از تشخیص گفتار، جست‌وجو به‌صورت خودکار انجام می‌شود.';
  };

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript.trim();
    $('searchInput').value = transcript;
    voiceStatus.textContent = 'عبارت تشخیص‌داده‌شده: «' + transcript + '»';
    search();
  };

  recognition.onerror = event => {
    const messages = {
      'not-allowed': 'دسترسی به میکروفون مسدود شده است. مجوز میکروفون را در تنظیمات مرورگر فعال کنید.',
      'no-speech': 'گفتاری تشخیص داده نشد. دوباره تلاش کنید.',
      'network': 'سرویس تشخیص گفتار به شبکه نیاز دارد یا اتصال برقرار نیست.',
      'audio-capture': 'میکروفون در دسترس نیست یا توسط برنامه دیگری استفاده می‌شود.',
      'service-not-allowed': 'مرورگر اجازه استفاده از سرویس تشخیص گفتار را نداد.'
    };
    voiceStatus.textContent = messages[event.error] || ('خطا در تشخیص گفتار: ' + event.error);
  };

  recognition.onend = () => {
    voiceButton.classList.remove('listening');
    voiceButton.textContent = '🎙 جست‌وجوی صوتی';
  };

  voiceButton.addEventListener('click', () => {
    try {
      recognition.lang = $('speechLanguage').value;
      recognition.start();
    } catch (error) {
      voiceStatus.textContent = 'تشخیص گفتار در حال اجراست؛ چند لحظه صبر کنید و دوباره تلاش کنید.';
    }
  });
}

$('searchBtn').addEventListener('click', search);

$('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') search();
});

$('editProfile').addEventListener('click', () => {
  $('nameInput').value = $('profileName').textContent;
  $('profileDialog').showModal();
});

$('profileForm').addEventListener('submit', e => {
  if (e.submitter?.id === 'saveProfile') {
    e.preventDefault();
    const n = $('nameInput').value.trim();

    if (n) {
      $('profileName').textContent = n;
      $('avatar').textContent = n[0];
    }

    const f = $('photoInput').files[0];

    if (f) {
      const reader = new FileReader();
      reader.onload = () => {
        $('avatar').style.backgroundImage =
          `url(${reader.result})`;
        $('avatar').textContent = '';
      };
      reader.readAsDataURL(f);
    }

    $('profileDialog').close();
  }
});

document.querySelectorAll('[data-action]').forEach(b => {
  b.addEventListener('click', () => {
    const a = b.dataset.action;

    const msgs = {
      contents: 'فهرست فصل‌ها و مواد در مرحله بعد به بانک رسمی قوانین متصل می‌شود.',
      saved: 'قابلیت ذخیره قوانین منتخب در مرحله بعد فعال می‌شود.',
      history: 'تاریخچه جست‌وجو در مرحله بعد اضافه می‌شود.',
      settings: 'تنظیم زبان، اندازه قلم و همگام‌سازی در مرحله بعد اضافه می‌شود.'
    };

    alert(msgs[a]);
  });
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
