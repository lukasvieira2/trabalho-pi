(() => {
    const secaoProdutos = document.getElementById("produtos")
    if (!secaoProdutos) {
        return
    }

    const CHAVE_STORAGE = "streetPulseProdutos"
    const corpoTabela = secaoProdutos.querySelector("tbody")
    const badgePaginacao = secaoProdutos.querySelector(".badge-paginacao")
    const inputBusca = document.getElementById("busca-produto")
    const selectCategoria = document.getElementById("filtro-categoria-select")

    const kpiProdutos = document.querySelector(".kpi-roxo .kpi-valor")
    const kpiEstoque = document.querySelector(".kpi-verde .kpi-valor")
    const kpiEstoqueBaixo = document.querySelector(".kpi-laranja .kpi-valor")
    const kpiValorEstoque = document.querySelector(".kpi-azul .kpi-valor")

    const roupasIniciais = [
        // Início / Promoção da Semana
        { codigo: "SP-01", nome: "Jaqueta Xadrez Street Pulse", categoria: "moletons", preco: 119.90, estoque: 14 },
        { codigo: "SP-02", nome: "Calça Cargo Urban", categoria: "calcas", preco: 229.90, estoque: 8 },
        { codigo: "SP-03", nome: "Tênis Cano Alto Urban", categoria: "acessorios", preco: 279.90, estoque: 4 },
        { codigo: "SP-04", nome: "Boné Street Pulse Verde Escuro", categoria: "acessorios", preco: 89.90, estoque: 20 },
        { codigo: "SP-05", nome: "Camisa Azul Casual", categoria: "camisetas", preco: 119.90, estoque: 12 },
        { codigo: "SP-06", nome: "Calça Chino Urban", categoria: "calcas", preco: 229.90, estoque: 5 },
        { codigo: "SP-07", nome: "Chinelo Quiksilver Marrom", categoria: "acessorios", preco: 279.90, estoque: 9 },
        { codigo: "SP-08", nome: "Toalha de Praia Azul Listrada", categoria: "acessorios", preco: 89.90, estoque: 15 },
        { codigo: "SP-09", nome: "Camisa Azul-Marinho Casual", categoria: "camisetas", preco: 119.90, estoque: 3 },
        { codigo: "SP-10", nome: "Calça Chino Cáqui", categoria: "calcas", preco: 229.90, estoque: 11 },
        { codigo: "SP-11", nome: "Sapato Social Marrom", categoria: "acessorios", preco: 279.90, estoque: 6 },
        { codigo: "SP-12", nome: "Bolsa Tiracolo Marrom", categoria: "acessorios", preco: 89.90, estoque: 10 },

        // Acessórios (acessorio.html)
        { codigo: "acess-1", nome: "Boné Urban Classic", categoria: "acessorios", preco: 89.90, estoque: 15 },
        { codigo: "acess-2", nome: "Mochila Street Pulse", categoria: "acessorios", preco: 189.90, estoque: 9 },
        { codigo: "acess-3", nome: "Corrente Silver Bold", categoria: "acessorios", preco: 69.90, estoque: 12 },
        { codigo: "acess-4", nome: "Óculos Urban Vision", categoria: "acessorios", preco: 119.90, estoque: 7 },
        { codigo: "acess-5", nome: "Relógio Minimal Pulse", categoria: "acessorios", preco: 159.90, estoque: 5 },
        { codigo: "acess-6", nome: "Pochete Crossbody", categoria: "acessorios", preco: 99.90, estoque: 10 },
        { codigo: "acess-7", nome: "Cinto Utility Black", categoria: "acessorios", preco: 59.90, estoque: 18 },
        { codigo: "acess-8", nome: "Meias High Street", categoria: "acessorios", preco: 39.90, estoque: 25 },
        { codigo: "acess-9", nome: "Carteira Compact Pulse", categoria: "acessorios", preco: 79.90, estoque: 8 },

        // Moda Feminina (feminino.html)
        { codigo: "fem-1", nome: "Cropped Ribbed Pulse", categoria: "camisetas", preco: 79.90, estoque: 14 },
        { codigo: "fem-2", nome: "Calça Jogger High Waist", categoria: "calcas", preco: 219.90, estoque: 9 },
        { codigo: "fem-3", nome: "Sobretudo Bomber Satin", categoria: "moletons", preco: 299.90, estoque: 4 },
        { codigo: "fem-4", nome: "Conjunto Moletom Oversized", categoria: "moletons", preco: 279.90, estoque: 6 },
        { codigo: "fem-5", nome: "Calça Cargo Utility Girl", categoria: "calcas", preco: 239.90, estoque: 11 },
        { codigo: "fem-6", nome: "Vestido T-Shirt Street", categoria: "camisetas", preco: 139.90, estoque: 8 },
        { codigo: "fem-7", nome: "Jaqueta Denim Vintage", categoria: "moletons", preco: 329.90, estoque: 5 },
        { codigo: "fem-8", nome: "Camiseta Boyfriend Pulse", categoria: "camisetas", preco: 109.90, estoque: 16 },
        { codigo: "fem-9", nome: "Shorts Jeans High Fade", categoria: "calcas", preco: 149.90, estoque: 7 },

        // Lançamentos (lancamentos.html)
        { codigo: "lanc-1", nome: "Cropped Preto Pulse", categoria: "camisetas", preco: 119.90, estoque: 13 },
        { codigo: "lanc-2", nome: "Camisa Oversized Urban", categoria: "camisetas", preco: 229.90, estoque: 9 },
        { codigo: "lanc-3", nome: "Moletom Hoodie Heavy", categoria: "moletons", preco: 279.90, estoque: 5 },
        { codigo: "lanc-4", nome: "Boné Dad Hat Logo", categoria: "acessorios", preco: 89.90, estoque: 17 },

        // Moda Masculina (Masculino.html)
        { codigo: "masc-1", nome: "Jaqueta Biker Leather", categoria: "moletons", preco: 389.90, estoque: 6 },
        { codigo: "masc-2", nome: "Camiseta Minimalist Black", categoria: "camisetas", preco: 99.90, estoque: 18 },
        { codigo: "masc-3", nome: "Camiseta Heavy White", categoria: "camisetas", preco: 109.90, estoque: 12 },
        { codigo: "masc-4", nome: "Jaqueta Bomber Street", categoria: "moletons", preco: 289.90, estoque: 5 }
    ]

    function lerProdutos() {
        try {
            const raw = localStorage.getItem(CHAVE_STORAGE)
            if (!raw) {
                localStorage.setItem(CHAVE_STORAGE, JSON.stringify(roupasIniciais))
                return [...roupasIniciais]
            }
            const lista = JSON.parse(raw)
            if (!Array.isArray(lista)) {
                localStorage.setItem(CHAVE_STORAGE, JSON.stringify(roupasIniciais))
                return [...roupasIniciais]
            }

            const codigosExistentes = new Set(lista.map((item) => item.codigo || item.nome))
            const faltantes = roupasIniciais.filter(
                (item) => !codigosExistentes.has(item.codigo) && !codigosExistentes.has(item.nome)
            )

            if (faltantes.length > 0) {
                const mesclada = [...lista, ...faltantes]
                localStorage.setItem(CHAVE_STORAGE, JSON.stringify(mesclada))
                return mesclada
            }

            return lista
        } catch {
            return [...roupasIniciais]
        }
    }

    function salvarProdutos(lista) {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista))
    }

    function formatarMoeda(valor) {
        return Number(valor || 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })
    }

    function formatarCategoria(cat) {
        const mapa = {
            camisetas: "Camisetas",
            moletons: "Moletons & Hoodies",
            calcas: "Calças & Cargo",
            acessorios: "Acessórios"
        }
        return mapa[cat] || cat || "Geral"
    }

    function atualizarKpis(todosProdutos) {
        const totalProdutos = todosProdutos.length
        const totalItens = todosProdutos.reduce((acc, item) => acc + Number(item.estoque || 0), 0)
        const estoqueBaixo = todosProdutos.filter((item) => Number(item.estoque || 0) <= 5).length
        const valorTotal = todosProdutos.reduce(
            (acc, item) => acc + Number(item.preco || 0) * Number(item.estoque || 0),
            0
        )

        if (kpiProdutos) kpiProdutos.textContent = totalProdutos
        if (kpiEstoque) kpiEstoque.textContent = totalItens
        if (kpiEstoqueBaixo) kpiEstoqueBaixo.textContent = estoqueBaixo
        if (kpiValorEstoque) kpiValorEstoque.textContent = formatarMoeda(valorTotal)
    }

    function renderizarProdutos() {
        const todosProdutos = lerProdutos()
        atualizarKpis(todosProdutos)

        const termo = (inputBusca ? inputBusca.value : "").trim().toLowerCase()
        const categoriaSelecionada = selectCategoria ? selectCategoria.value : "todas"

        const filtrados = todosProdutos.filter((produto) => {
            const matchCategoria =
                categoriaSelecionada === "todas" || produto.categoria === categoriaSelecionada
            const textoBusca = `${produto.codigo || ""} ${produto.nome || ""} ${produto.categoria || ""}`.toLowerCase()
            const matchBusca = !termo || textoBusca.includes(termo)
            return matchCategoria && matchBusca
        })

        if (badgePaginacao) {
            const sufixo = filtrados.length === 1 ? "produto encontrado" : "produtos encontrados"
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
                            <i class="fa-solid fa-shirt"></i>
                            <p>Nenhum produto encontrado com esse filtro.</p>
                        </div>
                    </td>
                </tr>
            `
            return
        }

        corpoTabela.innerHTML = filtrados
            .map((produto) => {
                const indiceReal = todosProdutos.findIndex(
                    (p) => (p.codigo || p.nome) === (produto.codigo || produto.nome)
                )
                const qtd = Number(produto.estoque || 0)
                const disponivel = qtd > 0

                const statusBadge = !disponivel
                    ? `<span style="background:#fee2e2;color:#b91c1c;padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">Esgotado</span>`
                    : qtd <= 5
                        ? `<span style="background:#FFDCC3;color:#5C2F00;padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">Estoque baixo</span>`
                        : `<span style="background:#d1fae5;color:#006A61;padding:4px 10px;border-radius:999px;font-size:0.78rem;font-weight:700;">Disponível</span>`

                return `
                    <tr>
                        <td><strong>${produto.codigo || `#${indiceReal + 1}`}</strong></td>
                        <td>${produto.nome}</td>
                        <td>${formatarCategoria(produto.categoria)}</td>
                        <td>${formatarMoeda(produto.preco)}</td>
                        <td>
                            <div style="display:inline-flex;align-items:center;gap:8px;">
                                <button
                                    type="button"
                                    data-alterar-estoque="${indiceReal}"
                                    data-delta="-1"
                                    aria-label="Diminuir estoque"
                                    style="width:26px;height:26px;border-radius:6px;border:1px solid rgba(0,0,0,0.15);background:#FAF8F5;font-weight:700;cursor:pointer;"
                                >-</button>
                                <strong>${qtd} un.</strong>
                                <button
                                    type="button"
                                    data-alterar-estoque="${indiceReal}"
                                    data-delta="1"
                                    aria-label="Aumentar estoque"
                                    style="width:26px;height:26px;border-radius:6px;border:1px solid rgba(0,0,0,0.15);background:#FAF8F5;font-weight:700;cursor:pointer;"
                                >+</button>
                            </div>
                        </td>
                        <td>${statusBadge}</td>
                        <td>
                            <button
                                type="button"
                                data-remover-produto="${indiceReal}"
                                style="background:#fee2e2;color:#b91c1c;border:none;padding:6px 12px;border-radius:8px;font-weight:600;cursor:pointer;"
                            >
                                <i class="fa-solid fa-trash"></i> Excluir
                            </button>
                        </td>
                    </tr>
                `
            })
            .join("")
    }

    if (inputBusca) {
        inputBusca.addEventListener("input", renderizarProdutos)
    }

    if (selectCategoria) {
        selectCategoria.addEventListener("change", renderizarProdutos)
    }

    if (corpoTabela) {
        corpoTabela.addEventListener("click", (evento) => {
            const botaoEstoque = evento.target.closest("[data-alterar-estoque]")
            if (botaoEstoque) {
                const indice = Number(botaoEstoque.getAttribute("data-alterar-estoque"))
                const delta = Number(botaoEstoque.getAttribute("data-delta"))
                const produtos = lerProdutos()
                if (produtos[indice]) {
                    const novoEstoque = Math.max(0, Number(produtos[indice].estoque || 0) + delta)
                    produtos[indice].estoque = novoEstoque
                    salvarProdutos(produtos)
                    renderizarProdutos()
                }
                return
            }

            const botaoRemover = evento.target.closest("[data-remover-produto]")
            if (botaoRemover) {
                const indice = Number(botaoRemover.getAttribute("data-remover-produto"))
                const produtos = lerProdutos()
                produtos.splice(indice, 1)
                salvarProdutos(produtos)
                renderizarProdutos()
            }
        })
    }

    window.addEventListener("storage", (evento) => {
        if (evento.key === CHAVE_STORAGE) {
            renderizarProdutos()
        }
    })

    window.addEventListener("focus", renderizarProdutos)
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            renderizarProdutos()
        }
    })

    renderizarProdutos()
})()
