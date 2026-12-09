const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');

if (menuButton && navigation) {
  function setMenu(open) {
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  window.matchMedia('(min-width: 741px)').addEventListener('change', () => setMenu(false));
}

const serviceSection = document.querySelector('section#services');
const studioSection = document.getElementById('studio');
if (serviceSection && studioSection && navigation) {
  const sectionLinks = [...navigation.querySelectorAll('a')];
  let current;
  function showSection() {
    const boundary = Math.min(220, window.innerHeight * 0.3);
    const active = studioSection.getBoundingClientRect().top <= boundary ? 'Studio'
      : serviceSection.getBoundingClientRect().top <= boundary ? 'Services' : 'Home';
    if (active === current) return;
    current = active;
    sectionLinks.forEach(link => {
      if (link.dataset.nav === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  document.addEventListener('scroll', showSection, { passive: true });
  showSection();
}

async function copyText(text, statusEl, fallbackContainer) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = 'Copied.';
    return;
  } catch {
    const field = fallbackContainer.querySelector('.manual-copy') || document.createElement('textarea');
    field.className = 'manual-copy';
    field.readOnly = true;
    field.value = text;
    field.setAttribute('aria-label', 'Text to copy');
    fallbackContainer.append(field);
    field.focus();
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    if (copied) {
      field.remove();
      statusEl.textContent = 'Copied.';
    } else {
      statusEl.textContent = 'Select and copy below.';
    }
  }
}

const form = document.querySelector('#brief');
if (form) {
  const service = form.elements.service;
  const preselection = new URLSearchParams(window.location.search).get('service');
  if (preselection && [...service.options].some(option => option.value === preselection)) service.value = preselection;
  const help = document.querySelector('#draft-help');
  const copyStatus = document.querySelector('#copy-status');
  const gmailDraft = document.querySelector('#gmail-draft');
  const whatsappDraft = document.querySelector('#whatsapp-draft');

  function cleanText(value, maxLen) {
    return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
  }

  function currentBrief() {
    const serviceLabel = service.selectedOptions[0]?.text || 'General enquiry';
    const name = cleanText(form.elements.person.value, 100);
    const details = cleanText(form.elements.details.value, 1800);
    return {
      subject: 'Project enquiry — ' + serviceLabel,
      body: 'Hello Nexora,\n\nI’m ' + name + '. I’m interested in ' + serviceLabel + '.\n\n' + details + '\n\n' + name,
    };
  }

  function updateDraftLinks(subject, body) {
    if (gmailDraft) {
      gmailDraft.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=nexora625@gmail.com&su='
        + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    }
    if (whatsappDraft) {
      whatsappDraft.href = 'https://wa.me/916283735858?text=' + encodeURIComponent(subject + '\n\n' + body);
    }
  }

  form.addEventListener('input', () => {
    form.elements.person.setCustomValidity('');
    form.elements.details.setCustomValidity('');
    help.hidden = true;
    copyStatus.textContent = '';
    help.querySelector('.manual-copy')?.remove();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of [form.elements.person, form.elements.details]) {
      if (!cleanText(field.value, 1800)) field.setCustomValidity('Please enter a few words here.');
    }
    if (!form.reportValidity()) return;
    const { subject, body } = currentBrief();
    updateDraftLinks(subject, body);
    help.hidden = false;
    window.location.href = 'mailto:nexora625@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
  document.querySelector('#copy-brief-btn')?.addEventListener('click', () => {
    const { subject, body } = currentBrief();
    copyText(subject + '\n\n' + body, copyStatus, help);
  });
}

const careerEmailBtn = document.querySelector('#career-email-btn');
const careerHelp = document.querySelector('#career-draft-help');
const copyCareerEmailBtn = document.querySelector('#copy-career-email');
const careerCopyStatus = document.querySelector('#career-copy-status');
if (careerEmailBtn && careerHelp) {
  careerEmailBtn.addEventListener('click', () => {
    careerHelp.hidden = false;
  });
  copyCareerEmailBtn?.addEventListener('click', () => {
    copyText('nexora625@gmail.com', careerCopyStatus, careerHelp);
  });
}
