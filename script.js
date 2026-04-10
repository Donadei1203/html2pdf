// ===== ITENS PADRÃO =====
const itensPadrao = [];

let itens = [];

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarData(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function adicionarItem(item = {}) {
  const id = Date.now();
  itens.push({ id, ...item });
  renderizarItens();
}

function removerItem(id) {
  itens = itens.filter((i) => i.id !== id);
  renderizarItens();
}

function renderizarItens() {
  const grid = document.getElementById("itensGrid");
  grid.innerHTML = "";

  itens.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "item-row";
    row.dataset.id = item.id;

    row.innerHTML = `
      <span class="item-num">${String(idx + 1).padStart(2, "0")}</span>
      <input type="text" placeholder="Descrição do item" value="${item.desc || ""}"
        oninput="atualizarItem(${item.id}, 'desc', this.value)">

      <input type="text" placeholder="UN" value="${item.unid || "UN"}" style="text-align:center"
        oninput="atualizarItem(${item.id}, 'unid', this.value)">

      <input type="number" placeholder="Qtd" value="${item.qtd || ""}" min="0"
        oninput="atualizarItem(${item.id}, 'qtd', this.value)">

      <input type="number" placeholder="R$ Unit." value="${item.unit || ""}" min="0" step="0.01"
        oninput="atualizarItem(${item.id}, 'unit', this.value)">
        
      <button class="btn-remove" onclick="removerItem(${item.id})" title="Remover">×</button>
    `;
    grid.appendChild(row);
  });
}

function atualizarItem(id, campo, valor) {
  const item = itens.find((i) => i.id === id);
  if (item) item[campo] = valor;
}

function gerar(pdf = false, print = false) {
  // Preencher cabeçalho
  document.getElementById("rNumeroPedido").textContent =
    document.getElementById("numeroPedido").value || "—";
  document.getElementById("rDataEmissao").textContent = formatarData(
    document.getElementById("dataEmissao").value,
  );
  document.getElementById("rDataEntrega").textContent = formatarData(
    document.getElementById("dataEntrega").value,
  );
  document.getElementById("rFornecedor").textContent =
    document.getElementById("fornecedor").value || "—";
  document.getElementById("rCnpjFornecedor").textContent =
    document.getElementById("cnpjFornecedor").value || "—";
  document.getElementById("rCentroCusto").textContent =
    document.getElementById("centroCusto").value || "—";
  document.getElementById("rSolicitante").textContent =
    document.getElementById("solicitante").value || "—";
  document.getElementById("rAprovador").textContent =
    document.getElementById("aprovador").value || "—";
  document.getElementById("rObservacoes").textContent =
    document.getElementById("observacoes").value || "—";

  // Preencher tabela de itens
  const tbody = document.getElementById("rItens");
  tbody.innerHTML = "";
  let total = 0;

  // Coletar valores atuais dos inputs antes de renderizar
  const rows = document.querySelectorAll(".item-row");
  rows.forEach((row, idx) => {
    const inputs = row.querySelectorAll("input");
    const desc = inputs[0].value;
    const unid = inputs[1].value;
    const qtd = parseFloat(inputs[2].value) || 0;
    const unit = parseFloat(inputs[3].value) || 0;
    const subtotal = qtd * unit;
    total += subtotal;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${String(idx + 1).padStart(2, "0")}</td>
      <td>${desc || "—"}</td>
      <td style="text-align:center">${unid || "UN"}</td>
      <td style="text-align:center">${qtd}</td>
      <td style="text-align:right">${formatarMoeda(unit)}</td>
      <td style="text-align:right"><strong>${formatarMoeda(subtotal)}</strong></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("rTotal").textContent = formatarMoeda(total);

  // Mostrar relatório
  const relatorio = document.getElementById("relatorio");
  const form = document.getElementById("formSection");

  if (pdf) {
    relatorio.style.display = "block";
    form.style.display = "none";

    const opt = {
      margin: [10, 10, 10, 10],
      filename: `Pedido-${document.getElementById("numeroPedido").value || "compra"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf()
      .set(opt)
      .from(relatorio)
      .save()
      .then(() => {
        // mantém relatório visível após download
      });
  } else if (print) {
    relatorio.style.display = "block";
    form.style.display = "none";
    setTimeout(() => window.print(), 400);
  } else {
    relatorio.style.display = "block";
    form.style.display = "none";
    relatorio.scrollIntoView({ behavior: "smooth" });
  }
}

function voltar() {
  document.getElementById("relatorio").style.display = "none";
  document.getElementById("formSection").style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ===== INICIALIZAÇÃO =====
window.addEventListener("DOMContentLoaded", () => {
  // Data de hoje por padrão
  const hoje = new Date().toISOString().split("T")[0];
  document.getElementById("dataEmissao").value = hoje;

  // Entrega padrão: 15 dias
  const entrega = new Date();
  entrega.setDate(entrega.getDate() + 15);
  document.getElementById("dataEntrega").value = entrega
    .toISOString()
    .split("T")[0];

  // Carregar itens padrão
  itensPadrao.forEach((item) => adicionarItem(item));
});
