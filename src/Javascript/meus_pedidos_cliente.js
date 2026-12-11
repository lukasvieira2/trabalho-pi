(() => {
    const containerPedidos = document.getElementById("lista-meus-pedidos")
    if (!containerPedidos) return

    const CHAVE_PEDIDOS = "streetPulsePedidos"
    const CHAVE_PRODUTOS = "streetPulseProdutos"
    const resumoNome = document.getElementById("resumoNome")
    const resumoEmail = document.getElementById("resumoEmail")
    const avatarInicial = document.getElementById("avatarInicial")
    const btnSair = document.getElementById("btnSair")

    const formatador = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    })

    // Caminhos base alinhados às pastas em Img/
    const IMAGENS_PADRAO = {
        // Img/img_acessorio
        "acess-1": "../../Img/img_acessorio/bone-street-wear.jpg",
        "bone urban classic": "../../Img/img_acessorio/bone-street-wear.jpg",
        "bone street wear": "../../Img/img_acessorio/bone-street-wear.jpg",
        "acess-2": "../../Img/img_acessorio/mochila street.jpg",
        "mochila street pulse": "../../Img/img_acessorio/mochila street.jpg",
        "mochila street": "../../Img/img_acessorio/mochila street.jpg",
        "acess-3": "../../Img/img_acessorio/corrente prateada.jpg",
        "corrente silver bold": "../../Img/img_acessorio/corrente prateada.jpg",
        "corrente prateada": "../../Img/img_acessorio/corrente prateada.jpg",
        "acess-4": "../../Img/img_acessorio/oculos streetwear.jpg",
        "oculos urban vision": "../../Img/img_acessorio/oculos streetwear.jpg",
        "oculos streetwear": "../../Img/img_acessorio/oculos streetwear.jpg",
        "acess-5": "../../Img/img_acessorio/relogio preto.jpg",
        "relogio minimal pulse": "../../Img/img_acessorio/relogio preto.jpg",
        "relogio preto": "../../Img/img_acessorio/relogio preto.jpg",
        "acess-6": "../../Img/img_acessorio/06-pochete-crossbody.jpg",
        "pochete crossbody": "../../Img/img_acessorio/06-pochete-crossbody.jpg",
        "06 pochete crossbody": "../../Img/img_acessorio/06-pochete-crossbody.jpg",
        "acess-7": "../../Img/img_acessorio/07-cinto-urbano.jpg",
        "cinto utility black": "../../Img/img_acessorio/07-cinto-urbano.jpg",
        "07 cinto urbano": "../../Img/img_acessorio/07-cinto-urbano.jpg",
        "acess-8": "../../Img/img_acessorio/08-meias-streetwear.jpg",
        "meias high street": "../../Img/img_acessorio/08-meias-streetwear.jpg",
        "08 meias streetwear": "../../Img/img_acessorio/08-meias-streetwear.jpg",
        "acess-9": "../../Img/img_acessorio/09-carteira-preta.jpg",
        "carteira compact pulse": "../../Img/img_acessorio/09-carteira-preta.jpg",
        "09 carteira preta": "../../Img/img_acessorio/09-carteira-preta.jpg",

        // Img/img_inicio
        "sp-01": "../../Img/img_inicio/Look Street Pulse com Camisa Xadrez.png",
        "jaqueta xadrez street pulse": "../../Img/img_inicio/Look Street Pulse com Camisa Xadrez.png",
        "sp-02": "../../Img/img_inicio/Calça cargo bege no cabide.png",
        "calca cargo urban": "../../Img/img_inicio/Calça cargo bege no cabide.png",
        "calca cargo bege no cabide": "../../Img/img_inicio/Calça cargo bege no cabide.png",
        "sp-03": "../../Img/img_inicio/Tênis de cano alto suspensos em cabide.png",
        "tenis cano alto urban": "../../Img/img_inicio/Tênis de cano alto suspensos em cabide.png",
        "tenis de cano alto suspensos em cabide": "../../Img/img_inicio/Tênis de cano alto suspensos em cabide.png",
        "sp-04": "../../Img/img_inicio/Boné Street Pulse Verde Escuro.png",
        "bone street pulse verde escuro": "../../Img/img_inicio/Boné Street Pulse Verde Escuro.png",
        "sp-05": "../../Img/img_inicio/Camisa Azul com Camiseta Branca.png",
        "camisa azul casual": "../../Img/img_inicio/Camisa Azul com Camiseta Branca.png",
        "sp-06": "../../Img/img_inicio/Calça chino bege em cabide de madeira.png",
        "calca chino urban": "../../Img/img_inicio/Calça chino bege em cabide de madeira.png",
        "calca chino bege em cabide de madeira": "../../Img/img_inicio/Calça chino bege em cabide de madeira.png",
        "sp-07": "../../Img/img_inicio/Par de chinelos marrons Quiksilver em fundo branco.png",
        "chinelo quiksilver marrom": "../../Img/img_inicio/Par de chinelos marrons Quiksilver em fundo branco.png",
        "par de chinelos marrons quiksilver em fundo branco": "../../Img/img_inicio/Par de chinelos marrons Quiksilver em fundo branco.png",
        "sp-08": "../../Img/img_inicio/Toalha de praia azul com listras e folhas.png",
        "toalha de praia azul listrada": "../../Img/img_inicio/Toalha de praia azul com listras e folhas.png",
        "toalha de praia azul com listras e folhas": "../../Img/img_inicio/Toalha de praia azul com listras e folhas.png",
        "sp-09": "../../Img/img_inicio/Camisa Azul Marinho com Camiseta Branca.png",
        "camisa azul marinho casual": "../../Img/img_inicio/Camisa Azul Marinho com Camiseta Branca.png",
        "sp-10": "../../Img/img_inicio/Calça cáqui em cabide de madeira.png",
        "calca chino caqui": "../../Img/img_inicio/Calça cáqui em cabide de madeira.png",
        "calca caqui em cabide de madeira": "../../Img/img_inicio/Calça cáqui em cabide de madeira.png",
        "sp-11": "../../Img/img_inicio/Sapatos Marrons de Couro em Estúdio.png",
        "sapato social marrom": "../../Img/img_inicio/Sapatos Marrons de Couro em Estúdio.png",
        "sp-12": "../../Img/img_inicio/Bolsa Tiracolo Marrom Polo em Couro.png",
        "bolsa tiracolo marrom": "../../Img/img_inicio/Bolsa Tiracolo Marrom Polo em Couro.png",
        "modelo mulher 1": "../../Img/img_inicio/modelo_mulher_1.jpg",
        "modelo mulher 2": "../../Img/img_inicio/modelo_mulher_2.jpg",
        "modelo mulher 3": "../../Img/img_inicio/modelo_mulher_3.jpg",
        "modelo mulher 4": "../../Img/img_inicio/modelo_mulher_4.jpg",
        "roupa modelo 1": "../../Img/img_inicio/roupa_modelo_1.jpg",
        "roupa modelo 2": "../../Img/img_inicio/roupa_modelo_2.jpg",
        "roupa modelo 3": "../../Img/img_inicio/roupa_modelo_3.jpg",
        "roupa modelo 4": "../../Img/img_inicio/roupa_modelo_4.jpg",
        "roupa modelo": "../../Img/img_inicio/roupa-modelo.jpg",

        // Img/img_lancamentos
        "lanc-1": "../../Img/img_lancamentos/cropped-street.PNG",
        "cropped preto pulse": "../../Img/img_lancamentos/cropped-street.PNG",
        "cropped street": "../../Img/img_lancamentos/cropped-street.PNG",
        "lanc-2": "../../Img/img_lancamentos/camisa-oversized.PNG",
        "camisa oversized urban": "../../Img/img_lancamentos/camisa-oversized.PNG",
        "camisa oversized": "../../Img/img_lancamentos/camisa-oversized.PNG",
        "lanc-3": "../../Img/img_lancamentos/hoodie-heavy.PNG",
        "moletom hoodie heavy": "../../Img/img_lancamentos/hoodie-heavy.PNG",
        "hoodie heavy": "../../Img/img_lancamentos/hoodie-heavy.PNG",
        "lanc-4": "../../Img/img_lancamentos/Boné Street Pulse Verde Escuro.png",
        "bone dad hat logo": "../../Img/img_lancamentos/Boné Street Pulse Verde Escuro.png",
        "streetwear feminino": "../../Img/img_lancamentos/streetwear-feminino-.jpg"
    }

    function lerJson(storage, chave, fallback) {
        try {
            const raw = storage.getItem(chave)
            if (!raw) return fallback
            const parsed = JSON.parse(raw)
            return parsed ?? fallback
        } catch {
            return fallback
        }
    }

    function lerClienteLogado() {
        try {
            const raw = sessionStorage.getItem("streetPulseClienteLogado")
            if (!raw) return null
            const parsed = JSON.parse(raw)
            if (parsed && typeof parsed === "object") return parsed
            return { email: String(raw) }
        } catch {
            const raw = sessionStorage.getItem("streetPulseClienteLogado")
            return raw ? { email: String(raw) } : null
        }
    }

    function formatarPrimeiroNome(clienteObj) {
        const nomeBruto = String(clienteObj?.nome || "").trim()
        if (nomeBruto && !nomeBruto.includes("@")) {
            return nomeBruto.split(/\s+/)[0]
        }

        const emailBruto = String(clienteObj?.email || (nomeBruto.includes("@") ? nomeBruto : "")).trim()
        if (emailBruto) {
            const usuarioEmail = emailBruto.split("@")[0] || ""
            if (/^lukas/i.test(usuarioEmail)) {
                return "Lukas"
            }
            const matchNome = usuarioEmail.match(/[a-zA-ZÀ-ÿ]+/)
            const primeiroNome = matchNome ? matchNome[0] : "Cliente"
            return primeiroNome.charAt(0).toUpperCase() + primeiroNome.slice(1).toLowerCase()
        }

        return "Cliente"
    }

    function escaparHtml(texto) {
        return String(texto ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
    }

    function normalizarTexto(texto) {
        return String(texto || "")
            .replace(/\s*\([^)]*\)\s*$/g, "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[_-]+/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .toLowerCase()
    }

    function resolverCaminhoImagem(src) {
        const limpo = String(src || "").trim().replace(/\\/g, "/")
        if (!limpo) return ""
        if (/^(https?:\/\/|data:|blob:|\/)/i.test(limpo)) {
            return limpo
        }
        let caminhoRelativo = limpo
        if (limpo.startsWith("../") && !limpo.startsWith("../../")) {
            caminhoRelativo = `../${limpo}`
        } else if (!limpo.startsWith("../../")) {
            caminhoRelativo = `../../${limpo.replace(/^\.?\//, "")}`
        }
        return encodeURI(caminhoRelativo)
    }

    function gerarCandidatosImagem(caminhoBase) {
        if (!caminhoBase) return []
        const temExtensao = /\.(png|jpe?g|webp|gif)$/i.test(caminhoBase)
        if (temExtensao) {
            const semExt = caminhoBase.replace(/\.(png|jpe?g|webp|gif)$/i, "")
            return [caminhoBase, `${semExt}.png`, `${semExt}.jpg`, `${semExt}.jpeg`, `${semExt}.PNG`, `${semExt}.JPG`]
        }
        return [
            `${caminhoBase}.png`,
            `${caminhoBase}.jpg`,
            `${caminhoBase}.jpeg`,
            `${caminhoBase}.PNG`,
            `${caminhoBase}.JPG`
        ]
    }

    function buscarImagemPadrao(chave) {
        if (!chave) return ""
        if (IMAGENS_PADRAO[chave]) return IMAGENS_PADRAO[chave]
        const semHifen = chave.replace(/-/g, " ")
        if (IMAGENS_PADRAO[semHifen]) return IMAGENS_PADRAO[semHifen]
        return ""
    }

    function buscarImagemPadraoOuCatalogo(codigo, nome, catalogoProdutos) {
        const codAlvo = normalizarTexto(codigo)
        const nomeAlvo = normalizarTexto(nome)

        const padraoCod = buscarImagemPadrao(codAlvo)
        if (padraoCod) return resolverCaminhoImagem(padraoCod)

        const padraoNome = buscarImagemPadrao(nomeAlvo)
        if (padraoNome) return resolverCaminhoImagem(padraoNome)

        const encontrado = catalogoProdutos.find((prod) => {
            const codProd = normalizarTexto(prod?.codigo)
            const nomeProd = normalizarTexto(prod?.nome)
            if (codAlvo && codProd && codAlvo === codProd) return true
            if (nomeAlvo && nomeProd && (nomeProd === nomeAlvo || nomeAlvo.includes(nomeProd) || nomeProd.includes(nomeAlvo))) {
                return true
            }
            return false
        })

        const imgCatalogo = encontrado?.imagem || encontrado?.img || encontrado?.foto || encontrado?.src || ""
        if (imgCatalogo) return resolverCaminhoImagem(imgCatalogo)

        return ""
    }

    function extrairItensComImagem(pedido, catalogoProdutos) {
        const montarItem = (qtd, nome, codigo, imagemBruta) => {
            const imagemMapeada = buscarImagemPadraoOuCatalogo(codigo, nome, catalogoProdutos)
            const imagemDireta = resolverCaminhoImagem(imagemBruta)
            const ehUrlExternaOuData = /^(https?:\/\/|data:|blob:)/i.test(String(imagemBruta || "").trim())
            const imagemEscolhida = imagemMapeada || (ehUrlExternaOuData ? imagemDireta : (imagemDireta || imagemMapeada))
            const candidatos = gerarCandidatosImagem(imagemEscolhida)
            return {
                titulo: `${qtd}x ${nome}`,
                imagem: candidatos[0] || "",
                candidatos
            }
        }

        if (Array.isArray(pedido?.itensDetalhados) && pedido.itensDetalhados.length > 0) {
            return pedido.itensDetalhados.map((item) =>
                montarItem(
                    Number(item?.quantidade || item?.qtd || 1),
                    item?.nome || "Produto",
                    item?.codigo || item?.id,
                    item?.imagem || item?.img || item?.foto || item?.src || ""
                )
            )
        }

        if (Array.isArray(pedido?.itens) && pedido.itens.length > 0) {
            return pedido.itens.map((item) => {
                if (typeof item === "string") {
                    const match = item.match(/^(\d+)\s*x\s+(.+)$/i)
                    const qtd = match ? Number(match[1]) : 1
                    const nomeLimpo = match ? match[2].trim() : item.trim()
                    return montarItem(qtd, nomeLimpo, "", "")
                }
                return montarItem(
                    Number(item?.quantidade || item?.qtd || 1),
                    item?.nome || "Produto",
                    item?.codigo || item?.id,
                    item?.imagem || item?.img || item?.foto || item?.src || ""
                )
            })
        }

        if (typeof pedido?.itens === "string" && pedido.itens.trim()) {
            return pedido.itens.split(",").map((parte) => {
                const texto = parte.trim()
                const match = texto.match(/^(\d+)\s*x\s+(.+)$/i)
                const qtd = match ? Number(match[1]) : 1
                const nomeLimpo = match ? match[2].trim() : texto
                return montarItem(qtd, nomeLimpo, "", "")
            })
        }

        return []
    }

    function extrairPrazoEntrega(pedido) {
        const prazoDireto = pedido?.prazo || pedido?.prazoEntrega
        if (prazoDireto) return String(prazoDireto)

        const detalhes = pedido?.detalhesFrete
        if (detalhes && typeof detalhes === "object") {
            if (detalhes.prazo) return String(detalhes.prazo)
            if (detalhes.modalidade === "retirada") {
                return "Retirada em Asa Sul - Brasília/DF"
            }
        }

        return "Prazo não informado"
    }

    function formatarStatus(status) {
        const mapa = {
            pendente: "Pendente",
            preparando: "Em separação",
            enviado: "Enviado",
            entregue: "Entregue",
            cancelado: "Cancelado"
        }
        return mapa[status] || status || "Pendente"
    }

    const cliente = lerClienteLogado()
    if (cliente) {
        const nomeExibido = formatarPrimeiroNome(cliente)
        if (resumoNome) resumoNome.textContent = nomeExibido
        if (resumoEmail && cliente.email) resumoEmail.textContent = cliente.email
        if (avatarInicial) {
            avatarInicial.textContent = nomeExibido.slice(0, 2).toUpperCase() || "SP"
        }
    }

    btnSair?.addEventListener("click", () => {
        sessionStorage.removeItem("streetPulseClienteLogado")
        window.location.href = "../../../index.html"
    })

    function renderizarPedidos() {
        const todosPedidos = lerJson(localStorage, CHAVE_PEDIDOS, [])
        const lista = Array.isArray(todosPedidos) ? todosPedidos : []
        const catalogoProdutos = lerJson(localStorage, CHAVE_PRODUTOS, [])
        const produtosArray = Array.isArray(catalogoProdutos) ? catalogoProdutos : []

        const pedidosCliente = cliente
            ? lista.filter((p) => {
                const cli = String(p?.cliente || "").toLowerCase()
                const nomeMatch = cliente.nome && cli.includes(String(cliente.nome).toLowerCase())
                const emailMatch = cliente.email && cli.includes(String(cliente.email).toLowerCase())
                return nomeMatch || emailMatch
            })
            : lista

        const pedidosParaExibir = pedidosCliente.length > 0 ? pedidosCliente : lista

        if (!pedidosParaExibir.length) {
            containerPedidos.innerHTML = `
                <div style="padding:28px;text-align:center;color:#6b7280;">
                    <p>Você ainda não realizou nenhum pedido.</p>
                </div>
            `
            return
        }

        containerPedidos.innerHTML = pedidosParaExibir
            .map((pedido, idx) => {
                const codigo = pedido?.codigo || `#SP-${idx + 1}`
                const data = pedido?.data || "—"
                const itensComImagem = extrairItensComImagem(pedido, produtosArray)
                const prazoEntrega = extrairPrazoEntrega(pedido)
                const total = Number(pedido?.total ?? pedido?.subtotal ?? 0)
                const statusTexto = formatarStatus(pedido?.status)

                const itensHtml = itensComImagem.length
                    ? `
                        <div style="display:flex;flex-direction:column;gap:10px;margin:10px 0 12px;">
                            ${itensComImagem.map((item) => {
                                const listaCandidatos = escaparHtml(JSON.stringify(item.candidatos || []))
                                return `
                                <div style="display:flex;align-items:center;gap:12px;background:#ffffff;padding:8px 10px;border-radius:10px;border:1px solid rgba(0,0,0,0.06);">
                                    ${item.imagem
                                        ? `<img
                                            src="${escaparHtml(item.imagem)}"
                                            data-candidatos="${listaCandidatos}"
                                            data-tentativa="1"
                                            alt="${escaparHtml(item.titulo)}"
                                            style="width:54px;height:54px;object-fit:cover;border-radius:8px;flex-shrink:0;"
                                            onerror="
                                                const lista = JSON.parse(this.dataset.candidatos || '[]');
                                                const idxAtual = Number(this.dataset.tentativa || '1');
                                                if (idxAtual < lista.length) {
                                                    this.dataset.tentativa = String(idxAtual + 1);
                                                    this.src = lista[idxAtual];
                                                } else {
                                                    this.outerHTML = '<div style=\\'width:54px;height:54px;border-radius:8px;background:#ede9fe;color:#4338CA;display:flex;align-items:center;justify-content:center;flex-shrink:0;\\'><i class=\\'fa-solid fa-shirt\\'></i></div>';
                                                }
                                            "
                                        >`
                                        : `<div style="width:54px;height:54px;border-radius:8px;background:#ede9fe;color:#4338CA;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fa-solid fa-shirt"></i></div>`
                                    }
                                    <span style="font-weight:600;color:#111827;">${escaparHtml(item.titulo)}</span>
                                </div>
                            `
                            }).join("")}
                        </div>
                    `
                    : `<p style="margin-bottom:8px;"><strong>O que você comprou:</strong> —</p>`

                return `
                    <article style="border:1px solid rgba(0,0,0,0.08);border-radius:12px;padding:16px;margin-bottom:14px;background:#FAF8F5;">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
                            <strong>${escaparHtml(codigo)} • ${escaparHtml(data)}</strong>
                            <span style="font-weight:700;color:#4338CA;">${escaparHtml(statusTexto)}</span>
                        </div>
                        <div style="margin-top:4px;">
                            <strong>O que você comprou:</strong>
                            ${itensHtml}
                        </div>
                        <p style="margin-bottom:6px;"><strong>Prazo de entrega:</strong> ${escaparHtml(prazoEntrega)}</p>
                        <p style="margin:0;"><strong>Total pago:</strong> ${formatador.format(total)}</p>
                    </article>
                `
            })
            .join("")
    }

    renderizarPedidos()
})()