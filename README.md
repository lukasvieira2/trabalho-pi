# Street Pulse

Plataforma web de moda urbana e *streetwear* desenvolvida com **HTML5**, **CSS3** e **JavaScript (Vanilla)**, cobrindo a vitrine pública, a navegação por categorias, as páginas institucionais, o fluxo de autenticação do cliente e do administrador, o atendimento via WhatsApp, o gerenciamento do carrinho e o painel administrativo com controle de acesso por função (RBAC).

## Integrantes

- **Lukas Vieira**
- **Rafael Menezes**
- **Amanda**

## Funcionalidades

- **Vitrine e navegação:** página inicial (`index.html`) com carrossel de destaques (`carrocel.js`), promoções da semana, formulário de atendimento no WhatsApp (`wats.js`) e acesso às categorias **Lançamentos**, **Masculino**, **Feminino** e **Acessórios**.
- **Atendimento no WhatsApp (`wats.js`):** formata os campos de nome, e-mail e dúvida em uma mensagem estruturada e abre o link do WhatsApp (`5561992846666`) via evento `submit` com `e.preventDefault()`, evitando submissão nativa de formulário e limpando os campos após o envio.
- **Páginas institucionais:** seções dedicadas a **Sobre Nós**, **Política de Trocas e Devoluções**, **Prazos de Entrega** e **Fale Conosco** (com canais de atendimento, regras e formulários).
- **Cadastro e login de cliente (`login_cliente.js`, `esqueci_senha.js`, `perfil.js`, `pagamentos.js`):**
  - Armazena contas cadastradas em `localStorage` sob a chave `streetPulseClientes`.
  - Registra a sessão ativa em `sessionStorage` sob a chave `streetPulseClienteLogado` e redireciona para `indexCliente.html`.
  - Exibe feedback de erro na tela (`"Usuário ou senha incorretos"` em falhas de login, além de avisos para senhas divergentes ou e-mail já cadastrado).
- **Carrinho persistente (`carrinho.js`, `cupom_carrinho.js`, `frete_cliente.js`):**
  - Persiste os itens em `localStorage` sob a chave `streetPulseCarrinho`.
  - Permite que visitantes adicionem produtos ao carrinho, alterem quantidades e removam itens sem necessidade de login prévio.
  - Exige sessão ativa (`streetPulseClienteLogado`) ao clicar para finalizar a compra, exibindo um pop-up na tela com opção de fazer login ou fechar quando o cliente não está autenticado.
  - Atualiza o contador `[data-contagem-carrinho]` e calcula subtotal e total em `BRL` (`pt-BR`).
- **Painel administrativo e controle de acesso (RBAC):**
  - **Gestão de administradores (`cadastro_adm.js` e `visualizando_adm.js`):** cadastra novos administradores em `localStorage` sob a chave `streetPulseAdministradores`, lista os registros na tabela do painel (`adm.html`) mantendo o administrador principal (`Master`) e permite remover administradores adicionados.
  - **Cargos e permissões:** define os níveis `total` (*Controle Total*), `gerente` (*Gerente da Loja*), `estoque` (*Acionar cupom e ver produtos*) e `atendimento` (*Pedidos e Atendimento*), associando cada cargo às áreas que pode alterar.
  - **Login e sessão administrativa (`login_adm.js`):** valida credenciais contra o administrador principal e a lista em `streetPulseAdministradores`, gravando a sessão em `sessionStorage` (`streetPulseAdminLogado` e `streetPulseAdmLogado`).
  - **Bloqueio de edição fora da função (`permissoes_adm.js`):** identifica a área da página e o cargo do usuário logado, exibindo aviso de modo somente visualização e bloqueando botões, formulários e ações (incluindo itens adicionados dinamicamente via `MutationObserver`) quando a área não pertence ao cargo.
  - **Drops e promoções (`drop_promocao.html` e `drops.js`):** gerencia campanhas, drops e promoções em `localStorage` (`streetPulse_drops_promocoes`) com cadastro, edição, exclusão, busca, filtro por tipo e indicadores (KPIs).

## Tecnologias utilizadas

- **HTML5** semântico (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`).
- **CSS3** com tipografia **Plus Jakarta Sans** e **Space Grotesk**, além de ícones **Font Awesome**.
- **JavaScript (Vanilla)** para manipulação do DOM, controle de sessão/armazenamento local (`localStorage` e `sessionStorage`), RBAC com `MutationObserver`, integração com WhatsApp e carrossel.

## Estrutura de pastas (referência)

```text
├── index.html
├── README.md
└── src/
    ├── Adiministrador/
    │   ├── adm.html
    │   ├── Css_adm/
    │   │   ├── adm.css
    │   │   ├── cadastro_adm.css
    │   │   └── login_adm.css
    │   ├── JavaScript_adm/
    │   │   ├── atualizar_cupom.js
    │   │   ├── cadastro_adm.js
    │   │   ├── drops.js
    │   │   ├── faturamento.js
    │   │   ├── pedido.js
    │   │   ├── permissoes_adm.js
    │   │   ├── produtos_adm.js
    │   │   ├── usuario.js
    │   │   ├── visualizando_adm.js
    │   │   └── visualizando_cliente.js
    │   └── pag_adm/
    │       ├── atualizar_cupom.html
    │       ├── cadastro_adm.html
    │       ├── drop_promocao.html
    │       ├── faturamento.html
    │       ├── pedidos.html
    │       └── produtos.html
    ├── Cliente/
    │   ├── cadastro_cliente.html
    │   ├── esqueci_senha.html
    │   ├── indexCliente.html
    │   ├── login_cliente.html
    │   ├── Css_cliente/
    │   │   ├── login.css
    │   │   └── perfil.css
    │   └── pag_cliente/
    │       ├── acessorio.html
    │       ├── carrinho.html
    │       ├── feminino.html
    │       ├── frete.html
    │       ├── lancamentos.html
    │       ├── Masculino.html
    │       ├── meus_pedidos.html
    │       ├── pagamentos.html
    │       ├── perfil.html
    │       └── pag_footer_clliente/
    │           ├── contato.html
    │           ├── prazos.html
    │           ├── sobre.html
    │           └── trocas.html
    ├── Css/
    │   ├── carrinho.css
    │   ├── contato.css
    │   ├── pagamentos.css
    │   ├── prazos.css
    │   ├── sobre.css
    │   ├── style.Css
    │   └── trocas.css
    ├── Img/
    ├── Javascript/
    │   ├── avaliacoes_pedidos.js
    │   ├── carrinho.js
    │   ├── carrocel.js
    │   ├── cupom_carrinho.js
    │   ├── esqueci_senha.js
    │   ├── frete_cliente.js
    │   ├── login_adm.js
    │   ├── login_cliente.js
    │   ├── meus_pedidos_cliente.js
    │   ├── pagamentos.js
    │   ├── pedidos_adm.js
    │   ├── perfil.js
    │   └── wats.js
    └── Pag/
        ├── acessorio1.html
        ├── carrinho.html
        ├── feminino2.html
        ├── index.html
        ├── lancamentos3.html
        ├── Masculino3.html
        └── pag_footer/
            ├── contato.html
            ├── prazos.html
            ├── sobre.html
            └── trocas.html