(() => {
    const secaoPedidos = document.getElementById("pedidos")
    if (!secaoPedidos) {
        return
    }

    const CHAVE_STORAGE = "streetPulsePedidos"
    const CHAVE_AVALIACOES = "streetPulseAvaliacoes"

    const corpoTabela = secaoPedidos.querySelector("tbody")
    const badgePaginacao = secaoPedidos.querySelector(".badge-paginacao")
    const inputBusca = document.getElementById("busca-pedido")
    const selectStatus = document.getElementById("filtro-status-select")

    const kpiTotalPedidos = document.querySelector(".kpi-roxo .kpi-valor")
    const kpiAguardandoEnvio = document.querySelector(".kpi-laranja .kpi-valor")
    const kpiEntregues = document.querySelector(".kpi-verde .kpi-valor")
    const kpiValorPedidos = document.querySelector(".kpi-azul .kpi-valor")

    let selectEstrelas = document.getElementById("filtro-estrelas-select")
    if (!selectEstrelas && selectStatus?.parentElement) {
        selectEstrelas = document.createElement("select")
        selectEstrelas.id = "filtro-estrelas-select"
        selectEstrelas.setAttribute("aria-label", "Filtrar por quantidade de estrelas")
        selectEstrelas.style.cssText = `
            min-width: 170px;
            padding: 11px 16px;
            border-radius: 10px;
            border: 1px solid rgba(0, 0, 0, 0.14);
            background-color: #FAF8F5;
            color: #000000;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
            outline: none;
            display: none;
        `
        selectEstrelas.innerHTML = `
            <option value="todas">Todas as estrelas</option>
            <option value="5">Só 5 estrelas</option>
            <option value="4">Só 4 estrelas</option>
            <option value="3">Só 3 estrelas</option>
            <option value="2">Só 2 estrelas</option>
            <option value="1">Só 1 estrela</option>
        `
        selectStatus.parentElement.appendChild(selectEstrelas)
    }

    const pedidosIniciais = [
        {
            codigo: "#SP-1024",
            cliente: "Lucas Carneiro",
            itens: "2x Hoodie Street Pulse (G)",
            total: 559.80,
            pagamento: "Pix",
            status: "pendente",
            data: "09/12/2026"
        },
        {
            codigo: "#SP-1025",
            cliente: "Amanda Souza",
            itens: "1x Cropped Ribbed Pulse, 1x Calça Jogger High Waist",
            total: 299.80,
            pagamento: "Cartão (Crédito)",
            status: "preparando",
            data: "09/12/2026"
        },
        {
            codigo: "#SP-1026",
            cliente: "Rafael Menezes",
            itens: "1x Jaqueta Biker Leather, 1x Boné Urban Classic",
            total: 479.80,
            pagamento: "Pix",
            status: "enviado",
            data: "10/12/2026"
        },
        {
            codigo: "#SP-1027",
            cliente: "Mariana Lima",
            itens: "1x Mochila Street Pulse, 2x Meias High Street",
            total: 269.70,
            pagamento: "Boleto",
            status: "entregue",
            data: "10/12/2026"
        }
    ]

    function lerPedidos() {
        try {
            const raw = localStorage.getItem(CHAVE_STORAGE)
            if (raw === null) {
                localStorage.setItem(CHAVE_STORAGE, JSON.stringify(pedidosIniciais))
                return [...pedidosIniciais]
            }
            const lista = JSON.parse(raw)
            if (!Array.isArray(lista)) {
                return [...pedidosIniciais]
            }
            return lista
        } catch {
            return [...pedidosIniciais]
        }
    }

    function lerAvaliacoes() {
        try {
            const raw = localStorage.getItem(CHAVE_AVALIACOES)
            if (!raw) return {}
            const parsed = JSON.parse(raw)
            return parsed && typeof parsed === "object" ? parsed : {}
        } catch {
            return {}
        }
    }

    function salvarPedidos(lista) {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista))
    }

    function formatarMoeda(valor) {
        return Number(valor || 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })
    }

    function formatarItens(itens) {
        if (Array.isArray(itens)) {
            return itens
                .map((item) => {
                    if (typeof item === "string") return item
                    const qtd = item?.quantidade || item?.qtd || 1
                    const nome = item?.nome || "Item"
                    return `${qtd}x ${nome}`
                })
                .join(", ")
        }
        return itens || "—"
    }

    function escaparHtml(texto) {
        return String(texto ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
    }

    function obterAvaliacaoPedido(pedido, indiceReal, avaliacoesMap) {
        const codigo = String(pedido?.codigo || "").trim()
        const codigoUpper = codigo.toUpperCase()
        if (codigoUpper && avaliacoesMap[codigoUpper]) {
            return avaliacoesMap[codigoUpper]
        }
        if (codigo && avaliacoesMap[codigo]) {
            return avaliacoesMap[codigo]
        }
        const chaveFallback = `PEDIDO-${indiceReal}`
        if (avaliacoesMap[chaveFallback]) {
            return avaliacoesMap[chaveFallback]
        }
        if (pedido?.avaliacao && typeof pedido.avaliacao === "object") {
            return pedido.avaliacao
        }
        if (pedido?.estrelas !== undefined) {
            return {
                estrelas: pedido.estrelas,
                comentario: pedido.comentario || ""
            }
        }
        return null
    }

    function obterNota(avaliacao) {
        const nota = Number(avaliacao?.estrelas ?? avaliacao?.nota ?? 0)
        return Number.isFinite(nota) ? nota : 0
    }

    function renderizarEstrelasSomenteLeitura(nota) {
        const qtd = Math.max(0, Math.min(5, Number(nota || 0)))
        let estrelas = ""
        for (let i = 1; i <= 5; i++) {
            estrelas += `<span style="color:${i <= qtd ? "#f59e0b" : "#d1d5db"};font-size:1.05rem;">★</span>`
        }
        return estrelas
    }

    function obterBadgeStatus(status) {
        const mapa = {
            pendente: {
                texto: "Pendente",
                estilo: "background:#fef3c7;color:#92400e;"
            },
            preparando: {
                texto: "Em separação",
                estilo: "background:#FFDCC3;color:#5C2F00;"
            },
            enviado: {
                texto: "Enviado",
                estilo: "background:#DEE8FF;color:#4338CA;"
            },
            entregue: {
                texto: "Entregue",
                estilo: "background:#d1fae5;color:#006A61;"
            },
            cancelado: {
                texto: "Cancelado",
                estilo: "background:#fee2e2;color:#b91c1c;"
            }
        }

        const info = mapa[status] || {
            texto: status || "Pendente",
            estilo: "background:#e5e7eb;color:#374151;"
        }

        return `<span style="${info.estilo}padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">${escaparHtml(info.texto)}</span>`
    }

    function proximoStatus(statusAtual) {
        const ordem = ["pendente", "preparando", "enviado", "entregue"]
        const idx = ordem.indexOf(statusAtual)
        if (idx === -1 || idx === ordem.length - 1) {
            return null
        }
        return ordem[idx + 1]
    }

    function atualizarKpis(todosPedidos) {
        const totalPedidos = todosPedidos.length
        const aguardandoEnvio = todosPedidos.filter(
            (p) => p.status === "pendente" || p.status === "preparando"
        ).length
        const entregues = todosPedidos.filter((p) => p.status === "entregue").length
        const valorTotal = todosPedidos
            .filter((p) => p.status !== "cancelado")
            .reduce((acc, item) => acc + Number(item.total || 0), 0)

        if (kpiTotalPedidos) kpiTotalPedidos.textContent = totalPedidos
        if (kpiAguardandoEnvio) kpiAguardandoEnvio.textContent = aguardandoEnvio
        if (kpiEntregues) kpiEntregues.textContent = entregues
        if (kpiValorPedidos) kpiValorPedidos.textContent = formatarMoeda(valorTotal)
    }

    function renderizarPedidos() {
        const todosPedidos = lerPedidos()
        const avaliacoesMap = lerAvaliacoes()
        atualizarKpis(todosPedidos)

        const termo = (inputBusca ? inputBusca.value : "").trim().toLowerCase()
        const statusSelecionado = String(selectStatus ? selectStatus.value : "todos").trim()
        const statusLower = statusSelecionado.toLowerCase()
        const modoEstrelas = statusLower === "estrelas" || statusLower.includes("estrel")
        const estrelaFiltro = selectEstrelas ? selectEstrelas.value : "todas"

        if (selectEstrelas) {
            selectEstrelas.style.display = modoEstrelas ? "inline-block" : "none"
        }

        const filtrados = todosPedidos
            .map((pedido, indiceReal) => ({
                pedido,
                indiceReal,
                avaliacao: obterAvaliacaoPedido(pedido, indiceReal, avaliacoesMap)
            }))
            .filter(({ pedido, avaliacao }) => {
                const nota = obterNota(avaliacao)

                if (modoEstrelas) {
                    if (nota <= 0) return false
                    if (estrelaFiltro !== "todas" && nota !== Number(estrelaFiltro)) return false
                } else if (statusSelecionado !== "todos" && pedido.status !== statusSelecionado) {
                    return false
                }

                const itensTexto = formatarItens(pedido.itens)
                const textoAvaliacao = `${nota || ""} ${avaliacao?.comentario || ""}`
                const texto = `${pedido.codigo || ""} ${pedido.cliente || ""} ${itensTexto} ${pedido.pagamento || ""} ${textoAvaliacao}`.toLowerCase()
                return !termo || texto.includes(termo)
            })

        if (badgePaginacao) {
            const sufixo = filtrados.length === 1 ? "pedido encontrado" : "pedidos encontrados"
            badgePaginacao.textContent = `${filtrados.length} ${sufixo}`
        }

        if (!corpoTabela) {
            return
        }

        if (filtrados.length === 0) {
            corpoTabela.innerHTML = `
                <tr class="linha-vazia">
                    <td colspan="7">
                        <div class="estado-vazio">
                            <i class="fa-solid fa-bag-shopping"></i>
                            <p>Nenhum pedido encontrado com esse filtro.</p>
                        </div>
                    </td>
                </tr>
            `
            return
        }

        corpoTabela.innerHTML = filtrados
            .map(({ pedido, indiceReal, avaliacao }) => {
                const seguinte = proximoStatus(pedido.status)
                const itensTexto = formatarItens(pedido.itens)
                const detalhePagamento = pedido.pagamento
                    ? `<br><small style="color:#6b7280;">${escaparHtml(pedido.pagamento)}</small>`
                    : ""

                const nota = obterNota(avaliacao)
                const comentario = String(avaliacao?.comentario || "").trim()
                const temAvaliacao = nota > 0 || comentario.length > 0

                const blocoAvaliacao = modoEstrelas
                    ? (nota > 0 ? `<div style="margin-top:6px;">${renderizarEstrelasSomenteLeitura(nota)}</div>` : "")
                    : (temAvaliacao
                        ? `
                            <div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:#FAF8F5;border:1px solid rgba(0,0,0,0.08);">
                                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                    ${renderizarEstrelasSomenteLeitura(nota || 5)}
                                    <strong style="font-size:0.78rem;color:#464554;">(${nota || 5}/5)</strong>
                                </div>
                                ${comentario
                                    ? `<p style="margin-top:4px;font-size:0.84rem;color:#111827;line-height:1.35;">“${escaparHtml(comentario)}”</p>`
                                    : `<p style="margin-top:4px;font-size:0.78rem;color:#7A798A;">Sem comentário escrito.</p>`
                                }
                            </div>
                        `
                        : `<br><small style="color:#8A8999;">Sem avaliação ainda</small>`)

                const botaoAvancar = seguinte
                    ? `<button
                            type="button"
                            data-avancar-pedido="${indiceReal}"
                            title="Avançar etapa do pedido"
                            style="background:#DEE8FF;color:#4338CA;border:none;padding:6px 10px;border-radius:8px;font-weight:600;cursor:pointer;"
                        >
                            <i class="fa-solid fa-truck"></i> Avançar
                        </button>`
                    : ""

                return `
                    <tr>
                        <td><strong>${escaparHtml(pedido.codigo || `#${indiceReal + 1}`)}</strong></td>
                        <td>${escaparHtml(pedido.cliente || "Cliente Street Pulse")}</td>
                        <td>
                            <div>${escaparHtml(itensTexto)}</div>
                            ${blocoAvaliacao}
                        </td>
                        <td><strong>${formatarMoeda(pedido.total)}</strong>${detalhePagamento}</td>
                        <td>${obterBadgeStatus(pedido.status)}</td>
                        <td>${escaparHtml(pedido.data || "—")}</td>
                        <td>
                            <div style="display:inline-flex;gap:8px;flex-wrap:wrap;">
                                ${botaoAvancar}
                                <button
                                    type="button"
                                    data-remover-pedido="${indiceReal}"
                                    title="Excluir pedido"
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
        inputBusca.addEventListener("input", renderizarPedidos)
    }

    if (selectStatus) {
        selectStatus.addEventListener("change", renderizarPedidos)
    }

    if (selectEstrelas) {
        selectEstrelas.addEventListener("change", renderizarPedidos)
    }

    if (corpoTabela) {
        corpoTabela.addEventListener("click", (evento) => {
            const botaoAvancar = evento.target.closest("[data-avancar-pedido]")
            if (botaoAvancar) {
                const indice = Number(botaoAvancar.getAttribute("data-avancar-pedido"))
                const lista = lerPedidos()
                if (lista[indice]) {
                    const seguinte = proximoStatus(lista[indice].status)
                    if (seguinte) {
                        lista[indice].status = seguinte
                        salvarPedidos(lista)
                        renderizarPedidos()
                    }
                }
                return
            }

            const botaoRemover = evento.target.closest("[data-remover-pedido]")
            if (botaoRemover) {
                const indice = Number(botaoRemover.getAttribute("data-remover-pedido"))
                const lista = lerPedidos()
                lista.splice(indice, 1)
                salvarPedidos(lista)
                renderizarPedidos()
            }
        })
    }

    window.addEventListener("storage", (evento) => {
        if (evento.key === CHAVE_STORAGE || evento.key === CHAVE_AVALIACOES) {
            renderizarPedidos()
        }
    })

    window.addEventListener("focus", renderizarPedidos)
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            renderizarPedidos()
        }
    })

    renderizarPedidos()
})()