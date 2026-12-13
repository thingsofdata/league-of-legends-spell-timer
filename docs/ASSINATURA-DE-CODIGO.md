# Assinatura de código (Windows)

Sem assinatura, o Windows (SmartScreen / Smart App Control) avisa ou bloqueia o `Spell Timer.exe`. Para assinar é preciso um certificado emitido para você por uma autoridade certificadora. Isso não dá para gerar no repositório: depende de cadastro e validação de identidade.

## O que o repositório já faz

O workflow `release` assina sozinho quando encontra a configuração abaixo em **Settings → Secrets and variables → Actions**. Sem nada configurado, o zip sai sem assinatura, como antes, e o log mostra um aviso.

O passo "Check code signature" mostra se o `.exe` saiu assinado. Crie a variável `REQUIRE_CODE_SIGNING` = `true` para o release falhar quando não estiver assinado.

### Opção A: Azure Artifact Signing (antigo Trusted Signing)

| Tipo | Nome | Valor |
| --- | --- | --- |
| Secret | `AZURE_TENANT_ID` | ID do tenant do Entra ID |
| Secret | `AZURE_CLIENT_ID` | Client ID do app registration com papel "Artifact Signing Certificate Profile Signer" |
| Secret | `AZURE_CLIENT_SECRET` | Valor do client secret |
| Variable | `AZURE_SIGN_ENDPOINT` | Endpoint da região da conta (ex.: `https://eus.codesigning.azure.net`) |
| Variable | `AZURE_SIGN_ACCOUNT` | Nome da conta de assinatura |
| Variable | `AZURE_SIGN_PROFILE` | Nome do certificate profile |
| Variable | `AZURE_SIGN_PUBLISHER` | Nome que aparece como publicador (o mesmo do certificado) |

Atenção: até a última informação pública (2026), a Microsoft só aceita cadastro de pessoas e empresas de poucos países (EUA e Canadá, e empresas de alguns outros). O Brasil não está na lista.

### Opção B: certificado em arquivo `.pfx`

| Tipo | Nome | Valor |
| --- | --- | --- |
| Secret | `WIN_CSC_LINK` | Conteúdo do `.pfx` em base64 |
| Secret | `WIN_CSC_KEY_PASSWORD` | Senha do `.pfx` |

Desde 2023, certificados novos de assinatura de código costumam vir em token físico ou em nuvem, não em `.pfx`. Só use esta opção se a sua autoridade certificadora entregar o arquivo.

## Caminhos possíveis no Brasil

1. **SignPath Foundation (grátis para open source).** O projeto é MIT e público, então pode se candidatar em https://signpath.org. Exigências principais: código 100% open source, build no CI a partir do repositório, 2FA na conta, aprovação manual de cada release e uma página "Code signing policy" no repo com a frase "Free code signing provided by SignPath.io, certificate by SignPath Foundation". A aceitação depende da avaliação deles. Se aprovarem, o workflow ganha um passo que envia o zip para o SignPath e baixa a versão assinada.
2. **Certificado OV pago, com assinatura em nuvem** (por exemplo, de autoridades que oferecem uma ferramenta de assinatura via API e uma GitHub Action). É anual, exige validação de identidade e o workflow ganha um passo da ferramenta da autoridade escolhida.

Com qualquer certificado OV, o SmartScreen ainda pode avisar nos primeiros downloads até o certificado ganhar reputação.
