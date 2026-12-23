# work11: オリジナル3Dゆるキャラ「おくてっと」

「こねころ」で作った、大阪公立大学工業高等専門学校 知能情報コースの3Dゆるキャラです。

![4方向から見たおくてっと](img/okutetto_views.png)

## 提出物

| 提出物 | ファイル |
|---|---|
| 1. キャラクターのプロフィール | [`profile.md`](profile.md) |
| 2. 360°回転動画（WebM） | [`okutetto_turntable.webm`](okutetto_turntable.webm) |
| 3. プロジェクトファイル | [`okutetto_project.json`](okutetto_project.json) |
| 4. 改造したこねころ | [`konegoro_custom.html`](konegoro_custom.html) |
| 4. 改造のメモ | [`改造メモ.md`](改造メモ.md) |
| 4. 追加で作ったファイル | [`recipe/`](recipe) ・ [`tools/`](tools) |
| （参考）元のこねころ | [`konegoro.html`](konegoro.html) |

## 開き方

1. `konegoro_custom.html` を Chrome か Edge で開く
2. メニューの「ファイル」→「プロジェクトを開く」で `okutetto_project.json` を選ぶ

作る過程を見るときは、右上の「おくてっと工房」→「▶ レシピを読込・実行」で `recipe/okutetto_recipe.json` を選びます。

## 作り直し方（任意）

Node.js と Playwright が必要です。

```bash
node tools/make_recipe.js
```

```bash
node tools/build.js project
```

```bash
node tools/build.js images
```

```bash
node tools/build.js video
```
