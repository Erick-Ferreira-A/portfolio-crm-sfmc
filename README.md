# Portfólio Profissional — CRM & Salesforce Marketing Cloud

Portfólio estático de **Erick Ferreira Aleixo**, reunindo quatro cases documentados de operação CRM, dados, SQL, automação, operação multicanal, observabilidade e mensuração no Salesforce Marketing Cloud (SFMC).

- **Link público (GitHub Pages):** https://erick-ferreira-a.github.io/portfolio-crm-sfmc/

> **Nota de privacidade:** nomes reais de clientes, Business Units, pessoas, domínios, IDs técnicos e ativos proprietários foram omitidos ou substituídos por identificadores genéricos. Os exemplos de SQL são trechos sanitizados e as evidências visuais correspondem a recortes limpos sem dados pessoais ou institucionais.

## Estrutura do projeto

```text
portfolio-crm-sfmc/
├── index.html                           # Página inicial: perfil, 4 cases, matriz de competências e stack
├── cases/
│   ├── 01-warmup-report.html            # Case 1: Report automatizado de warm-up por provedor (multi-BU)
│   ├── 02-faixas-engajamento.html       # Case 2: Faixas de engajamento multicanal (22 filhas + BU central)
│   ├── 03-monitor-optin-whatsapp.html   # Case 3: Monitor de HTTP 400 na Custom Opt-in de WhatsApp (8 BUs)
│   └── 04-grupo-controle-convite.html   # Case 4: Mensuração diária de grupo controle (12 BUs)
├── assets/
│   ├── css/
│   │   ├── tokens.css                   # Paleta Cloud Editorial + Dark Tech e tipografia
│   │   ├── base.css                     # Reset, grid responsivo e acessibilidade
│   │   └── components.css               # Hero, cards, fluxogramas responsivos, SQL, tabelas e lightbox
│   ├── js/
│   │   └── main.js                      # Tema claro/escuro, menu mobile, lightbox, copiar SQL e filtros
│   └── img/                             # Quatro evidências visuais sanitizadas
└── .nojekyll                            # Publicação estática direta no GitHub Pages
```

## Prévia local

```powershell
python -m http.server 8080
```

Depois, abra `http://localhost:8080` no navegador.
