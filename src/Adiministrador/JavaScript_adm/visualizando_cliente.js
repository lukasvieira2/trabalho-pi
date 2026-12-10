(() => {
    // 1. LOGIN DO ADMINISTRADOR (tela login_cliente.html)
    const form = document.querySelector(".form-auth")
    const perfilAdm = document.querySelector("#perfil-adm")

    if (form && perfilAdm) {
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
    }

    // 2. PAINEL DO ADMINISTRADOR (tela adm.html)
    const secaoUsuarios = document.getElementById("usuarios")
    if (!secaoUsuarios) {
        return
    }

    const corpoTabela = secaoUsuarios.querySelector("tbody")
    const badgePaginacao = secaoUsuarios.querySelector(".badge-paginacao")
    const kpiPessoas = document.querySelector(".kpi-roxo .kpi-valor")

    function lerClientes() {
        try {
            const lista = JSON.parse(localStorage.getItem("streetPulseClientes") || "[]")
            return Array.isArray(lista) ? lista : []
        } catch {
            return []
        }
    }

    function renderizarUsuarios() {
        const clientes = lerClientes()

        if (kpiPessoas) {
            kpiPessoas.textContent = clientes.length
        }

        if (badgePaginacao) {
            const texto = clientes.length === 1 ? "registro encontrado" : "registros encontrados"
            badgePaginacao.textContent = `${clientes.length} ${texto}`
        }

        if (!corpoTabela) {
            return
        }

        if (clientes.length === 0) {
            corpoTabela.innerHTML = `
                <tr class="linha-vazia">
                    <td colspan="6">
                        <div class="estado-vazio">
                            <i class="fa-regular fa-folder-open"></i>
                            <p>Nenhum registro cadastrado no momento.</p>
                        </div>
                    </td>
                </tr>
            `
            return
        }

        corpoTabela.innerHTML = clientes
            .map((cliente, index) => {
                const id = index + 1
                const nome = cliente.nome || "Sem nome"
                const email = cliente.email || ""
                const perfil = cliente.perfil || "Cliente"
                const dataCadastro = cliente.dataCadastro || "—"

                return `
                    <tr>
                        <td>#${id}</td>
                        <td>${nome}</td>
                        <td>${email}</td>
                        <td>${perfil}</td>
                        <td>${dataCadastro}</td>
                        <td>
                            <button
                                type="button"
                                data-remover-usuario="${index}"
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

    if (corpoTabela) {
        corpoTabela.addEventListener("click", (evento) => {
            const botao = evento.target.closest("[data-remover-usuario]")
            if (!botao) {
                return
            }

            const indice = Number(botao.getAttribute("data-remover-usuario"))
            const clientes = lerClientes()
            clientes.splice(indice, 1)
            localStorage.setItem("streetPulseClientes", JSON.stringify(clientes))
            renderizarUsuarios()
        })
    }

    window.addEventListener("storage", (evento) => {
        if (evento.key === "streetPulseClientes") {
            renderizarUsuarios()
        }
    })

    renderizarUsuarios()
})()