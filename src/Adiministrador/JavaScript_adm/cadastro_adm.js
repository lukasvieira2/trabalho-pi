(() => {
    const form = document.querySelector(".form-auth")
    if (!form) {
        return
    }

    const campoNome = document.getElementById("adm-nome")
    const campoEmail = document.getElementById("adm-email")
    const campoSenha = document.getElementById("adm-senha")
    const campoCargo = document.getElementById("adm-cargo")

    const PERMISSOES_POR_CARGO = {
        gerente: ["produtos", "drops", "cupons", "pedidos"],
        estoque: ["cupons"],
        atendimento: ["pedidos"],
        total: ["usuarios", "produtos", "drops", "cupons", "pedidos", "faturamento", "equipe"]
    }

    let mensagemFeedback = form.querySelector(".mensagem-feedback-adm")
    if (!mensagemFeedback) {
        mensagemFeedback = document.createElement("p")
        mensagemFeedback.className = "mensagem-feedback-adm"
        mensagemFeedback.setAttribute("role", "status")
        mensagemFeedback.style.display = "none"
        mensagemFeedback.style.fontWeight = "700"
        mensagemFeedback.style.fontSize = "0.9rem"
        mensagemFeedback.style.marginTop = "4px"

        const blocoBotoes = form.querySelector(".botoes-auth")
        if (blocoBotoes) {
            blocoBotoes.insertAdjacentElement("beforebegin", mensagemFeedback)
        } else {
            form.append(mensagemFeedback)
        }
    }

    function mostrarFeedback(texto, tipo) {
        mensagemFeedback.textContent = texto
        mensagemFeedback.style.display = "block"
        mensagemFeedback.style.color = tipo === "sucesso" ? "#89F5E7" : "#f87171"
    }

    function limparFeedback() {
        mensagemFeedback.textContent = ""
        mensagemFeedback.style.display = "none"
    }

    function lerAdmins() {
        try {
            const lista = JSON.parse(localStorage.getItem("streetPulseAdministradores") || "[]")
            return Array.isArray(lista) ? lista : []
        } catch {
            return []
        }
    }

    function formatarCargo(valor) {
        const mapa = {
            gerente: "Gerente da Loja",
            estoque: "Acionar cupom e ver produtos",
            atendimento: "Pedidos e Atendimento",
            total: "Controle Total"
        }
        return mapa[valor] || valor || "Administrador"
    }

    function obterPermissoes(cargo) {
        return PERMISSOES_POR_CARGO[cargo] || PERMISSOES_POR_CARGO.gerente
    }

    form.addEventListener("submit", (evento) => {
        evento.preventDefault()
        limparFeedback()

        const nome = campoNome ? campoNome.value.trim() : ""
        const email = campoEmail ? campoEmail.value.trim().toLowerCase() : ""
        const senha = campoSenha ? campoSenha.value.trim() : ""
        const cargoValor = campoCargo ? campoCargo.value : "gerente"
        const cargoLabel = formatarCargo(cargoValor)
        const permissoes = obterPermissoes(cargoValor)

        if (!nome || !email || senha.length < 8) {
            mostrarFeedback("Preencha nome, e-mail e uma senha com pelo menos 8 caracteres.", "erro")
            return
        }

        const admins = lerAdmins()
        const jaExiste = admins.some(
            (adm) => (adm.email || "").trim().toLowerCase() === email
        )

        if (jaExiste) {
            mostrarFeedback("Esse e-mail já está cadastrado como administrador.", "erro")
            return
        }

        admins.push({
            id: `ADM-${Date.now()}`,
            nome,
            email,
            senha,
            cargo: cargoValor,
            perfil: `Administrador (${cargoLabel})`,
            permissoes,
            dataCadastro: new Date().toLocaleDateString("pt-BR")
        })

        localStorage.setItem("streetPulseAdministradores", JSON.stringify(admins))
        form.reset()
        mostrarFeedback("Administrador cadastrado com sucesso!", "sucesso")
    })

    document.querySelectorAll('input[type="password"]').forEach((input) => {
        if (input.parentElement.classList.contains("campo-senha-wrapper")) {
            return
        }

        const wrapper = document.createElement("div")
        wrapper.className = "campo-senha-wrapper"
        input.parentNode.insertBefore(wrapper, input)
        wrapper.appendChild(input)

        const botaoOlho = document.createElement("button")
        botaoOlho.type = "button"
        botaoOlho.className = "btn-toggle-senha"
        botaoOlho.setAttribute("aria-label", "Mostrar senha")
        botaoOlho.innerHTML = '<i class="fa-regular fa-eye"></i>'

        botaoOlho.addEventListener("click", () => {
            const oculta = input.type === "password"
            input.type = oculta ? "text" : "password"
            botaoOlho.setAttribute("aria-label", oculta ? "Ocultar senha" : "Mostrar senha")
            botaoOlho.innerHTML = oculta
                ? '<i class="fa-regular fa-eye-slash"></i>'
                : '<i class="fa-regular fa-eye"></i>'
        })

        wrapper.appendChild(botaoOlho)
    })
})()