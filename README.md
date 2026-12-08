# FoodTruckFinder – Aluno 06 (Serviços)

Aplicativo mobile desenvolvido com React + Capacitor para compartilhar a localização de um Food Truck.

## Funcionalidades

- Alternar o status do estabelecimento entre Aberto e Fechado.
- Capturar latitude, longitude e precisão usando o GPS do dispositivo.
- Solicitar permissões de localização.
- Atualizar a localização periodicamente com `watchPosition`.
- Interromper o monitoramento com `clearWatch`.
- Abrir o Google Maps com as coordenadas capturadas.

## Requisitos

- Node.js instalado.
- VS Code.
- Android Studio (para compilar localmente) ou GitHub Actions configurado.
- Smartphone Android com GPS para testar a localização real.

## 1. Instalar dependências

Abra a pasta do projeto no VS Code e execute:

```bash
npm install
```

## 2. Instalar o Capacitor CLI

```bash
npm install -D @capacitor/cli
```

## 3. Criar a plataforma Android

```bash
npx cap add android
```

Se o comando informar que o Android já existe, não execute novamente.

## 4. Configurar permissões Android

Abra `android/app/src/main/AndroidManifest.xml`. Dentro de `<manifest>` e antes de `<application>`, adicione:

```xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

Salve o arquivo.

## 5. Sincronizar e compilar

```bash
npm run build
npx cap sync android
```

Para abrir no Android Studio:

```bash
npx cap open android
```

## 6. Executar no navegador (interface)

```bash
npm run dev
```

Atenção: a captura de GPS deve ser validada no smartphone Android. No navegador, o acesso depende das permissões e do contexto seguro do navegador.

## Observações importantes

- O usuário precisa autorizar o acesso à localização no Android.
- A localização precisa depende do GPS, das configurações do aparelho e do ambiente.
- A atualização periódica funciona enquanto o aplicativo está em execução; este projeto não implementa rastreamento em segundo plano.
- O botão do Google Maps só fica disponível depois que uma coordenada real é capturada.
- O status Aberto/Fechado é mantido localmente nesta versão inicial. Para compartilhar o status e a localização com clientes em outros aparelhos, será necessário integrar um backend, por exemplo Supabase.

## Estrutura

```text
FoodTruckFinder/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── capacitor.config.ts
├── index.html
├── package.json
└── vite.config.js
```
