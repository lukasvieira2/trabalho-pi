(() => {
    const EMAIL_ADM_PRINCIPAL = "lukascarneirotavares20@gmail.com"
    const SENHA_ADM_PRINCIPAL = "lukasvieira12345"

    function lerListaStorage(chave) {
        try {
            const lista = JSON.parse(localStorage.getItem(chave) || "[]")
            return Array.isArray(lista) ? lista : []
        } catch {
            return []
        }
    }

    function salvarListaStorage(chave, lista) {
        localStorage.setItem(chave, JSON.stringify(lista))
    }

    function garantirAdmPrincipalNaLista() {
        const admins = lerListaStorage("streetPulseAdministradores")
        const existe = admins.some(
            (adm) => (adm.email || "").trim().toLowerCase() === EMAIL_ADM_PRINCIPAL
        )

        if (!existe) {
            admins.unshift({
                nome: "Lukas Vieira",
                email: EMAIL_ADM_PRINCIPAL,
                senha: SENHA_ADM_PRINCIPAL,
                cargo: "total",
                perfil: "Administrador Principal (Controle Total)",
                dataCadastro: "01/01/2026",
                principal: true
            })
            salvarListaStorage("streetPulseAdministradores", admins)
        }
    }

    garantirAdmPrincipalNaLista()

    // 1. LOGIN DO ADMINISTRADOR (tela login_cliente.html)
    const formAuth = document.querySelector(".form-auth")
    const perfilAdm = document.querySelector("#perfil-adm")

    if (formAuth && perfilAdm) {
        let mensagemErro = formAuth.querySelector(".mensagem-erro-auth")
        if (!mensagemErro) {
            mensagemErro = document.createElement("p")
            mensagemErro.className = "mensagem-erro-auth"
            mensagemErro.setAttribute("role", "alert")
            mensagemErro.style.display = "none"
            mensagemErro.style.color = "#f87171"
            mensagemErro.style.fontWeight = "700"
            mensagemErro.style.fontSize = "0.9rem"
            mensagemErro.style.marginTop = "4px"

            const blocoBotoes = formAuth.querySelector(".botoes-auth")
            if (blocoBotoes) {
                blocoBotoes.insertAdjacentElement("beforebegin", mensagemErro)
            } else {
                formAuth.append(mensagemErro)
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

        formAuth.addEventListener("submit", (evento) => {
            if (!perfilAdm.checked) {
                return
            }

            evento.preventDefault()
            evento.stopImmediatePropagation()
            limparErroAdm()

            const dados = Object.fromEntries(new FormData(formAuth))
            const email = (dados.email || "").trim().toLowerCase()
            const senha = (dados.senha || "").trim()

            const adminsCadastrados = lerListaStorage("streetPulseAdministradores")
            const bateComCadastro = adminsCadastrados.some(
                (adm) =>
                    (adm.email || "").trim().toLowerCase() === email &&
                    (adm.senha || "") === senha
            )

            const valido =
                (email === EMAIL_ADM_PRINCIPAL && senha === SENHA_ADM_PRINCIPAL) ||
                bateComCadastro

            if (valido) {
                sessionStorage.setItem("streetPulseAdmLogado", email)
                window.location.href = "../Adiministrador/adm.html"
            } else {
                mostrarErroAdm("E-mail ou senha de administrador incorretos.")
            }
        }, true)
    }

    // 2. TABELA DE USUÁRIOS (CLIENTES)
    const secaoUsuarios = document.getElementById("usuarios")
    if (secaoUsuarios) {
        const corpoTabelaUsuarios = secaoUsuarios.querySelector("tbody")
        const badgeUsuarios = secaoUsuarios.querySelector(".badge-paginacao")
        const kpiPessoas = document.querySelector(".kpi-roxo .kpi-valor")

        function renderizarUsuarios() {
            const clientes = lerListaStorage("streetPulseClientes")

            if (kpiPessoas) {
                kpiPessoas.textContent = clientes.length
            }

            if (badgeUsuarios) {
                const texto = clientes.length === 1 ? "registro encontrado" : "registros encontrados"
                badgeUsuarios.textContent = `${clientes.length} ${texto}`
            }

            if (!corpoTabelaUsuarios) {
                return
            }

            if (clientes.length === 0) {
                corpoTabelaUsuarios.innerHTML = `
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

            corpoTabelaUsuarios.innerHTML = clientes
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

        if (corpoTabelaUsuarios) {
            corpoTabelaUsuarios.addEventListener("click", (evento) => {
                const botao = evento.target.closest("[data-remover-usuario]")
                if (!botao) {
                    return
                }

                const indice = Number(botao.getAttribute("data-remover-usuario"))
                const clientes = lerListaStorage("streetPulseClientes")
                clientes.splice(indice, 1)
                salvarListaStorage("streetPulseClientes", clientes)
                renderizarUsuarios()
            })
        }

        window.addEventListener("storage", (evento) => {
            if (evento.key === "streetPulseClientes") {
                renderizarUsuarios()
            }
        })

        renderizarUsuarios()
    }

    // 3. TABELA DE ADMINISTRADORES CADASTRADOS
    const secaoAdmins = document.getElementById("administradores")
    if (secaoAdmins) {
        const corpoTabelaAdmins = secaoAdmins.querySelector("tbody")
        const badgeAdmins = secaoAdmins.querySelector(".badge-paginacao")

        function renderizarAdmins() {
            const admins = lerListaStorage("streetPulseAdministradores")

            if (badgeAdmins) {
                const texto = admins.length === 1 ? "registro encontrado" : "registros encontrados"
                badgeAdmins.textContent = `${admins.length} ${texto}`
            }

            if (!corpoTabelaAdmins) {
                return
            }

            if (admins.length === 0) {
                corpoTabelaAdmins.innerHTML = `
                    <tr class="linha-vazia">
                        <td colspan="6">
                            <div class="estado-vazio">
                                <i class="fa-regular fa-folder-open"></i>
                                <p>Nenhum administrador cadastrado no momento.</p>
                            </div>
                        </td>
                    </tr>
                `
                return
            }

            corpoTabelaAdmins.innerHTML = admins
                .map((adm, index) => {
                    const id = index + 1
                    const nome = adm.nome || "Administrador"
                    const email = adm.email || ""
                    const perfil = adm.perfil || "Administrador"
                    const dataCadastro = adm.dataCadastro || "—"
                    const isPrincipal =
                        adm.principal ||
                        email.trim().toLowerCase() === EMAIL_ADM_PRINCIPAL

                    const acaoHtml = isPrincipal
                        ? `<span style="background:#e0e7ff;color:#4338ca;padding:6px 12px;border-radius:8px;font-weight:700;font-size:0.8rem;">Master</span>`
                        : `<button
                                type="button"
                                data-remover-adm="${index}"
                                style="background:#fee2e2;color:#b91c1c;border:none;padding:6px 12px;border-radius:8px;font-weight:600;cursor:pointer;"
                            >
                                <i class="fa-solid fa-trash"></i> Excluir
                            </button>`

                    return `
                        <tr>
                            <td>#${id}</td>
                            <td>${nome}</td>
                            <td>${email}</td>
                            <td>${perfil}</td>
                            <td>${dataCadastro}</td>
                            <td>${acaoHtml}</td>
                        </tr>
                    `
                })
                .join("")
        }

        if (corpoTabelaAdmins) {
            corpoTabelaAdmins.addEventListener("click", (evento) => {
                const botao = evento.target.closest("[data-remover-adm]")
                if (!botao) {
                    return
                }

                const indice = Number(botao.getAttribute("data-remover-adm"))
                const admins = lerListaStorage("streetPulseAdministradores")
                const alvo = admins[indice]

                if (
                    alvo &&
                    (alvo.principal ||
                        (alvo.email || "").trim().toLowerCase() === EMAIL_ADM_PRINCIPAL)
                ) {
                    return
                }

                admins.splice(indice, 1)
                salvarListaStorage("streetPulseAdministradores", admins)
                renderizarAdmins()
            })
        }

        window.addEventListener("storage", (evento) => {
            if (evento.key === "streetPulseAdministradores") {
                renderizarAdmins()
            }
        })

        renderizarAdmins()
    }
})()