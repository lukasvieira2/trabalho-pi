(() => {
    const form = document.querySelector(".form-auth")
    if (!form) {
        return
    }

    const cadastro = form.querySelector('[name="confirmar_senha"]')
    let mensagemErro = form.querySelector(".mensagem-erro-auth")

    if (!mensagemErro) {
        mensagemErro = document.createElement("p")
        mensagemErro.className = "mensagem-erro-auth"
        mensagemErro.setAttribute("role", "alert")
        mensagemErro.style.display = "none"
        mensagemErro.style.color = "#dc2626"
        mensagemErro.style.fontWeight = "600"
        mensagemErro.style.fontSize = "0.9rem"
        mensagemErro.style.marginTop = "8px"

        const blocoBotoes = form.querySelector(".botoes-auth")
        if (blocoBotoes) {
            blocoBotoes.insertAdjacentElement("beforebegin", mensagemErro)
        } else {
            form.append(mensagemErro)
        }
    }

    function mostrarErro(texto) {
        mensagemErro.textContent = texto
        mensagemErro.style.display = "block"
    }

    function limparErro() {
        mensagemErro.textContent = ""
        mensagemErro.style.display = "none"
    }

    function lerClientes() {
        try {
            const lista = JSON.parse(localStorage.getItem("streetPulseClientes") || "[]")
            return Array.isArray(lista) ? lista : []
        } catch {
            return []
        }
    }

    form.addEventListener("submit", (evento) => {
        evento.preventDefault()
        limparErro()

        const perfilAdm = document.querySelector("#perfil-adm")
        if (!cadastro && perfilAdm && perfilAdm.checked) {
            return
        }

        const dados = Object.fromEntries(new FormData(form))
        const nome = (dados.nome || "").trim()
        const email = (dados.email || "").trim().toLowerCase()
        const senha = (dados.senha || "").trim()
        const clientes = lerClientes()

        if (!email || !senha) {
            mostrarErro("Usuário ou senha incorretos")
            return
        }

        if (cadastro) {
            const confirmarSenha = (dados.confirmar_senha || "").trim()

            if (senha !== confirmarSenha) {
                mostrarErro("As senhas não conferem.")
                return
            }

            if (clientes.some((cliente) => (cliente.email || "").trim().toLowerCase() === email)) {
                mostrarErro("Esse e-mail já está cadastrado. Tente entrar na conta.")
                return
            }

            clientes.push({
                nome,
                email,
                senha,
                perfil: "Cliente",
                dataCadastro: new Date().toLocaleDateString("pt-BR")
            })
            localStorage.setItem("streetPulseClientes", JSON.stringify(clientes))
        } else {
            const usuarioValido = clientes.some(
                (cliente) =>
                    (cliente.email || "").trim().toLowerCase() === email &&
                    (cliente.senha || "") === senha
            )

            if (!usuarioValido) {
                mostrarErro("Usuário ou senha incorretos")
                return
            }
        }

        sessionStorage.setItem("streetPulseClienteLogado", email)
        window.location.href = "indexCliente.html"
    })
})()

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