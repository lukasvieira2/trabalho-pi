(() => {
    const form = document.querySelector(".form-auth")
    const perfilAdm = document.querySelector("#perfil-adm")

    if (!form || !perfilAdm) {
        return
    }

    const EMAIL_ADM = "lukascarneirotavares20@gmail.com"
    const SENHA_ADM = "lukasvieira12345"

    const PERMISSOES_POR_CARGO = {
        gerente: ["produtos", "drops", "cupons", "pedidos"],
        estoque: ["cupons"],
        atendimento: ["pedidos"],
        total: ["usuarios", "produtos", "drops", "cupons", "pedidos", "faturamento", "equipe"]
    }

    let mensagemErro = form.querySelector(".mensagem-erro-auth")
    if (!mensagemErro) {
        mensagemErro = document.createElement("p")
        mensagemErro.className = "mensagem-erro-auth"
        mensagemErro.setAttribute("role", "alert")
        mensagemErro.style.display = "none"
        mensagemErro.style.color = "#f87171"
        mensagemErro.style.fontWeight = "700"
        mensagemErro.style.fontSize = "0.9rem"
        mensagemErro.style.marginTop = "4px"

        const blocoBotoes = form.querySelector(".botoes-auth")
        if (blocoBotoes) {
            blocoBotoes.insertAdjacentElement("beforebegin", mensagemErro)
        } else {
            form.append(mensagemErro)
        }
    }

    function mostrarErroAdm(texto) {
        mensagemErro.textContent = texto
        mensagemErro.style.display = "block"
    }

    function limparErroAdm() {
        mensagemErro.textContent = ""
        mensagemErro.style.display = "none"
    }

    function lerAdminsCadastrados() {
        try {
            const lista = JSON.parse(localStorage.getItem("streetPulseAdministradores") || "[]")
            return Array.isArray(lista) ? lista : []
        } catch {
            return []
        }
    }

    form.addEventListener("submit", (evento) => {
        if (!perfilAdm.checked) {
            return
        }

        evento.preventDefault()
        evento.stopImmediatePropagation()
        limparErroAdm()

        const dados = Object.fromEntries(new FormData(form))
        const email = (dados.email || "").trim().toLowerCase()
        const senha = (dados.senha || "").trim()

        if (email === EMAIL_ADM && senha === SENHA_ADM) {
            const sessaoMaster = {
                nome: "Lukas Vieira",
                email: EMAIL_ADM,
                cargo: "total",
                perfil: "Administrador Principal (Controle Total)",
                permissoes: PERMISSOES_POR_CARGO.total
            }
            sessionStorage.setItem("streetPulseAdmLogado", email)
            sessionStorage.setItem("streetPulseAdminLogado", JSON.stringify(sessaoMaster))
            window.location.href = "../Adiministrador/adm.html"
            return
        }

        const admins = lerAdminsCadastrados()
        const admEncontrado = admins.find(
            (adm) =>
                (adm.email || "").trim().toLowerCase() === email &&
                (adm.senha || "").trim() === senha
        )

        if (admEncontrado) {
            const cargo = (admEncontrado.cargo || "gerente").toLowerCase()
            const sessaoAdm = {
                nome: admEncontrado.nome || "Administrador",
                email: (admEncontrado.email || email).trim().toLowerCase(),
                cargo,
                perfil: admEncontrado.perfil || "Administrador",
                permissoes: Array.isArray(admEncontrado.permissoes)
                    ? admEncontrado.permissoes
                    : (PERMISSOES_POR_CARGO[cargo] || PERMISSOES_POR_CARGO.gerente)
            }
            sessionStorage.setItem("streetPulseAdmLogado", sessaoAdm.email)
            sessionStorage.setItem("streetPulseAdminLogado", JSON.stringify(sessaoAdm))
            window.location.href = "../Adiministrador/adm.html"
            return
        }

        mostrarErroAdm("E-mail ou senha de administrador incorretos.")
    }, true)
})()