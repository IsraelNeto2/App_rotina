const listElement = document.getElementById("routine-list");
const formElement = document.getElementById("routine-form");
const summaryElement = document.getElementById("summary");
const templateElement = document.getElementById("routine-item-template");
const filterButtons = document.querySelectorAll(".chip");

let routines = [];
let activeFilter = "todas";

const categoryLabel = {
  estudo: "Estudo",
  trabalho: "Trabalho",
  projeto_pessoal: "Projeto pessoal",
};

const api = {
  async list() {
    const response = await fetch("/api/routines");
    if (!response.ok) {
      throw new Error("Falha ao carregar rotinas.");
    }
    return response.json();
  },

  async create(payload) {
    const response = await fetch("/api/routines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Falha ao criar rotina.");
    }

    return response.json();
  },

  async toggle(id) {
    const response = await fetch(`/api/routines/${id}/toggle`, { method: "PATCH" });
    if (!response.ok) {
      throw new Error("Falha ao alterar status da rotina.");
    }
    return response.json();
  },

  async remove(id) {
    const response = await fetch(`/api/routines/${id}`, { method: "DELETE" });
    if (!response.ok) {
      throw new Error("Falha ao remover rotina.");
    }
  },
};

function normalizeText(value) {
  return value.trim().replace(/\s+/g, " ");
}

function getVisibleRoutines() {
  if (activeFilter === "todas") {
    return routines;
  }

  if (activeFilter === "concluidas") {
    return routines.filter((routine) => routine.completed);
  }

  return routines.filter((routine) => routine.category === activeFilter);
}

function renderSummary() {
  const total = routines.length;
  const completed = routines.filter((routine) => routine.completed).length;
  summaryElement.textContent = `${completed}/${total} concluidas`;
}

function renderList() {
  listElement.innerHTML = "";

  const visibleRoutines = getVisibleRoutines();
  if (visibleRoutines.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "routine-item";
    emptyState.innerHTML = "<p>Nenhuma rotina para este filtro.</p>";
    listElement.appendChild(emptyState);
    renderSummary();
    return;
  }

  for (const routine of visibleRoutines) {
    const fragment = templateElement.content.cloneNode(true);
    const item = fragment.querySelector(".routine-item");
    const title = fragment.querySelector(".routine-title");
    const meta = fragment.querySelector(".routine-meta");
    const notes = fragment.querySelector(".routine-notes");
    const toggleButton = fragment.querySelector(".btn-toggle");
    const deleteButton = fragment.querySelector(".btn-delete");

    title.textContent = routine.title;
    meta.textContent = `${categoryLabel[routine.category]} • ${new Date(routine.updatedAt).toLocaleDateString("pt-BR")}`;
    notes.textContent = routine.notes || "Sem anotacoes";

    if (routine.completed) {
      item.classList.add("done");
      toggleButton.textContent = "Reabrir";
    }

    toggleButton.addEventListener("click", async () => {
      await api.toggle(routine.id);
      await reload();
    });

    deleteButton.addEventListener("click", async () => {
      await api.remove(routine.id);
      await reload();
    });

    listElement.appendChild(fragment);
  }

  renderSummary();
}

async function reload() {
  routines = await api.list();
  renderList();
}

formElement.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(formElement);
  const title = normalizeText(String(formData.get("title") || ""));
  const category = String(formData.get("category") || "");
  const notes = normalizeText(String(formData.get("notes") || ""));

  if (title.length < 3) {
    alert("O titulo precisa ter ao menos 3 caracteres.");
    return;
  }

  await api.create({
    title,
    category,
    notes: notes || undefined,
  });

  formElement.reset();
  await reload();
});

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    for (const chip of filterButtons) {
      chip.classList.remove("active");
    }

    button.classList.add("active");
    renderList();
  });
}

reload().catch(() => {
  summaryElement.textContent = "Falha ao carregar";
  listElement.innerHTML = '<li class="routine-item"><p>Erro ao buscar dados da API.</p></li>';
});
