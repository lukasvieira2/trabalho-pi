let slideAtual = 0
const slides = document.querySelectorAll('.carrossel-slides .slide')
const dots = document.querySelectorAll('.carrossel-indicadores .dot')
let intervaloAutoPlay = null

function mostrarSlide(index) {
    if (slides.length === 0) return

    if (index >= slides.length) {
        slideAtual = 0;
    } else if (index < 0) {
        slideAtual = slides.length - 1
    } else {
        slideAtual = index;
    }

    slides.forEach((slide) => slide.classList.remove('ativo'))
    dots.forEach((dot) => dot.classList.remove('ativo'))

    slides[slideAtual].classList.add('ativo')
    if (dots[slideAtual]) {
        dots[slideAtual].classList.add('ativo')
    }
}

function mudarSlide(direcao) {
    mostrarSlide(slideAtual + direcao)
    reiniciarAutoPlay();
}

function irParaSlide(index) {
    mostrarSlide(index);
    reiniciarAutoPlay();
}

function iniciarAutoPlay() {
    if (slides.length === 0) return;

    clearInterval(intervaloAutoPlay);
    intervaloAutoPlay = setInterval(() => {
        mostrarSlide(slideAtual + 1);
    }, 4000);
}

function reiniciarAutoPlay() {
    iniciarAutoPlay();
}

document.addEventListener('DOMContentLoaded', () => {
    mostrarSlide(slideAtual)
    iniciarAutoPlay()
});


