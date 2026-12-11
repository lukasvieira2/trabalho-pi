(() => {
    const CHAVE_DROPS = "streetPulseDrops"
    const CHAVE_CARRINHO = "streetPulseCarrinho"
    const CHAVE_CUPOM_APLICADO = "streetPulseCupomAplicado"

    const subtotalEl = document.getElementById("subtotal")
    const totalEl = document.getElementById("total")
    const inputCupom = document.getElementById("input-cupom")
    const btnAplicar = document.getElementById("btn-aplicar-cupom")
    const listaCuponsEl = document.getElementById("lista-cupons-liberados")
    const mensagemCupomEl = document.getElementById("mensagem-cupom")
    const linhaDescontoEl = document.getElementById("linha-desconto-cupom")
    const labelDescontoEl = document.getElementById("label-desconto-cupom")
    const valorDescontoEl = document.getElementById("valor-desconto-cupom")

    if (!subtotalEl || !totalEl || !listaCuponsEl) {
        return
    }

    const formatador = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    })

    function lerJsonSeguro(chave, fallback) {
        try {
            const raw = localStorage.getItem(chave)
            if (!raw) return fallback
            const parsed = JSON.parse(raw)
            return parsed ?? fallback
        } catch {
            return fallback
        }
    }

    function obterSubtotalAtual() {
        const carrinho = lerJsonSeguro(CHAVE_CARRINHO, [])
        if (!Array.isArray(carrinho)) return 0
        return carrinho.reduce(
            (soma, item) => soma + Number(item?.preco || 0) * Number(item?.quantidade || 1),
            0
        )
    }

    function extrairCodigoCupom(campanha) {
        const nome = String(campanha?.nome || "").trim()
        const antesTraco = nome.split(/[—–-]/)[0]?.trim() || ""
        const matchAntesTraco = antesTraco.match(/^[A-Z0-9_]{3,20}$/i)
        if (matchAntesTraco) {
            return matchAntesTraco[0].toUpperCase()
        }

        const palavrasIgnoradas = new Set([
            "NOVA", "COLECAO", "COLEÇÃO", "STREETWEAR", "DROP", "DROPS",
            "PROMOCAO", "PROMOÇÃO", "CUPOM", "OFF", "PARA", "PRIMEIRA", "COMPRA"
        ])
        const tokens = nome.toUpperCase().match(/\b[A-Z0-9_]{3,20}\b/g) || []
        const tokenValido = tokens.find((t) => !palavrasIgnoradas.has(t))
        if (tokenValido) return tokenValido

        return String(campanha?.codigo || "CUPOM").trim().toUpperCase()
    }

    function interpretarDesconto(textoDesconto, subtotal) {
        const raw = String(textoDesconto || "").trim()
        if (!raw || subtotal <= 0) return 0

        const matchPercentual = raw.match(/(\d+(?:[.,]\d+)?)\s*%/)
        if (matchPercentual) {
            const pct = parseFloat(matchPercentual[1].replace(",", "."))
            if (Number.isFinite(pct) && pct > 0) {
                return Math.min(subtotal, Number(((subtotal * pct) / 100).toFixed(2)))
            }
        }

        const matchMoeda = raw.match(/R\$\s*(\d+(?:[.,]\d+)?)/i)
        if (matchMoeda) {
            const valorFixo = parseFloat(matchMoeda[1].replace(",", "."))
            if (Number.isFinite(valorFixo) && valorFixo > 0) {
                return Math.min(subtotal, Number(valorFixo.toFixed(2)))
            }
        }

        const matchNumero = raw.match(/^(\d+(?:[.,]\d+)?)$/)
        if (matchNumero) {
            const num = parseFloat(matchNumero[1].replace(",", "."))
            if (Number.isFinite(num) && num > 0) {
                return num <= 100
                    ? Math.min(subtotal, Number(((subtotal * num) / 100).toFixed(2)))
                    : Math.min(subtotal, Number(num.toFixed(2)))
            }
        }

        return 0
    }

    function obterCuponsLiberados() {
        const campanhas = lerJsonSeguro(CHAVE_DROPS, [])
        if (!Array.isArray(campanhas)) return []

        return campanhas
            .filter((c) => c && c.tipo === "cupom" && (c.status || "Ativo") === "Ativo")
            .map((c) => ({
                codigo: extrairCodigoCupom(c),
                nome: c.nome || "Cupom promocional",
                descontoTexto: c.desconto || "10% OFF"
            }))
    }

    function definirMensagem(texto, cor = "#464554") {
        if (!mensagemCupomEl) return
        mensagemCupomEl.style.color = cor
        mensagemCupomEl.textContent = texto
    }

    let cupomSelecionado = lerJsonSeguro(CHAVE_CUPOM_APLICADO, null)

    function atualizarResumoComCupom() {
        const subtotal = obterSubtotalAtual()
        const cuponsAtivos = obterCuponsLiberados()

        subtotalEl.textContent = formatador.format(subtotal)

        if (cupomSelecionado) {
            const valido = cuponsAtivos.find(
                (c) => c.codigo.toUpperCase() === String(cupomSelecionado.codigo || "").toUpperCase()
            )

            if (!valido) {
                cupomSelecionado = null
                localStorage.removeItem(CHAVE_CUPOM_APLICADO)
            } else {
                const desconto = interpretarDesconto(valido.descontoTexto, subtotal)
                const totalComDesconto = Math.max(0, subtotal - desconto)

                if (linhaDescontoEl) linhaDescontoEl.style.display = "flex"
                if (labelDescontoEl) {
                    labelDescontoEl.textContent = `Cupom (${valido.codigo} - ${valido.descontoTexto})`
                }
                if (valorDescontoEl) {
                    valorDescontoEl.textContent = `- ${formatador.format(desconto)}`
                }
                totalEl.textContent = formatador.format(totalComDesconto)

                localStorage.setItem(
                    CHAVE_CUPOM_APLICADO,
                    JSON.stringify({
                        codigo: valido.codigo,
                        nome: valido.nome,
                        descontoTexto: valido.descontoTexto,
                        valorDesconto: desconto,
                        totalComDesconto
                    })
                )
                return
            }
        }

        if (linhaDescontoEl) linhaDescontoEl.style.display = "none"
        totalEl.textContent = formatador.format(subtotal)
    }

    function aplicarCupomPorCodigo(codigoDigitado) {
        const limpo = String(codigoDigitado || "").trim().toUpperCase()
        if (!limpo) {
            cupomSelecionado = null
            localStorage.removeItem(CHAVE_CUPOM_APLICADO)
            definirMensagem("Cupom removido.", "#464554")
            atualizarResumoComCupom()
            renderizarCuponsDisponiveis()
            return
        }

        const cuponsAtivos = obterCuponsLiberados()
        const encontrado = cuponsAtivos.find(
            (c) => c.codigo.toUpperCase() === limpo || String(c.nome || "").toUpperCase().includes(limpo)
        )

        if (!encontrado) {
            cupomSelecionado = null
            localStorage.removeItem(CHAVE_CUPOM_APLICADO)
            definirMensagem("Cupom inválido ou inativo em Drops & Promoções.", "#b91c1c")
            atualizarResumoComCupom()
            renderizarCuponsDisponiveis()
            return
        }

        cupomSelecionado = encontrado
        if (inputCupom) inputCupom.value = encontrado.codigo
        definirMensagem(`Cupom ${encontrado.codigo} (${encontrado.descontoTexto}) aplicado!`, "#006A61")
        atualizarResumoComCupom()
        renderizarCuponsDisponiveis()
    }

    function renderizarCuponsDisponiveis() {
        const cupons = obterCuponsLiberados()

        if (!cupons.length) {
            listaCuponsEl.innerHTML = `<span style="font-size:0.78rem;color:#7A798A;">Nenhum cupom ativo no momento.</span>`
            return
        }

        listaCuponsEl.innerHTML = cupons
            .map((c) => {
                const ativo = cupomSelecionado && cupomSelecionado.codigo === c.codigo
                return `
                    <button
                        type="button"
                        data-cupom-codigo="${c.codigo}"
                        title="${c.nome}"
                        style="
                            padding:4px 9px;
                            border-radius:999px;
                            border:1px solid ${ativo ? "#006A61" : "rgba(67,56,202,0.25)"};
                            background:${ativo ? "#d1fae5" : "#DEE8FF"};
                            color:${ativo ? "#006A61" : "#4338CA"};
                            font-size:0.75rem;
                            font-weight:700;
                            cursor:pointer;
                        "
                    >
                        ${c.codigo} (${c.descontoTexto})
                    </button>
                `
            })
            .join("")
    }

    btnAplicar?.addEventListener("click", () => {
        aplicarCupomPorCodigo(inputCupom ? inputCupom.value : "")
    })

    inputCupom?.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter") {
            evento.preventDefault()
            aplicarCupomPorCodigo(inputCupom.value)
        }
    })

    listaCuponsEl.addEventListener("click", (evento) => {
        const btn = evento.target.closest("[data-cupom-codigo]")
        if (!btn) return
        const codigo = btn.getAttribute("data-cupom-codigo")
        if (inputCupom) inputCupom.value = codigo
        aplicarCupomPorCodigo(codigo)
    })

    const listaProdutosEl = document.getElementById("lista-produtos")
    if (listaProdutosEl) {
        const observer = new MutationObserver(() => {
            atualizarResumoComCupom()
        })
        observer.observe(listaProdutosEl, { childList: true, subtree: true })
    }

    window.addEventListener("storage", (evento) => {
        if (evento.key === CHAVE_DROPS || evento.key === CHAVE_CARRINHO) {
            renderizarCuponsDisponiveis()
            atualizarResumoComCupom()
        }
    })

    if (cupomSelecionado && inputCupom) {
        inputCupom.value = cupomSelecionado.codigo || ""
    }

    renderizarCuponsDisponiveis()
    atualizarResumoComCupom()
})()