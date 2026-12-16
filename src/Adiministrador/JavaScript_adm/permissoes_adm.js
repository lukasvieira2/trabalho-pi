(() => {
    const PERMISSOES_POR_CARGO = {
        total: ["usuarios", "produtos", "drops", "cupons", "pedidos", "faturamento", "equipe"],
        gerente: ["produtos", "drops", "cupons", "pedidos"],
        estoque: ["cupons", "produtos"],
        atendimento: ["pedidos"]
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

    function detectarAreaDaPagina() {
        const caminho = window.location.pathname.toLowerCase()
        if (caminho.includes("cupom")) return "cupons"
        if (caminho.includes("drop") || caminho.includes("promocao") || caminho.includes("promoção")) return "drops"
        if (caminho.includes("produto")) return "produtos"
        if (caminho.includes("pedido")) return "pedidos"
        if (caminho.includes("faturamento")) return "faturamento"
        if (caminho.includes("cadastro_adm") || caminho.includes("equipe")) return "equipe"
        return "usuarios"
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
            if (btn.closest(".sidebar-adm") || btn.closest("header")) return
            btn.disabled = true
            btn.style.opacity = "0.45"
            btn.style.cursor = "not-allowed"
            btn.title = motivo
        })
    }

    function aplicarBloqueioSomenteLeitura(container, motivo) {
        if (!container) return

        desativarControles(container, motivo)

        const observer = new MutationObserver(() => {
            desativarControles(container, motivo)
        })
        observer.observe(container, { childList: true, subtree: true })

        container.addEventListener(
            "click",
            (e) => {
                const alvoAcao = e.target.closest("button, a.btn-acao, .btn-excluir, .btn-editar, .btn-toggle, .btn-drop-acao")
                if (!alvoAcao || alvoAcao.closest(".sidebar-adm") || alvoAcao.closest("header")) return
                e.preventDefault()
                e.stopPropagation()
            },
            true
        )

        container.addEventListener(
            "submit",
            (e) => {
                e.preventDefault()
                e.stopPropagation()
            },
            true
        )
    }

    document.addEventListener("DOMContentLoaded", () => {
        const admin = obterAdminLogado()
        const cargo = (admin.cargo || "total").toLowerCase()
        const areasPermitidas = Array.isArray(admin.permissoes)
            ? admin.permissoes
            : (PERMISSOES_POR_CARGO[cargo] || PERMISSOES_POR_CARGO.total)
        const areaAtual = detectarAreaDaPagina()
        const podeMexerNaArea = areasPermitidas.includes(areaAtual)

        const nomeEl = document.querySelector(".topbar-usuario strong")
        if (nomeEl && admin.nome) {
            nomeEl.textContent = admin.nome
        }

        const mainEl = document.querySelector("main") || document.querySelector(".auth-form-panel")
        if (!podeMexerNaArea && mainEl) {
            if (!mainEl.querySelector(".aviso-somente-leitura")) {
                const aviso = document.createElement("div")
                aviso.className = "aviso-somente-leitura"
                aviso.style.cssText =
                    "padding:12px 16px;margin-bottom:14px;border-radius:10px;background:#FEF3C7;color:#92400E;font-weight:700;font-size:0.9rem;border:1px solid #F59E0B;"
                aviso.innerHTML =
                    '<i class="fa-solid fa-lock"></i> Modo somente visualização: seu nível de acesso permite apenas consultar esta área.'
                mainEl.prepend(aviso)
            }

            aplicarBloqueioSomenteLeitura(mainEl, "Ação bloqueada para o seu nível de acesso.")
        }
    })
})()