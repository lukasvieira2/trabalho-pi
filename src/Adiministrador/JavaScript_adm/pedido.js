(() => {
    const secaoPedidos = document.getElementById("pedidos")
    if (!secaoPedidos) {
        return
    }

    const CHAVE_STORAGE = "streetPulsePedidos"
    const corpoTabela = secaoPedidos.querySelector("tbody")
    const badgePaginacao = secaoPedidos.querySelector(".badge-paginacao")
    const inputBusca = document.getElementById("busca-pedido")
    const selectStatus = document.getElementById("filtro-status-select")

    const kpiTotalPedidos = document.querySelector(".kpi-roxo .kpi-valor")
    const kpiAguardandoEnvio = document.querySelector(".kpi-laranja .kpi-valor")
    const kpiEntregues = document.querySelector(".kpi-verde .kpi-valor")
    const kpiValorPedidos = document.querySelector(".kpi-azul .kpi-valor")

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
            return Array.isArray(lista) ? lista : []
        } catch {
            return []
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
                    const qtd = item?.quantidade || 1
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
        atualizarKpis(todosPedidos)

        const termo = (inputBusca ? inputBusca.value : "").trim().toLowerCase()
        const statusSelecionado = selectStatus ? selectStatus.value : "todos"

        const filtrados = todosPedidos
            .map((pedido, indiceReal) => ({ pedido, indiceReal }))
            .filter(({ pedido }) => {
                const matchStatus = statusSelecionado === "todos" || pedido.status === statusSelecionado
                const itensTexto = formatarItens(pedido.itens)
                const texto = `${pedido.codigo || ""} ${pedido.cliente || ""} ${itensTexto} ${pedido.pagamento || ""}`.toLowerCase()
                const matchBusca = !termo || texto.includes(termo)
                return matchStatus && matchBusca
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
            .map(({ pedido, indiceReal }) => {
                const seguinte = proximoStatus(pedido.status)
                const itensTexto = formatarItens(pedido.itens)
                const detalhePagamento = pedido.pagamento
                    ? `<br><small style="color:#6b7280;">${escaparHtml(pedido.pagamento)}</small>`
                    : ""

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
                        <td>${escaparHtml(itensTexto)}</td>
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
        if (evento.key === CHAVE_STORAGE) {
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