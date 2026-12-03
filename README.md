# Pokédex de Estudo — prova final / FATEC Mogi das Cruzes

Projeto com **seis telas**, API pública **PokéAPI**, imagens remotas, consulta de vantagens de tipos, detalhes e golpes, filtros por geração e ID, ordenação, cache offline e favoritos persistidos com **Capacitor Preferences**.

## 1. Iniciar no navegador
Requisitos: Node.js e npm instalados.

```sh
npm install
npm run dev
```

Abrir o endereço indicado pelo terminal (`http://localhost:5173`). Para testes:

```sh
npm test
npm run build
npm run preview
```

## 2. Android via Capacitor
Requer Android Studio, Android SDK e emulador ou aparelho.

```sh
npm install
npm run build
npx cap add android        # apenas na primeira configuração
npx cap sync android
npx cap open android
```

No Android Studio, executar o app no emulador/aparelho. Após modificações, repetir `npm run build && npx cap sync android`.


## 3. Como utilizar
- Início: pesquisar por nome (`bulbasaur`), ID (`1`) ou selecionar um tipo (`fire`/`fogo`). Também há **Carregar lista de Pokémon** com menu suspenso, filtro por geração e ordem por ID ou nome.
- Resultados: card do Pokémon pesquisado (imagem e detalhe), fatores de efetividade, recomendações **de todas as gerações da PokéAPI**, separadas em seções, com filtros por geração, intervalo de IDs e ordenação por número, nome ou vantagem. Cada geração exibe inicialmente 12 cards e tem botão para mostrar os seguintes, sem limitar a listagem total.
- Detalhe: abrir `#/detalhe/6`, ver arte, tipos reais, atributos, filtrar golpes e clicar para consultar seus dados.
- Favoritos: armazenados com Preferences; funcionam offline sem autorização especial do sistema.
- Sobre: API, documentação e última atualização.
- Rota inválida: exibe 404 e retorno ao início.

## 4. Arquitetura e regras
- `src/index.html` contém **uma página** (`#app`) e o menu.
- `src/js/main.js` usa `hashchange` e `find()` na lista única `rotas/rotas.js`.
- `src/js/navbar/navbar.js` constrói o menu a partir dessa lista.
- `src/js/servicos/api.js` é o **único** arquivo que chama `fetch`, com async/await/try/catch, timeout, endpoint público e normalizadores.
- `src/js/servicos/cache.js` salva as respostas de cada busca em localStorage, com horário. Na desconexão, o serviço recupera dados anteriormente consultados.
- `src/js/servicos/favoritos.js` usa `@capacitor/preferences` para a função nativa exigida.
- Cada tela tem `.js` e `.css`. Flexbox, tokens CSS, sem CSS Grid ou frameworks JS/CSS, responsivo a 360px.

## 5. Limitações importantes
- **Vantagem de tipo não significa vitória garantida.** Algoritmo computa danos 2×, 4×, 0.5× e imunidades segundo os tipos da PokéAPI. Não modela nível, habilidades, clima e demais regras do jogo.
- O catálogo de espécies é obtido dinamicamente de `generation/` e `generation/{id}`; portanto os filtros contemplam todas as gerações presentes na API. Variedades com identificadores separados e não presentes no catálogo de espécies canônicas ficam fora da lista.
- Os resultados são classificados pela **geração de estreia da espécie**. A vantagem é calculada para um tipo ofensivo do candidato, não implica que ele conheça um golpe desse tipo nem garante vitória. O card mostra o tipo ofensivo encontrado; a tipagem completa está na página de detalhe.
- O carregamento inicial do catálogo e das recomendações pode ser mais demorado, por envolver múltiplos endpoints. O botão **Mostrar mais** limita apenas os cards exibidos por vez, não os resultados disponíveis.
- No modo offline, **a mesma consulta precisa ter sido feita antes online** para os endpoints estarem em cache. A arte pode não ser exibida sem internet se o navegador ainda não a tiver armazenado, pois as imagens são externas.
- A rota de detalhes depende de o Pokémon ter sido consultado anteriormente, ou de conexão com a API.
- Alguns Pokémon têm centenas de golpes; por desempenho a interface lista até 30 correspondências do filtro e consulta um golpe por clique.
- `Preferences` não necessita permissão de acesso explícita. Se o usuário apagar os dados do app, os favoritos desaparecem.

## 6. Ajustes desta versão (02/12/2026)
- Retirados os limites `id <= 151`, três tipos ofensivos e seis sugestões.
- Adicionado catálogo por geração usando os recursos oficiais da PokéAPI.
- Card do adversário pesquisado, com imagem, tipo e navegação a detalhes.
- Filtros por geração, ID mínimo/máximo, ordem alfabética e opções de ordenação.
- Dropdown de seleção de espécie na tela inicial, com filtros.
- Testes automatizados para geração, classificação, filtros e lista superior a seis resultados.


Fonte da API: https://pokeapi.co/docs/v2
Fonte do plugin: https://capacitorjs.com/docs/apis/preferences
