# Veylora Rift

[English](README.md) · [简体中文](README.zh-CN.md) · **日本語**

**開発版 v0.1.67** · Three.js / WebGL 2 · 2 つの恒星系 · 466 か所の着陸地点 · 全 12 章

海南島沖の小さな港に、灯りがともります。信号を送ったのは誰でしょう。KITE-07 で地球からシリウスへ飛び、星間母艦の艦内を歩き、七つの時代にわたって同じ海岸を訪ねる、無料のオープンソース・ブラウザーゲームです。

**[単体版 HTML を保存](https://raw.githubusercontent.com/yoshikizh/Veylora-Rift/main/index.html)** · [ZIP をダウンロード](https://github.com/yoshikizh/Veylora-Rift/archive/refs/heads/main.zip) · [はじめてのフライト](#はじめてのフライト) · [操作早見表](#操作早見表) · [ソースからビルド](#ソースからビルド) · [ライセンス](#ライセンス)

## 最後の信号

**[▶ 第 7〜12 章のプレイ映像を見る · 1:00 · 1080p](media/last-signal.mp4?raw=true)** · [地球を見守る観測者の高解像度画像](media/last-signal.jpg)

[![地球を見つめる観測者、ロケットの打ち上げ、連星ブラックホールの合体。クリックすると 1 分間のプレイ映像が開きます。](media/last-signal-preview.webp)](media/last-signal.mp4?raw=true)

*v0.1.65 で操作表示を隠し、ゲーム内の音声とともに収録しました。一部に早送りと強い光の点滅があります。*

**映像の場面を体験する**　単体版を `index.html` として保存し、ダブルクリックするとオフラインで遊べます。全体表示または一時停止メニューの **「宇宙の絶景」** から好きな章を選んでください。

| 映像 | 章 | 操作 |
| --- | --- | --- |
| 0:03 | 11 · 時間旅行 | **1–7** で同じ場所の時代を切り替えます。5 番目の時代に **E** を押すと、ダイソンスウォームが太陽を横切る様子を拡大できます。 |
| 0:15 | 09 · 海底と地下世界 | **R** でソナーを打ち、**E** で海溝に沿って潜ります。 |
| 0:22 | 08 · 未来の地球と宇宙港 | リニアに乗るか、**3** で発射台へ。**E** で打ち上げ、**C** で地上と追尾のカメラを切り替えます。 |
| 0:28 | 07 · 星間母艦の内部 | 格納庫で **E** を押して KITE-07 を発進させ、炉心区画を抜けて艦橋まで歩きます。 |
| 0:35 | 10 · 恒星の進化と宇宙の絶景 | 恒星の崩壊を見たら、**6** で連星ブラックホールの合体へ。**F** で重力波の格子を表示できます。 |
| 0:52 | 12 · 最後の信号 | 第 2 場面で **F** を押して地球を選びます。第 6 場面では、信号に応える港の灯に注目してください。 |

## 地球から寂淵へ

**[▶ 第 1〜6 章のプレイ映像を見る · 0:55 · 1080p](media/civilization.mp4?raw=true)** · [旗艦に並走する場面を高解像度で見る](media/civilization.jpg)

[![旗艦のそばを飛ぶ KITE-07、海上から昇る宇宙エレベーター、ワームホールの先にある寂淵](media/civilization-preview.webp)](media/civilization.mp4?raw=true)

**0:09** に海上の宇宙エレベーターで宇宙へ。**0:23** に月面から地球を眺め、**0:27** に一枚の鏡からカメラが引くと、ダイソン・スウォームの全景が浮かび上がります。**0:35** にゲートを抜けてシリウスへ向かい、ブラックホール「寂淵（ナディア）」の極域集電機に接近します。

冒頭のシーンは **宇宙の絶景 → 恒星間文明** で **C** を押すと体験できます。旗艦の全長は KITE-07 の約 33 倍です。

*開発版 v0.1.58 で操作表示を隠し、ゲーム内の音声とともに収録しました。一部の場面は早送りです。*

## プレイ映像

以下の映像は以前のバージョンで撮影したものです。現在は星図、航路、星系名が変わっています。

**[▶ 赤霞星の環を飛ぶ · 0:24](media/chixia-rings.mp4?raw=true)** · [高解像度の画像](media/chixia-rings.jpg)

[![赤霞星の環へ降下する KITE-07 と、操縦席の窓をかすめる岩の群れ](media/chixia-preview.webp)](media/chixia-rings.mp4?raw=true)

遠くからは光の帯に見える環も、近づくと一つひとつの岩が見えてきます。**0:11** で操縦席の視点に切り替わります。3 倍速のプレビューをクリックすると、ゲーム音声付きの 1080p 映像を等速でご覧いただけます。シリウス星系の星図で赤霞星の「環飛行」を選ぶと、同じ航路を飛べます。

**縦型ショート動画 · 0:20** · [日本語](media/chixia-rings-ja.mp4?raw=true) · [English](media/chixia-rings-en.mp4?raw=true) · [简体中文](media/chixia-rings-zh.mp4?raw=true)

**[▶ ワームホールを抜けて光速へ · 0:30](media/wormhole.mp4?raw=true)** · [高解像度の画像](media/wormhole.jpg)

[![球状のワームホールに入った KITE-07 が青い光の筋の中で加速し、ワームホールを抜ける様子](media/rift-preview.webp)](media/wormhole.mp4?raw=true)

球の中に見える青白い星にご注目ください。KITE-07 は **0:05** に球面を通過し、**0:21** にゲーム内の光速に達し、**0:28** にワームホールを抜けます。3 倍速のプレビューをクリックすると、ゲーム音声付きの 1080p 映像を全編ご覧いただけます。

**縦型ショート動画 · 0:20** · [日本語](media/wormhole-ja.mp4?raw=true) · [English](media/wormhole-en.mp4?raw=true) · [简体中文](media/wormhole-zh.mp4?raw=true)

| [▶ ブラックホール「寂淵」へ降下 · 0:40](media/nadir-dive.mp4?raw=true) · [画像](media/nadir-dive.jpg) | [▶ 恒星に接近 · 0:15](media/xihe-approach.mp4?raw=true) · [画像](media/xihe-approach.jpg) |
| :---: | :---: |
| [![光り輝く降着円盤を突き抜ける KITE-07 と、ブラックホール「寂淵」の縁に沿って曲がる星の光](media/nadir-preview.webp)](media/nadir-dive.mp4?raw=true) | [![KITE-07 が恒星に接近し、弧を描くプロミネンスの手前で熱防護シールドが光る](media/xihe-preview.webp)](media/xihe-approach.mp4?raw=true) |

寂淵の映像では **0:26** に機体が事象の地平面を越えます。最後の 14 秒は、その先の光景を想像して描いたものです。恒星のプレビューは 3 倍速です。

| [▶ 海岸への着陸 · 0:14](media/tidal-landing.mp4?raw=true) | [▶ 霜月での低重力探査 · 0:12](media/frost-moon.mp4?raw=true) | [▶ 宇宙ステーションを通過 · 0:16](media/dawn-station.mp4?raw=true) |
| :---: | :---: | :---: |
| [![砂浜の上で着陸用スラスターを噴射する KITE-07](media/tidal-landing.jpg)](media/tidal-landing.jpg) | [![オーロラの下、氷の結晶の間を駆ける宇宙飛行士](media/frost-moon.jpg)](media/frost-moon.jpg) | [![コックピットから見た航路のゲートと宇宙ステーションのリング](media/dawn-station.jpg)](media/dawn-station.jpg) |

## はじめてのフライト

地球の近くから KITE-07 で出発します。太陽の縁に立ち上るプロミネンスを観察し、土星の環で氷塊の間を抜けたら、球状のワームホールを通って青白いシリウスへ。架空のシリウス星系では、6 つの天体に着陸し、2 つの巨大ガス惑星の嵐やブラックホール「寂淵」に飛び込めます。

1. ZIP を展開し、**index.html** をダブルクリックします。単体版のリンクを `index.html` という名前で保存しても遊べます。グラフィックアクセラレーションを有効にした PC 版の新しい Chrome または Edge をお使いください。オフラインで動作します。初回はモデルの展開に少し時間がかかります。
2. 最初の表示は英語です。右上の地球マークから英語、日本語、中国語（簡体字・繁体字）、スペイン語、フランス語、ドイツ語、ポルトガル語（ブラジル）、韓国語、ロシア語を選べます。プレイ中も切り替えられ、ローカルストレージが使える環境では選択が保存されます。
3. 自動で巡るには **「惑星探査」→「着陸ツアー」** を選びます。途中で「手動操縦」を押すと、自分で操縦できます。
4. 自分で出発する場合は **「エンジン始動」** を選びます。**F** で全画面表示、**M** で飛行音のオン・オフ、**P** で一時停止を切り替えられます。

### スマートフォンでの操縦

WebGL 2 対応ブラウザでゲームを開き、**「エンジン始動」** をタップします。星空をドラッグすると機首が動きます。片手で操縦するには **「加速」** を押したまま、曲がりたい方向に指を滑らせます。指を離すと現在の推力で巡航します。**「減速」** を押し続けると後退し、**「制動」** で停止します。**「ブースト」** を押している間は電力を消費します。

**「操縦席」** で機内に入り、**「後方」** で機外の視点に戻ります。後方視点ではピンチ操作でカメラの距離を調整できます。**「星図」** から恒星観測や環を飛ぶルートを選べます。飛行中に端末を回すと、縦画面の 2 段配置と横画面の両手用配置が切り替わります。

**「着陸」** で目的地を選び、着陸後は **「船外へ」** をタップします。左のスティックを軽く倒すと歩き、外側まで倒すと走ります。右手でドラッグして視点を変え、ピンチで距離を調整します。上にドラッグすると真上まで見上げられます。視点を下げると地上のマーカーが戻ります。**「ジャンプ」** で重力の違いを体験できます。ビーコンに近づくと調査完了です。機体の近くでは **「搭乗」**、離れているときは **「自動帰還」** を選び、**「離陸」** をタップします。

### 宇宙の絶景

全体表示または一時停止メニューの **「宇宙の絶景」** から恒星、環飛行、着陸、嵐、ブラックホールを選べます。**「ワープ」** でシリウスへ、**「太陽系」** で帰路へ出発します。**「着陸ツアー」** では太陽系の岩石惑星 4 つ、またはシリウス星系の 6 地点を巡ります。誘導中は機体を操作して手動操縦に戻れます。到着後は再プレイ、行き先の変更、自由飛行が可能です。

**コースを共有**　**「宇宙の絶景」** の **「共有」** からコースを選びます。ゲーム URL の末尾に `?experience=sirius` を付けるとシリウスへの接近、`?experience=halo-rings` で雲環の環飛行、`?experience=ember` で燼海への着陸が始まります。共有リンクではスピーカーを押すと音が出ます。単体版では末尾のパラメータだけを表示します。

**スマートフォンで確認**　Node.js 22 以降で Windows の `tools/preview.cmd` をダブルクリックするか、`node tools/preview.mjs --lan` を実行します。同じ信頼できるネットワーク内の端末で表示された URL を開きます。Web 版があれば優先し、なければ単体版を配信します。コースの URL に `&perf=1` を追加すると FPS を表示します。ウィンドウを閉じると配信を終了します。

### 文明の旅

**宇宙の絶景**から各章へ直接移動できます。ドラッグで視点移動、ホイールかピンチでズーム、**Enter** で先頭の操作、**Esc** で退出。画面のボタンでも操作でき、どの章も繰り返し遊べます。

**01 · 地球を振り返る**（`?experience=homecoming`）　曙光ステーションから衛星を放出し、太陽電池パネルを展開します。衛星カメラで地球の縁、海南の海岸、浅瀬を選び、**B** で撮影して送信します。加井島に着陸して **O** で潮位観測所を開き、撮った写真と夕暮れの衛星を見ましょう。ステーションの近くでも **O** でバースに入れます。写真はブラウザー内に残り、共有リンクには含まれません。保存できない場合は画像をダウンロードしてください。

**02 · 月からの地球**（`?experience=moonbase`）　ハドレー観測所の外で歩行や低重力ジャンプを楽しみ、観測室の窓から地球を眺めます。全景で **C** を押すと望遠鏡の光学系と架台を間近で観察できます。**T** で望遠鏡をのぞき、地球に狙いを定めます。撮影した写真を送信すると加井島で直近の軌道写真と見比べられます。月面着陸後は **O** でも入れます。

**03 · 惑星文明**（`?experience=earthfuture`）　**1～3** で同じ海岸の現在、核融合時代、Ⅰ型文明を比較します。洋上炉を起動し、Ⅰ型文明で「発着ターミナル」を開いて軌道エレベーターに乗ります。外からは搭乗橋の格納や釣り合いおもりとのすれ違いが見えます。**C** で車内の視点に切り替えられます。軌道港に着いたら夜の地球と送電網を観察しましょう。未来の技術と経路は架空で、距離は短縮しています。

**04 · ダイソン・スウォーム**（`?experience=dyson`）　D–07 の集光鏡を展開し、放熱器を修理してから三段階の建設を遠景で確認します。保守航路では **W/S** で速度、**A/D** で左右、**Q/E** で高度、**C** で視点、**X** で停止。タッチ操作ではスティックを使います。潮位観測所の太陽望遠鏡で太陽面通過も見られます。軌道とエネルギー設備は架空の設定です。

**05 · 恒星間文明**（`?experience=interstellar`）　主力艦 4 隻と護衛艦 32 隻が地球上空に集結します。**C** で旗艦に並走し、エンジンや舷側の格納庫を間近で見られます。旗艦の全長は自機 KITE-07 の約 33 倍です。もう一度 **C** を押すと艦隊全景に戻ります。**G** で隊形を変えて出航します。人工リングを同期し、ワームホールを安定させてシリウスへ。自由飛行に戻るか、ナディアの極域集電機で粒子の流れを変えてみましょう。設備は架空のものです。帰還やブラックホールへの突入も選べます。

**06 · 三次元の先へ**（`?experience=higher`）　超立方体の投影と三次元断面を切り替えます。**Q/E** またはスライダーで W を門の値に合わせ、現れる通路を手動またはガイド付きで渡ります。同じ海岸で並行地球の三つの姿を比較できます。送信済みの写真があれば最後に表示されます。文明と時間軸は架空の設定です。

**07 · 星間母艦の内部**（`?experience=carrier`）　出発前の艦隊で **E** を押すとメリディアン01に乗れます。章の直接選択も可能です。**WASD** かスティックで歩き、ドラッグで視点を変え、**Shift** で走ります。琥珀色の矢印を追って自動扉を抜けるか、**1–3** で移動します。**E** で格納庫では KITE-07 の発進と帰還、動力炉では出力調整、艦橋では護衛艦の陣形変更ができます。**B** で画面表示のない写真を撮影し、保存できます。艦橋で **C** を押すと艦隊に戻ります。

**08 · 未来の地球と宇宙港**（`?experience=skyport`）　湾岸を歩くか、**1–3** で海上庭園、中央駅、宇宙港に移動します。庭園と中央駅では **E**、宇宙港では **T** でリニアに乗車できます。**C** で車内と車外の視点、**H** で日の出と日没後を切り替えます。宇宙港で **E** を押すと軌道船が発進します。**C** で地上撮影と追尾撮影を切り替え、**R** で発射場に戻るか、**O** で第03章の軌道港へ直行できます。

**09 · 海底と地下世界**（`?experience=depths`）　海上庭園で **L** を押して潜るか、**1–4** で各地点を選びます。視線の方向に泳ぎ、**Space** で浮上、**Q** で潜降します。タッチでは上下の矢印を長押しします。**F** でライト、**R** でソナーを操作します。**E** で海溝を下り、熱水噴出孔で再び **E** を押して水中洞窟を通過します。**C** で手動操作に戻ります。上陸後は灯りに沿って歩き、**E** で水晶の輝きを変えたり、溶岩の噴出を観察したりできます。深度や洞窟は架空の設定です。

**10 · 恒星の進化と宇宙の絶景**（`?experience=evolution`）　全長 3 分 16 秒。星雲を **WASD** かスティックで飛行し、ドラッグで見渡し、ホイールかピンチで拡大します。**1–8** で場面を選ぶか、時間軸をドラッグします。**Space** で一時停止、**T** で 0.25～4 倍速、**E** で次へ、**B** で撮影。**H** またはフレームのアイコンで表示を消し、タップか **H** で戻します。第 6 場面では **F** で重力波の格子を切り替えます。

A は太陽に似た恒星の数十億年、B は別の大質量星の重力崩壊からパルサーまで、C は独立した連星ブラックホールを追います。最後は地球から宇宙の網まで連続して遠ざかります。距離と時間は圧縮し、天体の大きさや色、波のひずみは強調しています。参考資料は [NASA の恒星解説](https://science.nasa.gov/universe/stars/)、[LIGO の重力波解説](https://www.ligo.caltech.edu/page/what-are-gw)、[NASA の宇宙大規模構造](https://science.nasa.gov/universe/galaxies/large-scale-structures/)です。

**11 · 時間旅行**（`?experience=eras`）　海南島の着陸地点では **V** で地球のメニューを開き、**海南島・七つの時間軸**（**T**）からも入れます。**WASD** かスティックで浜辺を歩き、**1–7** で原始林、帆船の集落、現代、三段階の未来文明、森に覆われた廃墟を同じ場所で見比べます。**E** で拡大表示に切り替えると、太陽の前を横切る集光器も観察できます。**T** で各時代を 12 秒ずつ巡るツアーを開始・停止し、**R** で浜辺に戻り、**B** で撮影します。地球に着陸して **V** からギザ、万里の長城、ノートルダム大聖堂を訪れ、屋外で **T** を押すと現代、想像上の過去、未来を比較できます。歴史、生物、大きさには創作上の演出が含まれます。

**12 · 最後の信号**（`?experience=origin`）　2 分 12 秒の終章です。時間軸とカメラの操作は第 10 章と同じです。最初の三つの場面では **F** で四次元の投影を展開し、地球の時間軸を選び、観測者の前に浮かぶ地球を拡大できます。選んだ時間軸に応じて信号の色が変わります。第 6 場面で **F** を押すか、自動送信を待ち、港の灯と赤い帆に注目してください。最後に **Space** で再生し直し、**E** で現代の海南島に戻れます。高次元世界、未来の人類の介入、宇宙の再生はフィクションです。

## 太陽系から出発

通常の飛行は地球の近くから始まります。**V** で星図を開きます。数字キーは現在の星図に対応します。**J** でシリウスへ向かい、到着後にもう一度 **J** を押すと太陽系に戻ります。

| キー | 惑星 | 見どころ |
| --- | --- | --- |
| **1 / 2** | 水星 / 金星 | カロリス盆地のクレーターや、霞に包まれたラビニア平原を歩きます。 |
| **3 / 4** | 地球 / 火星 | 中国・海南省万寧市の沖にある加井島の浅瀬を歩いたり、ジェゼロ・クレーターの枯れた川沿いで 6 輪の探査車を探したりできます。 |
| **5 / 6** | 木星 / 土星 | 縞模様の雲をかすめ、雲の上から土星の環を眺めます。 |
| **7 / 8** | 天王星 / 海王星 | 大きく傾いた環に近づいたり、青い雲の上を飛んだりできます。 |

**L** で岩石惑星や衛星の着陸先を選び、着陸後は **E** で船外へ、**R** で自動帰還、**T** で離陸します。巨大惑星には着陸できる固体の地表がありません。接近観測中は機首を動かすと手動操縦に切り替わります。通常飛行では気圧保護が働きます。

**地球の浜辺を歩く**　太陽系で **3** を押すと、機体はサンゴ礁の上をかすめて海南省の加井島に着陸します。**E** で船を降り、**W** で三脚の脇を通り過ぎたら、振り返ってみてください。波が砂浜の足跡を洗い流します。浅瀬で足元を見ながら **スペース** で跳ぶと、着水した場所から波紋が広がります。**H** で太陽の動きを速め、水面に夕日が映ったらもう一度押すと、元の速さに戻ります。

島の地形には創作を加えています。処理能力の低いスマートフォンでは、波の満ち引き、濡れた砂、水しぶきを残し、水面の反射を簡略化して水中カメラと魚群を省きます。

**地球マップで巡る**　加井島に着陸したら、船内でも船外でも **V** を押すか、一時停止メニューから **地球マップ** を選びます。地球儀を回すか、一覧から目的地を選び、**この場所へ** を押すとその場所だけを読み込みます。ローカルストレージを使えるブラウザーでは訪問履歴を保存します。

- **世界の建築 16 か所**　慕田峪の万里の長城、故宮、伏見稲荷大社、ギザのピラミッド、アテネのアクロポリス、コロッセオ、マチュ・ピチュ、チチェン・イツァ、ノートルダム大聖堂、タージ・マハル、バラナシのガート、ブルーモスク、アンコール・ワット、エッフェル塔、自由の女神像、ブルジュ・ハリファ。
- **自然の絶景 10 か所**　富士山、エベレスト、サハラ砂漠、アマゾン熱帯雨林、ナイアガラの滝、グレートバリアリーフ、南極の氷河、アイスランドの火山帯、グランドキャニオン、ガイランゲルフィヨルド。

**1～3** または **N** で視点を切り替え、ドラッグで回転、ホイールで拡大します。**C** で一人称視点に切り替え、**WASD** や画面のスティックで歩けます。サンゴ礁では水中を泳ぎます。陸上では **H** で日照の変化を速められます。**B** で操作表示のない写真を PNG で保存し、**V** で次の目的地を選ぶか、**R** で加井島の元の位置に戻ります。各地の景観には創作を加え、散策できる範囲を設けています。

サハラ砂漠と南極の氷河では、**視点 2** でラクダの隊列や海岸を歩くジェンツーペンギンを追えます。追跡中もドラッグで角度を変え、ホイールで拡大できます。

**慕田峪の万里の長城**では石段を上り、望楼のアーチをくぐれます。狭間から山並みを眺めたり、**H** で日を早送りして、れんがの壁を移る影を観察したりできます。

**建物の中を歩く**　16 か所の建築スポットでは、カードの「中へ」を選ぶか、現地で **I** を押します。内部では **1～3** または **N** で観覧位置を切り替え、ドラッグで見回せます。**C** で歩行と定点観賞を切り替え、**I** で外に戻ります。

[ノートルダム大聖堂](https://www.notredamedeparis.fr/en/understand/architecture/plans/)では身廊を進み、内陣の奥の半円形の周歩廊を巡れます。[タージ・マハル](https://www.tajmahal.gov.in/the-taj-interiors.aspx)では大理石の透かし彫り越しに二つの記念棺が見えます。各地の代表的な広間、回廊、展望台を一つずつ、資料をもとに再現しました。パルテノン神殿やコロッセオには歴史的な姿を復元した部分があります。

ナイアガラの滝では太陽を背にして[水しぶきに架かる虹](https://weather.metoffice.gov.uk/learn-about/weather/optical-effects/rainbows)を探してみてください。太陽の角度に合わせて弧が移動し、霧の薄いところでは淡くなります。富士山の視点 **2** では火口を見下ろせます。富士山、エベレスト、グランドキャニオン、ガイランゲルフィヨルドの地形は標高データから作成し、歩道や滝、植生、周辺の建物は観賞用に整えました。

**環を飛ぶ**　**V** で星図を開き、木星、土星、天王星、海王星の「環飛行」を選びます。**I** は近くの環を優先し、遠方では土星に向かいます。**Enter** で接近区間を省略できます。土星では 28 秒かけて外縁から B 環へ降ります。**C** で操縦席から氷塊を観察できます。もう一度 **I** を押すか機体を操作すると手動操縦に戻ります。大きな破片に衝突するとシールドが消耗します。

**巨大惑星の雲の中へ**　**V** の星図で現象を選ぶか、接近したときに **K** を押すと基本コースへ進みます。飛行中は **Y** ボタンに次の現象が表示され、押すと別の領域へ移ります。太陽系の巨大惑星には各 3 コース、架空のシリウス星系の巨大惑星 2 つには各 2 コースがあります。

| 惑星 | 基本コース | 特殊な気象 | 観測機器の視点・仮説 |
| --- | --- | --- | --- |
| 木星 | [大赤斑の高速の外縁と穏やかな中心部](https://science.nasa.gov/asset/hubble/winds-in-jupiters-great-red-spot/) | [アンモニアと水のひょう](https://science.nasa.gov/photojournal/a-mushball-and-shallow-lightning-factory-illustration/)と浅い層の雷 | [北極の低気圧群](https://science.nasa.gov/photojournal/cyclones-encircle-jupiters-north-pole/)の赤外線観測 |
| 土星 | [六角形のジェット気流と極の低気圧](https://science.nasa.gov/mission/cassini/science/saturn/hexagon-in-motion/) | 大白斑の嵐 | [ヘリウムの雨](https://lasers.llnl.gov/news/experiments-validate-possibility-helium-rain-jupiter-saturn)のモデル |
| 天王星 | 季節で変わる極冠 | 極域の明るい対流雲 | [赤外線で見たオーロラ](https://www.esa.int/it/articoli/about-us/directorates/science/webb/webb-maps-uranus-s-mysterious-upper-atmosphere) |
| 海王星 | [暗い渦と隣の明るい雲](https://science.nasa.gov/missions/hubble/hubble-confirms-new-dark-spot-on-neptune/) | ジェット気流のメタン氷雲 | [ダイヤモンドの沈降](https://www6.slac.stanford.edu/news/2022-09-02-diamond-rain-giant-icy-planets-could-be-more-common)のモデル |

**Enter** で接近を省略します。ドラッグまたは矢印キーで操縦し、**C** で操縦席に切り替え、**R** で上昇を開始します。接近後の 1 コースは約 52 秒です。航路、色、縮尺、計器の値は演出用です。疑似カラーや仮説は画面に明記しました。深部の降水は実験で研究されている微細な現象を拡大して表現しています。

**着陸地点の気象**　着陸後、船内か徒歩で「気候」を選ぶか **Y** を押します。同じ現象をもう一度選ぶと終了します。火星の塵旋風、タイタンのメタンの雨、エンケラドゥスの氷の噴流などを体験できます。大気のない天体では隕石の衝突で舞い上がる破片を拡大して表示します。

遠隔観測では船はその場に残ります。**R** で着陸地点に戻ります。火星の南極で[冬のドライアイスの雪](https://www.jpl.nasa.gov/news/nasa-observations-point-to-dry-ice-snowfall-on-mars/)と[春の扇状の砂塵の跡](https://www.jpl.nasa.gov/images/pia22896-the-enduring-charm-of-martian-spiders/)を見比べたり、[金星の雲の中の硫酸のしずく](https://www.esa.int/articles/about-us/directorates/science/venus-express/new-details-on-venusian-clouds-revealed)や、フィルター越しに見える[水星のナトリウムの尾](https://science.nasa.gov/photojournal/first-simultaneous-measurements-of-sodium-and-calcium-in-mercurys-exosphere/)を観察したりできます。

**衛星に着陸する**　太陽系で **V** または **L** を押し、**「衛星着陸」** を選びます。母惑星で絞り込むか、衛星名・仮符号・地形で検索できます。登録した 456 個の衛星すべてで着陸、歩行、調査、再搭乗、離陸が可能です。4 地点のツアーは岩石惑星を巡ります。

**「宇宙の絶景」** から、探査資料を参考にした 5 か所に直行できます。徒歩で見て回れるように地形の縮尺を調整しました。

- 月では[ハドレー谷](https://ntrs.nasa.gov/citations/19730034875)に沿ってクレーターの間を歩き、アペニン山脈を望めます。
- イオでは[ロキ火口](https://www.jpl.nasa.gov/images/pia26293-looking-into-ios-loki-patera-artists-concept/)の溶岩湖に浮かぶ島の縁で、赤く光る溶岩が動きます。
- エウロパでは氷の二重尾根に沿う[赤褐色の筋](https://science.nasa.gov/science-research/reddish-bands-on-europa/)と、傾いた氷板を観察できます。
- エンケラドスの南極では、しま模様の亀裂から[氷の粒と水蒸気](https://science.nasa.gov/resource/spray-above-enceladus-ii/)が噴き出します。
- タイタンでは丸い小石が並ぶ川岸をたどると、オレンジ色のかすみに包まれた[リゲイア海](https://science.nasa.gov/photojournal/titans-nile-like-river-valley/)に出ます。

残り 451 個は衛星ごとに固定したシード値から地形、岩の形、表面の模様を着陸時に生成します。再訪しても目印は同じ位置にあります。歩行エリアはすべてゲーム用の再現です。軌道上の表示には画像地図 15 個、一部実写 18 個、類似地形 423 個を使い、未観測領域を他の画像で補っています。重力の推定値には約等号を付け、微小重力では宇宙服の噴射で降下を補助します。

## おすすめの 5 コース

### 01　宇宙ステーションのリングをくぐる

搭乗中に **G** を押し、飛行補助を有効にします。離陸後に **C** を押すと、コックピットで速度や推力、航路を確認できます。3 番目のゲートを通過したら、もう一度 **C** を押して後方視点に戻し、機体が「曙光ステーション」の中央リングをくぐる様子を眺めましょう。舵や推力を操作すると手動操縦に戻ります。

### 02　ワームホールを抜けて別の恒星系へ

自由飛行中に **J** を押すとワームホールへ向かいます。接近中にもう一度 **J** を押して誘導を解除し、**X** を押し続けて停止すると、周囲の星空がゆがむ様子を観察できます。そのまま自分で球面を通過するか、**J** で誘導を再開します。通過には 23 秒かかります。トンネルを通過する 12.7 秒の間に加速が始まり、そのままゲーム内の光速 **1.000 c** に到達します。前方に集まった星の光が、減速とともに目的地の星空へと広がります。どちらの区間でも **Enter** で到着までスキップできます。

ワームホールを抜けると、左前方に滄瀾星と霜月、シリウスの下にブラックホール「寂淵」が見えます。星系全体を自由に飛行できます。**J** で太陽系に帰還します。

### 03　シリウス星系の 6 地点で重力を比べる

「シリウス星系」で **L** を押して目的地を選ぶか、下表の数字キーで直接着陸に向かいます。降下中に機体の下から着陸脚がスライドし、支柱が開きます。着陸後は **E** でリフトに乗って地上へ降りられます。約 22 メートル先のビーコンに近づくと調査結果が記録されます。平らな場所で **スペース** を押してジャンプしてみましょう。

| キー | 着陸地点 | 重力 | ジャンプの高さ | 見どころ |
| :---: | --- | ---: | ---: | --- |
| 1 | 滄瀾星 · 潮の満ちる海岸 | 1.00 G | 0.90 m | 金色の砂浜、波が削った岩のアーチ、砂州に舞う波しぶき |
| 2 | 赤霞星 · 風が刻んだ峡谷 | 0.62 G | 1.45 m | アーチ状の岩と光に浮かぶ地層 |
| 3 | 霜月 · オーロラの氷原 | 0.24 G | 3.75 m | 低重力でジャンプしながら、氷柱の向こうに揺れる緑と紫のオーロラを眺める |
| 4 | 遠望星 · 夕暮れの玄武岩の崖 | 0.83 G | 1.08 m | 夕闇に染まる海と柱状の玄武岩 |
| 5 | 燼海 · 火山カルデラ | 1.28 G | 0.70 m | 玄武岩の割れ目を流れる溶岩と舞い上がる火の粉 |
| 6 | 青隙 · 夜光の入り江 | 0.71 G | 1.27 m | 黒紫色のガラス質の砂、結晶の柱、青く光る二つの入り江 |

**二つの浜辺を歩き比べる**　**「宇宙の絶景」** で **「海岸へ着陸」** か **「青隙」** を選びます。着陸後に **E** で船を降り、**W** で観測装置の脇を通って水辺へ向かいましょう。滄瀾星では左手の岩のアーチを目印に、砂州で砕けた波が足跡を消す様子を眺められます。青隙では濡れた砂を歩いて振り返ると、足跡がほのかに光ります。浅瀬で **スペース** を押して跳ぶと、着水した足元から青緑色の光の輪が広がります。

**H** を押すと太陽の動きだけが 18 倍速になります。カメラを固定して、岩壁や翼、宇宙服の上を影が移動する様子を観察できます。もう一度 **H** を押すと元の速さに戻ります。**R** で自動的に船に戻り、搭乗後に **T** で離陸します。

**環と嵐**　**I** で赤霞星の環に向かいます。近くに別の環があればそちらを優先します。星図で赤霞星か雲環の「環飛行」を選ぶこともできます。**2** で赤霞星に着陸します。**7 / 8** で雲環か緋嵐に接近し、**K** で青い双子の渦や紅のジェット気流に突入します。**R** で上昇します。**Y** でプラズマの橋や火の粉の嵐に切り替えられます。

### 04　太陽とシリウスを間近で観測する

どちらの星系でも  **U** を押すと、時間を短縮して恒星に接近します。**Enter** で観測地点までスキップできます。もう一度 **U** を押すか、機体を操作すると手動操縦に戻ります。**C** でコックピットに切り替え、恒星の縁から弧を描いて立ち上がるプロミネンスや、光球を横切る黒点を観察してみましょう。

恒星に近づくほど、まぶしさが増します。**Q** または **E** キーか、飛行画面の **「左ロール」** または **「右ロール」** を長押しすると、機体を傾けながら恒星の縁を流れるプラズマを観察できます。視線をそらすとまぶしさが和らぎます。

ゲーム内の太陽の半径を従来の 4 倍に拡大しました。青白いシリウスの半径は新しい太陽の 6 倍です。演出用の縮尺です。熱防護シールドは太陽の表面から約 **60.52 km**、シリウスの表面から約 **363.11 km** の位置で接近を止めます。横に飛ぶか、**S** で後退できます。開けた宇宙で **Shift** を長押しすると長距離移動が速くなり、天体に近づくと減速します。

### 05　寂淵の降着円盤をかすめて飛ぶ

ワームホールを抜けたら **B** を押すか、**V** の星図で寂淵を選びます。**Enter** で接近をスキップできます。降着円盤を上から見下ろした後、円盤の縁まで降りて周回します。裏側から届く光が影の上下に回り込む様子を **C** で操縦席から眺めてみましょう。

もう一度 **B** を押すか機体を操作すると手動操縦に戻ります。小さな図は推力を切った場合の 6 秒間の予測軌道です。制動中も重力は働きます。船内と基地の時計のずれや、高温のガスに近づいたときのシールドの減り方にも注目してください。

**K** で約 40 秒の降下が始まります。機体は螺旋を描いて降着円盤を突き抜け、光子リングに沿って旋回しながら推力を失います。画面左上のカウントダウンがゼロになるまでの 26 秒間は、**R** で緊急離脱できます。

続く 14 秒間は、事象の地平面の内側を想像して描いた演出です。**C** で視点を切り替え、シリウス星系の星空が一筋の光に縮む様子を眺めてみてください。通信が途絶えて約 2 秒後に、直前の安全な地点から飛行を再開します。船体のきしみを含む飛行音は **M** で切り替えられます。

距離の単位は地平面の半径（Rs）です。光の偏向には回転しないブラックホールのモデルを使い、機体の運動、熱の影響、時計の進み方はゲーム向けに簡略化しています。

## 操作早見表

| 場面 | 操作 |
| --- | --- |
| モデル表示 | **1 / 2 / 3** で両方・機体・パイロットを切り替え。ドラッグで回転、ホイールで拡大縮小、**0** で視点をリセット |
| 飛行姿勢 | ドラッグで操舵、**A / D** で左右を向く、**↑ / ↓** で機首を上下、**Q / E** でロール、**スペース / Z** で上下に移動 |
| 推力 | **W / S** で推力を増減、**Shift** でブースト、**X** で制動 |
| シリウス星系のブラックホール | **B** で周回または手動操縦、**K** で降下、地平面の手前で **R** を押して離脱 |
| 視点と航法 | **C** でコックピット視点、右ドラッグで周囲を見渡す。**G** で飛行補助、**V** で星図、**U** で恒星観測，**I** で環を飛行、**J** でワームホール、**L** で着陸先を選択 |
| 地表 | **WASD** で歩行、**Shift** で走行、**スペース** でジャンプ。**E** で乗り降り、**R** で自動帰船、**T** で離陸 |
| 地球マップ | **V** 地図、**I** 建物への出入り、**1～3 / N** 観覧位置、**C** 歩行と定点観賞の切り替え |
| 気象 | **Y** 現地の気象メニュー、または大気圏内での現象の切り替え。**R** で帰還または上昇 |
| 演出とメニュー | **Enter** で演出をスキップ。**P** で一時停止し、コースのやり直しやモデル表示への切り替えが可能 |

短時間で体験できるよう、天体間の距離と公転周期を縮めています。各着陸地点では半径約 63 メートルの範囲を歩けます。別のウィンドウに切り替えると飛行は一時停止します。

## ソースからビルド

[ソースコード](src/) と [単体版](index.html) は同じバージョンです。どちらも JavaScript をそのまま読めます。プレイには `index.html` だけで十分です。開発時はリポジトリ全体を手元に残してください。

Node.js 22 以上をインストールし、リポジトリのルートで以下を実行します。

```sh
npm ci
npm test
npm run build
```

Web 配信用には ImageMagick を用意し、単体版のビルド後に `node tools/build.mjs --web` を実行します。`assets/` を含む `public/web/` を HTTP または HTTPS で配信してください。格納庫ではメッシュとアニメーション用のリグをすべて読み込み、小さなテクスチャで操作を開始できます。その後、端末に合わせた元のテクスチャに切り替わります。出発時に軌道表示用の画像を読み込み、天体への接近時や衛星一覧の表示時に詳細な地図を取得します。操縦席の質感や降下音も必要に応じて読み込みます。読み込み中は進行状況が表示され、失敗した場合は再試行できます。`?perf=1` で FPS、最大フレーム時間、テクスチャ数、ジオメトリ数、対応環境では JS ヒープ使用量を表示できます。

オフライン版は文明の旅の各章、目的地 26 か所と内部空間 16 か所のスクリプトを未実行の状態で格納します。Web 版では `assets/` 内の個別の JavaScript モジュールとして配信します。標高データは該当するモジュールと一緒に読み込まれます。退出時にモデル、影、反射用の描画領域を解放します。`node tools/check-exploration.mjs --atlas` と `node tools/check-systems.mjs --weather` で観光と気象の動作を個別に確認できます。

地球マップでは訪問先で使うテクスチャだけをデコードし、移動時に GPU 上のテクスチャを解放します。スマートフォンでは小さい画像を使います。PC 版の長城のれんがと石畳には、2K のカラー画像と法線、粗さのマップを使っています。

石材、木材、金属、雪、植生のテクスチャは各地で共有します。釉薬をかけた瓦、格子、ステンドグラスの模様は訪問時に描画します。銅像のメッシュをデコードするのはニューヨークだけです。水辺では到着時に岸の水深と水底の色を記録します。海南島と同じ波のモデルを使い、水流、泡、映り込みを場所に合わせて調整しています。ラクダの毛とペンギンの羽毛のテクスチャは、それぞれの観測地で読み込みます。動物の足元は地面の起伏に合わせて動きます。

同梱素材は `npm ci` の後に `npm run build` だけで再ビルドできます。新しいテクスチャを圧縮するには、ビルド前に `MAGICK_BIN` に ImageMagick の `magick` 実行ファイルのパスを、`LITEPNG_BIN` に LitePNG の実行ファイルのパスを設定します。配布版の JPEG 品質はカラーが 86、法線と材質のマップが 90 です。PNG には LitePNG の `medium` を使います。解像度は維持され、圧縮結果はキャッシュされます。処理済みの画像を再圧縮せず、`public/` 内の元ファイルも変更しません。

初回の素材展開が終わるまで、ダウンロードした `index.html` を残しておいてください。`npm test` と `npm run build` は、このファイルから不足しているモデル、テクスチャ、効果音を復元します。`npm run assets` で素材だけを展開することもできます。`public/` にある既存のファイルは保持されます。ビルド後は新しい `index.html` を開いて動作を確認できます。

| 変更したい箇所 | 関連ファイル |
| --- | --- |
| スタート画面、モデル表示、バージョン表示 | [src/main.js](src/main.js) · [src/index.html](src/index.html) · [src/ui.css](src/ui.css) |
| 表示言語と翻訳 | [src/i18n.js](src/i18n.js) · [src/messages.js](src/messages.js) · [src/field-text.js](src/field-text.js) |
| 操縦とコックピット | [src/dynamics.js](src/dynamics.js) · [src/flight.js](src/flight.js) · [src/avionics.js](src/avionics.js) |
| 巨大惑星の大気 | [src/giant-dive.js](src/giant-dive.js) · [src/storm-sky.js](src/storm-sky.js) · [src/atmospheric-paths.js](src/atmospheric-paths.js) · [src/storm-fields.js](src/storm-fields.js) · [src/planet-probes.js](src/planet-probes.js) |
| 着陸地点の気象と遠隔観測 | [src/climate.js](src/climate.js) · [src/surface-weather.js](src/surface-weather.js) · [src/remote-weather.js](src/remote-weather.js) · [src/polar-vents.js](src/polar-vents.js) · [src/sodium-tail.js](src/sodium-tail.js) |
| 衛星着陸と画像 | [src/moon-sites.js](src/moon-sites.js) · [src/moon-land.js](src/moon-land.js) · [src/moon-effects.js](src/moon-effects.js) · [src/moon-directory.js](src/moon-directory.js) · [src/map-catalog.js](src/map-catalog.js) · [src/solar-bodies.js](src/solar-bodies.js) |
| 6 つの環と破片、誘導航路 | [src/rings.js](src/rings.js) · [src/ring-field.js](src/ring-field.js) |
| 軌道、ワームホール、光速航行、シールド | [src/systems.js](src/systems.js) · [src/passage.js](src/passage.js) · [src/rift.js](src/rift.js) · [src/lightspeed.js](src/lightspeed.js) · [src/barrier.js](src/barrier.js) |
| ブラックホール、飛行、計器 | [src/black-hole.js](src/black-hole.js) · [src/infall.js](src/infall.js) · [src/nadir.js](src/nadir.js) · [src/nadir-ui.js](src/nadir-ui.js) · [src/engine-audio.js](src/engine-audio.js) |
| 重力、光源、地形 | [src/survey.js](src/survey.js) · [src/daylight.js](src/daylight.js) · [src/landforms.js](src/landforms.js) · [src/relief.js](src/relief.js) |
| 海岸の地形と潮間帯の生き物 | [src/coasts.js](src/coasts.js) · [src/island.js](src/island.js) · [src/outer-shore.js](src/outer-shore.js) · [src/strand.js](src/strand.js) |
| 地球マップ、各地のモデルと光源 | [src/earth-travel.js](src/earth-travel.js) · [src/earth-catalog.js](src/earth-catalog.js) · [src/earth-studio.js](src/earth-studio.js) · [src/earth-light.js](src/earth-light.js) · [src/earth-paint.js](src/earth-paint.js) · `src/site-*.js` · `src/room-*.js` · [src/earth-halls.js](src/earth-halls.js) |
| 標高データと再生成用ツール | [src/earth-elevations.js](src/earth-elevations.js) · [src/earth-relief.js](src/earth-relief.js) · [tools/terrain.mjs](tools/terrain.mjs) |
| 各地の造形、質感と水面 | [src/earth-details.js](src/earth-details.js) · [src/earth-craft.js](src/earth-craft.js) · [src/earth-ornament.js](src/earth-ornament.js) · [src/earth-surfaces.js](src/earth-surfaces.js) · [src/earth-water.js](src/earth-water.js) · [src/earth-garden.js](src/earth-garden.js) · [src/earth-fauna.js](src/earth-fauna.js) · [src/earth-coats.js](src/earth-coats.js) |
| 波、水面の反射と足跡 | [src/lagoon.js](src/lagoon.js) · [src/lagoon-water.js](src/lagoon-water.js) · [src/coastal-views.js](src/coastal-views.js) · [src/surf-field.js](src/surf-field.js) · [src/shore-effects.js](src/shore-effects.js) |
| 章の選択、歩行、再生操作 | [src/chapters.js](src/chapters.js) · [src/roaming.js](src/roaming.js) · [src/chronicle.js](src/chronicle.js) |
| 母艦、宇宙港、海底 | [src/chapter-carrier.js](src/chapter-carrier.js) · [src/chapter-skyport.js](src/chapter-skyport.js) · [src/chapter-depths.js](src/chapter-depths.js) |
| 恒星、時間旅行、終章 | [src/chapter-evolution.js](src/chapter-evolution.js) · [src/chapter-eras.js](src/chapter-eras.js) · [src/chapter-origin.js](src/chapter-origin.js) |
| 素材の展開とパッケージ作成 | [tools/assets.mjs](tools/assets.mjs) · [tools/build.mjs](tools/build.mjs) · [tools/litepng.mjs](tools/litepng.mjs) · [tools/jpeg.mjs](tools/jpeg.mjs) · [tools/models.mjs](tools/models.mjs) |

ビルド時にゲーム本体と Three.js を 1 本のスクリプトにまとめるため、ローカルのファイルを直接開いて遊べます。101 点の素材は HTML に各 1 回だけ格納します。Meshoptimizer で三角形のインデックスを圧縮し、頂点座標、法線、UV を量子化してから GLB を gzip で圧縮します。ボーンのウェイトとアニメーションの値は保持されます。`EXT_meshopt_compression` のデコーダーを内蔵しているため、オフラインでも動作します。[スクリーンショットとプレイ映像](media/) はゲーム本体とは別に保存しています。Blender の制作ファイルは配布物に含まれません。

## ライセンス

- **地球の昼夜**　NASA Earth Observatory の [Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/)（2004 年 7 月、Reto Stöckli、NASA GSFC）と [Black Marble](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/)（2016 年）を使用しています。
- **地球の雲と海面反射**　[Solar System Scope](https://www.solarsystemscope.com/textures/) の Earth Clouds と Earth Specular Map（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）を解像度調整後にグレースケール JPEG に変換し、雲の移動や影、海面の光に使用しています。
- **惑星と衛星のテクスチャ**　[Solar System Scope](https://www.solarsystemscope.com/textures/) の水星、金星の大気と地表、火星、土星、天王星、海王星、月の地図（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）をリサイズして JPEG に変換し、観測画像と合成しています。
- **探査機の観測画像**　[カッシーニによる木星の合成画像](https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/)（NASA/JPL/Space Science Institute）、[USGS Astrogeology](https://astrogeology.usgs.gov/search/) の地図、[NASA Photojournal](https://science.nasa.gov/photojournal/) の写真を使用しています。各ミッションのクレジットと画像番号は[ビルドスクリプト](tools/build.mjs)と単体版 HTML に記載しています。
- **土星、天王星、海王星**には NASA/ESA の[ハッブル宇宙望遠鏡 OPAL](https://doi.org/10.17909/T9G593) 計画 GO13937（研究代表者 A. Simon）の観測データも使用しています。データは NASA との契約 NAS 5-26555 に基づき AURA が運営する STScI が保管しています。衛星 40 個の平均表面重力は [JPL の物理データ](https://ssd.jpl.nasa.gov/sats/phys_par/)から求め、残りはゲーム用の推定値としています。
- 衛星名と軌道データは NASA/JPL の[衛星発見記録](https://ssd.jpl.nasa.gov/sats/discovery.html)と[平均軌道要素](https://ssd.jpl.nasa.gov/sats/elem/)に基づいています。
- 4 か所の地形に [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) の標高を使用しました。SRTM と 3DEP は米国地質調査所の提供です。ノルウェーの地形 © [Kartverket](https://www.kartverket.no/en/api-and-data/terms-of-use) は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) に従い使用しています。範囲を切り出して回転し、再サンプリングしました。[出典一覧](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。
- **独自のプログラムコード** © 2026 yoshikizh。[MIT ライセンス](LICENSE) で公開しています。
- **オリジナルの美術素材**（モデル、キャラクターアニメーション、自作テクスチャ）は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) で公開しています。再利用の際は作者名、作品名、ライセンスへのリンクを記載し、変更した場合はその旨を明記してください。クレジット表記例は「[Veylora Rift](https://github.com/yoshikizh/Veylora-Rift) by yoshikizh · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)」です。
- **寂淵での船体の効果音** は OpenAI Sound で制作し、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) で公開しています。
- **ラクダの毛とペンギンの羽毛のテクスチャ** は OpenAI ImageGen で制作し、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) で公開しています。
- **第三者のライブラリと素材** にはそれぞれのライセンスが適用されます。[Three.js](https://github.com/mrdoob/three.js) と [meshoptimizer](https://github.com/zeux/meshoptimizer) は MIT ライセンスで、両方の許諾文を HTML に収録しています。Poly Haven の [Rock Face 03](https://polyhaven.com/a/rock_face_03) は [CC0](https://creativecommons.org/publicdomain/zero/1.0/) です。撮影は Dario Barresi、画像処理は Rico Cilliers が担当しています。
- **地球マップの素材**には Poly Haven の [CC0](https://polyhaven.com/license) スキャンを使っています。 [Brick Wall 08](https://polyhaven.com/a/brick_wall_08) (Amal Kumar) · [Stone Brick Wall 001](https://polyhaven.com/a/stone_brick_wall_001) (Dimitrios Savva, Rico Cilliers) · [Cobblestone Floor 08](https://polyhaven.com/a/cobblestone_floor_08), [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02), [Rough Wood](https://polyhaven.com/a/rough_wood), [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) (Rob Tuytel) · [White Marble](https://polyhaven.com/a/white_marble) (Dario Barresi) · [Leafy Grass](https://polyhaven.com/a/leafy_grass) (Charlotte Baglioni) · [Tree Small 02](https://polyhaven.com/a/tree_small_02) (Rico Cilliers)
- **地形と水中の描画に使った [Poly Haven](https://polyhaven.com/license) の追加 CC0 素材** · [Snow 02](https://polyhaven.com/a/snow_02), [Sandstone Cracks](https://polyhaven.com/a/sandstone_cracks), [Mossy Rock](https://polyhaven.com/a/mossy_rock), [Coral Ground 02](https://polyhaven.com/a/coral_ground_02), [Rock 06](https://polyhaven.com/a/rock_06) (Rob Tuytel) · [Dark Rock 02](https://polyhaven.com/a/dark_rock_02) (Amal Kumar) · [Sand 03](https://polyhaven.com/a/sand_03) (Charlotte Baglioni) · [Leaves Forest Ground](https://polyhaven.com/a/leaves_forest_ground) (Dario Barresi, Dimitrios Savva)
- **建築に使った [Poly Haven](https://polyhaven.com/license) の追加 CC0 素材** · [Sandstone Blocks 04](https://polyhaven.com/a/sandstone_blocks_04), [Roof Slates 02](https://polyhaven.com/a/roof_slates_02), [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) (Rob Tuytel) · [Old Sandstone 02](https://polyhaven.com/a/old_sandstone_02), [Mossy Sandstone](https://polyhaven.com/a/mossy_sandstone) (Dimitrios Savva) · [Red Plaster Weathered](https://polyhaven.com/a/red_plaster_weathered) (Amal Kumar) · [Stone Tiles 02](https://polyhaven.com/a/stone_tiles_02) (Charlotte Baglioni)
- ニューヨークの像には Metron3D 制作の [Statue of Liberty 3D Scan](https://sketchfab.com/3d-models/statue-of-liberty-3d-scan-8e808365b5a6453497826b114b02f155) を使用しました。[Zenodo](https://zenodo.org/records/10355435) で公開され、ライセンスは [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) です。原作は縮尺模型のスキャンです。台座を除去し、向きの調整、平滑化、ポリゴン削減を行い、緑青と金箔の質感や照明を加えました。
