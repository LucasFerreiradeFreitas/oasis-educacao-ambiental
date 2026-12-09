/* =========================================================
   OÁSIS EDUCAÇÃO AMBIENTAL — INTERATIVIDADE (ES6+)
   Integrado ao Supabase com suporte a texto rico (HTML seguro)
   ========================================================= */

const WHATSAPP_NUMBER = "5581993598095";
const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80";

/* ---------- Dados das Atividades ---------- */
const ACTIVITIES_DATA = {
  trilhas: {
    tag: "Sítio Banguê & Sítios",
    title: "Trilhas Ecológicas",
    description:
      "Caminhadas interpretativas em meio à Mata Atlântica no nosso espaço parceiro Sítio Banguê (Estrada de Aldeia, km 3,5) ou em sítios parceiros, conduzidas por biólogos e monitores capacitados.",
    items: [
      "Observação de flora nativa, serrapilheira e ciclos ecológicos",
      "Aulas práticas ao ar livre adaptadas à idade da turma",
      "Estímulo à percepção ambiental e ao respeito à biodiversidade",
    ],
    preset: "Vivência no Sítio Banguê",
  },
  oficinas: {
    tag: "Escolas, Empresas & Sítios",
    title: "Oficinas Ambientais e Plantio",
    description:
      "Atividades mão na massa onde crianças, jovens e equipes aprendem a plantar, reutilizar materiais e repensar o consumo de plásticos no dia a dia.",
    items: [
      "Oficina de plantio em vasinhos com orientação passo a passo",
      "Práticas de reutilização e descarte correto de resíduos",
      "Realizada em escolas, empresas, sítios e eventos",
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
    title: "Gincanas Sustentáveis",
    description:
      "Nossa metodologia une brincadeiras com propósito pedagógico para construir consciência ambiental de forma leve, divertida e memorável.",
    items: [
      "Jogos autorais: Tabuleiro Humano, Argolas ao Alvo e Corrida de Saco Sustentável",
      "Pesquisa pré-gincana para diagnosticar hábitos de consumo e reciclagem",
      "Ideal para escolas, empresas, sítios e semanas do meio ambiente",
    ],
    preset: "Visitação em Escola",
  },
};

let blogPosts = [];
let activeFilter = "todos";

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

const blogGrid = document.getElementById("blog-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const blogModal = document.getElementById("blog-modal");
const blogModalImg = document.getElementById("blog-modal-img");
const blogModalCategory = document.getElementById("blog-modal-category");
const blogModalDate = document.getElementById("blog-modal-date");
const blogModalTitle = document.getElementById("blog-modal-title");
const blogModalAuthor = document.getElementById("blog-modal-author");
const blogModalBody = document.getElementById("blog-modal-body");

const budgetModal = document.getElementById("budget-modal");
const budgetForm = document.getElementById("budget-form");
const formatSelect = document.getElementById("input-format");
const currentYearEl = document.getElementById("current-year");

let currentActivityPreset = "Visitação em Escola";

const escapeHtml = (str = "") =>
  String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/* ---------- Sanitizador seguro para HTML do Blog ---------- */
const ALLOWED_TAGS = new Set([
  "P",
  "BR",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "H2",
  "H3",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "A",
]);

const sanitizeRichHtml = (rawContent = "") => {
  const trimmed = String(rawContent)
    .replace(/&nbsp;|\u00A0/g, " ")
    .trim();
  if (!trimmed) return "";

  const isHtml =
    /<(p|h1|h2|h3|ul|ol|blockquote|strong|b|em|i|u|br|div)[\s>]/i.test(trimmed);

  // Compatibilidade com textos antigos sem HTML (incluindo # e ##)
  if (!isHtml) {
    return trimmed
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        if (line.startsWith("### "))
          return `<h3>${escapeHtml(line.slice(4))}</h3>`;
        if (line.startsWith("## "))
          return `<h3>${escapeHtml(line.slice(3))}</h3>`;
        if (line.startsWith("# "))
          return `<h2>${escapeHtml(line.slice(2))}</h2>`;
        return `<p>${escapeHtml(line)}</p>`;
      })
      .join("");
  }

  const doc = new DOMParser().parseFromString(trimmed, "text/html");

  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent);
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return document.createDocumentFragment();
    }

    const tag = node.tagName.toUpperCase();

    if (tag === "SCRIPT" || tag === "STYLE" || tag === "IFRAME") {
      return document.createDocumentFragment();
    }

    const mappedTag = tag === "H1" ? "H2" : tag;

    if (!ALLOWED_TAGS.has(mappedTag)) {
      const fragment = document.createDocumentFragment();
      Array.from(node.childNodes).forEach((child) => {
        fragment.appendChild(cleanNode(child));
      });
      return fragment;
    }

    const cleanEl = document.createElement(mappedTag.toLowerCase());

    if (mappedTag === "A") {
      const href = node.getAttribute("href") || "";
      if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) {
        cleanEl.setAttribute("href", href);
        cleanEl.setAttribute("target", "_blank");
        cleanEl.setAttribute("rel", "noopener noreferrer");
      }
    }

    Array.from(node.childNodes).forEach((child) => {
      cleanEl.appendChild(cleanNode(child));
    });

    return cleanEl;
  };

  const container = document.createElement("div");
  Array.from(doc.body.childNodes).forEach((child) => {
    container.appendChild(cleanNode(child));
  });

  return container.innerHTML;
};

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
  [activityModal, blogModal, budgetModal].forEach((modalEl) => {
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
    .map((item) => `<li>${escapeHtml(item)}</li>`)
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

/* ---------- Blog & Diário de Bordo (100% via Supabase) ---------- */
const normalizeSupabasePost = (row) => ({
  id: String(row.id),
  category: row.category === "artigo" ? "artigo" : "diario",
  categoryLabel:
    row.category === "artigo" ? "Artigos & Dicas" : "Diário de Bordo",
  date: row.date_label,
  author: row.author,
  title: row.title,
  excerpt: row.excerpt,
  image: row.image_url || DEFAULT_COVER,
  imageAlt: row.title,
  contentHtml: sanitizeRichHtml(row.content || ""),
});

const openBlogPost = (postId) => {
  const post = blogPosts.find((item) => String(item.id) === String(postId));
  if (!post) return;

  blogModalImg.src = post.image;
  blogModalImg.alt = post.imageAlt;
  blogModalCategory.textContent = post.categoryLabel;
  blogModalDate.textContent = post.date;
  blogModalTitle.textContent = post.title;
  blogModalAuthor.textContent = `Por ${post.author}`;
  blogModalBody.innerHTML = post.contentHtml;

  openModal(blogModal);
};

const renderEmptyState = (title, message) => {
  if (!blogGrid) return;
  blogGrid.innerHTML = `
    <div class="blog-empty-state">
      <span class="blog-empty-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 22V11" stroke-linecap="round" />
          <path d="M12 13C12 8.5 8.5 5.5 4 5.5c0 4.5 3.5 7.5 8 7.5Z" />
          <path d="M12 11c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5Z" />
        </svg>
      </span>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
};

const renderBlogPosts = (filter = activeFilter) => {
  if (!blogGrid) return;
  activeFilter = filter;

  if (blogPosts.length === 0) {
    renderEmptyState(
      "Em breve novas publicações por aqui!",
      "Estamos preparando relatos das nossas vivências de campo, bastidores dos monitores e artigos sobre Educação Ambiental. Volte em breve para acompanhar.",
    );
    return;
  }

  const filtered =
    filter === "todos"
      ? blogPosts
      : blogPosts.filter((post) => post.category === filter);

  if (filtered.length === 0) {
    const label = filter === "artigo" ? "Artigos & Dicas" : "Diário de Bordo";
    renderEmptyState(
      `Ainda não há publicações em ${label}`,
      "Novos conteúdos desta categoria serão adicionados em breve pela nossa equipe.",
    );
    return;
  }

  blogGrid.innerHTML = filtered
    .map(
      (post) => `
      <article class="blog-card">
        <div class="blog-card-media">
          <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.imageAlt)}" loading="lazy" />
          <span class="blog-badge">${escapeHtml(post.categoryLabel)}</span>
        </div>
        <div class="blog-card-body">
          <p class="blog-meta">${escapeHtml(post.date)} • ${escapeHtml(post.author)}</p>
          <h3>${escapeHtml(post.title)}</h3>
          <p>${escapeHtml(post.excerpt)}</p>
          <button type="button" class="blog-read-btn js-open-post" data-post-id="${escapeHtml(post.id)}">
            <span>Ler completo</span>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </article>
    `,
    )
    .join("");

  blogGrid.querySelectorAll(".js-open-post").forEach((btn) => {
    btn.addEventListener("click", () => openBlogPost(btn.dataset.postId));
  });
};

const loadBlogPostsFromSupabase = async () => {
  if (!blogGrid) return;

  if (!window.supabaseClient) {
    renderEmptyState(
      "Em breve novas publicações por aqui!",
      "Estamos preparando relatos das nossas vivências de campo e artigos sobre Educação Ambiental.",
    );
    return;
  }

  blogGrid.innerHTML =
    '<p class="blog-loading-state">Carregando publicações...</p>';

  try {
    const { data, error } = await window.supabaseClient
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    blogPosts = Array.isArray(data) ? data.map(normalizeSupabasePost) : [];
  } catch (err) {
    console.error("Erro ao carregar posts do Supabase:", err);
    blogPosts = [];
  }

  renderBlogPosts(activeFilter);
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => {
      btn.classList.remove("is-active");
      btn.setAttribute("aria-selected", "false");
    });
    button.classList.add("is-active");
    button.setAttribute("aria-selected", "true");
    renderBlogPosts(button.dataset.filter);
  });
});

loadBlogPostsFromSupabase();

document.querySelector(".js-blog-to-budget")?.addEventListener("click", () => {
  closeAllModals();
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
    `• Escola/Empresa/Evento: ${org}`,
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
