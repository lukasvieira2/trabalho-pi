const chaveCarrinho = 'streetPulseCarrinho'
const chaveSessaoCliente = 'streetPulseClienteLogado'
const chaveProdutosEstoque = 'streetPulseProdutos'
const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
})

// Lista base sincronizada com produtos_adm.js para exibir avisos na vitrine
const produtosBaseEstoque = [
    { nome: 'Jaqueta Xadrez Street Pulse', estoque: 14 },
    { nome: 'Calça Cargo Urban', estoque: 8 },
    { nome: 'Tênis Cano Alto Urban', estoque: 4 },
    { nome: 'Boné Street Pulse Verde Escuro', estoque: 20 },
    { nome: 'Camisa Azul Casual', estoque: 12 },
    { nome: 'Calça Chino Urban', estoque: 5 },
    { nome: 'Chinelo Quiksilver Marrom', estoque: 9 },
    { nome: 'Toalha de Praia Azul Listrada', estoque: 15 },
    { nome: 'Camisa Azul-Marinho Casual', estoque: 3 },
    { nome: 'Calça Chino Cáqui', estoque: 11 },
    { nome: 'Sapato Social Marrom', estoque: 6 },
    { nome: 'Bolsa Tiracolo Marrom', estoque: 10 },
    { nome: 'Boné Urban Classic', estoque: 15 },
    { nome: 'Mochila Street Pulse', estoque: 9 },
    { nome: 'Corrente Silver Bold', estoque: 12 },
    { nome: 'Óculos Urban Vision', estoque: 7 },
    { nome: 'Relógio Minimal Pulse', estoque: 5 },
    { nome: 'Pochete Crossbody', estoque: 10 },
    { nome: 'Cinto Utility Black', estoque: 18 },
    { nome: 'Meias High Street', estoque: 25 },
    { nome: 'Carteira Compact Pulse', estoque: 8 },
    { nome: 'Cropped Ribbed Pulse', estoque: 14 },
    { nome: 'Calça Jogger High Waist', estoque: 9 },
    { nome: 'Sobretudo Bomber Satin', estoque: 4 },
    { nome: 'Conjunto Moletom Oversized', estoque: 6 },
    { nome: 'Calça Cargo Utility Girl', estoque: 11 },
    { nome: 'Vestido T-Shirt Street', estoque: 8 },
    { nome: 'Jaqueta Denim Vintage', estoque: 5 },
    { nome: 'Camiseta Boyfriend Pulse', estoque: 16 },
    { nome: 'Shorts Jeans High Fade', estoque: 7 },
    { nome: 'Cropped Preto Pulse', estoque: 13 },
    { nome: 'Camisa Oversized Urban', estoque: 9 },
    { nome: 'Moletom Hoodie Heavy', estoque: 5 },
    { nome: 'Boné Dad Hat Logo', estoque: 17 },
    { nome: 'Jaqueta Biker Leather', estoque: 6 },
    { nome: 'Camiseta Minimalist Black', estoque: 18 },
    { nome: 'Camiseta Heavy White', estoque: 12 },
    { nome: 'Jaqueta Bomber Street', estoque: 5 }
]

let descontoAtual = 0

function usuarioEstaLogado() {
    // Verifica todas as chaves possíveis de sessão do cliente logado
    return Boolean(
        sessionStorage.getItem(chaveSessaoCliente) ||
        sessionStorage.getItem('clienteLogado') ||
        localStorage.getItem(chaveSessaoCliente)
    )
}

function obterCaminhoLogin() {
    const pathname = window.location.pathname.replace(/\\/g, '/')
    if (pathname.includes('/pag_footer_cliente/') || pathname.includes('/pag_footer_clliente/')) {
        return '../../login_cliente.html'
    }
    if (pathname.includes('/pag_cliente/')) {
        return '../login_cliente.html'
    }
    if (pathname.includes('/Cliente/')) {
        return 'login_cliente.html'
    }
    if (pathname.includes('/pag_footer/')) {
        return '../../Cliente/login_cliente.html'
    }
    if (pathname.includes('/Pag/')) {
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
    if (pathname.includes('/Cliente/')) {
        return 'pag_cliente/frete.html'
    }
    if (pathname.includes('/pag_footer/')) {
        return '../../Cliente/pag_cliente/frete.html'
    }
    if (pathname.includes('/Pag/')) {
        return '../Cliente/pag_cliente/frete.html'
    }
    return 'src/Cliente/pag_cliente/frete.html'
}

function obterCaminhoVitrine() {
    const pathname = window.location.pathname.replace(/\\/g, '/')
    if (pathname.includes('/pag_footer_cliente/') || pathname.includes('/pag_footer_clliente/')) {
        return '../../indexCliente.html'
    }
    if (pathname.includes('/pag_cliente/')) {
        return '../indexCliente.html'
    }
    if (pathname.includes('/Cliente/')) {
        return 'indexCliente.html'
    }
    if (pathname.includes('/pag_footer/')) {
        return '../../../index.html'
    }
    if (pathname.includes('/Pag/')) {
        return '../../index.html'
    }
    return 'index.html'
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

    const descontoAplicado = Math.min(descontoAtual, subtotal)
    const totalFinal = Math.max(0, subtotal - descontoAplicado)

    if (campoSubtotal) campoSubtotal.textContent = moeda.format(subtotal)
    if (campoTotal) campoTotal.textContent = moeda.format(totalFinal)

    if (botaoFinalizar) {
        botaoFinalizar.disabled = produtos.length === 0
    }
}

function renderizarCarrinho(produtos) {
    const lista = document.getElementById('lista-produtos')
    if (!lista) return

    lista.replaceChildren()

    if (produtos.length === 0) {
        descontoAtual = 0
        const estadoVazio = document.createElement('div')
        estadoVazio.className = 'estado-vazio'

        const mensagem = document.createElement('p')
        mensagem.textContent = 'Seu carrinho está vazio.'

        const link = document.createElement('a')
        link.href = obterCaminhoVitrine()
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

// Intercepta o clique em "Finalizar Compra" antes de qualquer <a> ou <form> do HTML
document.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('.botao-finalizar, a[href*="pagamentos"], a[href*="frete"], button')
    if (!alvo) return

    const textoBotao = (alvo.textContent || '').toLowerCase()
    const hrefAlvo = alvo.getAttribute('href') || ''
    const ehAcaoFinalizar =
        alvo.classList.contains('botao-finalizar') ||
        hrefAlvo.includes('pagamentos') ||
        hrefAlvo.includes('frete') ||
        textoBotao.includes('finalizar')

    if (!ehAcaoFinalizar) return

    // Impede que o HTML navegue para links antigos como pagamentos.html
    evento.preventDefault()
    evento.stopPropagation()

    const itensAtuais = lerCarrinho()
    if (itensAtuais.length === 0) return

    if (!usuarioEstaLogado()) {
        abrirPopupLogin()
        return
    }

    // Salva o desconto aplicado para o frete/pagamento ler se precisar
    localStorage.setItem('streetPulseDescontoCupom', String(descontoAtual))
    window.location.href = obterCaminhoFrete()
}, true)

// 1. Mostra no carrinho apenas os cupons que o ADM ativou
function carregarCuponsAtivosNoCarrinho() {
    const listaContainer = document.getElementById('cupons-ativos-lista')
    if (!listaContainer) return

    const todosCupons = JSON.parse(localStorage.getItem('streetpulse_cupons')) || []
    const cuponsAtivos = todosCupons.filter(c => c.ativo === true)

    if (cuponsAtivos.length === 0) {
        listaContainer.innerHTML = '<small>Nenhum cupom promocional ativo no momento.</small>'
        return
    }

    listaContainer.innerHTML = cuponsAtivos.map(c => {
        const label = c.tipo === 'porcentagem' ? `${c.valor}% OFF` : `R$ ${c.valor.toFixed(2).replace('.', ',')} OFF`
        return `
            <button type="button" 
                    onclick="selecionarCupomBadge('${c.codigo}')"
                    style="padding: 5px 10px; border-radius: 16px; border: 1px dashed #4338CA; background: #DEE8FF; color: #4338CA; font-weight: 700; cursor: pointer;">
                <i class="fa-solid fa-tag"></i> ${c.codigo} (${label})
            </button>
        `
    }).join('')
}

// Preenche o campo ao clicar na etiqueta do cupom
window.selecionarCupomBadge = function(codigo) {
    const input = document.getElementById('input-cupom-cliente')
    const btn = document.getElementById('btn-aplicar-cupom')
    if (input && btn) {
        input.value = codigo
        btn.click()
    }
}

// =========================================================================
// SINCRONIZAÇÃO DE ESTOQUE NA VITRINE (index.html, indexCliente.html, etc.)
// =========================================================================
function lerProdutosEstoqueVitrine() {
    try {
        const raw = localStorage.getItem(chaveProdutosEstoque)
        if (!raw) return produtosBaseEstoque
        const lista = JSON.parse(raw)
        return Array.isArray(lista) && lista.length > 0 ? lista : produtosBaseEstoque
    } catch {
        return produtosBaseEstoque
    }
}

function normalizarNomeProduto(texto) {
    return (texto || '')
        .toString()
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
}

function atualizarAvisosEstoqueVitrine() {
    const produtos = lerProdutosEstoqueVitrine()
    if (!produtos.length) return

    const mapaPorNome = new Map()
    produtos.forEach((p) => {
        if (p.nome) {
            mapaPorNome.set(normalizarNomeProduto(p.nome), p)
        }
    })

    document.querySelectorAll('.card-produto').forEach((card) => {
        const tituloEl = card.querySelector('.info-produto h3')
        if (!tituloEl) return

        const produto = mapaPorNome.get(normalizarNomeProduto(tituloEl.textContent))
        if (!produto) return

        const qtd = Number(produto.estoque ?? 0)
        const infoContainer = card.querySelector('.info-produto') || card
        const btnComprar = card.querySelector('.btn-comprar')

        card.querySelectorAll('.aviso-estoque-vitrine').forEach((el) => el.remove())

        if (qtd <= 0) {
            const selo = document.createElement('span')
            selo.className = 'aviso-estoque-vitrine'
            selo.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Esgotado'
            Object.assign(selo.style, {
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                marginTop: '6px',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: '700',
                backgroundColor: '#fee2e2',
                color: '#b91c1c'
            })
            infoContainer.appendChild(selo)

            if (btnComprar) {
                btnComprar.disabled = true
                btnComprar.textContent = 'Esgotado'
                btnComprar.style.opacity = '0.55'
                btnComprar.style.cursor = 'not-allowed'
            }
        } else if (qtd <= 5) {
            const selo = document.createElement('span')
            selo.className = 'aviso-estoque-vitrine'
            selo.innerHTML = `<i class="fa-solid fa-fire"></i> Esgotando! Restam apenas ${qtd} un.`
            Object.assign(selo.style, {
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                marginTop: '6px',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: '700',
                backgroundColor: '#FFDCC3',
                color: '#5C2F00'
            })
            infoContainer.appendChild(selo)

            if (btnComprar) {
                btnComprar.disabled = false
                btnComprar.style.opacity = ''
                btnComprar.style.cursor = ''
            }
        } else if (btnComprar) {
            btnComprar.disabled = false
            btnComprar.style.opacity = ''
            btnComprar.style.cursor = ''
        }
    })
}

function inicializarCarrinhoEVitrine() {
    // Eventos dos botões "Comprar" na vitrine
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

    // Eventos de alteração de quantidade e remoção no carrinho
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

    // 2. Valida e calcula o desconto quando o cliente clica em "Aplicar"
    document.getElementById('btn-aplicar-cupom')?.addEventListener('click', () => {
        const inputCupom = document.getElementById('input-cupom-cliente')
        const msg = document.getElementById('msg-cupom-cliente')
        if (!inputCupom || !msg) return

        const codigoDigitado = inputCupom.value.trim().toUpperCase()
        const todosCupons = JSON.parse(localStorage.getItem('streetpulse_cupons')) || []
        const cupomValido = todosCupons.find(c => c.codigo === codigoDigitado && c.ativo === true)
        const produtosAtuais = lerCarrinho()

        if (!cupomValido) {
            descontoAtual = 0
            msg.style.color = '#B91C1C'
            msg.textContent = 'Cupom inválido ou expirado.'
            atualizarResumo(produtosAtuais)
            return
        }

        const subtotal = produtosAtuais.reduce((total, produto) => total + produto.preco * produto.quantidade, 0)

        if (cupomValido.tipo === 'porcentagem') {
            descontoAtual = subtotal * (cupomValido.valor / 100)
        } else {
            descontoAtual = Math.min(cupomValido.valor, subtotal)
        }

        msg.style.color = '#006A61'
        msg.textContent = `Cupom ${cupomValido.codigo} aplicado! Desconto de R$ ${descontoAtual.toFixed(2).replace('.', ',')}`
        atualizarResumo(produtosAtuais)
    })

    const produtosSalvos = lerCarrinho()
    atualizarContagem(produtosSalvos)
    renderizarCarrinho(produtosSalvos)
    carregarCuponsAtivosNoCarrinho()
    atualizarAvisosEstoqueVitrine()
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarCarrinhoEVitrine)
} else {
    inicializarCarrinhoEVitrine()
}

window.addEventListener('storage', (evento) => {
    if (evento.key === chaveProdutosEstoque) {
        atualizarAvisosEstoqueVitrine()
    }
})

window.addEventListener('focus', atualizarAvisosEstoqueVitrine)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        atualizarAvisosEstoqueVitrine()
    }
})