# Lucca em Movimento — filme e apresentações

Página estática em `/site-cinematografico`, sem dependências nem etapa de build.

## Organização

- `index.html`: abertura, filme com oito capítulos, galeria, apresentação do artista e campanha Princeton 2027.
- `styles.css`: identidade azul-marinho/dourado, tipografia serifada e layouts responsivos, compartilhados com o portfólio.
- `/site.js`: menu móvel, navegação por âncoras e cópia de Pix nas duas páginas.
- `app.js`: seleção de cenas, controles de movimento, reprodução e tratamento de falhas.
- `media/`: gravações existentes da família e capa de abertura. Nenhum vídeo foi reeditado nesta revisão.

## Navegação e vídeo

Os links locais usam âncoras nativas, com espaço para o cabeçalho fixo e transferência de foco para navegação por teclado. A experiência não intercepta a rolagem nem exige percorrer várias telas para trocar de cena. “Pular filme” leva à galeria; os capítulos, “Anterior” e “Próxima” controlam o player.

Os vídeos de apresentação usam `object-fit: contain`, sem zoom ou transformação, e os textos ficam abaixo do quadro. A abertura mantém seu enquadramento atmosférico. O filme começa pausado; só a abertura decorativa tenta reproduzir automaticamente, sem áudio e respeitando a preferência por movimento reduzido. Apenas um vídeo toca por vez; vídeos fora de vista e páginas em segundo plano são pausados.

Créditos confirmados pela família: os dois registros de 2025 são de *Branca de Neve*, com Lucca como Caçador, pela Academia Cristina Moreno no Teatro Frei Caneca. Os seis registros de 2026 são de *Don Quixote*, com Lucca como Espada, bailarino convidado do Studio Thais Magalhães.

Cada vídeo recebeu uma capa extraída do próprio arquivo, sem recortar o enquadramento. O player troca a capa junto com o trecho selecionado. Os vídeos originais permanecem intactos.

Sem JavaScript, o conteúdo, os links e os controles nativos dos vídeos continuam disponíveis. O Pix fica visível para cópia manual.

## Validar localmente

Na raiz do repositório:

```sh
python -m http.server 8766 --bind 127.0.0.1
node --check site-cinematografico/app.js
git diff --check
```

Abra `http://127.0.0.1:8766/site-cinematografico/` e confira:

1. Menu e links diretos para `#movimento`, `#historia`, `#apoie` e `#filme-na-rolagem`, incluindo voltar/avançar do navegador.
2. As oito cenas, os limites dos botões anterior/próxima e a seleção do capítulo atual.
3. Enquadramento completo e reprodução individual na galeria, com pausas ao sair da área visível.
4. Layouts de computador e celular, menu acessível por teclado, Escape e ausência de rolagem horizontal.
5. “Reduzir efeitos”, pausa da abertura e mensagens de erro/repetição ao falhar uma mídia.

## Publicação

O Vercel conectado à branch `main` serve os arquivos estáticos. Uma branch de alteração permite revisar a versão antes de integrar em `main`. O portfólio usa os mesmos estilos de base, com ajustes em `/portfolio.css`, e incorpora os créditos confirmados e a campanha oficial da Vakinha. Os arquivos MP4 não foram alterados.
