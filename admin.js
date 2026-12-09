/* =========================================================
   PAINEL ADMIN — LÓGICA SUPABASE + EDITOR RICO (QUILL)
   ========================================================= */

const supabaseClient = window.supabaseClient;
const STORAGE_BUCKET = "blog-images";
const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80";

/* ---------- Elementos do DOM ---------- */
const loginScreen = document.getElementById("login-screen");
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginBtn = document.getElementById("login-btn");
const loginFeedback = document.getElementById("login-feedback");

const adminShell = document.getElementById("admin-shell");
const adminUserEmail = document.getElementById("admin-user-email");
const logoutBtn = document.getElementById("logout-btn");

const formHeading = document.getElementById("form-heading");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const postForm = document.getElementById("post-form");
const postIdInput = document.getElementById("post-id");
const postCategory = document.getElementById("post-category");
const postDate = document.getElementById("post-date");
const postTitle = document.getElementById("post-title");
const postAuthor = document.getElementById("post-author");
const postImageFile = document.getElementById("post-image-file");
const postImageUrl = document.getElementById("post-image-url");
const imagePreviewWrap = document.getElementById("image-preview-wrap");
const imagePreview = document.getElementById("image-preview");
const postExcerpt = document.getElementById("post-excerpt");
const postFeedback = document.getElementById("post-feedback");
const savePostBtn = document.getElementById("save-post-btn");

const adminPostsList = document.getElementById("admin-posts-list");
const postsCountEl = document.getElementById("posts-count");

let cachedPosts = [];

/* ---------- Inicialização do Editor de Texto Rico (Quill) ---------- */
const quill = new Quill("#post-editor", {
  theme: "snow",
  placeholder:
    "Escreva o conteúdo completo aqui. Selecione palavras para deixar em negrito, itálico, sublinhado ou aplicar títulos...",
  modules: {
    toolbar: [
      [{ header: [2, 3, false] }],
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["blockquote", "link"],
      ["clean"],
    ],
  },
});

/* ---------- Utilitários ---------- */
const showFeedback = (el, message, type = "error") => {
  el.textContent = message;
  el.className = `form-feedback is-${type}`;
  el.hidden = false;
};

const hideFeedback = (el) => {
  el.hidden = true;
  el.textContent = "";
};

const getDefaultMonthYear = () => {
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date());
  return (
    formatted.charAt(0).toUpperCase() + formatted.slice(1).replace(" de ", " ")
  );
};

const getCategoryLabel = (category) =>
  category === "artigo" ? "Artigos & Dicas" : "Diário de Bordo";

const escapeHtml = (str = "") =>
  String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const plainTextToHtml = (rawText = "") => {
  const trimmed = rawText.replace(/&nbsp;|\u00A0/g, " ").trim();
  if (!trimmed) return "";

  if (
    /<(p|h1|h2|h3|ul|ol|blockquote|strong|b|em|i|u|br|div)[\s>]/i.test(trimmed)
  ) {
    return trimmed;
  }

  return trimmed
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith("### "))
        return `<h3>${escapeHtml(line.slice(4))}</h3>`;
      if (line.startsWith("## "))
        return `<h2>${escapeHtml(line.slice(3))}</h2>`;
      if (line.startsWith("# ")) return `<h2>${escapeHtml(line.slice(2))}</h2>`;
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("");
};

const resetPostForm = () => {
  postForm.reset();
  postIdInput.value = "";
  postDate.value = getDefaultMonthYear();
  postAuthor.value = "Equipe de Monitores Oásis";
  quill.setContents([]);
  formHeading.textContent = "Nova Publicação";
  savePostBtn.textContent = "Publicar no Site";
  cancelEditBtn.hidden = true;
  imagePreviewWrap.hidden = true;
  hideFeedback(postFeedback);
};

/* ---------- Pré-visualização de imagem ---------- */
postImageFile.addEventListener("change", () => {
  const file = postImageFile.files[0];
  if (!file) return;
  imagePreview.src = URL.createObjectURL(file);
  imagePreviewWrap.hidden = false;
});

postImageUrl.addEventListener("input", () => {
  const url = postImageUrl.value.trim();
  if (url) {
    imagePreview.src = url;
    imagePreviewWrap.hidden = false;
  } else if (!postImageFile.files[0]) {
    imagePreviewWrap.hidden = true;
  }
});

/* ---------- Upload de imagem para o Supabase Storage ---------- */
const uploadCoverImage = async (file) => {
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
  const filePath = `covers/${Date.now()}-${cleanName}`;

  const { error: uploadError } = await supabaseClient.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, { cacheControl: "3600", upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabaseClient.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);
  return data.publicUrl;
};

/* ---------- Listagem de posts no painel ---------- */
const renderAdminPosts = () => {
  postsCountEl.textContent = `${cachedPosts.length} ${
    cachedPosts.length === 1 ? "post" : "posts"
  }`;

  if (cachedPosts.length === 0) {
    adminPostsList.innerHTML =
      '<p class="empty-state">Nenhuma publicação cadastrada ainda. Crie a primeira ao lado!</p>';
    return;
  }

  adminPostsList.innerHTML = cachedPosts
    .map(
      (post) => `
      <article class="post-item">
        <img src="${escapeHtml(post.image_url || DEFAULT_COVER)}" alt="${escapeHtml(post.title)}" class="post-item-thumb" />
        <div class="post-item-info">
          <span class="post-item-tag">${escapeHtml(getCategoryLabel(post.category))}</span>
          <h3>${escapeHtml(post.title)}</h3>
          <p class="post-item-meta">${escapeHtml(post.date_label)} • ${escapeHtml(post.author)}</p>
          <div class="post-item-actions">
            <button type="button" class="btn btn-ghost-dark btn-sm js-edit-post" data-id="${post.id}">
              Editar
            </button>
            <button type="button" class="btn btn-danger btn-sm js-delete-post" data-id="${post.id}">
              Excluir
            </button>
          </div>
        </div>
      </article>
    `,
    )
    .join("");

  adminPostsList.querySelectorAll(".js-edit-post").forEach((btn) => {
    btn.addEventListener("click", () => startEditPost(btn.dataset.id));
  });

  adminPostsList.querySelectorAll(".js-delete-post").forEach((btn) => {
    btn.addEventListener("click", () => deletePost(btn.dataset.id));
  });
};

const loadAdminPosts = async () => {
  adminPostsList.innerHTML =
    '<p class="empty-state">Carregando publicações...</p>';

  const { data, error } = await supabaseClient
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    adminPostsList.innerHTML = `<p class="empty-state">Erro ao carregar posts: ${escapeHtml(
      error.message,
    )}</p>`;
    return;
  }

  cachedPosts = data || [];
  renderAdminPosts();
};

const startEditPost = (id) => {
  const post = cachedPosts.find((item) => String(item.id) === String(id));
  if (!post) return;

  postIdInput.value = post.id;
  postCategory.value = post.category;
  postDate.value = post.date_label;
  postTitle.value = post.title;
  postAuthor.value = post.author;
  postImageUrl.value = post.image_url || "";
  postImageFile.value = "";
  postExcerpt.value = post.excerpt;

  quill.setContents([]);
  quill.clipboard.dangerouslyPasteHTML(plainTextToHtml(post.content || ""));

  if (post.image_url) {
    imagePreview.src = post.image_url;
    imagePreviewWrap.hidden = false;
  } else {
    imagePreviewWrap.hidden = true;
  }

  formHeading.textContent = "Editando Publicação";
  savePostBtn.textContent = "Salvar Alterações";
  cancelEditBtn.hidden = false;
  hideFeedback(postFeedback);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const deletePost = async (id) => {
  const confirmed = window.confirm(
    "Tem certeza que deseja excluir esta publicação?",
  );
  if (!confirmed) return;

  const { error } = await supabaseClient.from("posts").delete().eq("id", id);
  if (error) {
    showFeedback(postFeedback, `Erro ao excluir: ${error.message}`, "error");
    return;
  }

  if (String(postIdInput.value) === String(id)) {
    resetPostForm();
  }

  showFeedback(postFeedback, "Publicação excluída com sucesso.", "success");
  await loadAdminPosts();
};

cancelEditBtn.addEventListener("click", resetPostForm);

/* ---------- Salvar (Criar ou Editar) ---------- */
postForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideFeedback(postFeedback);

  const plainContent = quill.getText().trim();
  if (!plainContent) {
    showFeedback(
      postFeedback,
      "Escreva o texto completo da publicação antes de salvar.",
      "error",
    );
    quill.focus();
    return;
  }

  const editingId = postIdInput.value;
  savePostBtn.disabled = true;
  savePostBtn.textContent = editingId ? "Salvando..." : "Publicando...";

  try {
    let finalImageUrl = postImageUrl.value.trim() || DEFAULT_COVER;
    const selectedFile = postImageFile.files[0];

    if (selectedFile) {
      finalImageUrl = await uploadCoverImage(selectedFile);
    }

    const rawHtml =
      typeof quill.getSemanticHTML === "function"
        ? quill.getSemanticHTML()
        : quill.root.innerHTML;

    const htmlContent = rawHtml.replace(/&nbsp;|\u00A0/g, " ");

    const payload = {
      category: postCategory.value,
      date_label: postDate.value.trim(),
      title: postTitle.value.trim(),
      author: postAuthor.value.trim(),
      image_url: finalImageUrl,
      excerpt: postExcerpt.value.trim(),
      content: htmlContent,
    };

    const query = editingId
      ? supabaseClient.from("posts").update(payload).eq("id", editingId)
      : supabaseClient.from("posts").insert([payload]);

    const { error } = await query;
    if (error) throw error;

    resetPostForm();
    showFeedback(
      postFeedback,
      editingId
        ? "Alterações salvas no site!"
        : "Publicação enviada para o site com sucesso!",
      "success",
    );
    await loadAdminPosts();
  } catch (err) {
    showFeedback(
      postFeedback,
      `Não foi possível salvar: ${err.message}`,
      "error",
    );
  } finally {
    savePostBtn.disabled = false;
    savePostBtn.textContent = postIdInput.value
      ? "Salvar Alterações"
      : "Publicar no Site";
  }
});

/* ---------- Autenticação ---------- */
const showAdminView = (user) => {
  loginScreen.hidden = true;
  adminShell.hidden = false;
  adminUserEmail.textContent = user.email;
  resetPostForm();
  loadAdminPosts();
};

const showLoginView = () => {
  adminShell.hidden = true;
  loginScreen.hidden = false;
};

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideFeedback(loginFeedback);

  if (!supabaseClient) {
    showFeedback(
      loginFeedback,
      "Configure SUPABASE_URL e SUPABASE_ANON_KEY no arquivo supabase-config.js antes de entrar.",
      "error",
    );
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "Entrando...";

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: loginEmail.value.trim(),
    password: loginPassword.value,
  });

  loginBtn.disabled = false;
  loginBtn.textContent = "Entrar no Painel";

  if (error) {
    showFeedback(
      loginFeedback,
      "E-mail ou senha inválidos. Tente novamente.",
      "error",
    );
    return;
  }

  loginForm.reset();
  showAdminView(data.user);
});

logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  showLoginView();
});

/* ---------- Inicialização ---------- */
const initAdmin = async () => {
  if (!supabaseClient) {
    showLoginView();
    showFeedback(
      loginFeedback,
      "Falta configurar o arquivo supabase-config.js com a URL e a chave do seu projeto Supabase.",
      "error",
    );
    return;
  }

  const {
    data: { session },
  } = await supabaseClient.auth.getSession();

  if (session?.user) {
    showAdminView(session.user);
  } else {
    showLoginView();
  }
};

initAdmin();
