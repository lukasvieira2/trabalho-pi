(() => {
    const containerPedidos = document.getElementById("lista-meus-pedidos")
    if (!containerPedidos) return

    const CHAVE_AVALIACOES = "streetPulseAvaliacoes"

    function lerJson(chave, fallback) {
        try {
            const raw = localStorage.getItem(chave)
            if (!raw) return fallback
            const parsed = JSON.parse(raw)
            return parsed ?? fallback
        } catch {
            return fallback
        }
    }

    function salvarJson(chave, valor) {
        localStorage.setItem(chave, JSON.stringify(valor))
    }

    function escaparHtml(texto) {
        return String(texto ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
    }

    function obterChavePedido(artigo, indice) {
        const textoTopo = artigo.querySelector("strong")?.textContent?.trim() || ""
        const matchCodigo = textoTopo.match(/#SP-\d+/i)
        if (matchCodigo) return matchCodigo[0].toUpperCase()
        return `PEDIDO-${indice}`
    }

    function criarEstrelasHtml(idPedido, notaAtual) {
        let html = ""
        for (let i = 1; i <= 5; i++) {
            const ativa = i <= notaAtual
            html += `
                <button
                    type="button"
                    data-estrela="${i}"
                    data-pedido-alvo="${escaparHtml(idPedido)}"
                    aria-label="${i} estrela${i > 1 ? "s" : ""}"
                    style="
                        background:none;
                        border:none;
                        padding:2px;
                        cursor:pointer;
                        font-size:1.25rem;
                        line-height:1;
                        color:${ativa ? "#f59e0b" : "#d1d5db"};
                    "
                >★</button>
            `
        }
        return html
    }

    function montarCaixasAvaliacao() {
        const avaliacoesSalvas = lerJson(CHAVE_AVALIACOES, {})
        const artigos = Array.from(containerPedidos.querySelectorAll("article"))

        artigos.forEach((artigo, indice) => {
            const idPedido = obterChavePedido(artigo, indice)
            const salvo = avaliacoesSalvas[idPedido] || { estrelas: 5, comentario: "" }

            let box = artigo.querySelector(".box-avaliacao-pedido")
            if (!box) {
                box = document.createElement("div")
                box.className = "box-avaliacao-pedido"
                box.style.cssText = `
                    margin-top:12px;
                    padding-top:12px;
                    border-top:1px dashed rgba(0,0,0,0.12);
                `
                artigo.appendChild(box)
            }

            const nota = Number(salvo.estrelas || 5)
            const comentarioSalvo = String(salvo.comentario || "")

            box.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                    <strong style="font-size:0.92rem;">Sua avaliação:</strong>
                    <div class="estrelas-pedido" data-nota-atual="${nota}">
                        ${criarEstrelasHtml(idPedido, nota)}
                    </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <textarea
                        class="input-comentario-pedido"
                        rows="2"
                        placeholder="Escreva seu comentário sobre o pedido ou as peças..."
                        style="
                            width:100%;
                            padding:10px 12px;
                            border-radius:10px;
                            border:1px solid rgba(0,0,0,0.15);
                            background:#ffffff;
                            font-family:inherit;
                            font-size:0.9rem;
                            resize:vertical;
                        "
                    >${escaparHtml(comentarioSalvo)}</textarea>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                        <button
                            type="button"
                            class="btn-salvar-avaliacao"
                            data-pedido-alvo="${escaparHtml(idPedido)}"
                            style="
                                background:#4338CA;
                                color:#ffffff;
                                border:none;
                                padding:8px 14px;
                                border-radius:8px;
                                font-weight:700;
                                font-size:0.85rem;
                                cursor:pointer;
                            "
                        >Salvar avaliação</button>
                        <span class="status-avaliacao-pedido" style="font-size:0.82rem;font-weight:600;color:#006A61;">
                            ${comentarioSalvo || salvo.estrelas ? `Avaliado com ${nota} estrela${nota > 1 ? "s" : ""}` : ""}
                        </span>
                    </div>
                </div>
            `
        })
    }

    containerPedidos.addEventListener("click", (evento) => {
        const btnEstrela = evento.target.closest("[data-estrela]")
        if (btnEstrela) {
            const notaEscolhida = Number(btnEstrela.getAttribute("data-estrela"))
            const idPedido = btnEstrela.getAttribute("data-pedido-alvo")
            const box = btnEstrela.closest(".box-avaliacao-pedido")
            const containerEstrelas = box?.querySelector(".estrelas-pedido")
            if (!containerEstrelas || !idPedido) return

            containerEstrelas.setAttribute("data-nota-atual", String(notaEscolhida))
            containerEstrelas.innerHTML = criarEstrelasHtml(idPedido, notaEscolhida)
            return
        }

        const btnSalvar = evento.target.closest(".btn-salvar-avaliacao")
        if (btnSalvar) {
            const idPedido = btnSalvar.getAttribute("data-pedido-alvo")
            const box = btnSalvar.closest(".box-avaliacao-pedido")
            if (!box || !idPedido) return

            const containerEstrelas = box.querySelector(".estrelas-pedido")
            const textarea = box.querySelector(".input-comentario-pedido")
            const statusEl = box.querySelector(".status-avaliacao-pedido")

            const nota = Number(containerEstrelas?.getAttribute("data-nota-atual") || 5)
            const comentario = String(textarea?.value || "").trim()

            const avaliacoes = lerJson(CHAVE_AVALIACOES, {})
            avaliacoes[idPedido] = {
                estrelas: nota,
                comentario,
                data: new Date().toLocaleDateString("pt-BR")
            }
            salvarJson(CHAVE_AVALIACOES, avaliacoes)

            if (statusEl) {
                statusEl.style.color = "#006A61"
                statusEl.textContent = `Avaliação salva (${nota} estrela${nota > 1 ? "s" : ""})!`
            }
        }
    })

    const observer = new MutationObserver(() => {
        montarCaixasAvaliacao()
    })
    observer.observe(containerPedidos, { childList: true, subtree: false })

    montarCaixasAvaliacao()
})()