# Política de segurança

## Reportar uma vulnerabilidade

- **Vulnerabilidades sensíveis** (exposição de dados, execução de código, contorno de permissões): use o **Private vulnerability reporting** do GitHub — aba **Security → Report a vulnerability**. Não abra issue pública.
- **Dúvidas e perguntas não sensíveis**: abra uma [issue](https://github.com/SrPivete/nutriflow/issues) normal.

## Escopo

O NutriFlow roda 100% no navegador, sem backend e sem telemetria: os dados ficam no `localStorage` do dispositivo. Vulnerabilidades relevantes envolvem o app entregue neste repositório (HTML/JS/service worker) e o tratamento dos dados locais.

## Releases

- Releases publicam **SHA256SUMS** com os hashes dos artefatos.
- Artefatos têm **attestations** do GitHub Actions (provenance de build verificável com `gh attestation verify`).
