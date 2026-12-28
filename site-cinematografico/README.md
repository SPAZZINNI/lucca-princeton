# Site cinematográfico do Lucca — versão 10

Página publicada em `/site-cinematografico/` com uma montagem audiovisual real e cortes otimizados das apresentações enviadas pela família.

## Conteúdos
- `media/filme-abertura.mp4` — montagem de aproximadamente 40 segundos, silenciosa, em reprodução automática e loop na abertura.
- `media/solo-2025.mp4` — Lucca identificado no figurino vermelho e preto.
- `media/valsa-2026.mp4` — Lucca de roupa preta e gravata vinho em valsa com bailarina.
- `media/palco-vermelho.mp4`, `media/solo-palco.mp4`, `media/cena-contemporanea.mp4`, `media/elenco.mp4` — cenas de novembro/2026; personagens ainda não confirmados.
- `media/poster-abertura.jpg` — capa de fallback.

Os MP4 foram reduzidos para 960×540 H.264 com `faststart`, sem trilha original, para priorizar a velocidade e evitar reutilização não autorizada de música.

## Limitações
O site é estático. Upload via painel administrativo, confirmação de doações, integração com Vakinha e disparo de notícias exigem backend e serviços de comunicação. Não usar links de mídia de terceiros para substituir os arquivos sem autorização.

Antes de divulgar amplamente, verifique as permissões de uso das imagens de outras pessoas que aparecem nos vídeos.

## Deploy
O Vercel conectado à branch `main` deve reconhecer o caminho automaticamente. Nenhum comando de build é necessário para esta página estática.
