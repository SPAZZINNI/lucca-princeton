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
