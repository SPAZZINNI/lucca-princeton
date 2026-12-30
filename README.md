# Lucca — Rumo a Princeton 2027

Portfólio artístico permanente de Lucca Ferreira Cardoso e, em destaque para 2027, a campanha de apoio ao intensivo de verão da Princeton Ballet School.

## Publicação no Vercel
Importe este repositório pelo painel Vercel, selecione **Other** como framework, mantenha a raiz do projeto e clique em Deploy. O arquivo `index.html` é a página inicial. Não é necessário executar build.

## Organização do site — dezembro de 2026

- `/`: **portfólio principal e ponto permanente de entrada**. Apresenta Lucca, histórico de formação, notícias/atualizações, projeto em destaque e central de apoio. A campanha de Princeton é um capítulo de 2027, não a identidade permanente do domínio.
- `/site-cinematografico/`: **filme e apresentações reais**, player com oito capítulos selecionáveis, rolagem livre e galeria do acervo familiar. Os vídeos preservam o enquadramento original, com navegação acessível em computador e celular. Os links de saída orientam para a trajetória e campanha na página principal.
- Navegação compartilhada: **Sobre · Trajetória · Novidades · Filme · Apoiar**, com retornos diretos aos trechos relevantes e sem duplicar a cronologia inteira em ambas as páginas.
- Todos os vídeos exibidos na narrativa cinematográfica são apresentações de palco. A gravação da valsa foi retirada da experiência publicada, mas os originais permanecem arquivados no repositório.
- A página de apoio informa que a bolsa cobre o curso, não as despesas da viagem. O Pix precisa ser conferido pelo doador no app bancário. Não há confirmação automática de pagamentos.

### Evolução ao longo da carreira

A arquitetura editorial está preparada para adicionar novas temporadas e notícias. A próxima evolução técnica planejada é administrar repertório, agenda, imagens, vídeos e novidades em um único CMS/banco de dados, mantendo a campanha de 2027 como conteúdo datado. **Esses recursos ainda não estão implementados.**

## Trajetória interativa

A seção `#trajetoria` permite escolher um ano e abrir os registros daquele período. Os links `#trajetoria-2025`, `#trajetoria-2026` e os demais anos preservam a seleção ao atualizar a página e ao usar voltar/avançar. O seletor acompanha a leitura dentro da seção. Sem JavaScript, todos os períodos permanecem acessíveis.

O conteúdo fica em `index.html`; o comportamento está em `trajectory.js` e os estilos em `portfolio.css`. Para adicionar um período, inclua um link no seletor e uma seção `.trajectory-year` com ID correspondente. Eventos também podem receber um ID para acesso direto.

Registros confirmados nesta atualização: dança contemporânea pela EDASP na Virada Cultural de São Paulo, em **24 de maio de 2025**, e participação nas **Seguidillas de Don Quixote**, pela EDASP no Theatro Municipal de São Paulo, em **29 de setembro de 2026**. Essa montagem é separada da participação como Espada pelo Studio Thais Magalhães.

Os registros da Virada Cultural e das Seguidillas têm players nativos no próprio ano, com cópias otimizadas na hospedagem do site. As páginas não dependem dos álbuns compartilhados do Google Fotos para a reprodução.

## Estado atual
As duas páginas públicas estão integradas em uma jornada: o portfólio reúne informações e a campanha, enquanto a experiência cinematográfica apresenta os vídeos reais e conduz ao portfólio. O acervo de vídeos ainda é atualizado via código do repositório, sem painel editorial.

O portal completo desenvolvido anteriormente (v9) continua disponível no pacote de projeto da conversa. A migração integral da versão v9, com upload autenticado, banco de dados, acompanhamento efetivo de doações, vídeo e newsletter, **ainda não foi realizada neste repositório**.

**Não está implementado:** confirmação automática de Pix, cadastro persistente, disparo de e-mail/WhatsApp, painel de notícias funcional, armazenamento de vídeos, integração real com o Vakinha, atualização do saldo em tempo real.

O portfólio não exibe saldo arrecadado nem progresso fictício. A meta de R$ 55.000 foi consultada na campanha oficial da Vakinha (ID 6567121); o visitante acompanha a arrecadação atualizada pela própria plataforma. Não há sincronização automática de valores com a Vakinha.

## Próximos passos
- Supabase Auth + Storage + PostgreSQL para painel, fotos, vídeos e notícias.
- Provedor de e-mail com inscrição confirmada, descadastro e consentimento.
- Integração com provedor de pagamentos e webhook com validação de autenticidade.
- Cadastro da URL oficial do Vakinha e prevenção de dupla contagem.
- Fotos originais autorizadas e vídeos revisados antes da publicação.

## Privacidade
Não inclua documentos pessoais, credenciais, senhas ou chaves privadas no repositório. O projeto não deve receber dados sensíveis de doadores sem base legal e controles apropriados.

### Acervo de 2018
Estreia em La Fille mal gardée, Academia Cristina Moreno, Teatro Frei Caneca, em 09/12/2018. O período inclui oito fotos únicas e dois vídeos integrais com áudio original, otimizados para reprodução web. Os arquivos fornecidos permanecem preservados fora do repositório. A data da estreia foi reconfirmada pela família como 09/12/2018. As legendas dos registros usam apenas o ano.

### Acervo de 2021
Cinema, Academia Cristina Moreno, em 12/12/2021. Participação de Lucca em balé e sapateado, conforme informado pela família. Dois vídeos completos, em ordem dos horários dos arquivos fornecidos, com áudio AAC preservado sem recodificação. As legendas não associam uma modalidade específica a cada vídeo. O local não foi informado.

### Acervo de 2022
Cinema, em 12/11/2022, Teatro J. Safra, Academia Cristina Moreno. Piratas do Caribe no balé (Lucca usa a única bandana preta, conforme identificação fornecida pela família) e Minions no sapateado. Os vídeos fornecidos foram associados pelas cenas: VID_20221112_195216.mp4 a Piratas do Caribe e VID_20221112_193350.mp4 a Minions. Uma foto de Minions acompanha os registros. A entrada genérica anterior de 2022 foi substituída pelos dados confirmados pela família.

### Registro de 2023
Isso é Brasil, em 16/12/2023, no Teatro Frei Caneca, pela Academia Cristina Moreno. O espetáculo contou com orquestra ao vivo, conforme relato da família. Os registros VID_20231216_183034.mp4 e VID_20231216_195510.mp4 aparecem em players nativos, em ordem dos horários dos arquivos, com cópias otimizadas na hospedagem do site. Os originais permanecem preservados.

### Reprodução dentro da trajetória
Todos os registros disponíveis de 2018 a 2026 têm players nativos dentro do respectivo ano, sem links externos como interface principal. Isso inclui os dois registros de Isso é Brasil (2023), a Virada Cultural (2025), as Seguidillas da EDASP (2026), os dois trechos de Branca de Neve (2025) e os seis de Don Quixote como Espada (2026). Os arquivos já existentes são reutilizados, sem duplicar mídia. Os quatro novos arquivos são cópias otimizadas dos originais autorizados, com áudio preservado e sem cortes. Princeton 2027 permanece como projeto futuro.

### Acervo de 2024
- 05/12/2024: O Quebra-Nozes, no Theatro Municipal de São Paulo, pela Escola de Dança de São Paulo (EDASP), da Fundação Theatro Municipal.
- 14/12/2024: Don Quixote, no Teatro Frei Caneca, pela Academia Cristina Moreno.
Os dois registros têm players nativos na trajetória, sem links externos. A foto fornecida é apresentada como registro da montagem em dezembro de 2024; a data da apresentação permanece 05/12/2024 conforme informada pela família, sem usar a data do nome da foto como data de apresentação. Papéis específicos não foram informados. Originais preservados; as cópias web mantêm o áudio e a duração completa.


### Registros complementares fornecidos por WhatsApp
Onze vídeos autorizados pela família, publicados nos anos confirmados: V10 em 2019; V02 em 2024; V01 e V11 em 2025; V03, V04, V05, V06, V08, V12 e V13 em 2026. V07 e V09 foram excluídos da seleção. As datas de transferência do WhatsApp não são datas de apresentação; dia, mês, escola e teatro só aparecem quando confirmados. Os registros têm controles nativos e áudio das gravações fornecidas; a edição de V11 está descrita abaixo. V02 e V08 tiveram a orientação corrigida. Os originais permanecem preservados fora do repositório.


### Edição de V11 — contemporâneo de 2025
A primeira edição, substituída pela seleção abaixo, começava em 05:00 do registro original e mantinha todo o restante, incluindo o solo indicado. Essa primeira edição não aplicava reenquadramento ou cortes adicionais. O original fornecido permanece preservado fora do repositório; a versão integral anterior permanece no histórico Git.


### V11 — destaques com enquadramento próximo
A edição anterior de 48 segundos, substituída pela versão de dois minutos descrita abaixo, reunia os intervalos 07:57–08:21 e 08:47–09:11 do original, em ordem cronológica. Os enquadramentos usam keyframes manuais por roupa, posição no palco e poses das referências fornecidas, com aproximações suaves no trecho à frente e planos mais abertos nos saltos e inversões. Não há reconhecimento facial nem alteração de velocidade. O áudio vem exclusivamente dos mesmos intervalos da apresentação, com fades curtos nos cortes. A capa já publicada foi mantida; as capturas de referência não foram publicadas. A duração e a decodificação completa de áudio e vídeo foram verificadas.


### V11 — versão contínua de dois minutos
A pedido da família, a edição atual mantém os 120 segundos contínuos de 07:24 a 09:24 do original, incluindo a entrada, as sequências à frente e o retorno ao conjunto. Não há cortes internos, alteração de velocidade ou interrupção do solo. As aproximações anteriores foram mantidas nas mesmas posições da gravação, com transições suaves para planos mais abertos nos saltos e nas inversões. O áudio é contínuo do mesmo intervalo da apresentação, com pequenos fades apenas nas extremidades. A capa já publicada permanece, e as capturas de referência continuam fora do repositório.


### Prévia artística unificada — aguardando avaliação
Alterações apenas locais, sem publicação no Vercel: abertura cinematográfica Lucca em Movimento na entrada; navegação, tipografia, cores e rodapé compartilhados; vídeos em composição editorial e fotografias com ampliação em galeria; V11 de dois minutos incluído na entrada, na trajetória de 2025 e na seleção de apresentações. Termos visíveis padronizados para Ballet e Ballet contemporâneo. A denominação da escola segue o texto solicitado pela família: Escola de Dança de São Paulo, vinculada à Fundação Teatro de São Paulo. A nova capa do contemporâneo é um quadro do próprio vídeo autorizado, não uma das capturas de referência. A publicação depende da avaliação desta prévia pelo usuário.


### Recuperação de áudio e transições — prévia local
Os oito registros de apresentação anteriormente sem faixa sonora receberam o áudio dos originais fornecidos: VID_20251221_155917 e os quatro registros de 29/11/2026. O alinhamento usa correspondências de quadros e posições temporais; os vídeos individuais mantêm a imagem, a velocidade e a duração. O filme em Em cena tem aproximadamente 3min14s, começa antes do giro da banderola e usa sobreposições de 0,25 segundo em imagem e som entre os cortes. Não foi acrescentada música externa. O vídeo decorativo de fundo permanece silenciado, inclusive quando compartilha um arquivo com a galeria. Os originais da família permanecem intactos. Validações locais de faixas sonoras, níveis, decodificação e links foram executadas; não houve publicação no Vercel.


### Em cena — movimentos completos
A edição atual substitui a montagem fragmentada por três blocos contínuos, sem cortes internos: VID_20261129_153845 de 00:00 ao fim (cerca de 1min11s), VID_20261129_154541 de 01:01 a 02:38 e VID_20251221_155917 de 00:27 a 01:42. O primeiro bloco preserva integralmente a sequência da banderola, os giros e a finalização. Os demais blocos mantêm a preparação, as sequências solo e as saídas, priorizando Lucca. Apenas duas transições de imagem e áudio de 0,25 segundo unem os blocos; não há alteração de velocidade ou aproximação digital. O áudio vem do mesmo intervalo de cada original, com ajustes de nível. A duração passa para aproximadamente 4min02s. A abertura decorativa permanece silenciada e a alteração continua apenas na prévia local.


### Em cena — fusão das edições
A edição atual preserva o início integral da banderola e reúne sete passagens dos cinco originais. Branca de Neve permanece no meio, em duas sequências; Don Quixote inclui solo, giros, trabalho em dupla e elenco. Os intervalos são: VID_20261129_153845 00:00–01:10.899; VID_20261129_154541 01:01–01:38.500 e 01:58–02:11.500; VID_20251221_155917 00:27–00:49.700 e 01:05–01:42; VID_20261129_154853 00:38–01:14; VID_20261129_155511 00:05–00:29. Os cortes privilegiam preparações e finalizações das frases escolhidas, sem alteração de velocidade. Seis transições de 0,25 segundo em imagem e som unem os trechos; a duração fica aproximadamente em quatro minutos. Apenas prévia local.


### Correção de identificação — Um mergulho no Oceano
A família corrigiu o ano do registro V11 (camisa branca e calça azul) para 2026 e informou o título Um mergulho no Oceano. O evento foi transferido da trajetória de 2025 para 2026, e os destaques e a galeria foram atualizados. O vídeo de dois minutos e sua capa estão na pasta de 2026, com nomes correspondentes ao espetáculo. A antiga âncora foi preservada como compatibilidade dentro do evento de 2026. As demais apresentações de Ballet contemporâneo não foram reclassificadas.


### Área de novidades restaurada na prévia
A seção #noticias voltou à página principal, com acesso pelo menu e pelo rodapé das duas páginas. O formulário #cadastro apresenta nome, e-mail, WhatsApp opcional e interesse em receber atualizações, mantendo a identidade artística do site. Os campos e o envio estão desativados enquanto a família informa os canais e o destino da lista. Não há armazenamento local de contatos, coleta por parâmetros de URL ou confirmação fictícia de inscrição. A integração com um serviço de recebimento/envio permanece pendente; não houve publicação no Vercel.


### Integração de novidades com Brevo — aguardando ativação da conta
A seção de cadastro agora usa /api/subscribe (Vercel Function), com confirmação por e-mail e escolha independente de e-mail e WhatsApp. O formulário consulta a disponibilidade e só é habilitado após configurar as variáveis do servidor; WhatsApp exige também a autorização específica do canal. O backend valida os campos e origem, guarda a escolha dos canais como atributos na Brevo e nunca retorna uma confirmação de inscrição concluída antes do DOI. Os oito vídeos e a montagem não foram alterados. Instruções em [docs/ativar-novidades.md](docs/ativar-novidades.md). Use `npm run dev` para testar a API local; o servidor Python antigo serve somente os arquivos estáticos. Os testes da integração usam dados fictícios e respostas simuladas; entrega real, conta, remetente e WhatsApp Business ainda precisam de ativação pela família. Nenhum serviço pago ou alteração no Vercel foi realizado. As notas históricas acima sobre ausência de cadastro são anteriores a esta integração.
