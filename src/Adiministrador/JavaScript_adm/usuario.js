(() => {
    const CHAVE_PEDIDOS = "streetPulsePedidos"
    const PERCENTUAL_CUSTO_PADRAO = 0.45

    const kpiPessoas = document.querySelector(".kpi-roxo .kpi-valor")
    const kpiLucro = document.querySelector(".kpi-verde .kpi-valor")
    const kpiPendentes = document.querySelector(".kpi-laranja .kpi-valor")
    const kpiConversao = document.querySelector(".kpi-azul .kpi-valor")

    if (!kpiLucro && !kpiPendentes && !kpiConversao && !kpiPessoas) {
        return
    }

    function lerJsonSeguro(chave, fallback) {
        try {
            const raw = localStorage.getItem(chave)
            if (raw === null || raw === undefined) return fallback
            const parsed = JSON.parse(raw)
            return parsed ?? fallback
        } catch {
            return fallback
        }
    }

    function formatarMoeda(valor) {
        return Number(valor || 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })
    }

    function extrairValorFrete(pedido) {
        if (typeof pedido?.frete === "number") return pedido.frete
        if (pedido?.frete && typeof pedido.frete === "object") {
            return Number(pedido.frete.valorFrete ?? pedido.frete.frete ?? pedido.frete.valor ?? 0) || 0
        }
        if (pedido?.detalhesFrete && typeof pedido.detalhesFrete === "object") {
            return Number(
                pedido.detalhesFrete.valorFrete ??
                pedido.detalhesFrete.frete ??
                pedido.detalhesFrete.valor ??
                0
            ) || 0
        }
        return Number(pedido?.frete || 0) || 0
    }

    function calcularLucroPedido(pedido) {
        const valorBruto = Number(pedido?.total ?? pedido?.subtotal ?? 0) || 0
        const custo = typeof pedido?.custo === "number" && Number.isFinite(pedido.custo)
            ? Math.max(0, pedido.custo)
            : Number((valorBruto * PERCENTUAL_CUSTO_PADRAO + extrairValorFrete(pedido) * 0.5).toFixed(2))
        return valorBruto - custo
    }

    function contarUsuariosCadastrados() {
        const usuariosSecao = document.querySelectorAll("#usuarios tbody tr:not(.linha-vazia)").length
        const admSecao = document.querySelectorAll("#administradores tbody tr:not(.linha-vazia)").length
        const totalTabela = usuariosSecao + admSecao
        if (totalTabela > 0) return totalTabela

        const textoAtual = kpiPessoas ? Number(String(kpiPessoas.textContent).replace(/\D/g, "")) || 0 : 0
        return textoAtual
    }

    function atualizarIndicadores() {
        const pedidosRaw = lerJsonSeguro(CHAVE_PEDIDOS, [])
        const pedidos = Array.isArray(pedidosRaw) ? pedidosRaw : []

        const pedidosValidos = pedidos.filter((p) => p && p.status !== "cancelado")
        const pedidosPendentes = pedidos.filter((p) => p && p.status === "pendente").length

        const lucroRealizado = pedidosValidos.reduce(
            (acc, pedido) => acc + calcularLucroPedido(pedido),
            0
        )

        const totalUsuarios = contarUsuariosCadastrados()
        const pedidosUnicos = new Set(
            pedidosValidos.map((p, idx) => p.codigo || p.cliente || `pedido-${idx}`)
        ).size

        const taxaConversao = totalUsuarios > 0
            ? Math.min(100, (pedidosUnicos / totalUsuarios) * 100)
            : 0

        if (kpiLucro) kpiLucro.textContent = formatarMoeda(lucroRealizado)
        if (kpiPendentes) kpiPendentes.textContent = String(pedidosPendentes)
        if (kpiConversao) kpiConversao.textContent = `${taxaConversao.toFixed(1)}%`
    }

    function agendarAtualizacao() {
        requestAnimationFrame(atualizarIndicadores)
    }

    window.addEventListener("storage", (evento) => {
        if (evento.key === CHAVE_PEDIDOS) {
            atualizarIndicadores()
        }
    })

    window.addEventListener("focus", agendarAtualizacao)
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            agendarAtualizacao()
        }
    })

    const observadorTabelas = new MutationObserver(agendarAtualizacao)
    document.querySelectorAll("#usuarios tbody, #administradores tbody").forEach((tbody) => {
        observadorTabelas.observe(tbody, { childList: true, subtree: true })
    })

    agendarAtualizacao()
})()