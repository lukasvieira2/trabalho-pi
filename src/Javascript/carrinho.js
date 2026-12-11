const chaveCarrinho = 'streetPulseCarrinho'
const chaveSessaoCliente = 'streetPulseClienteLogado'
const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
})

function usuarioEstaLogado() {
    return Boolean(sessionStorage.getItem(chaveSessaoCliente))
}

function obterCaminhoLogin() {
    const pathname = window.location.pathname.replace(/\\/g, '/')
    if (pathname.includes('/pag_footer_cliente/') || pathname.includes('/pag_footer_clliente/')) {
        return '../../login_cliente.html'
    }
    if (pathname.includes('/pag_cliente/')) {
        return '../login_cliente.html'
    }
    if (pathname.includes('/src/Pag/')) {
        return '../Cliente/login_cliente.html'
    }
    return 'src/Cliente/login_cliente.html'
}

function obterCaminhoFrete() {
    const pathname = window.location.pathname.replace(/\\/g, '/')
    if (pathname.includes('/pag_footer_cliente/') || pathname.includes('/pag_footer_clliente/')) {
        return '../pag_cliente/frete.html'
    }
    if (pathname.includes('/pag_cliente/')) {
        return 'frete.html'
    }
    if (pathname.includes('/src/Pag/')) {
        return '../Cliente/pag_cliente/frete.html'
    }
    return 'src/Cliente/pag_cliente/frete.html'
}

function abrirPopupLogin() {
    let overlay = document.getElementById('popup-login-carrinho')

    if (!overlay) {
        overlay = document.createElement('div')
        overlay.id = 'popup-login-carrinho'
        Object.assign(overlay.style, {
            position: 'fixed',
            inset: '0',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: '9999',
            padding: '16px'
        })

        const caixa = document.createElement('div')
        Object.assign(caixa.style, {
            backgroundColor: '#ffffff',
            color: '#111827',
            borderRadius: '12px',
            maxWidth: '400px',
            width: '100%',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25)',
            textAlign: 'center',
            fontFamily: 'inherit'
        })

        const titulo = document.createElement('h3')
        titulo.textContent = 'Login necessário'
        titulo.style.margin = '0 0 10px'
        titulo.style.fontSize = '1.25rem'

        const texto = document.createElement('p')
        texto.textContent = 'Você precisa fazer login na sua conta para adicionar seus itens ao pedido e finalizar a compra.'
        texto.style.margin = '0 0 20px'
        texto.style.fontSize = '0.95rem'
        texto.style.lineHeight = '1.5'
        texto.style.color = '#4b5563'

        const acoes = document.createElement('div')
        acoes.style.display = 'flex'
        acoes.style.gap = '10px'
        acoes.style.justifyContent = 'center'

        const btnFechar = document.createElement('button')
        btnFechar.type = 'button'
        btnFechar.textContent = 'Fechar'
        Object.assign(btnFechar.style, {
            padding: '10px 16px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            backgroundColor: '#f9fafb',
            color: '#374151',
            cursor: 'pointer',
            fontWeight: '600'
        })
        btnFechar.addEventListener('click', () => {
            overlay.style.display = 'none'
        })

        const btnLogin = document.createElement('a')
        btnLogin.href = obterCaminhoLogin()
        btnLogin.textContent = 'Fazer login'
        Object.assign(btnLogin.style, {
            padding: '10px 18px',
            borderRadius: '8px',
            backgroundColor: '#111827',
            color: '#ffffff',
            textDecoration: 'none',
            fontWeight: '600'
        })

        acoes.append(btnFechar, btnLogin)
        caixa.append(titulo, texto, acoes)
        overlay.append(caixa)

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.style.display = 'none'
            }
        })

        document.body.append(overlay)
    }

    overlay.style.display = 'flex'
}

function lerCarrinho() {
    try {
        const produtos = JSON.parse(localStorage.getItem(chaveCarrinho) || '[]')
        return Array.isArray(produtos) ? produtos : []
    } catch {
        return []
    }
}

function atualizarContagem(produtos) {
    const contador = document.querySelector('[data-contagem-carrinho]')
    if (contador) {
        contador.textContent = produtos.reduce((total, produto) => total + produto.quantidade, 0)
    }
}

function atualizarResumo(produtos) {
    const subtotal = produtos.reduce((total, produto) => total + produto.preco * produto.quantidade, 0)
    const campoSubtotal = document.getElementById('subtotal')
    const campoTotal = document.getElementById('total')
    const botaoFinalizar = document.querySelector('.botao-finalizar')

    if (campoSubtotal) campoSubtotal.textContent = moeda.format(subtotal)
    if (campoTotal) campoTotal.textContent = moeda.format(subtotal)

    if (botaoFinalizar) {
        botaoFinalizar.disabled = produtos.length === 0
    }
}

function renderizarCarrinho(produtos) {
    const lista = document.getElementById('lista-produtos')
    if (!lista) return

    lista.replaceChildren()

    if (produtos.length === 0) {
        const estadoVazio = document.createElement('div')
        estadoVazio.className = 'estado-vazio'

        const mensagem = document.createElement('p')
        mensagem.textContent = 'Seu carrinho está vazio.'

        const link = document.createElement('a')
        link.href = '../indexCliente.html'
        link.textContent = 'Ver produtos'

        estadoVazio.append(mensagem, link)
        lista.append(estadoVazio)
        atualizarResumo(produtos)
        return
    }

    produtos.forEach((produto, indice) => {
        const item = document.createElement('article')
        item.className = 'produto'

        const imagem = document.createElement('img')
        imagem.src = produto.imagem
        imagem.alt = produto.nome

        const detalhes = document.createElement('div')
        detalhes.className = 'detalhes-produto'

        const nome = document.createElement('h2')
        nome.textContent = produto.nome

        const descricao = document.createElement('p')
        descricao.textContent = `Preço unitário: ${moeda.format(produto.preco)}`

        const identificador = `quantidade-produto-${indice}`
        const rotulo = document.createElement('label')
        rotulo.htmlFor = identificador
        rotulo.textContent = 'Quantidade'

        const quantidade = document.createElement('input')
        quantidade.id = identificador
        quantidade.type = 'number'
        quantidade.min = '1'
        quantidade.value = produto.quantidade
        quantidade.dataset.itemId = produto.id

        const remover = document.createElement('button')
        remover.type = 'button'
        remover.className = 'remover-produto'
        remover.dataset.itemId = produto.id
        remover.textContent = 'Remover'

        const preco = document.createElement('strong')
        preco.className = 'preco-produto'
        preco.textContent = moeda.format(produto.preco * produto.quantidade)

        detalhes.append(nome, descricao, rotulo, quantidade, remover)
        item.append(imagem, detalhes, preco)
        lista.append(item)
    })

    atualizarResumo(produtos)
}

function salvarCarrinho(produtos) {
    localStorage.setItem(chaveCarrinho, JSON.stringify(produtos))
    atualizarContagem(produtos)
    renderizarCarrinho(produtos)
}

document.querySelectorAll('.btn-comprar').forEach((botao) => {
    botao.addEventListener('click', () => {
        const cartao = botao.closest('.card-produto')
        const nome = cartao?.querySelector('.info-produto h3')?.textContent.trim()
        const textoPreco = cartao?.querySelector('.preco')?.textContent || ''
        const imagem = cartao?.querySelector('.img-container img')
        const preco = Number(textoPreco.replace(/[^\d,]/g, '').replace(',', '.'))

        if (!nome || !imagem || !Number.isFinite(preco) || preco <= 0) return

        const urlImagem = new URL(imagem.getAttribute('src'), document.baseURI).href
        const produtos = lerCarrinho()
        const id = `${nome.toLocaleLowerCase('pt-BR')}|${urlImagem}`
        const existente = produtos.find((produto) => produto.id === id || produto.imagem === urlImagem)

        if (existente) {
            existente.id = id
            existente.quantidade = (Number.parseInt(existente.quantidade, 10) || 1) + 1
        } else {
            produtos.push({
                id,
                nome,
                preco,
                imagem: urlImagem,
                quantidade: 1
            })
        }

        salvarCarrinho(produtos)
        const conteudoOriginal = botao.innerHTML
        botao.textContent = 'Adicionado'
        window.setTimeout(() => {
            botao.innerHTML = conteudoOriginal
        }, 1000)
    })
})

const listaCarrinho = document.getElementById('lista-produtos')
if (listaCarrinho) {
    listaCarrinho.addEventListener('change', (evento) => {
        if (!evento.target.matches('input[data-item-id]')) return

        const quantidade = Math.max(1, Number.parseInt(evento.target.value, 10) || 1)
        const produtos = lerCarrinho()
        const produto = produtos.find((item) => item.id === evento.target.dataset.itemId)

        if (produto) {
            produto.quantidade = quantidade
            salvarCarrinho(produtos)
        }
    })

    listaCarrinho.addEventListener('click', (evento) => {
        const botaoRemover = evento.target.closest('button[data-item-id]')
        if (!botaoRemover) return

        const produtos = lerCarrinho().filter((produto) => produto.id !== botaoRemover.dataset.itemId)
        salvarCarrinho(produtos)
    })
}

const produtosSalvos = lerCarrinho()
atualizarContagem(produtosSalvos)
renderizarCarrinho(produtosSalvos)

const botaoFinalizar = document.querySelector('.botao-finalizar')
if (botaoFinalizar) {
    botaoFinalizar.addEventListener('click', () => {
        const itensAtuais = lerCarrinho()
        if (itensAtuais.length === 0) return

        if (!usuarioEstaLogado()) {
            abrirPopupLogin()
            return
        }

        window.location.href = obterCaminhoFrete()
    })
}