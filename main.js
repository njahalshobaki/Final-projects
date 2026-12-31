// =========================================
// مطعم الزيتونة — ملف الجافاسكربت الرئيسي
// كل جزء يتحقق أولًا من وجود عناصره، لأن الملف نفسه مربوط بكل الصفحات
// =========================================

// ===== 1) قائمة الجوال =====
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", function () {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);
  });
}

// ===== 2) فلترة قائمة الطعام (صفحة menu.html) =====
const filterButtons = document.querySelectorAll(".filter-btn");
const dishes = document.querySelectorAll(".dish-card");

filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    filterButtons.forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    dishes.forEach(function (dish) {
      const show = filter === "all" || dish.dataset.category === filter;
      dish.classList.toggle("hidden", !show);
    });
  });
});

// ===== 3) سلايدر آراء الزبائن (صفحة index.html) =====
const slides = document.querySelectorAll(".slide");
const dotsContainer = document.querySelector(".dots");

if (slides.length > 0 && dotsContainer) {
  let current = 0;
  let timer;

  // إنشاء نقطة لكل شريحة
  slides.forEach(function (_, i) {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", "الشريحة " + (i + 1));
    dot.addEventListener("click", function () { goTo(i); });
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll(".dot");

  function goTo(index) {
    slides[current].classList.remove("active");
    dots[current].classList.remove("active");
    current = (index + slides.length) % slides.length; // يدور من الأخيرة إلى الأولى
    slides[current].classList.add("active");
    dots[current].classList.add("active");
    restart();
  }

  // تقليب تلقائي كل 5 ثوانٍ
  function restart() {
    clearInterval(timer);
    timer = setInterval(function () { goTo(current + 1); }, 5000);
  }

  document.querySelectorAll(".slider-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      goTo(btn.dataset.dir === "next" ? current + 1 : current - 1);
    });
  });

  restart();
}

// ===== 4) التحقق من النماذج (Form Validation) =====

// رسالة الخطأ المناسبة لكل حقل، مبنية على ValidityState الخاص بالمتصفح
function getErrorMessage(field) {
  const v = field.validity;
  if (v.valueMissing) return "هذا الحقل مطلوب.";
  if (v.typeMismatch && field.type === "email") return "أدخل بريدًا إلكترونيًا صحيحًا، مثل name@example.com";
  if (v.tooShort) return "يجب ألا يقل عن " + field.minLength + " أحرف.";
  if (v.patternMismatch && field.type === "tel") return "رقم الجوال يبدأ بـ 05 ويتكون من 10 أرقام.";
  if (v.rangeUnderflow && field.type === "date") return "لا يمكن الحجز في تاريخ مضى.";
  if (v.rangeUnderflow || v.rangeOverflow) return "اختر وقتًا بين 12:00 ظهرًا و10:30 مساءً.";
  return "قيمة غير صحيحة.";
}

function validateField(field) {
  const group = field.closest(".form-group");
  const errorEl = group ? group.querySelector(".error-msg") : null;
  const message = field.checkValidity() ? "" : getErrorMessage(field);

  if (group) group.classList.toggle("invalid", message !== "");
  if (errorEl) errorEl.textContent = message;
  return message === "";
}

function setupForm(formId, successId, successText) {
  const form = document.getElementById(formId);
  if (!form) return;

  const fields = form.querySelectorAll("input, select, textarea");
  const success = document.getElementById(successId);

  // تحقق فوري عند مغادرة الحقل، وإزالة الخطأ أثناء الكتابة
  fields.forEach(function (field) {
    field.addEventListener("blur", function () { validateField(field); });
    field.addEventListener("input", function () {
      if (field.closest(".form-group.invalid")) validateField(field);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    let allValid = true;

    fields.forEach(function (field) {
      if (!validateField(field)) allValid = false;
    });

    if (!allValid) {
      form.querySelector(".invalid input, .invalid select, .invalid textarea").focus();
      return;
    }

    const name = form.querySelector("[name=name]").value.trim();
    success.textContent = successText(name, form);
    success.classList.remove("hidden");
    form.reset();
    setTimeout(function () { success.classList.add("hidden"); }, 6000);
  });
}

// نموذج الحجز: لا يُسمح بتاريخ في الماضي
const dateInput = document.getElementById("date");
if (dateInput) {
  const today = new Date();
  const iso = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");
  dateInput.min = iso;
}

setupForm("reservation-form", "form-success", function (name, form) {
  const guests = form.querySelector("#guests").value;
  const date = form.querySelector("#date").value;
  const time = form.querySelector("#time").value;
  return "شكرًا " + name + "! استلمنا طلب حجز لـ " + guests + " أشخاص يوم " + date + " الساعة " + time + ". سنتصل بك للتأكيد.";
});

setupForm("contact-form", "contact-success", function (name) {
  return "شكرًا " + name + "، وصلتنا رسالتك وسنرد عليك قريبًا.";
});
