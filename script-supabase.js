/* =========================================================
   OÁSIS EDUCAÇÃO AMBIENTAL — INTERATIVIDADE (ES6+)
   Integrado ao Supabase para o Blog & Diário de Bordo
   ========================================================= */

const WHATSAPP_NUMBER = "5581993598095";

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

/* ---------- Posts padrão (usados como fallback caso o Supabase ainda não tenha posts) ---------- */
const FALLBACK_POSTS = [
  {
    id: "diario-sitio-bangue",
    category: "diario",
    categoryLabel: "Diário de Bordo",
    date: "Dezembro 2026",
    author: "Equipe de Monitores Oásis",
    title: "Manhã de trilha, plantio e descobertas no Sítio Banguê",
    excerpt:
      "Veja como nossos monitores conduziram mais uma turma escolar pela Mata Atlântica, unindo observação da flora e oficina de mudas.",
    image:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Crianças e monitores em atividade de plantio na natureza",
    content: [
      "Começamos a manhã recebendo os estudantes com uma roda de acolhimento sobre o que cada um entende por natureza e preservação. Antes mesmo de entrar na trilha, as crianças já estavam curiosas sobre as folhas, insetos e sons da mata.",
      "Durante a caminhada guiada, nossos monitores mostraram na prática o papel da serrapilheira na proteção do solo e como cada espécie contribui para o equilíbrio da Mata Atlântica.",
      "Para fechar a vivência, cada aluno colocou a mão na terra na oficina de plantio em vasinhos, levando para casa não só uma muda, mas o compromisso de cuidar dela com a família.",
    ],
  },
  {
    id: "diario-gincana-escola",
    category: "diario",
    categoryLabel: "Diário de Bordo",
    date: "Novembro 2026",
    author: "Prof. Ivson Lima e Monitores",
    title: "Gincana Ecológica no pátio: quando aprender vira festa",
    excerpt:
      "Levamos o Tabuleiro Humano e a Corrida de Saco Sustentável para o pátio de uma escola parceira em Recife e o engajamento surpreendeu.",
    image:
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Crianças participando de gincana educativa ao ar livre",
    content: [
      "Um dos momentos mais marcantes do nosso trabalho itinerante é transformar o próprio pátio da escola em um grande circuito de aprendizado prático.",
      "Após aplicarmos a pesquisa pré-gincana sobre uso de plásticos e coleta seletiva, dividimos as turmas entre o Tabuleiro Humano, Argolas ao Alvo e a Corrida de Saco Sustentável.",
      "O resultado? Em poucas horas, alunos que antes confundiam as cores das lixeiras passaram a explicar uns aos outros por que reduzir o lixo faz diferença dentro de casa.",
    ],
  },
  {
    id: "artigo-lei-educacao-ambiental",
    category: "artigo",
    categoryLabel: "Artigos & Dicas",
    date: "Outubro 2026",
    author: "Prof. Ivson Lima • Biólogo (UFRPE)",
    title:
      "Lei nº 9.795/1999: como aplicar a Educação Ambiental na prática escolar",
    excerpt:
      "Entenda por que a legislação exige Educação Ambiental em todos os níveis e como sair da teoria para gerar mudança real de atitude.",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
    imageAlt:
      "Floresta verde iluminada pelo sol representando educação ambiental",
    content: [
      "A Lei nº 9.795/1999 estabelece que a Educação Ambiental é um componente essencial e permanente da educação nacional, devendo estar presente em todos os níveis de ensino.",
      "No entanto, estudos em Neurociência mostram que o cérebro infantil retém muito mais quando há emoção, movimento e experiência concreta envolvidos no aprendizado.",
      "Ao combinar ciência, jogos cooperativos e contato real com o meio ambiente, a escola cumpre seu papel pedagógico com excelência e conquista o reconhecimento das famílias.",
    ],
  },
];

let blogPosts = [...FALLBACK_POSTS];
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

/* ---------- Blog & Diário de Bordo (Supabase + Fallback) ---------- */
const normalizeSupabasePost = (row) => ({
  id: String(row.id),
  category: row.category === "artigo" ? "artigo" : "diario",
  categoryLabel:
    row.category === "artigo" ? "Artigos & Dicas" : "Diário de Bordo",
  date: row.date_label,
  author: row.author,
  title: row.title,
  excerpt: row.excerpt,
  image:
    row.image_url ||
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80",
  imageAlt: row.title,
  content: String(row.content || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean),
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
  blogModalBody.innerHTML = post.content
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");

  openModal(blogModal);
};

const renderBlogPosts = (filter = activeFilter) => {
  if (!blogGrid) return;
  activeFilter = filter;

  const filtered =
    filter === "todos"
      ? blogPosts
      : blogPosts.filter((post) => post.category === filter);

  if (filtered.length === 0) {
    blogGrid.innerHTML =
      '<p style="grid-column: 1 / -1; text-align: center; color: #4d6252;">Nenhuma publicação nesta categoria ainda.</p>';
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
  if (!window.supabaseClient) {
    renderBlogPosts("todos");
    return;
  }

  try {
    const { data, error } = await window.supabaseClient
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      blogPosts = data.map(normalizeSupabasePost);
    }
  } catch (err) {
    console.warn("Usando posts padrão:", err);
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
