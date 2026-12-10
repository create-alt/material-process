# GAで通信を創発させるなら、まず表引きのLewis型ゲームを作る

最初に実装するタスクとして最も適しているのは、送信者だけが見える状態(餌の場所や捕食者の種類)を記号で伝え、受信者がその記号だけを頼りに行動を選ぶ **N 状態の Lewis 型シグナリングゲーム**である。ゲノムを「状態→信号」表と「信号→行動」表という 2 本の整数配列にすれば適応度評価は表引きだけで済み、16 個体×8 世代で回した前回の流体シミュレーションと違って、数百個体×数百世代を素の JavaScript で回せる見込みが立つ。このタスクでは成功率が偶然水準の 1/N から 1 へ、相互情報量 I(状態; 信号) が 0 から log2 N へ動くので、「ランダムな信号が規則的になること」と「通信のおかげでタスクが解けること」を同じ画面の数値として示せる。先行研究は 1990 年代の人工生命(MacLennan、Oliphant、Werner & Dyer、Cangelosi & Parisi)から、進化ロボティクス(Floreano ら)、名古屋大学や北海道大学の研究、シグナリングゲーム理論(Skyrms ら)、深層学習の創発コミュニケーションまで約 35 年分あり、結論はよく一致している。通信が進化するのは、送信者だけが知る情報があり、かつ送信と受信の両方が報われる(またはクローンチームをチーム単位で選択する)ときで、聞き手だけが得をする設計や利害が対立する設計では進化しないか、欺瞞に向かう。状態数が 3 以上になると、複数の状態が同じ信号に潰れたまま止まる partial pooling という既知の罠があり、これは避ける対象であると同時に、観察して説明できる現象でもある。第 2 段階には、同じ骨格を 2 次元空間に載せた「餌・毒+1 ビット光」の採餌(Floreano 型)を勧める。ただし本調査では論文の本文を 1 本も開けておらず、書誌と定性的な結論は検索結果・抄録・公式コードで確認したものの、集団サイズや世代数といった実装数値の多くは未検証である。

> **検証範囲についての注意** 調査セッションのネットワーク設定が論文サイトを遮断し、Web 検索の回数上限にも達したため、調査者は論文の本文を 1 本も開けていない。本レポートが事実として書いているのは、検索結果、出版社や抄録データベースのレコード、および(深層学習系の一部のタスクと指標については)公式コードリポジトリで確認できた内容に限る。調査者の記憶にしかない数値は載せていないか、「未検証」と明記した。集団サイズ・世代数・突然変異率などの提案値は調査者の見積りであり、文献値ではない。残っている不確かさは終盤の「未検証の事項と、確かめるために必要なこと」にまとめた。

## 先行研究は6系統あり、「誰の適応度が上がるか」が共通の軸になる

関連する先行研究は 6 つの系統に分かれるが、どの系統を読むときも「通信が成功したとき誰の適応度が上がるか」を見れば結果をほぼ予測できる。話者と聞き手の両方が報われる設定(MacLennan、Nowak & Krakauer、Oliphant の第 1 実験、チームで評価する Jim & Giles)では通信は確実に創発し、聞き手だけが得をする設定や、生存・繁殖を通じて間接的にしか報われない設定(Werner & Dyer、Ackley & Littman、Cangelosi & Parisi、Reggia ら)では追加の条件が要る。この区分は調査者による整理だが、今回の企画(ランダムな信号→GA→協調タスクの効率化)は前者に属し、最も創発が確実な領域にある。分野の入口としては、シミュレーション研究を「エージェントが環境に埋め込まれているか(situated / nonsituated)」と「信号に内部構造があるか(structured / unstructured)」の 2 軸で分類した Wagner らのレビュー ([Wagner et al. 2003](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf)) が最も使いやすく、統語と反復学習に重点を置く Kirby のレビュー ([Kirby 2002](https://dblp.org/db/journals/alife/alife8.html)) と、ロボット系の研究を集めた編著書 ([Nolfi & Mirolli 2010](https://link.springer.com/doi/10.1007/978-3-642-01250-1)) がそれを補う。

### 1990年代の人工生命研究が、GAで信号が生まれる条件を切り分けた

出発点は MacLennan の synthetic ethology である。エージェント(simorg)は有限状態機械で、遺伝子型はその遷移表であり、各個体は自分だけが読める私的な「ローカル環境」を持ち、全員が読み書きできる共有環境に記号を書き込む。受信側の行動が発信者と「一致」すると**発信者と受信者の両方に得点が入り**、得点の高い個体ほど交配相手に選ばれやすい(何との一致かの厳密な定義は原典で要確認)([ALife II 会議報告](https://shinyverse.org/larryy/ALife2.html))。通信を許した条件では、通信を抑制した条件より集団の平均適応度がはるかに速く上昇し、各 5000 回以上の breeding cycle を回した続報では、信号を 2 つ組にしないと伝わらない単純な「統語」まで進化した ([MacLennan & Burghardt 1993](https://www.semanticscholar.org/paper/Synthetic-Ethology-and-the-Evolution-of-Cooperative-MacLennan-Burghardt/a691b9a05d56e4bbfe3ccf0b4c89c5ccf4cdb2b8))。MacLennan は創発の前提を 2 つに絞っている。個体が、他個体には見えないが他個体にとって有益な情報を知覚できること、そして発信者が受信者に検出できる変化を環境に起こせることである。この実験は Noble & Cliff が追試し、通信の進化は再現されたが原論文との相違もあったと報告したうえで、「進化が働くことを示すだけ」の研究では不十分で、対照条件と理論生物学への接地が要ると批判した ([Noble & Cliff 1996](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf))。

報酬の帰属を最も明快に切り分けたのは Oliphant である。集団全体が「状態→記号」とその逆写像を共有している状態を Saussurean 通信と呼び、GA で 4 つの条件を比べた。送信と受信の両方が上手いことに淘汰圧がかかれば進化し、**受信側だけに淘汰圧をかけると進化しない**。同じ相手と繰り返し相互作用できる場合と、集団を空間的に配置して近傍が遺伝的に似るようにした場合(血縁選択。遺伝子を共有する相手を助ける行動が有利になること)には、再び進化する ([Oliphant 1996](https://pubmed.ncbi.nlm.nih.gov/8924637/))。Nowak & Krakauer の言語ゲームも同じ前提に立つ。話者の行列 P と聞き手の行列 Q を持つ 2 個体の利得を F(L,L) = Σ_i Σ_j p_ij q_ji と置き、話者と聞き手の両方が報われると仮定したうえで、聞き手だけが得をするなら言語の進化には協力が必要になると明記している。同論文は、聞き誤りがあると区別して伝えられる対象数に上限(error limit)が生じ、少数の聞き分けやすい音を組み合わせて語を作ればそれを越えられることも示した ([Nowak & Krakauer 1999](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182))。Levin は、相互理解を報酬とする GA だけで(個体学習なしに)有意だが不完全な水準の理解が達成され、集団が 1 つの符号化方式に落ち着くと報告している ([Levin 1995](https://scilit.com/publications/7d3343a9e815a389511492802e29edc2))。

話者に直接の報酬を与えない研究は、空間とニューラルネットを使う点でも共通する。Werner & Dyer は 2 次元格子上で、目の見えるメスが音を出し、音しか聞こえないオスがメスにたどり着けたときだけ繁殖できる配偶者探索を設定し、音が聞き手の取るべき行動に対応する通信系が徐々に進化することを示した ([Werner & Dyer 1991/92](https://mailman.srv.cs.cmu.edu/pipermail/connectionists/1990-November/012855.html))。Cangelosi & Parisi は、キノコの食用・有毒を見分けられる位置にいる個体が信号を出し、受け手がそれを聞いて近づくか避けるかを決める採餌課題をニューラルネット+GA で進化させ、信号の産出に直接の淘汰圧がなくても、キノコを分類する能力の進化の副産物として「言語」が現れると報告した ([Cangelosi & Parisi 1998](https://research.manchester.ac.uk/en/publications/the-emergence-of-a-language-in-an-evolving-population-of-neural-n/))。ただし同じグループの後続研究は、聞き手だけが得をする言語は標準条件では創発せず、相手が血縁である場合や、言語を自分自身への語りかけにも使う場合などに限って創発するとまとめている ([Mirolli & Parisi 2005](https://www.tandfonline.com/doi/full/10.1080/09540090500177539))。Ackley & Littman は、通信の届く範囲と繁殖の範囲がおおよそ重なる空間モデルなら、話者に直接の利得がなくても血縁選択で通信が創発するが、同時に「情報寄生者」に利用されるニッチも生まれることを示した ([Ackley & Littman 1994](https://langev.com/author/dackley))。生態条件を系統的に振った研究もある。Reggia らは食物探索と捕食者回避の人工世界で、食物信号の進化が食物サイトの密度と 1 か所あたりの量に左右され、捕食者警報は捕食者が 3〜4 体いるだけで創発すると報告し ([Reggia et al. 2001](https://umiacs.umd.edu/node/16536))、Wagner は個体群密度が高いときと資源が乏しいときには信号が進化しないことを示した ([Wagner 2000](https://langev.com/author/kwagner))。

「協調タスクが通信で効率化する」ことを最も直接に示したのは Jim & Giles である。格子上で捕食者 4 体が獲物 1 体を四方から囲む追跡問題に、全員が短いビット列を同時に書き込む共有メッセージボードを加え、GA で捕食者の「言語」を進化させた。言語を進化させると捕獲成績が上がり、言語サイズを増やすとさらに上がり、言語サイズを段階的に増やすと進化時間が大幅に短くなる ([Jim & Giles 2000](https://pure.psu.edu/en/publications/talking-helps-evolving-communicating-agents-for-the-predator-prey/))。Grim らは、動かない個体を 2 次元に敷き詰めた配列の上を食物源と捕食者がさまよう設定で、成功した隣人の模倣や局所化した GA という軽い更新則でも、意味を組み込んでいない音から単純な信号系が創発することを示した ([Grim et al. 2004](https://www.tandfonline.com/doi/abs/10.1080/09528130412331294715))。Di Paolo は、空間的な構造化があれば個体コストがあっても行為協調が進化することを示しつつ、通信を「情報交換」とみなす比喩そのものを批判している ([Di Paolo 1997](https://journals.sagepub.com/doi/10.1177/105971239700600204))。なお、同時期によく引用される Steels の言語ゲーム ([Steels 1995](https://core.ac.uk/download/45445217.pdf)) や Kirby の反復学習モデル ([Kirby 2001](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/81734575)) は、遺伝的進化や淘汰を使わず、自己組織化や世代間の学習で語彙や構成的な構造を創発させる研究であり、GA 系とは別の系譜として読む必要がある。

### 進化ロボティクスは、血縁と選択の単位が正直な信号と欺瞞を分けることを示した

EPFL の Floreano と Keller のグループは、同じ採餌課題で血縁度と選択の単位を操作する実験を重ねた。最初の実験では、餌と毒がどちらも赤い光で示され、近づかないと区別できない。ロボットは青い光を点けて他個体に見せることができ、制御器は結合重みをゲノムに符号化した feed-forward ニューラルネットである。10 台×100 コロニーを 500 世代進化させ、血縁(高/低)×選択の単位(個体/コロニー)の 2×2 を比べたところ、**コロニーが遺伝的に似た個体からなり、選択がコロニー単位で働くときに通信は容易に進化した**。非血縁の個体を個体単位で選択すると、光を出せることが欺瞞的な信号戦略の進化とコロニー成績の低下を招いた。また、いったん確立した通信系は、より効率的な通信系への移行を妨げる傾向があった ([Floreano et al. 2007](https://infoscience.epfl.ch/record/99661))。血縁コロニー・コロニー選択の 20 反復のうち 12 反復は餌の近くで、8 反復は毒の近くで光る信号系に落ち着いており、信号の意味は実行ごとに変わる ([同研究の書籍章版](https://www.researchgate.net/publication/37465080_Evolutionary_Conditions_for_the_Emergence_of_Communication))。

続く研究は条件を一つずつ動かした。10 台のロボットが餌を争う設定(報道記事によれば餌の周りには 8 台分の場所しかない)([National Geographic](https://www.nationalgeographic.com/science/article/robots-evolve-to-deceive-one-another))では、初めはランダムだった発光が、餌に集まる行動の副産物として餌の位置を漏らす手がかりになり、その情報を隠す方向に選択がかかった。ただし情報が減るにつれ抑制への選択圧も弱まるため情報は完全には消えず、情報量が低く通信行動のばらつきが大きい平衡に落ち着いた ([Mitri et al. 2009](https://www.pnas.org/doi/full/10.1073/pnas.0903152106))。群内の血縁度を変えた比較では血縁度と信号の信頼性が強く正に相関し、「信号を出す頻度」は信頼性の指標として使えなかった ([Mitri et al. 2011](https://pubmed.ncbi.nlm.nih.gov/20810436/))。協力的に採餌する 20 集団を 1,000 世代進化させると、同一条件でも 1 信号型が 11 集団、2 信号型が 9 集団に分かれ、分岐は最初の 10 世代以内に始まった。2 信号型の集団で二次色の発光を遮断すると成績が下がることも示されており、信号が実際に機能していることの検証になっている ([Wischmann et al. 2012](https://www.pnas.org/doi/full/10.1073/iti0312109))。Waibel らは同質(クローン)/異質チーム×個体/チーム選択の 4 条件を採餌課題で比べ、最良の組合せは課題が要求する協力の程度に依存すること、先行研究の大半が「同質チーム+チーム単位の選択」を使っていることを指摘した ([Waibel et al. 2009](https://infoscience.epfl.ch/record/111745))。

CNR の Nolfi、IRIDIA の Dorigo、Sussex の Quinn らのグループは、利害対立のない協力課題を使い、信号を適応度で直接報酬しなくても通信が課題解決の副産物として創発することを示した。Ampatzis らのカテゴリ化課題では、適応度関数に信号を有利にする項を入れていないのに音による通信が創発し、群の意思決定を速く頑健にした ([Ampatzis et al. 2008](https://research.aber.ac.uk/en/publications/evolution-of-signaling-in-a-multi-robot-system-categorization-and/))。Trianni & Dorigo は穴回避課題で、直接通信なし・手作りの信号・完全に進化させた信号の 3 戦略を比較している ([Trianni & Dorigo 2006](https://link.springer.com/article/10.1007/s00422-006-0080-x))。Marocco & Nolfi は 4 台のシミュレーションロボットを集団ナビゲーション課題で進化させ、4 種類の信号からなる語彙が自己組織的に生じると報告し ([Marocco & Nolfi 2007](https://www.tandfonline.com/doi/full/10.1080/09540090601015067))、Tuci は遺伝的に同一のエージェント対が音響通信をゼロから進化させる過程を分析した ([Tuci 2009](https://link.springer.com/article/10.1007/s00422-009-0329-2))。一方で Quinn は、専用の通信チャネルを与えたモデルでは通信の「起源」を説明できないと主張し、赤外線近接センサと車輪しか持たないロボットの協調移動から信号的なやりとりが生じることを示した ([Quinn 2001](https://link.springer.com/doi/10.1007/3-540-44811-X_38))。この研究を再検討した Arranz らは、似た行動は創発するもののそれが真に通信なのかは不明で、課題が通信を本当に必要とする("communication hungry")設計になっていないと批判している ([Arranz et al. 2011](https://eprints.soton.ac.uk/197755/))。フェロモン型の間接通信では、Panait & Luke が遺伝的プログラミングでアリの採餌行動を探索した ([Panait & Luke 2004](https://people.cs.gmu.edu/~sean/papers/panait04learning.pdf))。

### 2013年以降の進化的研究は少数だが、手がかりから信号への道筋を具体化した

2013 年以降も進化的手法による研究は続いているが、勾配ベースの深層強化学習に比べると件数は少ない。Grouchy らは、通信チャネルを有効にした 100 回の進化シミュレーションのうち **99 回で単純な指標的(indexical)信号が創発**し、うち 9 集団は信号同士の関係で意味が決まる初歩的な記号的通信に達したと報告した ([Grouchy et al. 2016](https://www.nature.com/articles/srep34615))。単純な信号なら進化だけで頑健に得られることを示す数字である。Bernard らは、餌の場所をその場にいない相手に伝える displaced communication(ミツバチのダンスに相当)を、隠れ層 5 ニューロンの連続時間再帰型ニューラルネット(CTRNN)2 つで制御されるシミュレーションロボットで進化させた。通信は容易に進化したが、設計者が想定した信号の振幅は使われず、**発信の開始遅延と持続時間**が餌位置の符号になった。同論文は、通信は偶発的に情報を漏らす非通信的な行動上の手がかり(cue)から始まり、儀式化によって信号になると結論している ([Bernard et al. 2023](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1010487))。Montes-Gonzalez のプレプリントは、2 台の e-puck と 1 ビット信号という最小構成で、参照的な通信は測定可能な利得があるときに現れ、同等の情報が直接得られるときには消える傾向があると報告する(査読状況は不明)([Montes-Gonzalez 2026](https://arxiv.org/abs/2610.13118))。Aldana-Franco らも、餌場を指し示すことの進化的な重要性を下げると、信号が別の状況で出るようになると報告している ([Aldana-Franco et al. 2024](https://jart.icat.unam.mx/index.php/jart/article/view/1652))。フェロモン型では、Jimenez Romero らがスパイキングニューラルネットを進化的アルゴリズムで最適化し、手で符号化していないフェロモン利用が成立したコロニーのほうが成績が良いことを示した ([Jimenez Romero et al.](https://link.springer.com/article/10.1007/s11721-023-00231-6))。

進化だけで現代的な参照ゲームを解く難しさを示す資料もある。Sirota の修士論文は、エージェントの対を共進化させて反復参照ゲームをプレイさせ、進化のみで訓練したエージェントは偶然水準を大きく上回るものの、勾配ベースの強化学習で達成された水準には届かないと報告した ([Sirota 2019](https://era.library.ualberta.ca/items/2aff2f94-688e-4b36-982a-f9b714db3d61))。Dagan らは参照ゲームで文化進化とアーキテクチャ進化を同時に扱ったが、これは勾配学習と構造進化のハイブリッドである ([Dagan et al. 2021](https://aclanthology.org/2021.eacl-main.260))。群ロボットの信号と社会学習を概観した Cazenille らは、分散的な学習がロボット間の望ましくない競争を生みうると指摘している ([Cazenille et al. 2025](https://royalsocietypublishing.org/rsta/article/383/2289/20240148/112732/Signalling-and-social-learning-in-swarms-of))。

### 日本では名古屋大学と北海道大学の研究が直接の参照先になる

名古屋大学の有田隆也・鈴木麗璽のグループは、この主題を最も一貫して扱っている。Arita & Koyama は、動物の指示的信号に着想を得た単純な通信系モデルで、支配的な共有語が 1 つの状態と複数の状態が交互に現れる動的平衡を報告した ([Arita & Koyama 1998](https://direct.mit.edu/artl/article-abstract/4/1/109/2287/Evolution-of-Linguistic-Diversity-in-a-Simple))。Suzuki & Arita は、送受信の「レベル」が一致したときに通信が成功する単純な計算モデルで、学習なしの進化ではレベルが上がらず、学習(表現型可塑性)があると Baldwin 効果(学習が進化を方向づける効果)が繰り返し生じて通信の適応進化が進むことを示した ([Suzuki & Arita 2008](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/papers/alife08-learncom.pdf))。送信側と受信側が同時に変わらないと利得が出ないという協調問題を、進化だけで越えるのは難しいと読める結果である。同グループには、言語の遺伝的進化と文化進化を統合したエージェントベースモデル ([Azumagakito et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5966417)) と、神経回路を持つアリエージェントが採餌成績で進化するフェロモン通信の起源モデル(中道・有田。掲載先と年は本調査で未確認)([ResearchGate の論文ページ](https://www.researchgate.net/publication/228845496_An_Evolutionary_Simulation_of_the_Origin_of_Pheromone_Communication)) もある。

北海道大学の川村・山本・大内は、進化的に獲得されたフェロモン通信を Shannon のエントロピーと情報量で外部から測り、進化が進むにつれて、フェロモン感覚入力の情報量とフェロモン信号を出す選択の情報量が相関して増えることを確認した ([川村ら 2001](https://eprints.lib.hokudai.ac.jp/repo/huscap/all/64591/))。**信号が意味を持つようになる過程を情報量で測る**というこの方法は、本課題の指標設計の直接の先例である。池上・飯塚・笹原らは、GA で進化させた再帰型ニューラルネットによる 2 体のターンテイキング ([Iizuka & Ikegami 2004](https://arxiv.org/abs/nlin/0310041)) と、共進化するオートマトンによる鳥の歌の統語の進化 ([Sasahara & Ikegami 2007](https://dblp.org/rec/journals/alife/SasaharaI07)) を扱った。JAIST の橋本敬の研究室は構成論的手法による言語進化を主題としている ([JAIST 研究室紹介](http://www.jaist.ac.jp/~hash/JAISTAR.pdf))。日本語で読める入口としては、鈴木・有田による解説 ([鈴木・有田 2014](https://www.alife.cs.is.nagoya-u.ac.jp/~reiji/publications_j.html)) と、有田隆也『人工生命 改訂2版』(医学出版、2002 年)([CiNii Books](https://ci.nii.ac.jp/ncid/BA57086327)) がある。ただし、人工知能学会・情報処理学会・進化計算学会の論文誌を「GA×通信創発」で横断する検索は実行できておらず、日本語文献の網羅性は低い。

### シグナリングゲーム理論は、2状態なら収束し3状態以上で罠が出ると予告する

シグナリングゲーム理論は、表引き型のタスクで何が起こるかを最も正確に予告してくれる。Lewis signaling game は、自然が状態を選び、送信者が信号を送り、受信者が行為を選び、行為が状態と合ったときだけ両者が得をする、完全な共通利益のゲームである ([Argiento et al. 2009](https://econpapers.repec.org/RePEc:eee:spapps:v:119:y:2009:i:2:p:373-390))。哲学者 David Lewis が *Convention*(1969)で論じたもので ([NetLogo Signaling Game の解説](https://ccl.northwestern.edu/netlogo/models/SignalingGame))、状態と信号が N 個ずつなら、両者が 1 対 1 に対応する完全な符号(signaling system)は N! 通りある ([SEP "Evolutionary Game Theory" Notes](https://plato.stanford.edu/entries/game-evolutionary/notes.html))。どれが選ばれるかは恣意的で、それが「慣習」の創発にあたる。signaling system は唯一の進化的に安定な戦略だとされるが(Wärneryd 1993 の結果、[Pawlowitsch による整理](https://papersecon.univie.ac.at/RePEc/vie/viennp/vie0604.pdf))、**進化の動力学が必ずそこへ到達するわけではない** ([Skyrms 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2689717))。2 つ以上の状態が同じ信号に結びつく同音異義(homonymy)や、2 つ以上の信号が同じ状態に使われる同義(synonymy)を含む準最適な状態に落ち着くことがあり ([Pawlowitsch 2008](https://ideas.repec.org/a/eee/gamebe/v63y2008i1p203-226.html))、replicator dynamics(各戦略の頻度が利得に応じて増減する進化モデル)のもとでは、一部の情報だけが伝わる partial pooling 均衡の多くが中立安定である ([Huttegger et al. 2010](https://link.springer.com/article/10.1007/s11229-009-9477-0))。

数値の目安もある。状態が 2 つで等確率なら、成功した選択を強化するだけの単純な学習でも最適な符号へ収束することが証明されている ([Argiento et al. 2009](https://ideas.repec.org/a/eee/spapps/v119y2009i2p373-390.html))。Barrett の強化学習シミュレーションでは、最終成功率が 0.8 未満の試行を失敗とすると、失敗率は **3 状態で 0.096、4 状態で 0.219、8 状態で 0.594** であり、4 状態の失敗例は成功率が約 3/4 の pooling 均衡に落ち着いた。状態の出現確率が不均等だと pooling は増え、負の強化やある種の突然変異を加えると減る(数値は検索結果の抜粋で確認)([Barrett 2006](https://escholarship.org/uc/item/5xr0b0vp))。replicator dynamics でも、等確率の 3 状態で約 4.7% が partial pooling に至るというシミュレーション結果が紹介されている(二次資料経由)([Skyrms 2010 第 5 章](<https://joelvelasco.net/teaching/5330(fall2015)/Skyrms_signals_ch5.pdf>))。突然変異の役割は理論的にも確認されており、replicator dynamics に突然変異を加えた selection–mutation dynamics では長期挙動が送信者側と受信者側の変異率と利得の大きさに依存し ([Hofbauer & Huttegger 2008](https://kli.ac.at/en/publications/kli_publications/view/10136))、有限集団に突然変異を加えると partial pooling が避けられて近似的な signaling system が促される ([Huttegger et al. 2010 の要旨](https://philpapers.org/rec/HUTEDO-2))。格子上で成績の良い隣人を模倣させると、各個体は signaling system を採用するが格子全体は統一されず、地域ごとに異なる符号(方言)が共存する ([Zollman 2005](https://www.cambridge.org/core/journals/philosophy-of-science/article/talking-to-neighbors-the-evolution-of-regional-meaning/313C22052DE4CE50E8AA55B3FE3FAF01))。利害が対立する場合については、Crawford & Sobel の cheap talk(コストのかからない発話)モデルが、何も伝わらない babbling 均衡が常に存在することを示しており ([Crawford & Sobel 1982](https://www.econometricsociety.org/publications/econometrica/1982/11/01/Strategic-Information-Transmission))、Noble の進化シミュレーションも、信号は双方の利益になる場合にのみ進化すると結論している ([Noble 1999](https://eprints.soton.ac.uk/265232))。これらはいずれも replicator dynamics や強化学習についての結果であり、世代交代型の GA についての結果ではない。GA でも同じ構造の罠が現れると予想できるが、失敗率の数値が一致する保証はない。

### 深層学習の創発コミュニケーションは、タスク定義と指標の供給源として使う

2016 年以降の深層学習による創発コミュニケーション研究は、手法こそ勾配法だが、小さく厳密に定義されたタスクと、通信の有無を判定する指標の供給源として使える。標準タスクは 3 群に整理できる。1 往復の referential game では、送信者が対象を見て離散記号を送り、受信者が候補の中から対象を当てる ([Lazaridou et al. 2017](https://openreview.net/forum?id=Hk8N3Sclg))。通信路つきの協調制御には、n 人の囚人が 1 ビットの電球だけで「全員が一度は部屋に来た」ことを伝え合う switch riddle ([Foerster et al. 2016](https://arxiv.org/abs/1605.06676))、レバー引きや交差点制御 ([Sukhbaatar et al. 2016](https://github.com/facebookarchive/CommNet))、動けない speaker が目標の色を伝えて listener が移動する speaker–listener 課題 ([Lowe et al. 2017](https://arxiv.org/abs/1706.02275)。もとになった粒子環境は [Mordatch & Abbeel 2018](https://ojs.aaai.org/index.php/AAAI/article/view/11492)) がある。対話型では、3 属性×4 値の 64 物体について 2 往復の質問応答で属性を当てる Task & Talk がある ([Kottur et al. 2017](https://aclanthology.org/D17-1321/))。公式実装を読むかぎり、これらの多くは**意味 3〜64 個、記号 2〜10 個、エージェント 2〜5 体**の規模で定義されており、画像入力を記号に置き換えれば表引きで表現できる。たとえば speaker–listener は目標色 3 通り・記号 3 個・移動 5 種で ([MPE2 の実装](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_speaker_listener/simple_speaker_listener.py))、switch riddle の n=3 は 6 ステップ・1 ビットである ([JaxMARL の実装](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/switch_riddle))。どのタスクも、ある個体だけが知っている状態を別の個体の行動に反映させなければ解けないという、情報の非対称性で定義されている。

指標については Lowe らの整理が基準になる。メッセージが送信者の観測や行動と統計的に関係していること(positive signaling)と、受信者がメッセージによって行動を変えること(positive listening)は別であり、前者は後者を含意しない。実際、受信者に届く前にメッセージをランダムに攪乱しても、送信者のメッセージと行動の相互情報量(speaker consistency)は 0.198±0.038 で、通常時の 0.202±0.040 とほとんど変わらなかった ([Lowe et al. 2019](https://arxiv.org/pdf/1903.05168))。したがって、メッセージを強制的に差し替えたときの受信者の行動変化(causal influence of communication)や、攪乱したときの成績低下といった**介入にもとづく指標を併用する**必要がある。メッセージが複数の記号からなる場合の構成性は、意味間の距離とメッセージ間の距離の Spearman 順位相関である topographic similarity(topsim)や、メッセージの各位置がどの属性を担っているかを測る positional disentanglement(posdis)で測るのが標準で ([Chaabouni et al. 2020](https://aclanthology.org/2020.acl-main.407/); [EGG の実装](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py))、タスクに成功しても言語が解釈可能・構成的とは限らないことも報告されている ([Kottur et al. 2017](https://aclanthology.org/D17-1321/))。

この文献に現れる「進化」は、確認できた範囲では、世代交代・個体の置換・模倣といった文化進化を世代内の勾配学習と組み合わせたものであり(たとえば [Cogswell et al. 2019](https://arxiv.org/abs/1904.09067)、[Ren et al. 2020](https://github.com/Joshua-Ren/Neural_Iterated_Learning)、[Chaabouni et al. 2022](https://openreview.net/forum?id=AUGBfDIV9rL))、重みそのものを GA で進化させて現代的タスクを解いた研究は、前述の Sirota を除いて確認できなかった。ただしこの点を直接狙った検索は実行できておらず、存在しないとは言えない。全体像をつかむには Lazaridou & Baroni のサーベイ(プレプリント)([Lazaridou & Baroni 2020](https://arxiv.org/pdf/2006.02419)) と、181 本を分類した Peters らのサーベイ ([Peters et al. 2025](https://link.springer.com/article/10.1007/s10458-025-09691-y)) が入口になる。Galke らは、ニューラルエージェントに欠けている要因として記憶の制約と話者・聞き手の役割交替を挙げており ([Galke et al. 2022](https://arxiv.org/html/2204.10590v1))、調査者の見立てでは、どちらも GA なら「表のサイズ制限」と「1 個体が送信表と受信表の両方を持つ設計」として安価に導入できる。

## 通信が進化しない条件は7つあり、どれも設計の段階で避けられる

文献が繰り返し報告する失敗条件は、次の 7 つに整理できる。中央の列は文献で確認できた内容、右の列は本調査が提案する回避策であり、文献が直接検証した処方ではない。

| 進化しない条件 | 文献で確認されていること | 回避策(本調査の提案) |
|---|---|---|
| ① 送信者だけが知る情報がない | 通信が創発するのは、他個体に見えない有益な情報を個体が知覚でき、発信者が受信者に検出できる変化を起こせる場合に限られる ([ALife II 会議報告](https://shinyverse.org/larryy/ALife2.html))。同等の情報が直接得られると参照的通信は消える傾向がある ([Montes-Gonzalez 2026](https://arxiv.org/abs/2610.13118)、プレプリント)。課題が通信を必要としないと、創発した行動が通信かどうかを判定できない ([Arranz et al. 2011](https://eprints.soton.ac.uk/197755/)) | 状態は送信者にだけ見せ、受信者の正解行動を必ずその状態に依存させる。MPE の `simple_spread` のように通信なしで解ける課題 ([OpenAI MPE README](https://github.com/openai/multiagent-particle-envs)) は選ばない |
| ② 聞き手だけが得をする | 受信側だけに淘汰圧をかけると進化しない ([Oliphant 1996](https://pubmed.ncbi.nlm.nih.gov/8924637/))。聞き手だけが得をする言語は標準条件では創発しない ([Mirolli & Parisi 2005](https://www.tandfonline.com/doi/full/10.1080/09540090500177539))。話者に利得のない利他的通信は情報寄生者に利用される ([Ackley & Littman 1994](https://langev.com/author/dackley)) | 成功を送信者と受信者の両方に加点する。または同一ゲノムのクローンチームをチーム得点で選択する。空間構造(近傍との対戦と近傍への子の配置)でも救える |
| ③ 利害が対立する | 非血縁+個体選択では欺瞞的な信号が進化して成績が下がる ([Floreano et al. 2007](https://infoscience.epfl.ch/record/99661))。資源を奪い合うと情報は抑制される ([Mitri et al. 2009](https://www.pnas.org/doi/full/10.1073/pnas.0903152106))。信号は双方の利益になる場合にのみ進化する ([Noble 1999](https://eprints.soton.ac.uk/265232))。利己的なエージェントは、ゲームの意味に接地されていない cheap talk を有効に使えない ([Cao et al. 2018](https://arxiv.org/abs/1804.03980)) | 報酬を共有する。競争や個体選択は、通信の崩壊を観察するための発展課題としてトグルで足す |
| ④ 立ち上がり問題 | 信号を出す能力と信号に応答する能力は、相手側の能力が集団に存在するまで、どちらも適応的に中立に見える。血縁選択と事前適応済みのネットワークを使っても、良い通信系が進化したのは 10 反復中 7 反復だった ([Mirolli & Parisi 2008](https://marcomirolli.wordpress.com/wp-content/uploads/2023/07/mirolliparisi2008howproducerbiases-1.pdf))。時間的に延びた課題では通信と行動の同時探索が難しい ([Eccles et al. 2019](https://arxiv.org/abs/1912.05676)) | 第 1 段階は 1 往復・少数記号・表引きにする(ランダムな送信表でも信号は最初から状態に依存する、というのは調査者の推論)。信号を出すこと自体へのボーナスは要らないので ([Ampatzis et al. 2008](https://research.aber.ac.uk/en/publications/evolution-of-signaling-in-a-multi-robot-system-categorization-and/))、入れない |
| ⑤ partial pooling / pooling | 状態数 3 以上では、一部の状態が同じ信号に潰れたまま安定しうる ([Pawlowitsch 2008](https://ideas.repec.org/a/eee/gamebe/v63y2008i1p203-226.html); [Huttegger et al. 2010](https://link.springer.com/article/10.1007/s11229-009-9477-0))。強化学習での失敗率は 3 状態 0.096、4 状態 0.219、8 状態 0.594 で、状態確率が不均等だと増える ([Barrett 2006](https://escholarship.org/uc/item/5xr0b0vp)) | N は 3〜5、状態は等確率から始める。成功率が 2/3(N=3)や 3/4(N=4)で止まったら罠と診断する。複数の乱数 seed で頻度を数える |
| ⑥ 突然変異ゼロ・極小集団 | 突然変異のない小集団はさまざまな状態に吸収されうるが、突然変異を加えた有限集団は partial pooling を避けやすい ([Huttegger et al. 2010 の著者版](https://sites.socsci.uci.edu/~shuttegg/bio/Huttegger&al2009.pdf))。長期挙動は送信者側・受信者側の変異率に依存する ([Hofbauer & Huttegger 2008](https://kli.ac.at/en/publications/kli_publications/view/10136)) | 変異率を 0 にせず、送信表と受信表の両方にかける。集団は 50〜200(見積り) |
| ⑦ 空間・生態条件とニューラルネット表現 | 高密度や資源不足では信号が進化しない ([Wagner 2000](https://langev.com/author/kwagner))。逆に、エージェント密度がしきい値を超えて初めて信号が広がる例もある ([Reggia et al. 2001](https://langev.com/pdf/reggia01conditionsEnabling.pdf))。ニューラルネット+連続チャネルでは、想定外の手がかり型の通信が先に進化する ([Bernard et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10079217))。感覚入力が限られ通信が間接的にしか報われないナビゲーション課題では、NEAT でも標準 GA でも信号系が得られなかったという学生レポートがある ([Allen & Ballen 2012](https://www.cs.swarthmore.edu/~meeden/cs81/s12/papers/KristenPeterPaper.pdf)、査読なし) | 第 1 段階では空間とニューラルネットを使わない。第 2 段階で導入するときは、離散 1 ビット信号とクローンチームから始める |

①〜③は適応度の構造の問題であり、実装の工夫では取り返せない。逆に言えば、情報の非対称性を作り、成功を双方に加点するだけで、最も確実に創発する領域に入れる。④〜⑥は動力学の問題で、表引き型の小さなゲームを選べば理論が予告する形で現れるので、失敗しても原因を特定しやすい。⑦は空間とニューラルネットを導入したときに初めて効いてくるため、第 2 段階の課題として切り離すのがよい。これとは別に、通信が創発しても最初に広まった符号が居座るという経路依存がある。Floreano らは確立した通信系がより効率的な系への移行を妨げると報告し、Wischmann らの集団は最初の 10 世代以内に 2 種類の戦略へ分岐した。これは失敗ではなく、乱数 seed ごとに結果が変わることを前提に実験を組むべきだという教訓である。

「進化しない」とは逆向きの誤り、つまり進化していないのに進化したと見誤る危険にも備えが要る。メッセージのエントロピーは「使い分けの多様さ」しか示さず、ランダムな発信でも最大になる。査読のない実践報告ではあるが、ある個人プロジェクトは、メッセージエントロピーが最大値の 98〜99.6% に達していてもメッセージと目標の相互情報量は最大値の 0.9〜13.5% にとどまり、同一設定の 3 seed で相互情報量が 99.7%・0.0%・55.3% に分かれたと報告している ([ara-5/multi-agent-system](https://github.com/ara-5/multi-agent-system))。文献の指摘を合わせると、「通信が創発した」と主張するには、通信なしの条件より成績が高いこと、信号を攪乱・遮断すると成績が落ちること、I(状態; 信号) が高いこと、信号が受信者の行動を実際に変えていること、複数の seed で再現することの 5 点をそろえるのが安全である(この 5 点セットは調査者による整理)。

## 候補タスク10種を3つの要求で比べると、表引き型の信号ゲームが上位を占める

先行研究から集めた 10 種の候補を、企画の 3 つの要求、すなわち ① ランダムな信号から規則的な信号への遷移が目に見えること、② 通信による課題効率の向上が対照条件との差として測れること、③ 素の GA とブラウザ上の JavaScript で回せることに照らして比べた。◎○△×は調査者の判断であり、文献が与えた評価ではない。

| # | 候補タスク | もとになる研究 | ① 遷移の見えやすさ | ② 効率向上の測りやすさ | ③ 素の GA+ブラウザ | 既知の失敗モード |
|---|---|---|---|---|---|---|
| 1 | **N 状態の Lewis 型ゲーム**(送信者だけが餌の場所や捕食者の種類を見て記号を送り、受信者が行き先や逃げ方を選ぶ。表引きゲノム) | Lewis・Skyrms の理論、MacLennan & Burghardt 1993、Oliphant 1996、NetLogo Signaling Game | ◎ 状態×信号の集計表が、ぼやけた一様分布から 1 対 1 対応へ変わる。I(S;M) が 0 から log2 N へ | ◎ 成功率が 1/N から 1 へ。通信遮断の対照は 1/N に張り付く | ◎ 評価は表引きのみ | N≥3 で partial pooling(成功率 2/3 や 3/4 で停滞)。不均等な状態確率で pooling。信号が余ると同義語が残る。最初に広まった符号への固定。受信者のみ加点で不成立。変異 0・極小集団での吸収 |
| 2 | **方向伝達型の採餌**(餌の方向 K 種を伝える。近い方向に部分点。ミツバチのダンス型) | Bernard et al. 2023、生物学的背景は Riley et al. 2005 | ○ 部分点で段階的に改善する見込み(未検証の仮説) | ◎ 餌の回収量として見える | ◎ 表引き+距離計算 | 1 の失敗モードに加え、大まかな方向だけを伝える粗い符号で止まる可能性 |
| 3 | **属性値 referential / reconstruction ゲーム**(2 属性×4 値=16 意味、メッセージ長 2、語彙 4) | Chaabouni et al. 2020、Ren et al. 2020(64 物体・長さ 2・語彙 8)、EGG | ◎ 構成性(topsim、posdis)の上昇まで見せられる | ○ 成功率と通信遮断時との差 | ○ 表引きで表現できるが探索空間が広く、GA で解けた実証は未確認 | 成功しても符号が構成的とは限らない。汎化と構成性は別物。1 つの位置だけが情報を運ぶ符号でも posdis が高く出うる(調査者の推論) |
| 4 | **格子空間版の Lewis 型ゲーム**(近傍とだけ対話し、子を近傍に置く) | Zollman 2005、Oliphant 1996 の空間条件、Grim et al. 2004 | ◎ 方言の領域が色のパッチとして見える | ○ 局所的な成功率 | ○ 近傍数×N 回の表引き | 全体が 1 つの符号に統一されない。方言の境界で成功率が下がる |
| 5 | **餌・毒+1 ビット光の 2 次元採餌**(小さなニューラルネット、クローンチーム) | Floreano et al. 2007、Mitri et al. 2009、Wischmann et al. 2012 | ○ 状況(餌の近く/毒の近く/その他)×発光の頻度表で示す。信号の意味は実行ごとに変わる | ◎ 採餌得点を光なしの対照と比べる | ○ 見積りでは実時間で回るが、縮小版で通信が創発するかは未検証 | 非血縁+個体選択で欺瞞。資源競争で情報抑制。確立した信号系への固定。ニューラルネットは想定外の手がかり型通信に流れやすい |
| 6 | **追跡問題+メッセージボード**(捕食者 4 体が獲物を包囲) | Jim & Giles 2000 | △ ビット列の意味を読み解きにくい | ○ 捕獲成績で測れる。原論文では言語あり>言語なし | △ 方策の表が大きくなりやすく、評価に多数の試行が要る。原論文のパラメータは未確認 | 通信なしでもある程度解ける課題なので、通信の寄与が小さく見えうる(調査者の判断)。評価コストとノイズ |
| 7 | **キノコ採餌の食用/有毒信号**(ニューラルネット) | Cangelosi & Parisi 1998、Mirolli & Parisi 2005 | ○ | ○ 採餌量 | △ 世界の仕様に未確認事項が多い | 聞き手だけが得をする構造のため、標準条件では創発しない。移動・知覚の進化と絡んで遅くノイズが大きい |
| 8 | **Switch riddle**(n=3、電球 1 ビット、6 ステップ) | Foerster et al. 2016 | △ プロトコルは読めるが直感的でない | ○ 電球を固定した対照との差 | △ 時刻や入室回数の記憶を符号化する必要があり、表形式で解けるかは未確認 | 原実装は再帰型ニューラルネットを使う。報酬は +1/−1/0 のみ |
| 9 | **フェロモン採餌**(放出条件と追従の進化) | Panait & Luke 2004、川村ら 2001、中道・有田、Jimenez Romero et al. | △ 恣意的な符号の創発ではなくパラメータの収束。情報量で測ることはできる | ○ 採餌量 | △ フェロモン場の更新が要り、評価が重い | AntFarm の個人による追試では、フェロモンを落とす能力は進化したが、道しるべをたどって餌場に戻る能力は進化しなかった ([Wiley](https://keithwiley.com/artificialLife/antColony.shtml))。「信号の意味」の分析が難しい |
| 10 | **ホタルの同期/quorum sensing** | Mirollo & Strogatz 1990、Czárán & Hoekstra 2009 | × 同期は固定ルールだけで創発し、GA の寄与が見えない | △ | ◎ | 課題の趣旨(GA による信号の規則化)とずれる。quorum sensing では、貢献せず利益だけ得る cheater に搾取されうる |

表から読み取れるのは、見た目の派手さと分析のしやすさがトレードオフになっていることである。エージェントが動き回る空間型(5〜7、9)は画面映えするが、移動や知覚の進化と通信の進化が絡み合い、通信が間接的にしか報われず、生態パラメータにも左右される。表引き型(1〜4)は抽象的だが、3 つの要求をすべて満たし、失敗の仕方まで理論が予告している。しかも表引き型は見た目を後から自由に着せ替えられる。ベルベットモンキーが leopard・eagle・snake に対して鳴き分け、聞いた個体がそれぞれ木に登る・見上げる・下を見るという観察 ([Seyfarth et al. 1980](https://pubmed.ncbi.nlm.nih.gov/7433999/)) は「捕食者 N 種→信号→逃げ方 N 種」という Lewis 型ゲームにそのまま写せるし、ミツバチのダンスが方向と距離を伝え最後は局所探索に頼るという観察 ([Riley et al. 2005](https://www.nature.com/articles/nature03526)) は方向伝達型(候補 2)の着想元になる。一方、全結合した同一の振動子は固定ルールだけでほぼ必ず同期すること ([Mirollo & Strogatz 1990](https://www.scilit.net/publications/c939d8180447b5c6afdedc7afd76aade)) が示すとおり、ホタル型では GA の出番が薄い。quorum sensing 型は協力と通信の共進化を扱えるが ([Czárán & Hoekstra 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2722019))、進化するのは放出率としきい値であって符号ではない。

表に載せなかったものでは、Hanabi(2 人でも観測 658 特徴・行動 21 種)([JaxMARL の実装](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/hanabi)) や交渉ゲームは規模が大きすぎ、専用チャネルを持たない Quinn 型と、時間積分に依存する Ampatzis 型は、単純化すると本質が失われるか、通信かどうかの判定自体が難しい。

## 推奨は「餌場所を伝えるLewis型ゲーム」を先に作り、2次元採餌を後に足す二段構え

第 1 段階に候補 1 を推す理由は 3 つある。第一に、3 つの要求をすべて最高評価で満たす唯一の候補である。第二に、決定論的な表どうしなら全状態を総当たりで評価できるので評価ノイズがなく、指標を標本誤差なしに計算できる。第三に、対照条件を切り替えるだけで Oliphant(受信者のみ加点では進化しない)や MacLennan(通信を抑制すると適応度が上がらない)の中心的な結果を同じ画面で再現でき、後から空間や複数記号に拡張する骨格としても使える。Wagner らの分類に当てはめれば、第 1 段階は nonsituated・unstructured、2 次元採餌は situated・unstructured、属性値ゲームは structured に相当する(この対応づけは調査者によるもの)。

課題の見せ方は「N か所の餌場のうち 1 か所にだけ餌がある。送信者だけが場所を知っていて記号を 1 つ出し、受信者はその記号だけを見て行き先を選ぶ」とするのが分かりやすい。推奨する設計を次の表にまとめる。数値はすべて調査者の見積りであり、実装して調整する前提の出発点である。

| 設計項目 | 推奨 | 根拠と注記 |
|---|---|---|
| タスクの規模 | まず N=M=3(状態 3・信号 3)で動作確認し、N=M=4〜5 を本実験にする。状態は等確率 | N=2 はゲノムの組合せが 4×4=16 通りしかなく、初期集団に解が含まれて「創発」に見えない。N=3 は 729 通り(signaling system は 6 通り)、N=4 は 65,536 通り(同 24 通り)。組合せ数は単純計算 |
| ゲノム | 送信表(長さ N、各要素 0..M−1)+受信表(長さ M、各要素 0..N−1)の整数配列。1 個体が両方を持つ | Oliphant や Nowak らのモデルも 1 個体が送信・受信の両機能を持つ。整数配列なので前回課題の選択・交叉・突然変異を流用できる |
| 初期集団 | 全要素を一様乱数で初期化 | 初期の成功率は 1/N、集団全体で見た I(S;M) はほぼ 0 になる |
| 適応度 | 各個体をランダムな K 人(または全員)と組ませ、送信者役と受信者役の両方で全状態を総当たりする。成功 1 回ごとに**送信者と受信者の両方に 1 点** | Oliphant の第 1 条件と MacLennan の「両者に credit」に対応する。決定論的な表なので評価ノイズがない |
| 集団と選択の構造 | 主条件は単一集団でのランダムな組合せ。対照として、同一ゲノムどうしのクローンチームをチーム得点で選択する条件を置く | 主条件では集団が 1 つの慣習に合意していく過程が見える。クローン条件は Floreano らの成功条件にあたるが、各ゲノムが自分の中で整合すれば足りるので、集団全体の合意は見えなくなる(調査者の推論) |
| 選択と交叉 | 選択は手持ちの方式(トーナメント選択やエリート保存)でよい。交叉は ON/OFF を切り替えられるようにする | 古典研究の選択方式の大半は確認できていない。異なる符号どうしの交叉が合意形成を助けるか妨げるかについて、文献的な根拠は見つかっていない |
| 突然変異 | 遺伝子あたり 1〜5% 程度(見積り)。送信表と受信表の両方にかけ、0 にはしない | 理論では突然変異が pooling からの脱出を助ける。数値は文献値ではない |
| 集団サイズと世代数 | 集団 50〜200、200〜500 世代(見積り)。前回の 16 個体×8 世代は「小さすぎると何が起こるか」を見る比較条件として残す | 理論・関連研究の規模からの見積りで、素の GA での収束世代数を報告した文献値は得られていない |
| 対照条件 | (a) 通信遮断:受信者に届く信号をランダムに差し替える。(b) 受信者のみ加点。(c) 変異率 0 と過大な変異率。(d) 進化後の集団で信号をシャッフルするアブレーション。(e) 乱数 seed を変えた複数回の実行 | (a) は成功率が 1/N に張り付くはず。(b) は Oliphant の第 2 条件の再現。(d) は受信者が信号を実際に使っている証拠になる。(e) では partial pooling で止まった回数を数える |
| 世代ごとに描く指標 | 成功率 π(平均と最良)、相互情報量 I(S;M)、条件付きエントロピー H(M\|S)、使用信号数、同義語・同音異義語の数、個体間の送信表の平均 Hamming 距離。常時表示として集団の p(m\|s) のヒートマップ | 下の式を参照。ヒートマップは、一様にぼやけた行列が 1 対 1 の対応に変わる瞬間を見せる |
| ログ | 世代ごとに(状態, 信号, 行動)の 3 つ組を保存する | EGG が検証時に入力・メッセージ・受信者出力を全列挙する方式にならう。後からどの指標も計算できる |

指標は、集団の送信表と受信表を集計した頻度から次のように計算する。式は情報理論の教科書的な定義であり、特定の論文からの引用ではない。

```text
p(s)   : 状態 s の出現確率(等確率なら 1/N)
p(m|s) : 状態 s のとき信号 m を出す個体の割合(集団の送信表を集計)
q(a|m) : 信号 m を受けて行動 a を選ぶ個体の割合(集団の受信表を集計)
p(m)   = Σ_s p(s) p(m|s)

成功率               π      = Σ_s p(s) Σ_m p(m|s) q(s|m)
相互情報量           I(S;M) = Σ_s Σ_m p(s) p(m|s) log2[ p(m|s) / p(m) ]
条件付きエントロピー H(M|S) = − Σ_s p(s) Σ_m p(m|s) log2 p(m|s)
```

3 つの指標は別々のことを測っている。H(M|S) は「同じ状況で出す信号のばらつき」で、0 に近づけば信号が規則的になったことを示す。I(S;M) は信号が状態について運ぶ情報量、π は課題の成績である。期待される値は次のとおりで、**成功率が 2/3 や 3/4 で止まったら partial pooling に入ったと判定できる**。

| 集団の状態 | 成功率 π | I(S;M) | H(M\|S) |
|---|---|---|---|
| ランダムな初期集団 | 1/N | ほぼ 0 | ほぼ log2 M |
| partial pooling(N=3、2 状態が同じ信号) | 2/3 | 0.918 bit | 0 |
| partial pooling(N=4、1 組の状態が同じ信号) | 3/4 | 1.5 bit(本レポートの計算) | 0 |
| signaling system(完全な 1 対 1 対応) | 1 | log2 N(N=3 で 1.585 bit、N=4 で 2 bit) | 0 |

「課題の効率」を実感できる形にするには、成功率をそのまま出すだけでなく、「信号が外れたら残りの場所をランダムな順に探す」と決めて、餌にたどり着くまでの平均探索回数に換算するとよい。この換算では平均探索回数は 1 + (1 − π)·N/2 となり、N=4 なら通信なしの 2.5 回が完全な通信で 1 回まで下がる(単純な期待値計算にもとづく本レポートの設計案)。信号数を状態数と変える実験では、信号が余れば同義語が中立的に残り、足りなければ同音異義が避けられないはずで、条件によっては同義語が非常に安定に残り、同音異義語は比較的速く減るという報告もある ([Lipowska & Lipowski 2022](https://arxiv.org/abs/2201.11680))。計算量は、集団 100・総当たり・N=4 で 1 世代あたり約 4×10^4 回の試行にとどまる見込みだが、実測はしておらず、ヒートマップなどの描画のほうが律速になる可能性がある。

第 1 段階が動けば、同じコードにつまみを足すだけで理論の予告を順に確かめられる。状態の出現確率を不均等にすれば pooling が増え、聞き誤り確率を入れれば error limit と 2 文字語の有利さが見え、格子配置と近傍対戦にすれば方言が現れ、受信者のみ加点に切り替えたうえで格子配置にすれば血縁選択による回復が見えるはずである。いずれも理論や他の動力学からの予想で、GA で確かめるのはこれからになる。複数記号のメッセージに進むなら候補 3(2 属性×4 値、長さ 2、語彙 4)がよく、意味数が 16 なら topsim は 120 ペアの距離の順位相関で済むので、毎世代計算できる。

第 2 段階の本命は候補 5、すなわち Floreano 型の採餌を 2 次元の点エージェントに縮約したものである。調査者の設計案では、入力は餌・毒の光の方向、他個体の光の方向、足元の種類とし、出力は左右の速度と光の ON/OFF、ゲノムは数十個の重みを持つ小さなニューラルネットとする。既定は「チーム全員が同一ゲノムのクローンで、適応度はチーム合計」とし、個体選択や混成チームへの切替を実験条件として用意すれば、欺瞞や情報抑制という EPFL グループの中心的な結果に自分で挑める。規模の見積りは 1 世代あたりゲノム 50 個×クローン 5 体×300 ステップ×2 試行で約 15 万エージェントステップだが、これは未計測の概算であり、元研究が 500〜1,000 世代を回していることと、縮小版で通信が創発するかどうかが分かっていないことを踏まえて臨む必要がある。信号の意味は実行ごとに「餌で光る」「毒で光る」に分かれうるので、複数 seed の結果を自動で分類して表示する仕掛けが要る。

検算に使える参照実装は 2 つある。NetLogo Models Library の Signaling Game は Lewis 型ゲームを状態・信号とも最大 8 まで設定でき、送信者の「状態→信号」と受信者の「信号→状態」の確率表を表示する。ただし更新則は成功した結びつきの強化であって GA ではない ([NetLogo Signaling Game](https://github.com/NetLogo/models/blob/HEAD/Sample%20Models/Philosophy/Signaling%20Game.nlogox))。Python の Evoke は Skyrms (2010) の図を再現できるライブラリである ([Mann & Martínez 2024](https://joss.theoj.org/papers/10.21105/joss.06703))。素の JavaScript と GA で信号の創発を見せる既製のデモは調査の範囲では見つかっていないが、それを狙った検索は十分に実行できておらず、存在しないとは言えない。

## 未検証の事項と、確かめるために必要なこと

本レポートの結論(どの条件で通信が進化し、どのタスクが適しているか)は、複数の文献の抄録レベルの記述が一致している点に依拠しており、方向性としての確度は高い。一方、次の事項は未検証のまま残っている。

| 未検証の事項 | 現状 | 確かめるために必要なこと |
|---|---|---|
| 古典研究の実装数値(MacLennan & Burghardt、Werner & Dyer、Ackley & Littman、Oliphant、Cangelosi & Parisi、Jim & Giles、Reggia らの集団サイズ・世代数・ゲノム長・変異率・選択方式) | 調査者の記憶にはあるが検索で裏づけられず、本レポートには載せていない | 著者版 PDF を開く。所在が確認できているのは [MacLennan 技術報告](https://library.eecs.utk.edu/files/ut-cs-90-104.pdf)、[Noble & Cliff の追試](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf)、[Jim & Giles](https://clgiles.ist.psu.edu/pubs/PredPreyCommunicationALife.pdf)、[Reggia et al.](https://langev.com/pdf/reggia01conditionsEnabling.pdf)、[Wagner et al. 2003](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf) |
| 進化ロボティクス研究の Methods(ニューラルネットの入出力数、適応度の式、選択方式) | 確認できたのは 10 台×100 コロニー・500 世代など一部のみ。Mitri et al. 2009 の競合条件の細部は報道記事による | [Floreano et al. 2007 のプレプリント](https://infoscience.epfl.ch/record/99661/files/florenoetal_preprint.pdf?version=1) と [Mitri の博士論文](https://wp.unil.ch/mitrilab/files/2015/04/mitri_thesis.pdf) を開く |
| シグナリングゲーム理論の数値の条件(4.7% の試行条件、Barrett の試行数、有限集団での集団サイズ別の割合) | 検索結果の抜粋や二次資料で確認しただけで、原典の表と照合していない | Skyrms (2010)、Barrett (2006)、Huttegger et al. (2010) の本文を読む |
| 素の GA で N 状態の Lewis 型ゲームを解いたときの収束世代数と失敗率 | 文献値を取得できていない。本レポートの集団サイズ・世代数・変異率は見積り | Oliphant (1996) の全文を読む。自分の実装を複数 seed で走らせて実測する |
| 現代的な創発コミュニケーションのタスクを、勾配を使わない GA や進化戦略で解いた研究の有無 | 専用の検索を実行できていない。確認できたのは Sirota (2019) のみ | 追加の文献検索 |
| ブラウザや JavaScript で動く既存デモの有無、日本語論文誌の該当論文の有無 | 検索が未実行または不十分。「見つからなかった」は「存在しない」を意味しない | 追加の検索(NetLogo Web、Observable、p5.js、人工知能学会・情報処理学会・進化計算学会の論文誌) |
| 書誌の揺れと欠け | *Artificial Life II* 所収論文の年(1991/1992)、Werner & Dyer の頁、Lewis (1969) と Skyrms (2010) の出版社情報、Ren et al. (2020) の著者列、EGG 論文の著者構成、Jimenez Romero らの巻号と年、中道・有田の掲載先が未確定 | 出版社ページや原本で確認する |
| 指標の原定義 | speaker consistency などの式は Lowe らの公式コードからの復元で、論文中の式と照合していない。topsim の原定義も未確認 | Lowe et al. (2019) の本文と topsim の原典を読む |
| 設計上の仮説(交叉の効果、方向伝達の部分点で中間的な符号が出るか、縮小した 2 次元採餌で通信が創発するか、JavaScript の実行速度) | いずれも未検証・未計測 | 実装して計測する |

## 結論

この調査で見方が変わる点は 2 つある。第一に、「信号が規則的になること」と「通信が役に立つこと」は別の量であり、別々に測らなければならない。partial pooling に落ちた集団は、同じ状況で必ず同じ信号を出すという意味では完全に規則的(H(M|S) = 0)なのに、成功率は 2/3 や 3/4 で止まる。逆に、メッセージのエントロピーが高くても何も伝わっていないことがある。企画の出発点にあった「ランダム→規則的→効率的」という一本道は、実際には規則性・情報量・成績という 3 本の曲線であり、その 3 本がずれる瞬間こそがシミュレータの見どころになる。第二に、35 年分の文献が教えるのは「GA で通信は創発する」ことよりも「どの条件を外すと創発しなくなるか」であり、Noble & Cliff の批判どおり、創発を見せるだけでは実験にならない。通信遮断、受信者のみ加点、個体選択といったトグルを最初から設計に入れておけば、Oliphant や Floreano らの中心的な結果を自分の画面で再現でき、考察がそのまま先行研究との対話になる。

実装に入る前の次の一手は、パラメータを決め打ちすることではなく、未検証のまま残った数値を確かめることである。Oliphant (1996) の全文と Floreano ら (2007) のプレプリントを開けば、表引き型と空間型それぞれの基準設定の手がかりが得られる。それが難しければ、本レポートの見積り(集団 50〜200、200〜500 世代、変異率 1〜5%)を出発点に複数 seed で走らせ、3 状態で 1 割弱という Barrett の失敗率と自分の GA の失敗率を並べてみるのがよい。両者が一致する必然性はないが、ずれの理由を説明することが、そのまま考察の核になる。

## 参考文献

本文で引用した文献と資料の一覧である。掲載先・年・DOI は検索結果や書誌レコードで確認できた範囲のもので、確認できなかった項目はその旨を記した。リンクはいずれも調査者が書誌や内容の確認に使ったページである。

### 古典的な人工生命・進化計算(GA による通信の進化)

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| MacLennan (1991/1992) | Synthetic Ethology: An Approach to the Study of Communication | *Artificial Life II*(Addison-Wesley), pp. 631–658。ワークショップは 1990 年、書籍は 1992 年刊とする書誌があり引用年が揺れる | [書誌](https://langev.com/author/bmaclennan)、[先行版の技術報告](https://library.eecs.utk.edu/files/ut-cs-90-104.pdf) |
| MacLennan & Burghardt (1993) | Synthetic Ethology and the Evolution of Cooperative Communication | *Adaptive Behavior* 2(2): 161–188 | DOI 10.1177/105971239300200203、[リンク](https://www.semanticscholar.org/paper/Synthetic-Ethology-and-the-Evolution-of-Cooperative-MacLennan-Burghardt/a691b9a05d56e4bbfe3ccf0b4c89c5ccf4cdb2b8) |
| Werner & Dyer (1991/1992) | Evolution of Communication in Artificial Organisms | *Artificial Life II*(Addison-Wesley), pp. 659–687(頁に異表記あり)。先行版は UCLA-AI-90-06 | [技術報告の告知](https://mailman.srv.cs.cmu.edu/pipermail/connectionists/1990-November/012855.html) |
| Collins & Jefferson (1991/1992) | AntFarm: Towards Simulated Evolution | *Artificial Life II*(頁は未確認) | [書誌](https://www-users.cs.york.ac.uk/ss44/books/pages/c/RobertJCollins.htm) |
| Ackley & Littman (1994) | Altruism in the Evolution of Communication | *Artificial Life IV*(MIT Press), pp. 40–48 | [書誌](https://langev.com/author/dackley) |
| Levin (1995) | The Evolution of Understanding: A Genetic Algorithm Model of the Evolution of Communication | *BioSystems* 36(3): 167–178 | DOI 10.1016/0303-2647(95)01557-2、[リンク](https://scilit.com/publications/7d3343a9e815a389511492802e29edc2) |
| Oliphant (1996) | The Dilemma of Saussurean Communication | *BioSystems* 37(1–2): 31–38 | DOI 10.1016/0303-2647(95)01543-4、[PubMed](https://pubmed.ncbi.nlm.nih.gov/8924637/) |
| Noble & Cliff (1996) | On Simulating the Evolution of Communication | SAB96(From Animals to Animats 4)、Sussex 大学 CSRP 420 | [技術報告 PDF](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf) |
| Di Paolo (1997) | An Investigation into the Evolution of Communication | *Adaptive Behavior* 6(2): 285–324 | DOI 10.1177/105971239700600204、[リンク](https://journals.sagepub.com/doi/10.1177/105971239700600204) |
| Cangelosi & Parisi (1998) | The Emergence of a 'Language' in an Evolving Population of Neural Networks | *Connection Science* 10(2): 83–97 | DOI 10.1080/095400998116512、[リンク](https://research.manchester.ac.uk/en/publications/the-emergence-of-a-language-in-an-evolving-population-of-neural-n/) |
| Noble (1999) | Cooperation, Conflict and the Evolution of Communication | *Adaptive Behavior* 7(3–4): 349–369 | [リンク](https://eprints.soton.ac.uk/265232) |
| Nowak & Krakauer (1999) | The evolution of language | *PNAS* 96(14): 8028–8033 | DOI 10.1073/pnas.96.14.8028、[PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182) |
| Wagner (2000) | Cooperative Strategies and the Evolution of Communication | *Artificial Life* 6(2): 149–179 | [書誌](https://langev.com/author/kwagner) |
| Jim & Giles (2000) | Talking Helps: Evolving Communicating Agents for the Predator-Prey Pursuit Problem | *Artificial Life* 6(3): 237–254 | [リンク](https://pure.psu.edu/en/publications/talking-helps-evolving-communicating-agents-for-the-predator-prey/)、[著者版 PDF](https://clgiles.ist.psu.edu/pubs/PredPreyCommunicationALife.pdf) |
| Reggia, Schulz, Wilkinson & Uriagereka (2001) | Conditions Enabling the Evolution of Inter-Agent Signaling in an Artificial World | *Artificial Life* 7(1): 3–32 | DOI 10.1162/106454601300328007、[リンク](https://umiacs.umd.edu/node/16536)、[PDF](https://langev.com/pdf/reggia01conditionsEnabling.pdf) |
| Grim, Kokalis, Alai-Tafti, Kilb & St Denis (2004) | Making Meaning Happen | *Journal of Experimental & Theoretical Artificial Intelligence* 16(4): 209–243 | DOI 10.1080/09528130412331294715、[リンク](https://www.tandfonline.com/doi/abs/10.1080/09528130412331294715) |
| Mirolli & Parisi (2005) | How can we explain the emergence of a language that benefits the hearer but not the speaker? | *Connection Science* 17(3–4): 307–324 | DOI 10.1080/09540090500177539、[リンク](https://www.tandfonline.com/doi/full/10.1080/09540090500177539) |
| Mirolli & Parisi (2008) | How producer biases can favor the evolution of communication: an analysis of evolutionary dynamics | *Adaptive Behavior* 16(1): 27–52 | DOI 10.1177/1059712307087597、[著者版 PDF](https://marcomirolli.wordpress.com/wp-content/uploads/2023/07/mirolliparisi2008howproducerbiases-1.pdf) |
| Grouchy, D'Eleuterio, Christiansen & Lipson (2016) | On The Evolutionary Origin of Symbolic Communication | *Scientific Reports* 6: 34615 | DOI 10.1038/srep34615、[リンク](https://www.nature.com/articles/srep34615) |
| Steels (1995) | A Self-Organizing Spatial Vocabulary(GA ではなく自己組織化) | *Artificial Life* 2(3): 319–332 | [PDF](https://core.ac.uk/download/45445217.pdf) |
| Kirby (2001) | Spontaneous Evolution of Linguistic Structure: An Iterated Learning Model of the Emergence of Regularity and Irregularity(GA ではなく反復学習) | *IEEE Transactions on Evolutionary Computation* 5(2): 102–110 | [索引](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/81734575) |

### サーベイと編著書

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| Wagner, Reggia, Uriagereka & Wilkinson (2003) | Progress in the Simulation of Emergent Communication and Language | *Adaptive Behavior* 11(1): 37–69 | DOI 10.1177/10597123030111003、[著者版 PDF](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf) |
| Kirby (2002) | Natural Language From Artificial Life | *Artificial Life* 8(2): 185–215 | DOI 10.1162/106454602320184248、[dblp](https://dblp.org/db/journals/alife/alife8.html) |
| Nolfi & Mirolli (編) (2010) | Evolution of Communication and Language in Embodied Agents | Springer | DOI 10.1007/978-3-642-01250-1、[リンク](https://link.springer.com/doi/10.1007/978-3-642-01250-1) |
| Lazaridou & Baroni (2020) | Emergent Multi-Agent Communication in the Deep Learning Era | arXiv:2006.02419(プレプリント) | [リンク](https://arxiv.org/pdf/2006.02419) |
| Peters, Waubert de Puiseau, Tercan, Gopikrishnan, Lucas de Carvalho, Bitter & Meisen (2025) | Emergent language: a survey and taxonomy | *Autonomous Agents and Multi-Agent Systems* 39, 18 | DOI 10.1007/s10458-025-09691-y、[リンク](https://link.springer.com/article/10.1007/s10458-025-09691-y) |
| Galke, Ram & Raviv (2022) | Emergent Communication for Understanding Human Language Evolution: What's Missing? | Emergent Communication Workshop at ICLR 2022、arXiv:2204.10590 | [リンク](https://arxiv.org/html/2204.10590v1) |

### 進化ロボティクス・群ロボット

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| Floreano, Mitri, Magnenat & Keller (2007) | Evolutionary Conditions for the Emergence of Communication in Robots | *Current Biology* 17(6): 514–519。書籍章版は Nolfi & Mirolli (2010) 所収 | DOI 10.1016/j.cub.2007.01.058、[リンク](https://infoscience.epfl.ch/record/99661)、[書籍章版](https://www.researchgate.net/publication/37465080_Evolutionary_Conditions_for_the_Emergence_of_Communication) |
| Mitri, Floreano & Keller (2009) | The evolution of information suppression in communicating robots with conflicting interests | *PNAS* 106(37): 15786–15790 | DOI 10.1073/pnas.0903152106、[リンク](https://www.pnas.org/doi/full/10.1073/pnas.0903152106)、[解説記事(National Geographic)](https://www.nationalgeographic.com/science/article/robots-evolve-to-deceive-one-another) |
| Mitri, Floreano & Keller (2011) | Relatedness influences signal reliability in evolving robots | *Proceedings of the Royal Society B* 278(1704): 378–383 | DOI 10.1098/rspb.2010.1407、[PubMed](https://pubmed.ncbi.nlm.nih.gov/20810436/) |
| Wischmann, Floreano & Keller (2012) | Historical contingency affects signaling strategies and competitive abilities in evolving populations of simulated robots | *PNAS* 109(3): 864–868 | DOI 10.1073/pnas.1104267109、[リンク](https://www.pnas.org/doi/full/10.1073/iti0312109) |
| Waibel, Keller & Floreano (2009) | Genetic Team Composition and Level of Selection in the Evolution of Cooperation | *IEEE Transactions on Evolutionary Computation* 13(3): 648–660 | [リンク](https://infoscience.epfl.ch/record/111745) |
| Quinn (2001) | Evolving Communication without Dedicated Communication Channels | ECAL 2001, LNCS 2159, pp. 357–366 | DOI 10.1007/3-540-44811-X_38、[リンク](https://link.springer.com/doi/10.1007/3-540-44811-X_38) |
| Arranz, Noble & Silverman (2011) | The origins of communication revisited | ECAL 2011 | [リンク](https://eprints.soton.ac.uk/197755/) |
| Trianni & Dorigo (2006) | Self-organisation and communication in groups of simulated and physical robots | *Biological Cybernetics* 95: 213–231 | DOI 10.1007/s00422-006-0080-x、[リンク](https://link.springer.com/article/10.1007/s00422-006-0080-x) |
| Marocco & Nolfi (2007) | Emergence of communication in embodied agents evolved for the ability to solve a collective navigation problem | *Connection Science* 19(1): 53–74 | DOI 10.1080/09540090601015067、[リンク](https://www.tandfonline.com/doi/full/10.1080/09540090601015067) |
| Ampatzis, Tuci, Trianni & Dorigo (2008) | Evolution of Signaling in a Multi-Robot System: Categorization and Communication | *Adaptive Behavior* 16(1): 5–26 | DOI 10.1177/1059712307087282、[リンク](https://research.aber.ac.uk/en/publications/evolution-of-signaling-in-a-multi-robot-system-categorization-and/) |
| Tuci (2009) | An investigation of the evolutionary origin of reciprocal communication using simulated autonomous agents | *Biological Cybernetics* 101(3): 183–199 | DOI 10.1007/s00422-009-0329-2、[リンク](https://link.springer.com/article/10.1007/s00422-009-0329-2) |
| Panait & Luke (2004) | Learning Ant Foraging Behaviors | ALIFE IX | [著者版 PDF](https://people.cs.gmu.edu/~sean/papers/panait04learning.pdf) |

### 2013年以降の進化的手法による研究

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| Bernard, Wischmann, Floreano & Keller (2023) | The evolution of behavioral cues and signaling in displaced communication | *PLoS Computational Biology* 19(3): e1010487 | DOI 10.1371/journal.pcbi.1010487、[リンク](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1010487)、[PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10079217) |
| Jimenez Romero, Yegenoglu, Pérez Martín, Diaz-Pier & Morrison(年・巻号は未確認) | Emergent communication enhances foraging behavior in evolved swarms controlled by spiking neural networks | *Swarm Intelligence*、arXiv:2212.08484 | DOI 10.1007/s11721-023-00231-6、[リンク](https://link.springer.com/article/10.1007/s11721-023-00231-6) |
| Aldana-Franco, Montes-González & Nolfi (2024) | The improvement of signal communication for a foraging task using evolutionary robotics | *Journal of Applied Research and Technology* 22(1): 90–101 | DOI 10.22201/icat.24486736e.2024.22.1.1652、[リンク](https://jart.icat.unam.mx/index.php/jart/article/view/1652) |
| Montes-Gonzalez (2026) | The value of information and the emergence of communication in evolved e-puck robots | arXiv:2610.13118(プレプリント、査読状況は不明) | [リンク](https://arxiv.org/abs/2610.13118) |
| Sirota (2019) | Evolving Recurrent Neural Networks for Emergent Communication | 修士論文、University of Alberta | [リンク](https://era.library.ualberta.ca/items/2aff2f94-688e-4b36-982a-f9b714db3d61) |
| Dagan, Hupkes & Bruni (2021) | Co-evolution of language and agents in referential games | EACL 2021, pp. 2993–3004 | DOI 10.18653/v1/2021.eacl-main.260、[リンク](https://aclanthology.org/2021.eacl-main.260) |
| Cazenille, Toquebiau, Lobato-Dauzier, Loi, Macabre, Aubert-Kato, Genot & Bredeche (2025) | Signalling and social learning in swarms of robots | *Philosophical Transactions of the Royal Society A* 383(2289): 20240148 | DOI 10.1098/rsta.2024.0148、[リンク](https://royalsocietypublishing.org/rsta/article/383/2289/20240148/112732/Signalling-and-social-learning-in-swarms-of) |
| Allen & Ballen (2012) | Evolving Grounded Communication in a Navigation Task using NEAT | Swarthmore College CS81 の課題論文(査読なし) | [PDF](https://www.cs.swarthmore.edu/~meeden/cs81/s12/papers/KristenPeterPaper.pdf) |

### 日本の研究

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| Arita & Koyama (1998) | Evolution of Linguistic Diversity in a Simple Communication System | *Artificial Life* 4(1): 109–124 | DOI 10.1162/106454698568477、[リンク](https://direct.mit.edu/artl/article-abstract/4/1/109/2287/Evolution-of-Linguistic-Diversity-in-a-Simple) |
| Suzuki & Arita (2008) | How Learning Can Guide Evolution of Communication | Proceedings of Artificial Life XI, pp. 608–615 | [著者版 PDF](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/papers/alife08-learncom.pdf) |
| 鈴木麗璽・有田隆也 (2014) | 言語と言語能力の共進化に対する構成論的アプローチ | 計測と制御(特集:言語とコミュニケーションの創発に対する複雑系アプローチ), pp. 794–800 | [発表論文一覧](https://www.alife.cs.is.nagoya-u.ac.jp/~reiji/publications_j.html) |
| Azumagakito, Suzuki & Arita (2018) | An integrated model of gene-culture coevolution of language mediated by phenotypic plasticity | *Scientific Reports* | DOI 10.1038/s41598-018-26233-7、[PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5966417) |
| 中道義之・有田隆也(掲載先・年は未確認) | An Evolutionary Simulation of the Origin of Pheromone Communication | 未確認 | [リンク](https://www.researchgate.net/publication/228845496_An_Evolutionary_Simulation_of_the_Origin_of_Pheromone_Communication) |
| 川村秀憲・山本雅人・大内東 (2001) | 外部観測に基づく進化的フェロモンコミュニケーションの評価と群知能の創発現象に関する研究 | 計測自動制御学会論文集 37(5): 455–464 | [HUSCAP](https://eprints.lib.hokudai.ac.jp/repo/huscap/all/64591/) |
| Iizuka & Ikegami (2004) | Adaptability and Diversity in Simulated Turn-taking Behavior | *Artificial Life* 10(4): 361–(終了頁は未確認)、arXiv:nlin/0310041 | [リンク](https://arxiv.org/abs/nlin/0310041) |
| Sasahara & Ikegami (2007) | Evolution of Birdsong Syntax by Interjection Communication | *Artificial Life* 13(3): 259–277 | [dblp](https://dblp.org/rec/journals/alife/SasaharaI07) |
| 有田隆也 (2002) | 人工生命 改訂2版 | 医学出版(書籍、ISBN 4757801025) | [CiNii Books](https://ci.nii.ac.jp/ncid/BA57086327) |

### シグナリングゲーム理論

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| Lewis (1969) | Convention | 書籍(出版社などの書誌詳細は未確認) | [NetLogo の解説経由](https://ccl.northwestern.edu/netlogo/models/SignalingGame) |
| Crawford & Sobel (1982) | Strategic Information Transmission | *Econometrica* 50(6): 1431–1451 | DOI 10.2307/1913390、[リンク](https://www.econometricsociety.org/publications/econometrica/1982/11/01/Strategic-Information-Transmission) |
| Wärneryd (1993) | Cheap Talk, Coordination, and Evolutionary Stability | *Games and Economic Behavior* 5(4): 532–546(内容は二次資料で確認) | [Pawlowitsch による整理](https://papersecon.univie.ac.at/RePEc/vie/viennp/vie0604.pdf) |
| Zollman (2005) | Talking to Neighbors: The Evolution of Regional Meaning | *Philosophy of Science* 72(1): 69–85 | DOI 10.1086/428390、[リンク](https://www.cambridge.org/core/journals/philosophy-of-science/article/talking-to-neighbors-the-evolution-of-regional-meaning/313C22052DE4CE50E8AA55B3FE3FAF01) |
| Barrett (2006) | Numerical simulations of the Lewis signaling game: learning strategies, pooling equilibria, and the evolution of grammar | UC Irvine の報告書(2006-09-22) | [リンク](https://escholarship.org/uc/item/5xr0b0vp) |
| Pawlowitsch (2008) | Why evolution does not always lead to an optimal signaling system | *Games and Economic Behavior* 63(1): 203–226 | DOI 10.1016/j.geb.2007.08.009、[リンク](https://ideas.repec.org/a/eee/gamebe/v63y2008i1p203-226.html) |
| Hofbauer & Huttegger (2008) | Feasibility of communication in binary signaling games | *Journal of Theoretical Biology* 254(4): 843–849 | DOI 10.1016/j.jtbi.2008.07.010、[リンク](https://kli.ac.at/en/publications/kli_publications/view/10136) |
| Argiento, Pemantle, Skyrms & Volkov (2009) | 題名は本調査で未確認(2 状態・2 信号の Lewis ゲームにおける強化学習の収束を解析した論文) | *Stochastic Processes and their Applications* 119(2): 373–390 | DOI 10.1016/j.spa.2008.02.014、[リンク](https://ideas.repec.org/a/eee/spapps/v119y2009i2p373-390.html) |
| Skyrms (2009) | Evolution of signalling systems with multiple senders and receivers | *Philosophical Transactions of the Royal Society B* 364(1518): 771–779 | DOI 10.1098/rstb.2008.0258、[PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2689717) |
| Skyrms (2010) | Signals: Evolution, Learning, and Information | 書籍(出版社ページは未取得) | [目次・抜粋](https://sites.socsci.uci.edu/~bskyrms/bio/books/signals.pdf)、[第 5 章の講義用コピー](<https://joelvelasco.net/teaching/5330(fall2015)/Skyrms_signals_ch5.pdf>) |
| Huttegger, Skyrms, Smead & Zollman (2010) | Evolutionary dynamics of Lewis signaling games: signaling systems vs. partial pooling | *Synthese* 172(1): 177–191 | DOI 10.1007/s11229-009-9477-0、[リンク](https://link.springer.com/article/10.1007/s11229-009-9477-0)、[著者版](https://sites.socsci.uci.edu/~shuttegg/bio/Huttegger&al2009.pdf) |
| Lipowska & Lipowski (2022) | Stability and Evolution of Synonyms and Homonyms in Signaling Game | *Entropy* 24(2): 194 | [arXiv](https://arxiv.org/abs/2201.11680) |

### 生物のシグナル系(着想元)

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| Seyfarth, Cheney & Marler (1980) | Monkey responses to three different alarm calls: evidence of predator classification and semantic communication | *Science* 210(4471): 801–803 | [PubMed](https://pubmed.ncbi.nlm.nih.gov/7433999/) |
| Riley, Greggers, Smith, Reynolds & Menzel (2005) | The flight paths of honeybees recruited by the waggle dance | *Nature* 435: 205–207 | DOI 10.1038/nature03526、[リンク](https://www.nature.com/articles/nature03526) |
| Mirollo & Strogatz (1990) | Synchronization of Pulse-Coupled Biological Oscillators | *SIAM Journal on Applied Mathematics* 50(6): 1645–1662 | DOI 10.1137/0150098、[リンク](https://www.scilit.net/publications/c939d8180447b5c6afdedc7afd76aade) |
| Czárán & Hoekstra (2009) | Microbial Communication, Cooperation and Cheating: Quorum Sensing Drives the Evolution of Cooperation in Bacteria | *PLoS ONE* | DOI 10.1371/journal.pone.0006655、[PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2722019) |

### 深層学習の創発コミュニケーション(タスクと指標)

| 著者(年) | 題名 | 掲載先 | DOI / リンク |
|---|---|---|---|
| Foerster, Assael, de Freitas & Whiteson (2016) | Learning to Communicate with Deep Multi-Agent Reinforcement Learning | NIPS 2016, pp. 2137–2145 | [arXiv:1605.06676](https://arxiv.org/abs/1605.06676) |
| Sukhbaatar, Szlam & Fergus (2016) | Learning Multiagent Communication with Backpropagation | NIPS 2016、arXiv:1605.07736 | [公式コード](https://github.com/facebookarchive/CommNet) |
| Lazaridou, Peysakhovich & Baroni (2017) | Multi-Agent Cooperation and the Emergence of (Natural) Language | ICLR 2017、arXiv:1612.07182 | [OpenReview](https://openreview.net/forum?id=Hk8N3Sclg) |
| Lowe, Wu, Tamar, Harb, Abbeel & Mordatch (2017) | Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments | NIPS 2017 | [arXiv:1706.02275](https://arxiv.org/abs/1706.02275) |
| Kottur, Moura, Lee & Batra (2017) | Natural Language Does Not Emerge 'Naturally' in Multi-Agent Dialog | EMNLP 2017, pp. 2962–2967 | DOI 10.18653/v1/D17-1321、[リンク](https://aclanthology.org/D17-1321/) |
| Mordatch & Abbeel (2018) | Emergence of Grounded Compositional Language in Multi-Agent Populations | AAAI 2018 | DOI 10.1609/aaai.v32i1.11492、[リンク](https://ojs.aaai.org/index.php/AAAI/article/view/11492) |
| Cao, Lazaridou, Lanctot, Leibo, Tuyls & Clark (2018) | Emergent Communication through Negotiation | ICLR 2018 | [arXiv:1804.03980](https://arxiv.org/abs/1804.03980) |
| Lowe, Foerster, Boureau, Pineau & Dauphin (2019) | On the Pitfalls of Measuring Emergent Communication | AAMAS 2019 | [arXiv:1903.05168](https://arxiv.org/pdf/1903.05168) |
| Eccles, Bachrach, Lever, Lazaridou & Graepel (2019) | Biases for Emergent Communication in Multi-agent Reinforcement Learning | NeurIPS 2019 | [arXiv:1912.05676](https://arxiv.org/abs/1912.05676) |
| Cogswell, Lu, Lee, Parikh & Batra (2019) | Emergence of Compositional Language with Deep Generational Transmission | arXiv:1904.09067(プレプリント) | [リンク](https://arxiv.org/abs/1904.09067) |
| Chaabouni, Kharitonov, Bouchacourt, Dupoux & Baroni (2020) | Compositionality and Generalization In Emergent Languages | ACL 2020 | DOI 10.18653/v1/2020.acl-main.407、[リンク](https://aclanthology.org/2020.acl-main.407/) |
| Ren ほか (2020、著者列は未確認) | Compositional languages emerge in a neural iterated learning model | ICLR 2020 | [公式コード](https://github.com/Joshua-Ren/Neural_Iterated_Learning) |
| Chaabouni, Strub, Altché, Tallec, Trassov, Davoodi, Mathewson, Tieleman, Lazaridou & Piot (2022) | Emergent Communication At Scale | ICLR 2022 | [OpenReview](https://openreview.net/forum?id=AUGBfDIV9rL) |

### 実装と Web 資料

| 名称 | 内容 | 年・出典 | リンク |
|---|---|---|---|
| NetLogo "Signaling Game"(Wilensky) | Lewis 型ゲームの教育用モデル。強化学習による慣習形成で、GA ではない | 2016、NetLogo Models Library | [解説](https://ccl.northwestern.edu/netlogo/models/SignalingGame)、[モデル本体](https://github.com/NetLogo/models/blob/HEAD/Sample%20Models/Philosophy/Signaling%20Game.nlogox) |
| Evoke(Mann & Martínez) | 進化的シグナリングゲームの Python パッケージ | 2024、*Journal of Open Source Software* 9(103): 6703、DOI 10.21105/joss.06703 | [リンク](https://joss.theoj.org/papers/10.21105/joss.06703) |
| EGG(Emergence of lanGuage in Games) | 離散通信ゲームの PyTorch ツールキット。topsim・posdis などの実装を含む | EMNLP 2019 のデモ論文に対応(リポジトリの引用指定とは著者構成が異なる) | [language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py) |
| MPE2(Farama Foundation) | speaker–listener などの通信志向の粒子環境 | 2026 年 12 月時点のリポジトリ | [simple_speaker_listener](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_speaker_listener/simple_speaker_listener.py) |
| OpenAI multiagent-particle-envs | 各環境の通信の要否を記した README | アーカイブ済みリポジトリ | [リンク](https://github.com/openai/multiagent-particle-envs) |
| JaxMARL | switch riddle、Hanabi などの JAX 実装 | arXiv:2311.10090 に対応するリポジトリ | [switch riddle](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/switch_riddle)、[Hanabi](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/hanabi) |
| ara-5/multi-agent-system | speaker–listener を学習した個人プロジェクトの実践報告 | 査読なし、年は未確認 | [リンク](https://github.com/ara-5/multi-agent-system) |
| Wiley "Ant Colony" | AntFarm の個人による追試(原論文ではない) | 年は未確認 | [リンク](https://keithwiley.com/artificialLife/antColony.shtml) |
| Yaeger "Artificial Life II Conference Report" | MacLennan らのモデルを紹介する会議報告(二次資料) | 会議は 1990 年開催 | [リンク](https://shinyverse.org/larryy/ALife2.html) |
| Stanford Encyclopedia of Philosophy "Evolutionary Game Theory" の Notes | signaling system の数などの注記 | 年は未確認 | [リンク](https://plato.stanford.edu/entries/game-evolutionary/notes.html) |
| Mitri の博士論文 | Floreano らの実験の Methods を確かめるための一次情報源の候補(本文は未読) | 題名・年は未確認 | [PDF](https://wp.unil.ch/mitrilab/files/2015/04/mitri_thesis.pdf) |
| JAIST 橋本敬研究室の紹介資料 | 構成論的手法による言語進化の研究紹介 | 年は未確認 | [PDF](http://www.jaist.ac.jp/~hash/JAISTAR.pdf) |
