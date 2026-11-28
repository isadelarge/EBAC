# Teste de usabilidade do app de divisão de despesas

A pasta tem duas páginas:

- **index.html**: o teste que os participantes abrem no celular.
- **painel.html**: onde você junta os resultados, vê o mapa de calor e baixa a planilha no formato do módulo.

## O que o teste mede

| Tipo de teste | Como aparece |
|---|---|
| Teste de 5 segundos | A tela inicial aparece por 5 segundos e depois a pessoa conta o que lembra. |
| Teste de tarefas | São 5 tarefas, as mesmas do seu mapeamento. O teste registra sucesso total, parcial ou não concluída, o tempo e os toques sem ação (erros). |
| Primeiro clique | Mostra se o primeiro toque de cada tarefa foi pelo caminho esperado. |
| Mapa de calor | Registra todos os toques por tela. No painel dá para filtrar por tarefa e por participante. |
| SEQ | Depois de cada tarefa a pessoa responde "quão fácil foi", de 1 a 7. |
| SUS | Questionário padrão de 10 frases no final. A nota vai de 0 a 100 e 68 é a média de mercado. |
| Perguntas abertas | No final: o que mais gostou e o que mais incomodou. |

## Objetivo, tarefas e critério de sucesso

**Objetivo:** descobrir se as pessoas conseguem registrar, acompanhar e acertar despesas compartilhadas sem ajuda e sem precisar cobrar ninguém diretamente.

| Tarefa | Cenário dado | Sucesso |
|---|---|---|
| T1 Registrar e dividir | Conta de luz de R$ 200 da república | Despesa de R$ 200 no grupo República, paga por você, R$ 50 para cada um |
| T2 Ver quem deve | Fechar o mês da república | Responder o valor certo que a Maria deve |
| T3 Pagar via Pix | Lembrete chega como notificação | Registrar o pagamento de R$ 80 para a Bia |
| T4 Criar grupo | Apê com a Luana, divisão 60% e 40% | Grupo com a Luana, proporcional, 60 e 40 |
| T5 Lembrete | O Lucas não pagou | Lembrar o Lucas ou ligar os lembretes automáticos |

A T3 também cobre a sua tarefa 5 do mapeamento ("receber um lembrete"), porque o teste começa com a notificação chegando.

## Como colocar online para mandar o link

Escolha uma das duas opções:

O código está em github.com/isadelarge/EBAC e já roda em `https://isadelarge.github.io/EBAC/`. Para usar o Vercel, importe o repositório, escolha o preset "Other" e deixe os campos de build vazios.

Para preencher o nome da pessoa automaticamente, acrescente `?p=Nome` no fim do link. Exemplo: `.../index.html?p=Joana`.

## Como os resultados chegam até você

Quando a pessoa termina o teste, as respostas vão sozinhas para o Firebase (Cloud Firestore), na coleção `respostas`. Se a internet falhar, aparece a opção de mandar o arquivo pelo WhatsApp, baixar o arquivo ou copiar um código.

Para ver os resultados, abra o `painel.html` e toque em **Entrar com Google e buscar respostas**. Só a conta liberada nas regras do banco consegue ler. Arquivos e códigos recebidos pelo WhatsApp também podem ser carregados no painel.

### Configuração do Firebase (uma vez só)

1. Em **Authentication > Método de login**, ative o **Google**.
2. Em **Authentication > Configurações > Domínios autorizados**, adicione `isadelarge.github.io` e o domínio do Vercel, por exemplo `seu-projeto.vercel.app`.
3. Em **Firestore Database > Regras**, cole as regras abaixo, troque `SEU_EMAIL@gmail.com` pelo e-mail da conta Google que vai abrir o painel e clique em **Publicar**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /respostas/{id} {
      allow create: if request.resource.data.keys().hasOnly(['nome', 'susScore', 'criadoEm', 'dados'])
                    && request.resource.data.dados is string
                    && request.resource.data.dados.size() < 500000;
      allow read, delete: if request.auth != null
                    && request.auth.token.email == 'SEU_EMAIL@gmail.com';
      allow update: if false;
    }
  }
}
```

Com isso, qualquer pessoa consegue enviar respostas, mas ninguém consegue ler, alterar ou apagar, a não ser você.

## Dicas do módulo para rodar

- Rode um teste piloto com alguém conhecido antes.
- Se possível, faça pelo menos 1 teste moderado, com você observando e outra pessoa conduzindo. Quem desenhou o app não deve moderar. Os outros testes podem ser pelo link.
- Recrute pessoas parecidas com cada persona: alguém que divide com parceiro(a), alguém de república e um casal que divide proporcional à renda.

## Para testar no computador

No Windows, abra um terminal nesta pasta e rode `npx http-server -p 5173`. Depois acesse `http://localhost:5173`. Se abrir o arquivo direto com dois cliques, o teste funciona, mas algumas funções de copiar e compartilhar podem não funcionar.
