(() => {
    const PERMISSOES_POR_CARGO = {
        total: ["usuarios", "produtos", "drops", "cupons", "pedidos", "faturamento", "equipe"],
        gerente: ["produtos", "drops", "cupons", "pedidos"],
        estoque: ["cupons", "produtos"],
        atendimento: ["pedidos"]
    }

    // Normaliza o cargo caso tenha sido salvo como texto ou com maiúsculas
    function normalizarCargo(admin) {
        const rawCargo = (admin?.cargo || "").toString().trim().toLowerCase()
        if (rawCargo.includes("cupom") || rawCargo.includes("estoque") || rawCargo.includes("produto")) {
            return "estoque"
        }
        if (rawCargo.includes("gerente")) return "gerente"
        if (rawCargo.includes("atendimento") || rawCargo.includes("pedido")) return "atendimento"
        if (rawCargo.includes("total")) return "total"
        return rawCargo || "total"
    }

    function obterAdminLogado() {
        try {
            const raw = sessionStorage.getItem("streetPulseAdminLogado")
            if (raw) {
                const parsed = JSON.parse(raw)
                if (parsed && typeof parsed === "object") {
                    return parsed
                }
            }
        } catch {
        }

        const emailSimples = sessionStorage.getItem("streetPulseAdmLogado")
        if (emailSimples) {
            try {
                const lista = JSON.parse(localStorage.getItem("streetPulseAdministradores") || "[]")
                if (Array.isArray(lista)) {
                    const encontrado = lista.find(
                        (a) => (a.email || "").trim().toLowerCase() === emailSimples.trim().toLowerCase()
                    )
                    if (encontrado) return encontrado
                }
            } catch {
            }
        }

        return {
            nome: "Administrador",
            cargo: "total",
            perfil: "Administrador (Controle Total)"
        }
    }

    function detectarAreaPorTextoOuId(texto) {
        const t = (texto || "").toLowerCase()
        if (t.includes("cupom") || t.includes("cupons")) return "cupons"
        if (t.includes("produto") || t.includes("produtos")) return "produtos"
        if (t.includes("drop") || t.includes("promocao") || t.includes("promoção")) return "drops"
        if (t.includes("pedido")) return "pedidos"
        if (t.includes("faturamento")) return "faturamento"
        if (t.includes("cadastro_adm") || t.includes("equipe") || t.includes("adm")) return "equipe"
        if (t.includes("usuario") || t.includes("usuário") || t.includes("cliente")) return "usuarios"
        return null
    }

    function detectarAreaDaPagina() {
        const caminho = window.location.pathname.toLowerCase()
        const hash = window.location.hash.toLowerCase()
        return (
            detectarAreaPorTextoOuId(hash) ||
            detectarAreaPorTextoOuId(caminho) ||
            "usuarios"
        )
    }

    function desativarControles(container, motivo) {
        if (!container) return

        container.querySelectorAll("form input, form select, form textarea, form button").forEach((el) => {
            if (el.type === "search") return
            el.disabled = true
            el.style.opacity = "0.6"
            el.style.cursor = "not-allowed"
            el.title = motivo
        })

        container.querySelectorAll("button, a.btn-acao, .btn-excluir, .btn-editar, .btn-toggle, .btn-drop-acao").forEach((btn) => {
            if (btn.closest(".sidebar-adm") || btn.closest("header") || btn.closest("nav")) return
            btn.disabled = true
            btn.style.opacity = "0.45"
            btn.style.cursor = "not-allowed"
            btn.title = motivo
        })
    }

    function liberarControles(container) {
        if (!container) return
        container.querySelectorAll("[disabled]").forEach((el) => {
            el.disabled = false
            el.style.opacity = ""
            el.style.cursor = ""
            el.title = ""
        })
    }

    function aplicarBloqueioSomenteLeitura(container, motivo) {
        if (!container) return

        desativarControles(container, motivo)

        if (!container.dataset.bloqueioAtivo) {
            container.dataset.bloqueioAtivo = "true"

            const observer = new MutationObserver(() => {
                if (container.dataset.somenteLeitura === "true") {
                    desativarControles(container, motivo)
                }
            })
            observer.observe(container, { childList: true, subtree: true })

            container.addEventListener(
                "click",
                (e) => {
                    if (container.dataset.somenteLeitura !== "true") return
                    const alvoAcao = e.target.closest("button, a.btn-acao, .btn-excluir, .btn-editar, .btn-toggle, .btn-drop-acao")
                    if (!alvoAcao || alvoAcao.closest(".sidebar-adm") || alvoAcao.closest("header") || alvoAcao.closest("nav")) return
                    e.preventDefault()
                    e.stopPropagation()
                },
                true
            )

            container.addEventListener(
                "submit",
                (e) => {
                    if (container.dataset.somenteLeitura !== "true") return
                    e.preventDefault()
                    e.stopPropagation()
                },
                true
            )
        }
    }

    function atualizarEstadoPermissao(areasPermitidas, areaForcada = null) {
        const areaAtual = areaForcada || detectarAreaDaPagina()
        const podeMexerNaArea = areasPermitidas.includes(areaAtual)

        const mainEl = document.querySelector("main") || document.querySelector(".auth-form-panel")
        if (!mainEl) return

        let aviso = mainEl.querySelector(".aviso-somente-leitura")

        if (!podeMexerNaArea) {
            mainEl.dataset.somenteLeitura = "true"
            if (!aviso) {
                aviso = document.createElement("div")
                aviso.className = "aviso-somente-leitura"
                aviso.style.cssText =
                    "padding:12px 16px;margin-bottom:14px;border-radius:10px;background:#FEF3C7;color:#92400E;font-weight:700;font-size:0.9rem;border:1px solid #F59E0B;"
                aviso.innerHTML =
                    '<i class="fa-solid fa-lock"></i> Modo somente visualização: seu nível de acesso permite apenas consultar esta área.'
                mainEl.prepend(aviso)
            }
            aplicarBloqueioSomenteLeitura(mainEl, "Ação bloqueada para o seu nível de acesso.")
        } else {
            mainEl.dataset.somenteLeitura = "false"
            if (aviso) aviso.remove()
            liberarControles(mainEl)
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        const admin = obterAdminLogado()
        const cargo = normalizarCargo(admin)

        // Prioriza a regra atualizada do cargo para evitar permissões antigas salvas no cadastro
        const areasPermitidas = PERMISSOES_POR_CARGO[cargo] || (Array.isArray(admin.permissoes) ? admin.permissoes : PERMISSOES_POR_CARGO.total)

        const nomeEl = document.querySelector(".topbar-usuario strong")
        if (nomeEl && admin.nome) {
            nomeEl.textContent = admin.nome
        }

        // Caso o painel use várias seções dentro de uma mesma página (ex: adm.html)
        const secoes = document.querySelectorAll("section[id], div[data-secao], .secao-adm")
        secoes.forEach((secao) => {
            const areaSecao = detectarAreaPorTextoOuId(secao.id || secao.dataset.secao || secao.querySelector("h2, h3")?.textContent)
            if (areaSecao && !areasPermitidas.includes(areaSecao)) {
                secao.dataset.somenteLeitura = "true"
                aplicarBloqueioSomenteLeitura(secao, "Ação bloqueada para o seu nível de acesso.")
            }
        })

        // Aplica verificação inicial da página
        atualizarEstadoPermissao(areasPermitidas)

        // Atualiza automaticamente se o ADM clicar em abas do menu lateral sem recarregar a página
        document.querySelectorAll(".sidebar-adm a, .sidebar-adm button, nav a, nav button").forEach((itemMenu) => {
            itemMenu.addEventListener("click", () => {
                const areaClicada = detectarAreaPorTextoOuId(itemMenu.getAttribute("href") || itemMenu.dataset.target || itemMenu.textContent)
                if (areaClicada) {
                    setTimeout(() => atualizarEstadoPermissao(areasPermitidas, areaClicada), 50)
                }
            })
        })
    })
})()