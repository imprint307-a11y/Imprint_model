'use strict';

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const header = $('#header');
const navToggle = $('#navToggle');
const navMenu = $('#navMenu');
const navLinks = $$('.nav-link');
const themeToggle = $('#themeToggle');
const scrollTopBtn = $('#scrollTop');
const loader = $('#siteLoader');
const toast = $('#toast');
const bookingForm = $('#bookingForm');
const year = $('#year');
const filterButtons = $$('.filter-btn');
const portfolioCards = $$('.portfolio-card');

// Initial setup
window.addEventListener('load', () => {
  loader?.classList.add('hidden');

  if (window.AOS) {
    AOS.init({
      duration: 850,
      once: true,
      offset: 90,
      easing: 'ease-out-cubic'
    });
  }
});

year.textContent = new Date().getFullYear();

// Header behavior
const handleScroll = () => {
  const scrolled = window.scrollY > 40;
  header.classList.toggle('scrolled', scrolled);
  scrollTopBtn.classList.toggle('visible', window.scrollY > 600);
  setActiveNavLink();
};

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

// Mobile menu
navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('show');
  navToggle.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('show');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Active section link
function setActiveNavLink() {
  const sections = $$('main section[id]');
  const scrollPosition = window.scrollY + 150;

  sections.forEach((section) => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');

    if (scrollPosition >= top && scrollPosition < top + height) {
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}

// Theme toggle with persistence
const savedTheme = localStorage.getItem('medicalPortfolioTheme');
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('medicalPortfolioTheme', isDark ? 'light' : 'dark');
  themeToggle.innerHTML = isDark
    ? '<i class="fa-solid fa-moon"></i>'
    : '<i class="fa-solid fa-sun"></i>';
});

// Portfolio filtering
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');

    const filter = button.dataset.filter;

    portfolioCards.forEach((card) => {
      const shouldShow = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !shouldShow);
    });
  });
});

// Scroll to top
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Booking form validation
bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const fields = $$('input, textarea, select', bookingForm);
  let isValid = true;

  fields.forEach((field) => {
    field.classList.remove('error');

    const value = field.value.trim();
    const isEmailField = field.type === 'email';
    const isEmailValid = !isEmailField || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    if (!value || !isEmailValid) {
      field.classList.add('error');
      isValid = false;
    }
  });

  if (!isValid) {
    showToast('راجع الحقول المطلوبة وتأكد من صحة البريد الإلكتروني.');
    return;
  }

  const formData = Object.fromEntries(new FormData(bookingForm).entries());
  console.table(formData);

  showToast('تم إرسال الطلب بنجاح — اربط النموذج لاحقًا مع Backend.');
  bookingForm.reset();
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3400);
}

// Improve keyboard experience: close menu with Escape
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navMenu.classList.contains('show')) {
    navMenu.classList.remove('show');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});
