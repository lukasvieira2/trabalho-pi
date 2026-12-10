(() => {
    const form = document.querySelector(".form-auth")
    const perfilAdm = document.querySelector("#perfil-adm")

    if (!form || !perfilAdm) {
        return
    }

    const EMAIL_ADM = "lukascarneirotavares20@gmail.com"
    const SENHA_ADM = "lukasvieira12345"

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
            form.append(mensagemErro);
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
            sessionStorage.setItem("streetPulseAdmLogado", email)
            window.location.href = "../Adiministrador/adm.html"
        } else {
            mostrarErroAdm("E-mail ou senha de administrador incorretos.")
        }
    }, true)
})()