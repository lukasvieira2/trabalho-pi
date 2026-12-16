(() => {
    function inicializarFrete() {
        const paginaFrete = document.getElementById("pagina-frete") || document.body
        const ehPaginaFrete =
            window.location.pathname.toLowerCase().includes("frete") ||
            Boolean(document.getElementById("pagina-frete")) ||
            Boolean(document.getElementById("cep-entrega"))

        if (!ehPaginaFrete) {
            return
        }

        const ORIGEM = {
            endereco: "Bloco A, Setor Comercial Sul - Edifício Jessé Freire - Asa Sul, Brasília - DF, 70306-908",
            uf: "DF",
            cidade: "Brasília"
        }

        const CHAVE_FRETE = "streetPulseFrete"
        const CHAVE_CUPOM_APLICADO = "streetPulseCupomAplicado"
        const CHAVE_DROPS = "streetPulseDrops"
        const CHAVES_CARRINHO = ["streetPulseCarrinho", "carrinhoStreetPulse", "carrinho"]

        const formCep = document.getElementById("form-cep")
        const inputCep = document.getElementById("cep-entrega")
        const botaoCalcular = formCep ? formCep.querySelector("button[type='submit']") : null
        const statusCep = document.getElementById("status-cep")
        const radiosFrete = Array.from(document.querySelectorAll('input[name="frete"]'))
        const checkboxAceitar =
            document.getElementById("aceitar-frete") ||
            paginaFrete.querySelector('input[type="checkbox"]')

        const botaoContinuar =
            document.getElementById("btn-continuar-pagamento") ||
            Array.from(paginaFrete.querySelectorAll("button, a")).find((el) => {
                if (el.closest("header") || el.closest("nav") || el.closest("footer")) return false
                const txt = (el.textContent || "").toLowerCase()
                const href = (el.getAttribute("href") || "").toLowerCase()
                return (
                    href.includes("pagamento") ||
                    txt.includes("pagamento") ||
                    txt.includes("continuar") ||
                    txt.includes("finalizar")
                )
            })

        const avisoFrete = document.getElementById("aviso-frete")
        const spanSubtotal = document.getElementById("subtotal-frete")
        const spanValorFrete = document.getElementById("valor-frete-resumo")
        const spanTotal = document.getElementById("total-frete")

        if (inputCep) {
            inputCep.required = false
        }

        let cepCalculado = false
        let rotaAtual = null

        function obterCaminhoPagamentos() {
            const pathname = window.location.pathname.replace(/\\/g, "/").toLowerCase()
            if (pathname.includes("/pag_cliente/")) {
                return "pagamentos.html"
            }
            if (pathname.includes("/cliente/")) {
                return "pag_cliente/pagamentos.html"
            }
            if (pathname.includes("/pag/")) {
                return "../Cliente/pag_cliente/pagamentos.html"
            }
            return "src/Cliente/pag_cliente/pagamentos.html"
        }

        function formatarMoeda(valor) {
            return Number(valor || 0).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })
        }

        function formatarCep(valor) {
            const digitos = String(valor || "").replace(/\D/g, "").slice(0, 8)
            if (digitos.length <= 5) {
                return digitos
            }
            return `${digitos.slice(0, 5)}-${digitos.slice(5)}`
        }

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

        function lerSubtotalCarrinho() {
            for (const chave of CHAVES_CARRINHO) {
                const dados = lerJsonSeguro(chave, null)
                if (!dados) continue

                const itens = Array.isArray(dados)
                    ? dados
                    : Array.isArray(dados?.itens)
                        ? dados.itens
                        : []

                if (itens.length > 0) {
                    return itens.reduce((acc, item) => {
                        const preco = Number(item.preco ?? item.valor ?? 0)
                        const qtd = Number(item.quantidade ?? item.qtd ?? 1)
                        return acc + preco * qtd
                    }, 0)
                }
            }
            return 0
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

        function lerDescontoCupom(subtotal) {
            const cupomSalvo = lerJsonSeguro(CHAVE_CUPOM_APLICADO, null)
            const descontoDiretoCarrinho = Number(localStorage.getItem("streetPulseDescontoCupom") || 0)

            if (!cupomSalvo || !cupomSalvo.codigo) {
                if (descontoDiretoCarrinho > 0) {
                    return {
                        ativo: true,
                        codigo: "CUPOM",
                        descontoTexto: "",
                        valorDesconto: Math.min(subtotal, descontoDiretoCarrinho)
                    }
                }
                return { ativo: false, codigo: "", descontoTexto: "", valorDesconto: 0 }
            }

            const campanhas = lerJsonSeguro(CHAVE_DROPS, [])
            if (Array.isArray(campanhas) && campanhas.length > 0) {
                const codigoUpper = String(cupomSalvo.codigo).toUpperCase()
                const campanhaAtiva = campanhas.find(
                    (c) =>
                        c &&
                        c.tipo === "cupom" &&
                        (c.status || "Ativo") === "Ativo" &&
                        (String(c.codigo || "").toUpperCase() === codigoUpper ||
                            String(c.nome || "").toUpperCase().includes(codigoUpper))
                )

                if (!campanhaAtiva) {
                    localStorage.removeItem(CHAVE_CUPOM_APLICADO)
                    return { ativo: false, codigo: "", descontoTexto: "", valorDesconto: 0 }
                }

                const descontoTexto = campanhaAtiva.desconto || cupomSalvo.descontoTexto || ""
                const valorDesconto = interpretarDesconto(descontoTexto, subtotal)

                return {
                    ativo: valorDesconto > 0,
                    codigo: cupomSalvo.codigo,
                    descontoTexto,
                    valorDesconto
                }
            }

            const valorDesconto = cupomSalvo.descontoTexto
                ? interpretarDesconto(cupomSalvo.descontoTexto, subtotal)
                : Math.min(subtotal, Number(cupomSalvo.valorDesconto || 0))

            return {
                ativo: valorDesconto > 0,
                codigo: cupomSalvo.codigo,
                descontoTexto: cupomSalvo.descontoTexto || "",
                valorDesconto
            }
        }

        function atualizarLinhaDescontoNoResumo(infoCupom) {
            if (!spanTotal) return
            const linhaTotal = spanTotal.closest(".linha-total") || spanTotal.parentElement
            const containerResumo = linhaTotal?.parentElement
            if (!containerResumo || !linhaTotal) return

            let linhaDesconto = document.getElementById("linha-desconto-frete")

            if (!infoCupom.ativo || infoCupom.valorDesconto <= 0) {
                if (linhaDesconto) {
                    linhaDesconto.remove()
                }
                return
            }

            if (!linhaDesconto) {
                linhaDesconto = document.createElement("div")
                linhaDesconto.id = "linha-desconto-frete"
                linhaDesconto.className = "linha-resumo"
                linhaDesconto.style.color = "#006A61"
                linhaDesconto.style.fontWeight = "700"
                linhaDesconto.innerHTML = `
                    <span id="label-desconto-frete"></span>
                    <span id="valor-desconto-frete"></span>
                `
                containerResumo.insertBefore(linhaDesconto, linhaTotal)
            }

            const labelEl = linhaDesconto.querySelector("#label-desconto-frete")
            const valorEl = linhaDesconto.querySelector("#valor-desconto-frete")

            if (labelEl) {
                const detalhe = infoCupom.descontoTexto ? ` (${infoCupom.codigo} - ${infoCupom.descontoTexto})` : ` (${infoCupom.codigo})`
                labelEl.textContent = `Desconto${detalhe}`
            }
            if (valorEl) {
                valorEl.textContent = `- ${formatarMoeda(infoCupom.valorDesconto)}`
            }
        }

        function calcularTabelaRota(destino, cepLimpo) {
            const uf = (destino?.uf || "").toUpperCase()
            const cidade = (destino?.localidade || "").toLowerCase()
            const prefixoCep = Number(cepLimpo.slice(0, 2) || 0)
            const distanciaEstimadaKm = uf === "DF"
                ? Math.max(8, Math.min(45, Math.abs(70 - prefixoCep) * 4 + 12))
                : Math.max(120, Math.abs(70 - prefixoCep) * 35 + 180)

            const destinoFormatado = [destino?.logradouro, destino?.bairro, destino?.localidade, uf]
                .filter(Boolean)
                .join(", ")

            if (uf === ORIGEM.uf && cidade.includes("brasília")) {
                return {
                    rota: `${ORIGEM.endereco} -> ${destinoFormatado} (~${distanciaEstimadaKm} km)`,
                    economico: { valor: 9.90, prazo: "1 a 2 dias úteis" },
                    expresso: { valor: 19.90, prazo: "No mesmo dia ou até 24h úteis" },
                    retirada: { valor: 0, prazo: "Retirada em Asa Sul - Brasília/DF" }
                }
            }

            if (uf === ORIGEM.uf) {
                return {
                    rota: `${ORIGEM.endereco} -> ${destinoFormatado} (~${distanciaEstimadaKm} km)`,
                    economico: { valor: 14.90, prazo: "2 a 4 dias úteis" },
                    expresso: { valor: 24.90, prazo: "1 a 2 dias úteis" },
                    retirada: { valor: 0, prazo: "Retirada em Asa Sul - Brasília/DF" }
                }
            }

            return {
                rota: `${ORIGEM.endereco} -> ${destinoFormatado} (~${distanciaEstimadaKm} km)`,
                economico: { valor: 24.90, prazo: "5 a 9 dias úteis" },
                expresso: { valor: 42.90, prazo: "2 a 4 dias úteis" },
                retirada: { valor: 0, prazo: "Retirada em Asa Sul - Brasília/DF" }
            }
        }

        function renderizarOpcoesPendentes() {
            const labels = Array.from(document.querySelectorAll(".opcao-frete"))
            labels.forEach((label) => {
                const radio = label.querySelector('input[name="frete"]')
                const prazoSpan = label.querySelector(".opcao-frete-esquerda span")
                const valorSpan = label.querySelector(".valor-frete")
                if (!radio) return

                if (radio.value === "retirada") {
                    if (prazoSpan) prazoSpan.textContent = "Retirada em Asa Sul - Brasília/DF"
                    if (valorSpan) {
                        valorSpan.textContent = "Grátis"
                        valorSpan.classList.add("gratis")
                    }
                } else {
                    if (prazoSpan) prazoSpan.textContent = "Informe o CEP para calcular o prazo"
                    if (valorSpan) {
                        valorSpan.textContent = "A calcular"
                        valorSpan.classList.remove("gratis")
                    }
                }
            })
        }

        function aplicarOpcoesCalculadas() {
            if (!rotaAtual) {
                renderizarOpcoesPendentes()
                return
            }

            const labels = Array.from(document.querySelectorAll(".opcao-frete"))
            labels.forEach((label) => {
                const radio = label.querySelector('input[name="frete"]')
                const prazoSpan = label.querySelector(".opcao-frete-esquerda span")
                const valorSpan = label.querySelector(".valor-frete")
                if (!radio) return

                const info = rotaAtual[radio.value]
                if (!info) return

                if (prazoSpan) {
                    prazoSpan.textContent = `Prazo estimado: ${info.prazo}`
                }

                if (valorSpan) {
                    if (info.valor === 0) {
                        valorSpan.textContent = "Grátis"
                        valorSpan.classList.add("gratis")
                    } else {
                        valorSpan.textContent = formatarMoeda(info.valor)
                        valorSpan.classList.remove("gratis")
                    }
                }
            })
        }

        function freteProntoParaAceitar() {
            const selecionado = radiosFrete.find((r) => r.checked)?.value || "economico"
            return cepCalculado || selecionado === "retirada"
        }

        function atualizarEstadoBotao() {
            const aceito = checkboxAceitar ? Boolean(checkboxAceitar.checked) : true
            const pronto = freteProntoParaAceitar()
            const podeContinuar = aceito && pronto

            if (botaoContinuar) {
                botaoContinuar.disabled = !podeContinuar
                if (podeContinuar) {
                    botaoContinuar.removeAttribute("disabled")
                    botaoContinuar.style.pointerEvents = "auto"
                    botaoContinuar.style.opacity = "1"
                    botaoContinuar.style.cursor = "pointer"
                }
            }

            if (avisoFrete) {
                if (!pronto) {
                    avisoFrete.textContent = "Informe um CEP válido para calcular o frete (ou escolha retirada)."
                } else if (!aceito) {
                    avisoFrete.textContent = "Marque o aceite do frete para ir ao pagamento."
                } else {
                    avisoFrete.textContent = "Frete aceito. Clique em continuar para ir ao pagamento."
                }
            }
        }

        function atualizarResumo() {
            const selecionado = radiosFrete.find((r) => r.checked)?.value || "economico"
            const subtotal = lerSubtotalCarrinho()
            const infoCupom = lerDescontoCupom(subtotal)
            const aceito = Boolean(checkboxAceitar?.checked)

            atualizarLinhaDescontoNoResumo(infoCupom)

            if (!cepCalculado && selecionado !== "retirada") {
                const totalParcial = Math.max(0, subtotal - infoCupom.valorDesconto)
                if (spanSubtotal) spanSubtotal.textContent = formatarMoeda(subtotal)
                if (spanValorFrete) spanValorFrete.textContent = "A calcular"
                if (spanTotal) spanTotal.textContent = formatarMoeda(totalParcial)
                atualizarEstadoBotao()
                return
            }

            const valorFrete = selecionado === "retirada"
                ? 0
                : Number(rotaAtual?.[selecionado]?.valor ?? 0)

            const total = Math.max(0, subtotal - infoCupom.valorDesconto + valorFrete)

            if (spanSubtotal) spanSubtotal.textContent = formatarMoeda(subtotal)
            if (spanValorFrete) {
                spanValorFrete.textContent = valorFrete === 0 ? "Grátis" : formatarMoeda(valorFrete)
            }
            if (spanTotal) spanTotal.textContent = formatarMoeda(total)

            localStorage.setItem(
                CHAVE_FRETE,
                JSON.stringify({
                    origem: ORIGEM,
                    cep: formatarCep(inputCep?.value || ""),
                    modalidade: selecionado,
                    valorFrete,
                    prazo: rotaAtual?.[selecionado]?.prazo || "Retirada em Asa Sul - Brasília/DF",
                    rota: rotaAtual?.rota || "",
                    subtotal,
                    cupom: infoCupom.ativo ? infoCupom.codigo : null,
                    desconto: infoCupom.valorDesconto,
                    total,
                    aceito
                })
            )

            atualizarEstadoBotao()
        }

        async function consultarCep(cepDigitado) {
            const cepLimpo = String(cepDigitado || "").replace(/\D/g, "")
            if (cepLimpo.length !== 8) {
                cepCalculado = false
                rotaAtual = null
                if (checkboxAceitar) checkboxAceitar.checked = false
                renderizarOpcoesPendentes()
                atualizarResumo()
                if (statusCep) {
                    statusCep.style.color = "#b91c1c"
                    statusCep.textContent = "Digite um CEP válido com 8 números."
                }
                return
            }

            if (statusCep) {
                statusCep.style.color = "#4338CA"
                statusCep.textContent = "Calculando rota a partir de Asa Sul, Brasília - DF..."
            }

            try {
                const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
                const dados = await resposta.json()

                if (dados.erro) {
                    cepCalculado = false
                    rotaAtual = null
                    if (checkboxAceitar) checkboxAceitar.checked = false
                    renderizarOpcoesPendentes()
                    atualizarResumo()
                    if (statusCep) {
                        statusCep.style.color = "#b91c1c"
                        statusCep.textContent = "CEP não encontrado. Verifique e tente novamente."
                    }
                    return
                }

                cepCalculado = true
                rotaAtual = calcularTabelaRota(dados, cepLimpo)
                aplicarOpcoesCalculadas()
                atualizarResumo()

                if (statusCep) {
                    statusCep.style.color = "#006A61"
                    statusCep.textContent = `Rota: ${rotaAtual.rota}`
                }
            } catch {
                if (statusCep) {
                    statusCep.style.color = "#b91c1c"
                    statusCep.textContent = "Erro ao consultar o CEP. Tente novamente."
                }
            }
        }

        if (inputCep) {
            inputCep.addEventListener("input", () => {
                inputCep.value = formatarCep(inputCep.value)
                const cepLimpo = inputCep.value.replace(/\D/g, "")
                if (cepLimpo.length === 8) {
                    consultarCep(cepLimpo)
                } else if (cepCalculado) {
                    cepCalculado = false
                    rotaAtual = null
                    if (checkboxAceitar) checkboxAceitar.checked = false
                    renderizarOpcoesPendentes()
                    atualizarResumo()
                }
            })
        }

        if (formCep) {
            formCep.addEventListener("submit", (evento) => {
                evento.preventDefault()
                consultarCep(inputCep?.value || "")
            })
        }

        if (botaoCalcular) {
            botaoCalcular.addEventListener("click", () => {
                consultarCep(inputCep?.value || "")
            })
        }

        radiosFrete.forEach((radio) => {
            radio.addEventListener("change", atualizarResumo)
        })

        if (checkboxAceitar) {
            checkboxAceitar.addEventListener("change", atualizarResumo)
        }

        // Delegação global na página de frete para garantir que o clique sempre funcione
        document.addEventListener(
            "click",
            (evento) => {
                const alvo = evento.target.closest("#btn-continuar-pagamento, button, a")
                if (!alvo || alvo.closest("header") || alvo.closest("nav") || alvo.closest("footer")) return
                if (alvo === botaoCalcular || alvo.type === "submit") return

                const txt = (alvo.textContent || "").toLowerCase()
                const href = (alvo.getAttribute("href") || "").toLowerCase()
                const ehBotaoContinuar =
                    alvo === botaoContinuar ||
                    alvo.id === "btn-continuar-pagamento" ||
                    href.includes("pagamento") ||
                    txt.includes("pagamento") ||
                    txt.includes("continuar")

                if (!ehBotaoContinuar) return

                evento.preventDefault()
                evento.stopPropagation()

                const aceito = checkboxAceitar ? Boolean(checkboxAceitar.checked) : true
                if (!aceito || !freteProntoParaAceitar()) {
                    atualizarEstadoBotao()
                    return
                }

                atualizarResumo()
                window.location.href = obterCaminhoPagamentos()
            },
            true
        )

        window.addEventListener("storage", (evento) => {
            if (
                evento.key === CHAVE_CUPOM_APLICADO ||
                evento.key === CHAVE_DROPS ||
                CHAVES_CARRINHO.includes(evento.key)
            ) {
                atualizarResumo()
            }
        })

        renderizarOpcoesPendentes()
        atualizarResumo()
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", inicializarFrete)
    } else {
        inicializarFrete()
    }
})()