# PropScale Mobile App - Documentação Completa

## 🚀 Visão Geral

O PropScale foi transformado em um aplicativo móvel nativo para Android e iOS usando **Capacitor**. O app mantém 100% da funcionalidade web e adiciona acesso a recursos nativos do dispositivo.

## 📱 Plataformas Suportadas

- **Android 8.0+** (API 26+)
- **iOS 13.0+**

## 🏗️ Arquitetura

```
PropScale Web App (React + Vite)
        ↓
   Capacitor Bridge
        ↓
┌───────────────────┐
│   Android APK     │  iOS IPA
│  (Gradle Build)   │  (Xcode Build)
└───────────────────┘
```

## 📂 Estrutura do Projeto

```
real-estate-saas/
├── client/                    # React Frontend
├── server/                    # Express Backend
├── dist/                      # Build output (web assets)
├── android/                   # Projeto Android nativo
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── assets/        # Web assets copiados
│   │   │   ├── res/           # Ícones, strings, layouts
│   │   │   └── AndroidManifest.xml
│   │   └── build.gradle
│   └── build.gradle
├── ios/                       # Projeto iOS nativo
│   └── App/
│       ├── App/
│       │   ├── public/        # Web assets copiados
│       │   └── Assets.xcassets/
│       └── Podfile
├── capacitor.config.ts        # Configuração Capacitor
├── MOBILE_BUILD_GUIDE.md      # Guia de build
└── package.json
```

## 🔧 Configuração

### capacitor.config.ts

```typescript
{
  appId: 'com.propscale.app',
  appName: 'PropScale',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
}
```

## 🛠️ Desenvolvimento

### Build Web

```bash
npm run build
```

### Copiar Assets para Plataformas Nativas

```bash
npx cap copy
```

### Atualizar Plataformas

```bash
npx cap update
```

### Abrir no Android Studio

```bash
npx cap open android
```

### Abrir no Xcode

```bash
npx cap open ios
```

## 📦 Build para Distribuição

### Android APK

```bash
cd android
./gradlew assembleRelease
```

APK gerado em: `android/app/build/outputs/apk/release/app-release.apk`

### iOS IPA

```bash
cd ios/App
pod install
xcodebuild -workspace App.xcworkspace \
  -scheme App \
  -configuration Release \
  -sdk iphoneos \
  -archivePath build/App.xcarchive \
  archive
```

## 🎯 Recursos Nativos Disponíveis

Com Capacitor, você tem acesso a:

- **Camera** - Capturar fotos/vídeos
- **Geolocation** - GPS do dispositivo
- **Filesystem** - Acesso a arquivos
- **Notifications** - Notificações push
- **Share** - Compartilhar conteúdo
- **Storage** - Armazenamento local
- **Vibration** - Vibração do dispositivo
- **Status Bar** - Controle da barra de status
- **App** - Informações do app

### Exemplo: Usar Camera

```typescript
import { Camera, CameraResultType } from '@capacitor/camera';

const photo = await Camera.getPhoto({
  quality: 90,
  allowEditing: true,
  resultType: CameraResultType.Uri
});
```

## 🔐 Permissões

### Android (AndroidManifest.xml)

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

### iOS (Info.plist)

```xml
<key>NSCameraUsageDescription</key>
<string>PropScale precisa acessar sua câmera</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>PropScale precisa de sua localização</string>
```

## 📊 Monitoramento

### Logs em Tempo Real

```bash
# Android
adb logcat | grep "PropScale"

# iOS
xcrun simctl spawn booted log stream --predicate 'eventMessage contains "PropScale"'
```

## 🐛 Troubleshooting

### Problema: App não carrega

**Solução:**
1. Verifique se `dist/index.html` existe
2. Copie assets: `npx cap copy`
3. Limpe cache: `npx cap update`

### Problema: Permissões não funcionam

**Solução:**
1. Verifique AndroidManifest.xml (Android)
2. Verifique Info.plist (iOS)
3. Solicite permissão em runtime (Android 6+)

### Problema: Build falha

**Solução:**
- Android: `./gradlew clean && ./gradlew assembleRelease`
- iOS: `pod install` e limpe Xcode cache

## 📈 Performance

### Otimizações Implementadas

- ✅ Web assets minificados
- ✅ Lazy loading de componentes
- ✅ Cache de assets nativos
- ✅ Compressão de imagens

### Tamanho do App

- Android APK: ~50-80 MB
- iOS IPA: ~60-100 MB

## 🚀 Publicação

### Google Play Store

1. Crie conta Google Play Developer ($25)
2. Gere APK assinado
3. Faça upload no Play Console
4. Preencha detalhes do app
5. Envie para revisão (24-48h)

### Apple App Store

1. Crie conta Apple Developer ($99/ano)
2. Gere IPA assinado
3. Faça upload no App Store Connect
4. Preencha detalhes do app
5. Envie para revisão (24-48h)

## 📚 Recursos Úteis

- [Capacitor Docs](https://capacitorjs.com)
- [Android Developer Guide](https://developer.android.com)
- [iOS Developer Guide](https://developer.apple.com)
- [Play Console](https://play.google.com/console)
- [App Store Connect](https://appstoreconnect.apple.com)

## 🔄 Atualizações

Para atualizar o app após mudanças no código:

```bash
# 1. Build web
npm run build

# 2. Copiar assets
npx cap copy

# 3. Atualizar plataformas
npx cap update

# 4. Rebuild APK/IPA
cd android && ./gradlew assembleRelease
# ou
cd ios/App && xcodebuild ...
```

## 💡 Dicas

- Use `npx cap sync` para sincronizar tudo de uma vez
- Teste em dispositivos reais antes de publicar
- Mantenha o app atualizado com as últimas versões do Capacitor
- Monitore crashes com Crashlytics ou Sentry

---

**Versão:** 1.0.0  
**Última atualização:** 2026-04-07  
**Suporte:** Consulte MOBILE_BUILD_GUIDE.md para instruções detalhadas
