(() => {
    const form = document.getElementById("formPerfil")
    const btnSair = document.getElementById("btnSair")

    if (!form) {
        return
    }

    const campoNome = document.getElementById("perfilNome")
    const campoEmail = document.getElementById("perfilEmail")
    const campoTelefone = document.getElementById("perfilTelefone")
    const campoCep = document.getElementById("perfilCep")
    const campoEndereco = document.getElementById("perfilEndereco")
    const campoNovaSenha = document.getElementById("perfilNovaSenha")
    const campoConfirmarSenha = document.getElementById("perfilConfirmarSenha")
    const resumoNome = document.getElementById("resumoNome")
    const resumoEmail = document.getElementById("resumoEmail")
    const avatarInicial = document.getElementById("avatarInicial")
    const statusPerfil = document.getElementById("statusPerfil")

    function lerClientes() {
        try {
            const lista = JSON.parse(localStorage.getItem("streetPulseClientes") || "[]")
            return Array.isArray(lista) ? lista : []
        } catch {
            return []
        }
    }

    const clientes = lerClientes()
    const emailLogado = (sessionStorage.getItem("streetPulseClienteLogado") || "").trim().toLowerCase()

    let indiceCliente = -1
    if (emailLogado) {
        indiceCliente = clientes.findIndex(
            (c) => (c.email || "").trim().toLowerCase() === emailLogado
        )
    } else if (clientes.length > 0) {
        indiceCliente = clientes.length - 1
    }

    const cliente = indiceCliente >= 0
        ? { ...clientes[indiceCliente] }
        : {
            nome: "Cliente Street Pulse",
            email: emailLogado || "cliente@streetpulse.com.br",
            telefone: "",
            cep: "",
            endereco: "",
            senha: ""
        }

    function atualizarResumoVisual(nome, email) {
        const nomeExibicao = (nome || "Cliente Street Pulse").trim()
        if (resumoNome) {
            resumoNome.textContent = nomeExibicao
        }
        if (resumoEmail) {
            resumoEmail.textContent = email || "cliente@streetpulse.com.br"
        }
        if (avatarInicial) {
            avatarInicial.textContent = nomeExibicao.charAt(0).toUpperCase() || "S"
        }
    }

    function mostrarStatus(texto, tipo) {
        if (!statusPerfil) {
            return
        }
        statusPerfil.textContent = texto
        statusPerfil.className = `mensagem-status ${tipo}`
    }

    if (campoNome) campoNome.value = cliente.nome || ""
    if (campoEmail) campoEmail.value = cliente.email || ""
    if (campoTelefone) campoTelefone.value = cliente.telefone || ""
    if (campoCep) campoCep.value = cliente.cep || ""
    if (campoEndereco) campoEndereco.value = cliente.endereco || ""

    atualizarResumoVisual(cliente.nome, cliente.email)

    form.addEventListener("submit", (evento) => {
        evento.preventDefault()
        if (statusPerfil) {
            statusPerfil.textContent = ""
            statusPerfil.className = "mensagem-status"
        }

        const novaSenha = campoNovaSenha ? campoNovaSenha.value : ""
        const confirmarSenha = campoConfirmarSenha ? campoConfirmarSenha.value : ""

        if (novaSenha || confirmarSenha) {
            if (novaSenha !== confirmarSenha) {
                mostrarStatus("As novas senhas não conferem.", "erro")
                return
            }
            cliente.senha = novaSenha
        }

        cliente.nome = campoNome ? campoNome.value.trim() : cliente.nome
        cliente.telefone = campoTelefone ? campoTelefone.value.trim() : ""
        cliente.cep = campoCep ? campoCep.value.trim() : ""
        cliente.endereco = campoEndereco ? campoEndereco.value.trim() : ""

        const listaAtualizada = lerClientes()
        const emailChave = (cliente.email || "").trim().toLowerCase()
        const idxExistente = listaAtualizada.findIndex(
            (c) => (c.email || "").trim().toLowerCase() === emailChave
        )

        if (idxExistente >= 0) {
            listaAtualizada[idxExistente] = { ...listaAtualizada[idxExistente], ...cliente }
        } else if (emailChave) {
            listaAtualizada.push(cliente)
        }

        localStorage.setItem("streetPulseClientes", JSON.stringify(listaAtualizada))
        atualizarResumoVisual(cliente.nome, cliente.email)

        if (campoNovaSenha) campoNovaSenha.value = ""
        if (campoConfirmarSenha) campoConfirmarSenha.value = ""

        mostrarStatus("Dados atualizados com sucesso!", "sucesso")
    })

    if (btnSair) {
        btnSair.addEventListener("click", () => {
            sessionStorage.removeItem("streetPulseClienteLogado")
            window.location.href = "../../../index.html"
        })
    }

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