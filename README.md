# Street Pulse

Plataforma web de moda urbana e *streetwear* desenvolvida com **HTML5**, **CSS3** e **JavaScript (Vanilla)**, cobrindo a vitrine pública, a navegação por categorias, as páginas institucionais, o fluxo de autenticação do cliente, o atendimento via WhatsApp e o gerenciamento do carrinho.

## Integrantes

- **Lukas Vieira**
- **Rafael Menezes**
- **Amanda**

## Funcionalidades

- **Vitrine e navegação:** página inicial (`index.html`) com carrossel de destaques (`carrocel.js`), promoções da semana, formulário de atendimento no WhatsApp (`wats.js`) e acesso às categorias **Lançamentos**, **Masculino**, **Feminino** e **Acessórios**.
- **Atendimento no WhatsApp (`wats.js`):** formata os campos de nome, e-mail e dúvida em uma mensagem estruturada e abre o link do WhatsApp (`5561992846666`) via evento `submit` com `e.preventDefault()`, evitando submissão nativa de formulário e limpando os campos após o envio.
- **Páginas institucionais:** seções dedicadas a **Sobre Nós**, **Política de Trocas e Devoluções**, **Prazos de Entrega** e **Fale Conosco** (com canais de atendimento, regras e formulários).
- **Cadastro e login de cliente (`login_cliente.js`):**
  - Armazena contas cadastradas em `localStorage` sob a chave `streetPulseClientes`.
  - Registra a sessão ativa em `sessionStorage` sob a chave `streetPulseClienteLogado` e redireciona para `indexCliente.html`.
  - Exibe feedback de erro na tela (`"Usuário ou senha incorretos"` em falhas de login, além de avisos para senhas divergentes ou e-mail já cadastrado).
- **Carrinho persistente (`carrinho.js`):**
  - Persiste os itens em `localStorage` sob a chave `streetPulseCarrinho`.
  - Permite que visitantes adicionem produtos ao carrinho, alterem quantidades e removam itens sem necessidade de login prévio.
  - Exige sessão ativa (`streetPulseClienteLogado`) ao clicar para finalizar a compra, exibindo um pop-up na tela com opção de fazer login ou fechar quando o cliente não está autenticado.
  - Atualiza o contador `[data-contagem-carrinho]` e calcula subtotal e total em `BRL` (`pt-BR`).

## Tecnologias utilizadas

- **HTML5** semântico (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`).
- **CSS3** com tipografia **Plus Jakarta Sans** e **Space Grotesk**, além de ícones **Font Awesome**.
- **JavaScript (Vanilla)** para manipulação do DOM, controle de sessão/armazenamento local, integração com WhatsApp e carrossel.

## Estrutura de pastas (referência)

```text
├── index.html
└── src/
    ├── Css/
    ├── Img/
    ├── Javascript/
    │   ├── carrocel.js
    │   ├── carrinho.js
    │   ├── login_cliente.js
    │   └── wats.js
    ├── Cliente/
    │   ├── indexCliente.html
    │   ├── login_cliente.html
    │   ├── cadastro_cliente.html
    │   └── pag_cliente/
    │       ├── carrinho.html
    │       └── pag_footer_cliente/
    └── Pag/
        ├── lancamentos.html
        ├── masculino.html
        ├── feminino.html
        ├── acessorio.html
        ├── carrinho.html
        └── pag_footer/
            ├── sobre.html
            ├── trocas.html
            ├── prazos.html
            └── contato.html