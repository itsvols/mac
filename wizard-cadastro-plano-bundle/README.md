# Wizard — Cadastro de Plano com Bundle

Implementação funcional do wireframe `Wizard Cadastro Plano Bundle.dc.html` (Claude Design),
usando os tokens do design system ExitLag Backoffice. HTML/CSS/JS puro, sem build step.

## Rodar localmente

Os fontes locais (`assets/fonts/*.ttf`) são carregados via `@font-face`, que alguns
navegadores bloqueiam sob `file://`. Sirva a pasta com qualquer servidor estático:

```bash
cd wizard-cadastro-plano-bundle
python3 -m http.server 8080
# abra http://localhost:8080
```

## O que foi implementado

O wireframe original mostrava as 6 telas lado a lado, estáticas, apenas para revisão visual.
Aqui elas viram um wizard real, uma etapa por vez:

1. **Criar produto** — duplicar produto existente (aplica preços/upgrades de um preset),
   tier, nome, grupo, URL gerada a partir do nome, preços por moeda (USD sempre obrigatório)
   e upgrades removíveis/adicionáveis.
2. **Bundle & campanha** — campos somente-leitura herdados da Etapa 1, switches de Bundle
   e Campaign Module.
3. **Selecionar plano na pricing** — campanha (nome/país/data), link dedicado gerado a
   partir do nome da campanha, busca e filtro por tier num catálogo mock de planos.
4. **Conteúdo e tradução** — abas PT-BR/ES/EN, "aplicar a todos os idiomas" propaga
   título/slug/banner/termos da aba PT-BR para as demais, editores com toolbar básica.
5. **Validação inline** — os erros são calculados a partir do estado real (preço USD
   ausente ⇒ "Tier não encontrado"; tradução vazia ⇒ aviso por idioma), não são fixos.
6. **Preview & publicar** — pré-visualização por país/idioma/moeda, alternância
   desktop/mobile, publicação bloqueada enquanto houver pendências.

A barra lateral "Resumo do plano" e o stepper refletem o estado central da aplicação
(`js/app.js`) em tempo real — nada é redigitado entre etapas. O progresso é salvo em
`localStorage` (botão "Reiniciar wizard" no topo limpa tudo).

## Estrutura

```
index.html            shell da aplicação + markup das 6 etapas
css/app.css            componentes (botões, badges, switch, cards, stepper, etc.)
css/tokens/            tokens do design system ExitLag (copiados do handoff)
assets/fonts/          Inter (variable, normal + italic)
js/app.js              estado central, validação e renderização
```
