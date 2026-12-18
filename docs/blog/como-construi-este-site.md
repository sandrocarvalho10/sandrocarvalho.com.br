---
title: Como eu construí este site (e o blog que você está lendo)
slug: como-construi-este-site
excerpt: "Os bastidores do sandrocarvalho.com.br: por que fiz do zero, como pensei o visual, o que fiz para ele ficar leve e como ele vai para o ar."
---

# Como eu construí este site (e o blog que você está lendo)

Todo desenvolvedor uma hora pensa em montar o próprio site. Eu adiei isso por muito tempo, até que em julho de 2025 abri um projeto novo e fiz o primeiro commit. Este é o primeiro post do blog, e nada mais justo do que começar contando como ele foi feito.

## Por que não usar um template

Eu poderia ter pegado um tema pronto e trocado os textos. Seria mais rápido. Mas um portfólio também mostra como você trabalha, e eu queria um lugar meu para testar ideias, errar e melhorar com calma. Então fiz do zero, aos poucos, um pull request de cada vez. Foram mais de cem commits até chegar no que você está vendo agora, e ele continua mudando.

## As ferramentas

O site é feito em Next.js com React e TypeScript. Escolhi o Next porque ele me deixa entregar a maior parte da página já pronta do servidor, e só mandar JavaScript para o navegador quando realmente precisa: no menu, nas animações e no fundo animado.

Para o visual uso Tailwind CSS. As animações são feitas com GSAP, e aquele fundo de pontinhos que se ligam e fogem do mouse é desenhado com Pixi.js, uma biblioteca de gráficos que usa a placa de vídeo.

O conteúdo, incluindo este texto, fica num CMS chamado Payload. Falo mais dele lá embaixo.

## Como pensei o visual

Queria algo escuro, limpo e que não parecesse mais um portfólio igual aos outros. Acabei chegando num layout em blocos, tipo uma marmita japonesa (o famoso "bento grid"): cada linha tem dois cards lado a lado, e o fundo quase preto deixa a cor por conta deles.

Separei os cards por "temperatura". Os escuros e neutros são para falar de mim e do que eu sei fazer. Os quentes, em laranja e dourado, são os mais pessoais: meu avatar e o convite para conversar. Os frios, em azul, são os profissionais: onde trabalho e o que já construí.

O detalhe de que eu mais gosto é o formato dos cards. Cada um tem alguns cantos bem arredondados e um canto quase reto, que aponta para o meio da página. O resultado é que os cards vizinhos parecem peças que se encaixam, quase como folhas.

Para o texto usei uma fonte só, a Archivo, em pesos finos e tamanhos grandes. Em vez de colorir palavras, destaco o que importa deixando mais forte ou mais claro.

## Animação sem deixar o site lento

Eu queria movimento, mas sem aquele site que demora para abrir. Então segui algumas regras.

O que aparece logo de cara não espera nenhum script carregar: os primeiros cards surgem com uma animação simples feita só com CSS. Os outros vão aparecendo conforme você rola a página.

O fundo de partículas é a última coisa a carregar, só quando o navegador já está tranquilo. Ele para quando você troca de aba e fica parado para quem pediu ao sistema para reduzir animações.

O meu retrato feito de letras e símbolos (o retrato ASCII) tem mais de cinco mil caracteres. Em vez de colocar cada um como um elemento na página, desenho tudo de uma vez numa única área de desenho. Quando você passa o mouse, ele se desfaz em poeira e revela as tecnologias que uso. Parado, não gasta nada.

Também cuidei das imagens: todas passam por uma otimização automática e são entregues nos formatos mais leves que o seu navegador aceita. Só na página inicial, o peso das imagens caiu de 8,2 MB para menos de 200 KB.

## Em três idiomas

O site existe em português, inglês e espanhol, e você troca pelo globo no topo da página sem sair da página em que está. Os textos de cada idioma ficam separados, e se eu esquecer de traduzir alguma coisa o projeto nem chega a ser gerado. Prefiro descobrir isso antes de ir para o ar do que depois.

## Um currículo que vira PDF

A página de currículo tem duas caras. Na tela, ela é animada, com linha do tempo e números que vão contando. Na hora de imprimir, ela vira uma versão sóbria, em uma coluna, no formato que os sistemas de recrutamento conseguem ler sem se confundir. O PDF que você baixa no site é essa segunda versão.

## Por que coloquei um CMS

No começo, todo o texto do site morava dentro do código. Para corrigir uma vírgula, eu precisava publicar uma versão nova. Funcionava, mas era chato, e um blog assim não ia para frente.

Hoje projetos, experiências, tecnologias e posts ficam no Payload, um painel onde eu escrevo e salvo. Tomei dois cuidados nessa mudança.

O primeiro é que o site não depende do painel para funcionar. Se ele cair, as páginas continuam no ar com o conteúdo padrão que ficou guardado no próprio site. Só o blog fica vazio nesse caso.

O segundo é a velocidade. As páginas são geradas antes e entregues prontas, o que deixa tudo rápido. Mas, quando eu salvo alguma coisa no painel, ele avisa o site, e a página é atualizada em cerca de um segundo. Posts novos entram sem eu precisar publicar o site de novo, e posso até deixar um texto agendado para aparecer sozinho numa data.

## Para ser encontrado

Cada página tem título, descrição e uma imagem de prévia própria. É ela que aparece quando alguém compartilha o link numa rede social. O site também diz aos buscadores quais páginas existem e o que é cada post, para eles entenderem melhor o conteúdo.

## Como ele vai para o ar

Eu trabalho sempre numa cópia separada do código, e quando algo fica pronto eu junto com a versão principal. Nesse momento entra a automação: o GitHub monta uma versão nova do site, empacota tudo num container e manda para o servidor, que troca a versão antiga pela nova sozinho. Eu não preciso entrar em lugar nenhum.

Também deixei um botão para republicar o site manualmente, para quando eu precisar reiniciar sem ter mudado nada no código. E os dois processos nunca rodam ao mesmo tempo: se um começar enquanto o outro ainda está trabalhando, ele espera a vez.

## E a segurança?

Mantenho o básico bem feito. Senhas e chaves nunca ficam no código. O site roda sem permissões de administrador no servidor. A comunicação entre o painel e o site é protegida. E, antes de cada publicação, verifico se alguma das bibliotecas que uso tem uma falha conhecida, e mantenho todas atualizadas.

## O que vem por aí

Um site pessoal nunca fica pronto de verdade. Ainda quero melhorar a acessibilidade das animações, deixar mais fácil voltar para uma versão anterior se algo der errado e, claro, escrever mais por aqui.

Se você quiser trocar uma ideia sobre qualquer coisa deste post, meus contatos estão na página inicial. Vai ser um prazer conversar. 👋
