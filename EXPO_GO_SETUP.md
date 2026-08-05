# 📱 Configuração do Expo Go - PropScale

## O que é Expo Go?

Expo Go é um aplicativo que permite testar seu app React Native/Expo diretamente no celular sem precisar gerar APK ou IPA. Perfeito para desenvolvimento rápido!

## Pré-requisitos

1. **Celular Android ou iOS**
2. **Aplicativo Expo Go instalado:**
   - [Android - Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS - App Store](https://apps.apple.com/us/app/expo-go/id982107779)
3. **Computador e celular na mesma rede WiFi**

## Passo 1: Instalar Dependências

```bash
cd /home/ubuntu/real-estate-saas
pnpm install
```

## Passo 2: Iniciar o Servidor Expo

```bash
pnpm start
```

Você verá uma saída como:
```
Starting Expo CLI...
Starting Metro Bundler
...
Press 'a' to open Android
Press 'i' to open iOS
Press 'w' to open web
Press 'r' to reload
Press 'q' to quit
```

## Passo 3: Conectar o Celular

### Opção A: Scan QR Code (Recomendado)

1. Abra o **Expo Go** no seu celular
2. Toque em **"Scan QR code"**
3. Aponte a câmera para o QR code exibido no terminal
4. Aguarde o app carregar (pode levar 1-2 minutos na primeira vez)

### Opção B: Tunnel (Se QR Code não funcionar)

Se você estiver em uma rede diferente ou atrás de um firewall:

```bash
pnpm start -- --tunnel
```

Isso criará um túnel e exibirá um novo QR code.

## Passo 4: Testar o App

Após conectar, você verá o PropScale rodando no seu celular!

- **Shake o celular** para abrir o menu de desenvolvimento
- **Reload**: Atualiza o app quando você faz mudanças no código
- **Hot Reload**: Atualiza automático em tempo real

## Troubleshooting

### "Cannot connect to Metro Bundler"

- Verifique se computador e celular estão na mesma rede WiFi
- Tente usar `--tunnel` mode
- Reinicie o servidor Expo

### "QR Code não funciona"

- Verifique a câmera do celular
- Tente usar o Tunnel mode
- Verifique a conexão de internet

### "Blank screen"

- Aguarde mais tempo (primeira vez é lenta)
- Shake o celular e toque "Reload"
- Verifique os logs no terminal

## Recursos Disponíveis no Expo Go

✅ **Funciona:**
- React Native UI
- Câmera (via @capacitor/camera)
- Geolocalização
- Armazenamento local
- Notificações
- Integração com APIs

❌ **Não funciona:**
- Código nativo customizado
- Algumas bibliotecas de baixo nível

## Próximos Passos

Quando estiver pronto para publicar:

1. **Build APK (Android):**
   ```bash
   eas build --platform android
   ```

2. **Build IPA (iOS):**
   ```bash
   eas build --platform ios
   ```

3. **Publicar na Play Store/App Store:**
   ```bash
   eas submit --platform android
   eas submit --platform ios
   ```

## Documentação

- [Expo Go Docs](https://docs.expo.dev/get-started/expo-go/)
- [Expo CLI Docs](https://docs.expo.dev/more/expo-cli/)
- [EAS Build Docs](https://docs.expo.dev/build/introduction/)
