(() => {
    const CHAVE_PEDIDOS = "streetPulsePedidos"
    const CHAVE_CUSTOS_EXTRA = "streetPulseCustosOperacionais"
    const PERCENTUAL_CUSTO_PADRAO = 0.45

    const kpiValorPedidos = document.querySelector(".kpi-roxo .kpi-valor")
    const kpiCustosDespesas = document.querySelector(".kpi-laranja .kpi-valor")
    const kpiLucroPrejuizo = document.querySelector(".kpi-verde .kpi-valor")
    const kpiTicketMedio = document.querySelector(".kpi-azul .kpi-valor")

    const secaoGrafico = document.getElementById("grafico-financeiro")
    const badgeGrafico = secaoGrafico ? secaoGrafico.querySelector(".badge-paginacao") : null
    const containerGrafico = secaoGrafico ? secaoGrafico.querySelector(".grafico-container") : null

    const secoesTabela = document.querySelectorAll("main.adm-conteudo .card-tabela")
    const secaoTabelaFinanceira = secoesTabela.length > 1 ? secoesTabela[secoesTabela.length - 1] : null
    const badgeTabela = secaoTabelaFinanceira ? secaoTabelaFinanceira.querySelector(".badge-paginacao") : null
    const corpoTabela = secaoTabelaFinanceira ? secaoTabelaFinanceira.querySelector("tbody") : null

    function lerJsonSeguro(storage, chave, fallback) {
        try {
            const raw = storage.getItem(chave)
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

    function escaparHtml(texto) {
        return String(texto ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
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

    function calcularCustoPedido(pedido, valorBruto) {
        if (typeof pedido?.custo === "number" && Number.isFinite(pedido.custo)) {
            return Math.max(0, pedido.custo)
        }
        const frete = extrairValorFrete(pedido)
        const custoMercadoria = valorBruto * PERCENTUAL_CUSTO_PADRAO
        return Number((custoMercadoria + frete * 0.5).toFixed(2))
    }

    function montarRegistrosFinanceiros() {
        const pedidosRaw = lerJsonSeguro(localStorage, CHAVE_PEDIDOS, [])
        const pedidos = Array.isArray(pedidosRaw) ? pedidosRaw : []
        const custosExtrasRaw = lerJsonSeguro(localStorage, CHAVE_CUSTOS_EXTRA, [])
        const custosExtras = Array.isArray(custosExtrasRaw) ? custosExtrasRaw : []

        const totalCustosExtras = custosExtras.reduce(
            (acc, item) => acc + (Number(item?.valor || 0) || 0),
            0
        )

        const registros = pedidos
            .filter((pedido) => pedido && pedido.status !== "cancelado")
            .map((pedido, idx) => {
                const valorBruto = Number(pedido.total ?? pedido.subtotal ?? 0) || 0
                const custo = calcularCustoPedido(pedido, valorBruto)
                const resultado = Number((valorBruto - custo).toFixed(2))

                return {
                    id: pedido.codigo || `Pedido #${idx + 1}`,
                    data: pedido.data || "—",
                    valorBruto,
                    custo,
                    resultado
                }
            })

        return { registros, totalCustosExtras }
    }

    function renderizarGraficoLinha(registros) {
        if (!containerGrafico) return

        if (!registros.length) {
            if (badgeGrafico) badgeGrafico.textContent = "Sem movimentação"
            containerGrafico.innerHTML = `
                <div class="estado-vazio">
                    <i class="fa-solid fa-chart-line"></i>
                    <p>Gráfico de linha de lucro e prejuízo aguardando dados.</p>
                </div>
            `
            return
        }

        const serie = [...registros].reverse()
        const lucroTotal = serie.reduce((acc, r) => acc + r.resultado, 0)

        if (badgeGrafico) {
            badgeGrafico.textContent = lucroTotal >= 0
                ? `Lucro acumulado: ${formatarMoeda(lucroTotal)}`
                : `Prejuízo acumulado: ${formatarMoeda(lucroTotal)}`
        }

        const largura = 840
        const altura = 270
        const padLeft = 88
        const padRight = 28
        const padTop = 26
        const padBottom = 42
        const areaW = largura - padLeft - padRight
        const areaH = altura - padTop - padBottom

        const valores = serie.map((r) => r.resultado)
        const brutoMin = Math.min(0, ...valores)
        const brutoMax = Math.max(0, ...valores)
        const margem = (brutoMax - brutoMin) * 0.12 || 20
        const minVal = brutoMin < 0 ? brutoMin - margem : 0
        const maxVal = brutoMax > 0 ? brutoMax + margem : margem
        const amplitude = maxVal - minVal || 1

        const escalarY = (val) => padTop + areaH - ((val - minVal) / amplitude) * areaH
        const escalarX = (i) => {
            if (serie.length === 1) return padLeft + areaW / 2
            return padLeft + (i / (serie.length - 1)) * areaW
        }

        const pontos = serie.map((item, i) => ({
            x: escalarX(i),
            y: escalarY(item.resultado),
            item
        }))

        const linhaPath = pontos
            .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
            .join(" ")

        const zeroY = escalarY(0)
        const isPositivo = lucroTotal >= 0
        const corPrincipal = isPositivo ? "#006A61" : "#B91C1C"
        const corArea = isPositivo ? "rgba(0, 106, 97, 0.14)" : "rgba(185, 28, 28, 0.14)"

        const areaPath = pontos.length > 1
            ? `${linhaPath} L ${pontos[pontos.length - 1].x.toFixed(1)} ${zeroY.toFixed(1)} L ${pontos[0].x.toFixed(1)} ${zeroY.toFixed(1)} Z`
            : ""

        const niveisGrade = [maxVal, (maxVal + minVal) / 2, minVal]
        const gradesSvg = niveisGrade
            .map((val) => {
                const y = escalarY(val)
                return `
                    <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${largura - padRight}" y2="${y.toFixed(1)}" stroke="#E5E7EB" stroke-width="1" />
                    <text x="${padLeft - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#7A798A">${formatarMoeda(val)}</text>
                `
            })
            .join("")

        const linhaZeroSvg = `
            <line x1="${padLeft}" y1="${zeroY.toFixed(1)}" x2="${largura - padRight}" y2="${zeroY.toFixed(1)}" stroke="#464554" stroke-dasharray="4 4" stroke-width="1.2" opacity="0.65" />
        `

        const maxRotulos = 7
        const passoRotulo = Math.max(1, Math.ceil(serie.length / maxRotulos))

        const pontosSvg = pontos
            .map((p, idx) => {
                const corPonto = p.item.resultado >= 0 ? "#006A61" : "#B91C1C"
                const mostrarRotulo = idx % passoRotulo === 0 || idx === serie.length - 1
                const rotuloX = mostrarRotulo
                    ? `<text x="${p.x.toFixed(1)}" y="${(altura - 12).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#464554">${escaparHtml(p.item.id)}</text>`
                    : ""

                return `
                    <g class="ponto-grafico" data-idx="${idx}" style="cursor:pointer;">
                        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="12" fill="transparent" />
                        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="${corPonto}" stroke="#FFFFFF" stroke-width="2" />
                    </g>
                    ${rotuloX}
                `
            })
            .join("")

        containerGrafico.innerHTML = `
            <div style="position:relative;width:100%;padding:16px 20px 20px;">
                <div id="tooltip-grafico-financeiro" style="
                    display:none;
                    position:absolute;
                    top:14px;
                    right:28px;
                    background:#FFFFFF;
                    border:1px solid rgba(0,0,0,0.12);
                    border-radius:10px;
                    padding:10px 14px;
                    box-shadow:0 8px 20px rgba(0,0,0,0.1);
                    font-size:0.82rem;
                    line-height:1.45;
                    z-index:10;
                    pointer-events:none;
                "></div>
                <svg viewBox="0 0 ${largura} ${altura}" width="100%" height="270" role="img" aria-label="Gráfico de linha de lucro e prejuízo" style="display:block;overflow:visible;">
                    ${gradesSvg}
                    ${linhaZeroSvg}
                    ${areaPath ? `<path d="${areaPath}" fill="${corArea}" />` : ""}
                    <path d="${linhaPath}" fill="none" stroke="${corPrincipal}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" />
                    ${pontosSvg}
                </svg>
            </div>
        `

        const tooltipEl = containerGrafico.querySelector("#tooltip-grafico-financeiro")
        if (!tooltipEl) return

        const atualizarTooltip = (idx) => {
            const item = serie[idx]
            if (!item) return
            const isLucro = item.resultado >= 0
            const corRes = isLucro ? "#006A61" : "#B91C1C"
            tooltipEl.innerHTML = `
                <div style="font-weight:700;color:#000000;margin-bottom:2px;">${escaparHtml(item.id)} <span style="font-weight:500;color:#7A798A;">(${escaparHtml(item.data)})</span></div>
                <div>Pedido: <strong>${formatarMoeda(item.valorBruto)}</strong></div>
                <div>Custo: <strong>${formatarMoeda(item.custo)}</strong></div>
                <div>${isLucro ? "Lucro" : "Prejuízo"}: <strong style="color:${corRes};">${formatarMoeda(item.resultado)}</strong></div>
            `
            tooltipEl.style.display = "block"
        }

        containerGrafico.querySelectorAll(".ponto-grafico").forEach((grupo) => {
            const idx = Number(grupo.getAttribute("data-idx"))
            grupo.addEventListener("mouseenter", () => atualizarTooltip(idx))
            grupo.addEventListener("click", () => atualizarTooltip(idx))
        })

        containerGrafico.addEventListener("mouseleave", () => {
            tooltipEl.style.display = "none"
        })
    }

    function renderizarFaturamento() {
        const { registros, totalCustosExtras } = montarRegistrosFinanceiros()

        const somaPedidos = registros.reduce((acc, r) => acc + r.valorBruto, 0)
        const somaCustos = registros.reduce((acc, r) => acc + r.custo, 0) + totalCustosExtras
        const resultadoLiquido = somaPedidos - somaCustos
        const ticketMedio = registros.length > 0 ? somaPedidos / registros.length : 0

        if (kpiValorPedidos) kpiValorPedidos.textContent = formatarMoeda(somaPedidos)
        if (kpiCustosDespesas) kpiCustosDespesas.textContent = formatarMoeda(somaCustos)
        if (kpiLucroPrejuizo) {
            kpiLucroPrejuizo.textContent = formatarMoeda(resultadoLiquido)
        }
        if (kpiTicketMedio) kpiTicketMedio.textContent = formatarMoeda(ticketMedio)

        renderizarGraficoLinha(registros)

        if (badgeTabela) {
            const sufixo = registros.length === 1 ? "registro encontrado" : "registros encontrados"
            badgeTabela.textContent = `${registros.length} ${sufixo}`
        }

        if (!corpoTabela) return

        if (!registros.length) {
            corpoTabela.innerHTML = `
                <tr class="linha-vazia">
                    <td colspan="5">
                        <div class="estado-vazio">
                            <i class="fa-regular fa-folder-open"></i>
                            <p>Nenhum registro financeiro cadastrado no momento.</p>
                        </div>
                    </td>
                </tr>
            `
            return
        }

        corpoTabela.innerHTML = registros
            .map((r) => {
                const isLucro = r.resultado >= 0
                const badgeEstilo = isLucro
                    ? "background:#d1fae5;color:#006A61;"
                    : "background:#fee2e2;color:#b91c1c;"
                const situacaoTexto = isLucro ? "Lucro" : "Prejuízo"
                const corResultado = isLucro ? "#006A61" : "#B91C1C"

                return `
                    <tr>
                        <td><strong>${escaparHtml(r.id)}</strong> <span style="color:#7A798A;font-size:0.82rem;">(${escaparHtml(r.data)})</span></td>
                        <td>${formatarMoeda(r.valorBruto)}</td>
                        <td>${formatarMoeda(r.custo)}</td>
                        <td><strong style="color:${corResultado};">${formatarMoeda(r.resultado)}</strong></td>
                        <td>
                            <span style="${badgeEstilo}padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">
                                ${situacaoTexto}
                            </span>
                        </td>
                    </tr>
                `
            })
            .join("")
    }

    window.addEventListener("storage", (evento) => {
        if (evento.key === CHAVE_PEDIDOS || evento.key === CHAVE_CUSTOS_EXTRA) {
            renderizarFaturamento()
        }
    })

    window.addEventListener("focus", renderizarFaturamento)
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            renderizarFaturamento()
        }
    })

    renderizarFaturamento()
})()