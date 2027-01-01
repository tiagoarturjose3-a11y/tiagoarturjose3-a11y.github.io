# TA Global Digital — ativar pedidos de orçamento sem custo

A integração usa Google Apps Script + Google Sheets. O código não requer plano pago nem alterações nos projetos Supabase existentes.

## Resultado
- Cada pedido enviado pelo site é guardado numa folha privada do Google Sheets.
- A folha **Pedidos** é a área administrativa inicial: pode filtrar por data, serviço e estado, e atualizar a coluna Estado (Novo, Em contacto, Concluído).
- Uma notificação é enviada para **tiagoarturjose3@gmail.com**.
- A folha deve permanecer privada e acessível apenas à conta administradora.

## Configuração (uma vez)
1. Entre em https://sheets.google.com com a conta que vai administrar a agência.
2. Crie uma folha chamada **TA Global Digital — Pedidos**.
3. Na URL da folha, copie o ID entre `/d/` e `/edit`.
4. Abra https://script.google.com e crie um **Novo projeto**.
5. Abra o ficheiro `Code.gs` desta pasta e copie todo o código para o editor Apps Script.
6. Na constante `SPREADSHEET_ID`, substitua `COLOQUE_AQUI_O_ID_DA_GOOGLE_SHEET` pelo ID da folha criada.
7. Guarde. Vá a **Implementar → Nova implementação** e escolha **Aplicação Web**.
8. Configure **Executar como: Eu** e **Quem tem acesso: Qualquer pessoa**. O endpoint precisa aceitar envios do público; os dados continuam guardados numa folha privada.
9. Clique em **Implementar**, autorize as permissões da Google e copie o URL terminado em `/exec`.
10. Guarde esse URL. Ainda será necessário ligá-lo ao formulário do website.

## Segurança e limites
- Não partilhe a folha Google Sheets com visitantes.
- O endpoint de envio é público. O código valida campos, limita comprimentos, usa um campo-armadilha anti-spam e protege contra fórmulas inseridas em células; isto reduz abuso, mas não elimina todo o spam.
- O painel administrativo inicial é a folha privada, não um painel web separado.
- As quotas gratuitas do Apps Script podem limitar o volume de execuções e notificações. Consulte as quotas oficiais: https://developers.google.com/apps-script/guides/services/quotas
- A publicação como aplicação Web e as permissões estão documentadas pela Google: https://developers.google.com/apps-script/guides/web

## Próximo passo
Depois de publicar, envie o URL `/exec` para que possa ser ligado ao formulário do site. Não use o URL de teste terminado em `/dev`.
