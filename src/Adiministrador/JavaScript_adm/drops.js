(() => {
    const secaoDrops = document.getElementById("drops")
    if (!secaoDrops) {
        return
    }

    const CHAVE_STORAGE = "streetPulseDrops"
    const corpoTabela = secaoDrops.querySelector("tbody")
    const badgePaginacao = secaoDrops.querySelector(".badge-paginacao")
    const inputBusca = document.getElementById("busca-drop")
    const selectTipo = document.getElementById("filtro-tipo-drop")

    const kpiDropsAtivos = document.querySelector(".kpi-roxo .kpi-valor")
    const kpiPromocoes = document.querySelector(".kpi-verde .kpi-valor")
    const kpiEncerrando = document.querySelector(".kpi-laranja .kpi-valor")
    const kpiCupons = document.querySelector(".kpi-azul .kpi-valor")

    const campanhasIniciais = [
        {
            codigo: "DROP-01",
            nome: "Nova Coleção Streetwear 2026",
            tipo: "drop",
            desconto: "Lançamento",
            periodo: "01/12/2026 - 31/12/2026",
            status: "Ativo",
            encerrandoEmBreve: false
        },
        {
            codigo: "PROMO-01",
            nome: "Semana Urban Essentials",
            tipo: "promocao",
            desconto: "20% OFF",
            periodo: "05/12/2026 - 12/12/2026",
            status: "Ativo",
            encerrandoEmBreve: true
        },
        {
            codigo: "CUPOM-10",
            nome: "PULSE10 — Primeira Compra",
            tipo: "cupom",
            desconto: "10% OFF",
            periodo: "01/12/2026 - 20/12/2026",
            status: "Ativo",
            encerrandoEmBreve: false
        },
        {
            codigo: "DROP-02",
            nome: "Cápsula Hoodies & Cargo",
            tipo: "drop",
            desconto: "Exclusivo",
            periodo: "08/12/2026 - 11/12/2026",
            status: "Ativo",
            encerrandoEmBreve: true
        }
    ]

    function lerCampanhas() {
        try {
            const raw = localStorage.getItem(CHAVE_STORAGE)
            if (!raw) {
                localStorage.setItem(CHAVE_STORAGE, JSON.stringify(campanhasIniciais))
                return [...campanhasIniciais]
            }
            const lista = JSON.parse(raw)
            return Array.isArray(lista) ? lista : [...campanhasIniciais]
        } catch {
            return [...campanhasIniciais]
        }
    }

    function salvarCampanhas(lista) {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista))
    }

    function formatarTipo(tipo) {
        const mapa = {
            drop: "Drop Exclusivo",
            promocao: "Promoção",
            cupom: "Cupom de Desconto"
        }
        return mapa[tipo] || tipo || "Campanha"
    }

    function atualizarKpis(todasCampanhas) {
        const dropsAtivos = todasCampanhas.filter(
            (c) => c.tipo === "drop" && (c.status || "Ativo") === "Ativo"
        ).length
        const promocoesVigentes = todasCampanhas.filter(
            (c) => c.tipo === "promocao" && (c.status || "Ativo") === "Ativo"
        ).length
        const encerrandoEmBreve = todasCampanhas.filter(
            (c) => Boolean(c.encerrandoEmBreve) && (c.status || "Ativo") === "Ativo"
        ).length
        const cuponsAtivos = todasCampanhas.filter(
            (c) => c.tipo === "cupom" && (c.status || "Ativo") === "Ativo"
        ).length

        if (kpiDropsAtivos) kpiDropsAtivos.textContent = dropsAtivos
        if (kpiPromocoes) kpiPromocoes.textContent = promocoesVigentes
        if (kpiEncerrando) kpiEncerrando.textContent = encerrandoEmBreve
        if (kpiCupons) kpiCupons.textContent = cuponsAtivos
    }

    function renderizarCampanhas() {
        const todasCampanhas = lerCampanhas()
        atualizarKpis(todasCampanhas)

        const termo = (inputBusca ? inputBusca.value : "").trim().toLowerCase()
        const tipoSelecionado = selectTipo ? selectTipo.value : "todos"

        const filtradas = todasCampanhas.filter((campanha) => {
            const matchTipo = tipoSelecionado === "todos" || campanha.tipo === tipoSelecionado
            const texto = `${campanha.codigo || ""} ${campanha.nome || ""} ${campanha.tipo || ""} ${campanha.desconto || ""}`.toLowerCase()
            const matchBusca = !termo || texto.includes(termo)
            return matchTipo && matchBusca
        })

        if (badgePaginacao) {
            const sufixo = filtradas.length === 1 ? "registro encontrado" : "registros encontrados"
            badgePaginacao.textContent = `${filtradas.length} ${sufixo}`
        }

        if (!corpoTabela) {
            return
        }

        if (filtradas.length === 0) {
            corpoTabela.innerHTML = `
                <tr class="linha-vazia">
                    <td colspan="7">
                        <div class="estado-vazio">
                            <i class="fa-solid fa-fire"></i>
                            <p>Nenhum drop ou promoção encontrado com esse filtro.</p>
                        </div>
                    </td>
                </tr>
            `
            return
        }

        corpoTabela.innerHTML = filtradas
            .map((campanha) => {
                const indiceReal = todasCampanhas.findIndex(
                    (c) => (c.codigo || c.nome) === (campanha.codigo || campanha.nome)
                )
                const statusAtual = campanha.status || "Ativo"
                const ativo = statusAtual === "Ativo"

                const statusBadge = campanha.encerrandoEmBreve && ativo
                    ? `<span style="background:#FFDCC3;color:#5C2F00;padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">Encerrando em breve</span>`
                    : ativo
                        ? `<span style="background:#d1fae5;color:#006A61;padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">Ativo</span>`
                        : `<span style="background:#e5e7eb;color:#374151;padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">Pausado</span>`

                return `
                    <tr>
                        <td><strong>${campanha.codigo || `#${indiceReal + 1}`}</strong></td>
                        <td>${campanha.nome}</td>
                        <td>${formatarTipo(campanha.tipo)}</td>
                        <td><strong>${campanha.desconto || "—"}</strong></td>
                        <td>${campanha.periodo || "—"}</td>
                        <td>${statusBadge}</td>
                        <td>
                            <div style="display:inline-flex;gap:8px;flex-wrap:wrap;">
                                <button
                                    type="button"
                                    data-alternar-status="${indiceReal}"
                                    style="background:#DEE8FF;color:#4338CA;border:none;padding:6px 10px;border-radius:8px;font-weight:600;cursor:pointer;"
                                >
                                    ${ativo ? "Pausar" : "Ativar"}
                                </button>
                                <button
                                    type="button"
                                    data-remover-campanha="${indiceReal}"
                                    style="background:#fee2e2;color:#b91c1c;border:none;padding:6px 10px;border-radius:8px;font-weight:600;cursor:pointer;"
                                >
                                    <i class="fa-solid fa-trash"></i> Excluir
                                </button>
                            </div>
                        </td>
                    </tr>
                `
            })
            .join("")
    }

    if (inputBusca) {
        inputBusca.addEventListener("input", renderizarCampanhas)
    }

    if (selectTipo) {
        selectTipo.addEventListener("change", renderizarCampanhas)
    }

    if (corpoTabela) {
        corpoTabela.addEventListener("click", (evento) => {
            const botaoStatus = evento.target.closest("[data-alternar-status]")
            if (botaoStatus) {
                const indice = Number(botaoStatus.getAttribute("data-alternar-status"))
                const lista = lerCampanhas()
                if (lista[indice]) {
                    lista[indice].status = (lista[indice].status || "Ativo") === "Ativo" ? "Pausado" : "Ativo"
                    salvarCampanhas(lista)
                    renderizarCampanhas()
                }
                return
            }

            const botaoRemover = evento.target.closest("[data-remover-campanha]")
            if (botaoRemover) {
                const indice = Number(botaoRemover.getAttribute("data-remover-campanha"))
                const lista = lerCampanhas()
                lista.splice(indice, 1)
                salvarCampanhas(lista)
                renderizarCampanhas()
            }
        })
    }

    renderizarCampanhas()
})()