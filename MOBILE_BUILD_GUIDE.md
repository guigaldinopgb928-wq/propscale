# Guia de Build para Android e iOS - PropScale

Este guia explica como gerar os builds APK (Android) e IPA (iOS) para o PropScale.

## ✅ O que já foi feito

- ✅ Capacitor instalado e configurado
- ✅ Plataforma Android adicionada (`./android`)
- ✅ Plataforma iOS adicionada (`./ios`)
- ✅ Web assets copiados para ambas as plataformas
- ✅ `capacitor.config.ts` configurado

## 📱 Gerando APK para Android

### Pré-requisitos

1. **Java Development Kit (JDK) 11+**
   ```bash
   java -version
   ```

2. **Android SDK**
   - Baixe do [Android Studio](https://developer.android.com/studio)
   - Instale Android SDK Tools, Platform Tools, Build Tools

3. **Gradle** (geralmente vem com Android Studio)

### Passos para Gerar APK

1. **Abra o projeto Android no Android Studio**
   ```bash
   cd /home/ubuntu/real-estate-saas/android
   # Abra com Android Studio ou use:
   ./gradlew build
   ```

2. **Build Debug APK** (para testes)
   ```bash
   cd android
   ./gradlew assembleDebug
   ```
   - APK gerado em: `android/app/build/outputs/apk/debug/app-debug.apk`

3. **Build Release APK** (para produção)
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   - APK gerado em: `android/app/build/outputs/apk/release/app-release.apk`

### Assinando o APK Release

Para distribuir na Google Play, você precisa assinar o APK:

1. **Gere uma chave de assinatura** (primeira vez apenas)
   ```bash
   keytool -genkey -v -keystore propscale-release.keystore \
     -keyalg RSA -keysize 2048 -validity 10000 \
     -alias propscale-key
   ```

2. **Configure o arquivo `android/app/build.gradle`**
   ```gradle
   signingConfigs {
       release {
           storeFile file('propscale-release.keystore')
           storePassword 'sua_senha'
           keyAlias 'propscale-key'
           keyPassword 'sua_senha'
       }
   }
   
   buildTypes {
       release {
           signingConfig signingConfigs.release
       }
   }
   ```

3. **Build APK assinado**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

## 🍎 Gerando IPA para iOS

### Pré-requisitos

1. **macOS** (necessário para compilar iOS)
2. **Xcode 12+**
   ```bash
   xcode-select --install
   ```
3. **CocoaPods**
   ```bash
   sudo gem install cocoapods
   ```

### Passos para Gerar IPA

1. **Instale as dependências do iOS**
   ```bash
   cd ios/App
   pod install
   ```

2. **Abra o projeto no Xcode**
   ```bash
   open ios/App/App.xcworkspace
   ```

3. **Configure o Team ID**
   - No Xcode: `App` → `Signing & Capabilities`
   - Selecione seu Team Apple Developer

4. **Build para Simulator** (testes)
   ```bash
   xcodebuild -workspace ios/App/App.xcworkspace \
     -scheme App \
     -configuration Debug \
     -sdk iphonesimulator \
     -derivedDataPath build
   ```

5. **Build para Device** (produção)
   ```bash
   xcodebuild -workspace ios/App/App.xcworkspace \
     -scheme App \
     -configuration Release \
     -sdk iphoneos \
     -derivedDataPath build
   ```

6. **Gerar IPA**
   ```bash
   xcodebuild -workspace ios/App/App.xcworkspace \
     -scheme App \
     -configuration Release \
     -sdk iphoneos \
     -archivePath build/App.xcarchive \
     archive
   
   xcodebuild -exportArchive \
     -archivePath build/App.xcarchive \
     -exportOptionsPlist ios/App/ExportOptions.plist \
     -exportPath build/ipa
   ```

## 📦 Distribuindo na App Store e Google Play

### Google Play Store

1. **Crie uma conta Google Play Developer** (taxa única de $25)
2. **Crie um novo app** no Google Play Console
3. **Faça upload do APK assinado**
4. **Preencha os detalhes do app** (descrição, screenshots, etc)
5. **Envie para revisão**

### Apple App Store

1. **Crie uma conta Apple Developer** (taxa anual de $99)
2. **Crie um novo app** no App Store Connect
3. **Faça upload do IPA**
4. **Preencha os detalhes do app**
5. **Envie para revisão**

## 🔄 Atualizando o App

Sempre que você fazer mudanças no código:

1. **Build do projeto web**
   ```bash
   npm run build
   ```

2. **Copie os assets para Android e iOS**
   ```bash
   npx cap copy
   ```

3. **Atualize os projetos nativos**
   ```bash
   npx cap update
   ```

4. **Regenere os builds** (APK/IPA)

## 🛠️ Troubleshooting

### Android

- **Erro: "Android SDK not found"**
  - Configure `ANDROID_HOME`: `export ANDROID_HOME=~/Android/Sdk`

- **Erro: "Gradle build failed"**
  - Limpe o cache: `cd android && ./gradlew clean`

### iOS

- **Erro: "CocoaPods not installed"**
  - Instale: `sudo gem install cocoapods`

- **Erro: "Team ID not configured"**
  - Configure no Xcode: Signing & Capabilities

## 📚 Recursos Úteis

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Android Build Guide](https://capacitorjs.com/docs/android)
- [iOS Build Guide](https://capacitorjs.com/docs/ios)
- [Google Play Console](https://play.google.com/console)
- [App Store Connect](https://appstoreconnect.apple.com)

## ✨ Próximos Passos

1. **Configure as informações do app** em `capacitor.config.ts`
2. **Adicione ícones e splash screens** em `android/app/src/main/res` e `ios/App/App/Assets.xcassets`
3. **Configure permissões** em `android/app/src/main/AndroidManifest.xml`
4. **Teste em dispositivos reais** antes de publicar

---

**Precisa de ajuda?** Consulte a documentação oficial do Capacitor ou entre em contato com o suporte.
