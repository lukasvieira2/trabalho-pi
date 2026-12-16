(() => {
    const CHAVE_STORAGE = "streetPulseProdutos"

    // Mesma lista base do produtos_adm.js para garantir funcionamento mesmo antes de abrir o ADM
    const roupasBase = [
        { nome: "Jaqueta Xadrez Street Pulse", estoque: 14 },
        { nome: "Calça Cargo Urban", estoque: 8 },
        { nome: "Tênis Cano Alto Urban", estoque: 4 },
        { nome: "Boné Street Pulse Verde Escuro", estoque: 20 },
        { nome: "Camisa Azul Casual", estoque: 12 },
        { nome: "Calça Chino Urban", estoque: 5 },
        { nome: "Chinelo Quiksilver Marrom", estoque: 9 },
        { nome: "Toalha de Praia Azul Listrada", estoque: 15 },
        { nome: "Camisa Azul-Marinho Casual", estoque: 3 },
        { nome: "Calça Chino Cáqui", estoque: 11 },
        { nome: "Sapato Social Marrom", estoque: 6 },
        { nome: "Bolsa Tiracolo Marrom", estoque: 10 },
        { nome: "Boné Urban Classic", estoque: 15 },
        { nome: "Mochila Street Pulse", estoque: 9 },
        { nome: "Corrente Silver Bold", estoque: 12 },
        { nome: "Óculos Urban Vision", estoque: 7 },
        { nome: "Relógio Minimal Pulse", estoque: 5 },
        { nome: "Pochete Crossbody", estoque: 10 },
        { nome: "Cinto Utility Black", estoque: 18 },
        { nome: "Meias High Street", estoque: 25 },
        { nome: "Carteira Compact Pulse", estoque: 8 },
        { nome: "Cropped Ribbed Pulse", estoque: 14 },
        { nome: "Calça Jogger High Waist", estoque: 9 },
        { nome: "Sobretudo Bomber Satin", estoque: 4 },
        { nome: "Conjunto Moletom Oversized", estoque: 6 },
        { nome: "Calça Cargo Utility Girl", estoque: 11 },
        { nome: "Vestido T-Shirt Street", estoque: 8 },
        { nome: "Jaqueta Denim Vintage", estoque: 5 },
        { nome: "Camiseta Boyfriend Pulse", estoque: 16 },
        { nome: "Shorts Jeans High Fade", estoque: 7 },
        { nome: "Cropped Preto Pulse", estoque: 13 },
        { nome: "Camisa Oversized Urban", estoque: 9 },
        { nome: "Moletom Hoodie Heavy", estoque: 5 },
        { nome: "Boné Dad Hat Logo", estoque: 17 },
        { nome: "Jaqueta Biker Leather", estoque: 6 },
        { nome: "Camiseta Minimalist Black", estoque: 18 },
        { nome: "Camiseta Heavy White", estoque: 12 },
        { nome: "Jaqueta Bomber Street", estoque: 5 }
    ]

    function lerProdutosEstoque() {
        try {
            const raw = localStorage.getItem(CHAVE_STORAGE)
            if (!raw) return roupasBase
            const lista = JSON.parse(raw)
            return Array.isArray(lista) && lista.length > 0 ? lista : roupasBase
        } catch {
            return roupasBase
        }
    }

    function normalizarTexto(texto) {
        return (texto || "")
            .toString()
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
    }

    function atualizarBadgesEstoqueVitrine() {
        const produtosCadastrados = lerProdutosEstoque()
        if (produtosCadastrados.length === 0) return

        // Mapeia os produtos pelo nome normalizado para encontrar rapidamente cada card na tela
        const mapaPorNome = new Map()
        produtosCadastrados.forEach((p) => {
            if (p.nome) {
                mapaPorNome.set(normalizarTexto(p.nome), p)
            }
        })

        document.querySelectorAll(".card-produto").forEach((card) => {
            const tituloEl = card.querySelector(".info-produto h3")
            if (!tituloEl) return

            const nomeCard = normalizarTexto(tituloEl.textContent)
            const produto = mapaPorNome.get(nomeCard)
            if (!produto) return

            const qtd = Number(produto.estoque ?? 0)
            const imgContainer = card.querySelector(".img-container") || card
            const infoContainer = card.querySelector(".info-produto") || card
            const btnComprar = card.querySelector(".btn-comprar")

            // Remove selos anteriores para evitar duplicação ao atualizar
            card.querySelectorAll(".aviso-estoque-vitrine").forEach((el) => el.remove())

            if (qtd <= 0) {
                // Produto totalmente esgotado
                const selo = document.createElement("span")
                selo.className = "aviso-estoque-vitrine"
                selo.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Esgotado'
                Object.assign(selo.style, {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    marginTop: "6px",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    fontSize: "0.78rem",
                    fontWeight: "700",
                    backgroundColor: "#fee2e2",
                    color: "#b91c1c"
                })

                infoContainer.appendChild(selo)

                if (btnComprar) {
                    btnComprar.disabled = true
                    btnComprar.textContent = "Esgotado"
                    btnComprar.style.opacity = "0.55"
                    btnComprar.style.cursor = "not-allowed"
                }
            } else if (qtd <= 5) {
                // Produto acabando (mesma regra do ADM: <= 5 unidades)
                const selo = document.createElement("span")
                selo.className = "aviso-estoque-vitrine"
                selo.innerHTML = `<i class="fa-solid fa-fire"></i> Esgotando! Restam apenas ${qtd} un.`
                Object.assign(selo.style, {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    marginTop: "6px",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    fontSize: "0.78rem",
                    fontWeight: "700",
                    backgroundColor: "#FFDCC3",
                    color: "#5C2F00"
                })

                infoContainer.appendChild(selo)

                if (btnComprar) {
                    btnComprar.disabled = false
                    btnComprar.style.opacity = ""
                    btnComprar.style.cursor = ""
                }
            } else {
                // Estoque normal: garante que o botão esteja liberado
                if (btnComprar) {
                    btnComprar.disabled = false
                    btnComprar.style.opacity = ""
                    btnComprar.style.cursor = ""
                }
            }
        })
    }

    // Executa assim que a página carrega
    document.addEventListener("DOMContentLoaded", atualizarBadgesEstoqueVitrine)

    // Atualiza em tempo real se você alterar o estoque na aba do ADM
    window.addEventListener("storage", (evento) => {
        if (evento.key === CHAVE_STORAGE) {
            atualizarBadgesEstoqueVitrine()
        }
    })

    // Atualiza também quando o usuário volta para a aba da loja
    window.addEventListener("focus", atualizarBadgesEstoqueVitrine)
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            atualizarBadgesEstoqueVitrine()
        }
    })
})()