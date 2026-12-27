# Lucca — Rumo a Princeton 2027

Site público da campanha artística de Lucca Ferreira Cardoso.

## Publicação no Vercel
Importe este repositório pelo painel Vercel, selecione **Other** como framework, mantenha a raiz do projeto e clique em Deploy. O arquivo `index.html` é a página inicial. Não é necessário executar build.

## Estado atual
Esta é uma **versão pública inicial e independente** para viabilizar o primeiro deploy. Inclui história, trajetória, chamada de doações por Pix, meta em US$ com referência em reais, galeria ainda sem mídia publicada e compartilhamento semiautomático.

O portal completo desenvolvido anteriormente (v9) continua disponível no pacote de projeto da conversa. A migração integral da versão v9, com upload autenticado, banco de dados, acompanhamento efetivo de doações, vídeo e newsletter, **ainda não foi realizada neste repositório**.

**Não está implementado:** confirmação automática de Pix, cadastro persistente, disparo de e-mail/WhatsApp, painel de notícias funcional, armazenamento de vídeos, integração real com o Vakinha, atualização do saldo em tempo real.

Os dados de progresso são ilustrativos e não devem ser apresentados como saldo bancário real.

## Próximos passos
- Supabase Auth + Storage + PostgreSQL para painel, fotos, vídeos e notícias.
- Provedor de e-mail com inscrição confirmada, descadastro e consentimento.
- Integração com provedor de pagamentos e webhook com validação de autenticidade.
- Cadastro da URL oficial do Vakinha e prevenção de dupla contagem.
- Fotos originais autorizadas e vídeos revisados antes da publicação.

## Privacidade
Não inclua documentos pessoais, credenciais, senhas ou chaves privadas no repositório. O projeto não deve receber dados sensíveis de doadores sem base legal e controles apropriados.
