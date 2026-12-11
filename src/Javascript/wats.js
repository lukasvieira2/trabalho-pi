(() => {
    const NUMERO_WHATSAPP = "5561992846666";

    const form = document.getElementById("formWhatsapp");
    const inputNome = document.getElementById("nomeWhatsapp");
    const inputEmail = document.getElementById("emailWhatsapp");
    const inputPergunta = document.getElementById("perguntaWhatsapp");
    const aviso = document.getElementById("avisoWhatsapp");

    if (!form || !inputPergunta) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        e.stopPropagation();

        const nome = inputNome ? inputNome.value.trim() : "";
        const email = inputEmail ? inputEmail.value.trim() : "";
        const pergunta = inputPergunta.value.trim();

        if (!pergunta) return;

        const linhas = [
            "*NOVA DÚVIDA — STREET PULSE*",
            "------------------------",
            nome ? `*Nome:* ${nome}` : null,
            email ? `*E-mail:* ${email}` : null,
            "*Dúvida:*",
            pergunta
        ].filter(Boolean);

        const mensagemFormatada = linhas.join("\n");
        const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagemFormatada)}`;

        if (aviso) {
            aviso.textContent = "Abrindo o WhatsApp com a mensagem organizada...";
        }

        window.open(url, "_blank", "noopener,noreferrer");
        form.reset();
    });
})();