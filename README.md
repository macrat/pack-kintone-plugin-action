# Pack kintone plugin action

A Github Action to pack [kintone](https://www.kintone.com/) plugin.

GitHub Actionで[kintone](https://kintone.cybozu.co.jp/)用のプラグインを作成するためのアクション。


## Basic usage

1. Create your own private key using [@kintone/plugin-packer](https://github.com/kintone/js-sdk/tree/main/packages/plugin-packer) or [online packing tool](https://plugin-packer.kintone.dev/).

   [@kintone/plugin-packer](https://github.com/kintone/js-sdk/tree/main/packages/plugin-packer)もしくは[Web版のプラグイン作成ツール](https://plugin-packer.kintone.dev/)を使って、プライベートキーを作成します。

2. Register the private key file's content as a secret named `KINTONE_PPK` in your GitHub repository.

   作成したプライベートキーファイルの内容をGitHubリポジトリのシークレットとして`KINTONE_PPK`という名前で登録します。

   e.g.
   ```plaintext
   -----BEGIN PRIVATE KEY-----
   MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQD...
   -----END PRIVATE KEY-----
   ```

3. Create a workflow file like below.

   以下のようなワークフローファイルを作成します。

```yaml
name: Pack kintone plugin
on: [push]

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5

      - name: Pack kintone plugin
        uses: macrat/pack-kintone-plugin-action@v1
        with:
          input: ./dist
          output: ./plugin.zip
          ppk: ${{ secrets.KINTONE_PPK }}
```


## Inputs

### `input` (required)

Directory containing the files to be packed.

パッケージ化するファイルが含まれるディレク トリ。

### `ppk` (recommended)

Content of the private key file used to sign the plugin.
If not specified, the action will generate a new key pair and use it.

プラグインの署名に使用するプライベートキーファイルの内容。
指定しない場合、アクションが新しい鍵ペアを生成して使用します。

### `output`

Path to save the packed plugin zip file.
If not specified, `plugin.zip` in the root of the repository will be used.

パッケージ化されたプラグインのzipファイルを保存するパス。
指定しない場合、リポジトリのルートに`plugin.zip`という名前で保存されます。


## Examples

### Build, pack, and release kintone plugin

```yaml
name: "Build, pack, and release"
on:
  push:
    tags:
      - 'v*.*.*'

jobs:
  build-pack-release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '24'

      - name: Install dependencies
        run: npm install

      - name: Build project
        run: npm run build

      - name: Pack kintone plugin
        uses: macrat/pack-kintone-plugin-action@v1
        with:
          input: ./dist
          output: ./plugin.zip
          ppk: ${{ secrets.KINTONE_PPK }}

      - name: Create Release
        uses: softprops/action-gh-release@v2
        with:
          files: ./plugin.zip
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```
