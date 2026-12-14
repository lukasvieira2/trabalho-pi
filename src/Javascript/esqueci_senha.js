(() => {
    const CHAVE_CLIENTES = "streetPulseClientes";

    const form = document.getElementById("formRecuperarSenha");
    const inputEmail = document.getElementById("emailRecuperacao");
    const inputNovaSenha = document.getElementById("novaSenha");
    const inputConfirmarSenha = document.getElementById("confirmarNovaSenha");
    const mensagem = document.getElementById("mensagemRecuperacao");

    if (!form || !inputEmail || !inputNovaSenha || !inputConfirmarSenha) return;

    function definirMensagem(texto, tipo = "erro") {
        if (!mensagem) return;
        mensagem.textContent = texto;
        mensagem.style.color = tipo === "sucesso" ? "#89F5E7" : "#FCA5A5";
    }

    function lerClientes() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE_CLIENTES) || "[]");
            return Array.isArray(dados) ? dados : [];
        } catch {
            return [];
        }
    }

    // Botão de olhinho para mostrar/ocultar senha
    document.querySelectorAll(".btn-toggle-senha").forEach((botao) => {
        botao.addEventListener("click", () => {
            const idAlvo = botao.getAttribute("data-alvo");
            const campo = idAlvo ? document.getElementById(idAlvo) : null;
            const icone = botao.querySelector("i");
            if (!campo) return;

            const mostrando = campo.type === "text";
            campo.type = mostrando ? "password" : "text";

            if (icone) {
                icone.classList.toggle("fa-eye", mostrando);
                icone.classList.toggle("fa-eye-slash", !mostrando);
            }
        });
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const emailDigitado = inputEmail.value.trim().toLowerCase();
        const novaSenha = inputNovaSenha.value;
        const confirmarSenha = inputConfirmarSenha.value;

        if (!emailDigitado || !novaSenha || !confirmarSenha) {
            definirMensagem("Preencha todos os campos.");
            return;
        }

        if (novaSenha.length < 6) {
            definirMensagem("A nova senha deve ter pelo menos 6 caracteres.");
            return;
        }

        if (novaSenha !== confirmarSenha) {
            definirMensagem("As senhas não coincidem.");
            return;
        }

        const clientes = lerClientes();
        const indiceCliente = clientes.findIndex(
            (cliente) => String(cliente.email || "").trim().toLowerCase() === emailDigitado
        );

        if (indiceCliente === -1) {
            definirMensagem("Nenhuma conta encontrada com este e-mail.");
            return;
        }

        clientes[indiceCliente].senha = novaSenha;
        localStorage.setItem(CHAVE_CLIENTES, JSON.stringify(clientes));

        form.reset();
        definirMensagem("Senha alterada com sucesso! Redirecionando para o login...", "sucesso");

        window.setTimeout(() => {
            window.location.href = "login_cliente.html";
        }, 1200);
    });
})();