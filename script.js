/* =========================================================
   OÁSIS EDUCAÇÃO AMBIENTAL — INTERATIVIDADE (ES6+)
   ========================================================= */

const WHATSAPP_NUMBER = "5581993598095";

const ACTIVITIES_DATA = {
  trilhas: {
    tag: "Parceria Sítio Banguê",
    title: "Trilhas Ecológicas",
    description:
      "Caminhadas interpretativas em meio à Mata Atlântica no nosso espaço parceiro Sítio Banguê (Estrada de Aldeia, km 3,5), conduzidas por biólogos e monitores capacitados.",
    items: [
      "Observação de flora nativa, serrapilheira e ciclos ecológicos",
      "Aulas práticas ao ar livre adaptadas à idade da turma",
      "Estímulo à percepção ambiental e ao respeito à biodiversidade",
    ],
    preset: "Vivência no Sítio Banguê",
  },
  oficinas: {
    tag: "Sítio Banguê, Escolas e Projetos",
    title: "Oficinas Ambientais e Plantio",
    description:
      "Atividades mão na massa onde crianças e jovens aprendem a plantar, reutilizar materiais e repensar o consumo de plásticos no dia a dia.",
    items: [
      "Oficina de plantio em vasinhos com orientação passo a passo",
      "Práticas de reutilização e descarte correto de resíduos",
      "Realizada tanto no Sítio Banguê quanto em visitações escolares",
    ],
    preset: "Visitação em Escola",
  },
  animais: {
    tag: "Fauna e Ética Ambiental",
    title: "Contato Educativo com a Fauna",
    description:
      "Aulas práticas voltadas ao conhecimento da fauna, combate ao tráfico de animais e bem-estar ambiental, em total conformidade com a Resolução nº 489/2018.",
    items: [
      "Explicações científicas com linguagem acessível e acolhedora",
      "Sensibilização sobre espécies silvestres e conservação de habitats",
      "Condução ética feita por equipe liderada por biólogo",
    ],
    preset: "Vivência no Sítio Banguê",
  },
  sustentavel: {
    tag: "Aprendendo Brincando",
    title: "Educação Sustentável e Gincanas",
    description:
      "Nossa metodologia une brincadeiras com propósito pedagógico para construir consciência ambiental de forma leve, divertida e memorável.",
    items: [
      "Jogos autorais: Tabuleiro Humano, Argolas ao Alvo e Corrida de Saco Sustentável",
      "Pesquisa pré-gincana para diagnosticar hábitos de consumo e reciclagem",
      "Ideal para visitações em escolas, projetos sociais e semanas do meio ambiente",
    ],
    preset: "Visitação em Escola",
  },
};

/* ---------- Elementos do DOM ---------- */
const header = document.getElementById("site-header");
const menuToggle = document.getElementById("menu-toggle");
const mobileDrawer = document.getElementById("mobile-drawer");
const drawerBackdrop = document.getElementById("drawer-backdrop");
const drawerClose = document.getElementById("drawer-close");
const drawerLinks = document.querySelectorAll(".drawer-link");

const activityModal = document.getElementById("activity-modal");
const activityModalTag = document.getElementById("activity-modal-tag");
const activityModalTitle = document.getElementById("activity-modal-title");
const activityModalDesc = document.getElementById("activity-modal-desc");
const activityModalList = document.getElementById("activity-modal-list");
const activityModalCta = document.getElementById("activity-modal-cta");

const budgetModal = document.getElementById("budget-modal");
const budgetForm = document.getElementById("budget-form");
const formatSelect = document.getElementById("input-format");
const currentYearEl = document.getElementById("current-year");

let currentActivityPreset = "Vivência no Sítio Banguê";

/* ---------- Ano automático no rodapé ---------- */
if (currentYearEl) {
  currentYearEl.textContent = new Date().getFullYear();
}

/* ---------- Header dinâmico no scroll ---------- */
const handleHeaderScroll = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 40);
};

window.addEventListener("scroll", handleHeaderScroll, { passive: true });
handleHeaderScroll();

/* ---------- Menu Mobile (Drawer) ---------- */
const toggleDrawer = (open) => {
  mobileDrawer.classList.toggle("is-open", open);
  mobileDrawer.setAttribute("aria-hidden", String(!open));
  menuToggle.setAttribute("aria-expanded", String(open));
  drawerBackdrop.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
};

menuToggle?.addEventListener("click", () => toggleDrawer(true));
drawerClose?.addEventListener("click", () => toggleDrawer(false));
drawerBackdrop?.addEventListener("click", () => toggleDrawer(false));

drawerLinks.forEach((link) => {
  link.addEventListener("click", () => toggleDrawer(false));
});

/* ---------- Controle de Modais ---------- */
const openModal = (modalEl) => {
  if (!modalEl) return;
  modalEl.hidden = false;
  document.body.style.overflow = "hidden";
};

const closeAllModals = () => {
  [activityModal, budgetModal].forEach((modalEl) => {
    if (modalEl) modalEl.hidden = true;
  });
  if (!mobileDrawer.classList.contains("is-open")) {
    document.body.style.overflow = "";
  }
};

document.querySelectorAll(".js-close-modal").forEach((btn) => {
  btn.addEventListener("click", closeAllModals);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllModals();
    toggleDrawer(false);
  }
});

/* ---------- Modal de Atividades ---------- */
const openActivityDetails = (activityKey) => {
  const data = ACTIVITIES_DATA[activityKey];
  if (!data) return;

  activityModalTag.textContent = data.tag;
  activityModalTitle.textContent = data.title;
  activityModalDesc.textContent = data.description;
  activityModalList.innerHTML = data.items
    .map((item) => `<li>${item}</li>`)
    .join("");

  currentActivityPreset = data.preset;
  openModal(activityModal);
};

document.querySelectorAll(".js-activity-detail").forEach((button) => {
  button.addEventListener("click", () => {
    openActivityDetails(button.dataset.activity);
  });
});

activityModalCta?.addEventListener("click", () => {
  closeAllModals();
  if (formatSelect) {
    formatSelect.value = currentActivityPreset;
  }
  openModal(budgetModal);
});

/* ---------- Modal de Orçamento ---------- */
document.querySelectorAll(".js-open-budget").forEach((button) => {
  button.addEventListener("click", () => {
    toggleDrawer(false);
    if (button.dataset.preset && formatSelect) {
      formatSelect.value = button.dataset.preset;
    }
    openModal(budgetModal);
  });
});

budgetForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("input-name").value.trim();
  const org = document.getElementById("input-org").value.trim();
  const format = formatSelect.value;
  const message = document.getElementById("input-message").value.trim();

  const lines = [
    "Olá, equipe Oásis Educação Ambiental! Gostaria de solicitar um orçamento:",
    `• Nome: ${name}`,
    `• Escola/Projeto: ${org}`,
    `• Formato: ${format}`,
  ];

  if (message) {
    lines.push(`• Detalhes: ${message}`);
  }

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    lines.join("\n"),
  )}`;

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  budgetForm.reset();
  closeAllModals();
});

/* ---------- Animação suave ao rolar (IntersectionObserver) ---------- */
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("is-visible"));
}
