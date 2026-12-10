# 古典的 ALife / 進化計算における「通信の進化」研究(1990–2012 年頃、ソフトウェアエージェント対象)

> **調査条件に関する重要な注意(レポート執筆者向け)**
> - 本セッションのネットワーク設定では外部サイトの本文取得(WebFetch)がすべて遮断されていた(許可ホストは `syllabus.kosen-k.go.jp` / `www.omu.ac.jp` / `www1.g-reiki.net` のみ。`www.nature.com`、`pmc.ncbi.nlm.nih.gov` は名前解決不可)。そのため **原論文 PDF の本文は 1 本も直接読めていない**。
> - 以下の「Cited Findings」は、WebSearch が返した検索結果要約(出版社ページ・著者リポジトリ・書誌 DB・二次文献の抜粋)で確認できた内容だけを載せている。書誌情報(著者・年・誌名・巻号・頁・DOI)はほぼ確認できたが、**集団サイズ・世代数・ゲノム長などの実装パラメータは大半が確認できなかった**。
> - 調査者(私)の記憶にある実装パラメータは、出典を付けられないので各節の「Gaps」に **【未検証・記憶ベース】** と明記して分離した。レポートに使う場合は必ず原典で確認すること。
> - 終盤で WebSearch の回数上限(1 ターン 200 回、全エージェント共有)に達し、3 件の検索(Werner & Dyer の数値、ブラウザ向け再実装・チュートリアル、Bullock / Saunders & Pollack / Quinn の書誌確認)は実行されなかった。
> - 検証記号: ✔ = 書誌を検索結果で確認 / △ = 一部のみ確認(頁・年などに不一致や未確認あり) / ✖ = 確認できず。

---

## 1. 代表的な先行研究は何で、それぞれ何をしたか(書誌と概要)

### Takeaway
GA 等の進化的手法で「エージェント間の信号」が創発することを示した古典は、MacLennan(1990–93、有限状態機械=遷移表ゲノム、協力的通信)、Werner & Dyer(1991/92、配偶者探索、ニューラルネット)、Ackley & Littman(1994、話者に直接報酬のない利他的通信)、Oliphant(1996、送信/受信の対応=Saussurean 通信の成立条件)、Cangelosi & Parisi(1998、キノコ採餌の食/毒信号)、Reggia et al.(2001、食物信号・捕食者警報の成立条件)、Jim & Giles(2000、追跡問題でのメッセージボード言語)、Nowak & Krakauer(1999、行列モデル)あたりが中核で、書誌はすべて確認できた。Steels の言語ゲーム、Kirby の反復学習、Batali、Smith、Oliphant & Batali は「遺伝的進化ではなく学習・文化伝達」による創発であり、Yanco & Stein はロボット+強化学習で、GA 系とは位置づけが異なる。

### Cited Findings

**(A) GA/進化ベースの中核研究**

- ✔ **MacLennan, B. J.「Synthetic Ethology: An Approach to the Study of Communication」**, *Artificial Life II*(SFI Studies in the Sciences of Complexity, Proc. Vol. X; Langton, Taylor, Farmer, Rasmussen 編, Addison-Wesley), pp. 631–658。ワークショップは 1990 年開催、書籍は 1992 年刊とする書誌があり、引用年は 1991/1992 で揺れる。先行版はテネシー大学技術報告 CS-90-104(1990 年 5 月)。— [langev 書誌 (MacLennan)](https://langev.com/author/bmaclennan); [UTK 技術報告 CS-90-104](https://library.eecs.utk.edu/files/ut-cs-90-104.pdf); [MacLennan の ALife ページ](https://web.eecs.utk.edu/~bmaclenn/alife.html)
- ✔ MacLennan のモデル概要(二次資料=ALife II 会議報告による): エージェント「simorg」は有限状態オートマトン。各 simorg は本人だけが読める私的な「ローカル環境」を持ち、共有環境にシンボルを書き込む。行動が直近に投稿されたシンボルの発信者と「一致」すると **発信側・受信側の両方が credit(適応度)を得る**。credit が高いほど交配相手に選ばれやすい。遺伝子型は遷移表、表現型も遷移表(学習で表現型だけ書き換わる)。子が前世代から学べるよう世代重複を導入。— [Artificial Life II Conference Report (L. Yaeger)](https://shinyverse.org/larryy/ALife2.html)
- ✔ MacLennan の主結果(二次資料): 通信を許した条件では、通信を抑制した条件より集団の平均適応度がはるかに速く上昇する。通信が創発するのは (a) simorg が、他個体には見えないが他個体にとって有益な情報をローカル環境で知覚でき、(b) 発信者が受信者に検出可能な環境変化を起こせる場合に限られる。— [Dyer, Artificial Life 誌ポジションペーパー](http://web.cs.ucla.edu/~dyer/Papers/Alife94Position.html); [Artificial Life II Conference Report](https://shinyverse.org/larryy/ALife2.html)(※どちらの資料の文かは検索要約からは特定できず)
- ✔ **MacLennan, B. J. & Burghardt, G. M. (1993)「Synthetic Ethology and the Evolution of Cooperative Communication」**, *Adaptive Behavior* 2(2): 161–188, DOI 10.1177/105971239300200203。2 系列の実験(各 5000 回以上の breeding cycle)。第 1 系列=単純な機械の集団での協力的通信の進化、第 2 系列=有効な通信に **信号のペア** が必要な「統語的に単純な言語」の進化。— [Crossref](https://api.crossref.org/works/10.1177%2F105971239300200203); [Scilit](https://scilit.com/publications/0c5a4d11b01cef644c131b0e33779c2d)
- ✔ **Noble, J. & Cliff, D. (1996)「On Simulating the Evolution of Communication」**, SAB96(From Animals to Animats 4)および Sussex 大学 CSRP 420(1996 年 5 月)。MacLennan & Burghardt の実験を批判的に追試。進化した通信は観察されたが原論文との具体的な相違があり、「進化が働くことを示すだけ」の SAB/ALife 研究への批判、意図的説明の問題、理論生物学への接地を論じる。なお同論文は M&B を「1994」として引用しており年に揺れがある。— [CSRP 420 PDF](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf); [Southampton ePrints](https://eprints.soton.ac.uk/265262/)
- △ **Werner, G. M. & Dyer, M. G.「Evolution of Communication in Artificial Organisms」**, *Artificial Life II*(Addison-Wesley), pp. 659–687(1991/1992)。先行版は UCLA 技術報告 UCLA-AI-90-06(1990 年 11 月告知)。頁は 659–687 とする資料が主だが、511–547 とする二次引用が 1 件あった(不一致)。— [connectionists ML での技術報告告知](https://mailman.srv.cs.cmu.edu/pipermail/connectionists/1990-November/012855.html); [Dyer 業績一覧](https://web.cs.ucla.edu/~dyer/Publications.html); [Springer: 3-540-44811-X_38 の参考文献](https://link.springer.com/doi/10.1007/3-540-44811-X_38)
- ✔ Werner & Dyer の概要: 2 次元トーラス格子上のニューラルネット制御の人工動物。**メスはオスが見えて音を出せるが、オスは「盲目」で音だけ聞こえる**。オスがメスの位置に到達する必要がある(配偶者探索)。通信する個体を直接選択するのではなく、**自力で配偶者を見つけた個体だけが繁殖** する(間接的選択)。結果として「話者の音が、聞き手が配偶者にたどり着くために取るべき行動に対応する」通信系が徐々に進化。メス=話者、オス=聞き手に役割固定の一方向通信であり、発信者/受信者の共進化の一般原理は引き出しにくいという後年の批判がある。— [技術報告告知](https://mailman.srv.cs.cmu.edu/pipermail/connectionists/1990-November/012855.html); [Mirolli & Nolfi 2010, ch.7](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_7); [同章の公開版 PDF](https://files01.core.ac.uk/download/pdf/37835626.pdf); [Artificial Life II Conference Report](https://shinyverse.org/larryy/ALife2.html)
- △ **Ackley, D. H. & Littman, M. L. (1994)「Altruism in the Evolution of Communication」**, *Artificial Life IV*(Brooks & Maes 編, MIT Press), pp. 40–48。1 件の資料(1998 年のテルアビブ大セミナーノート)は「Artificial Life III」と表記しており不一致だが、多数派は IV。— [langev 書誌 (Ackley)](https://langev.com/author/dackley); [Tel Aviv 大セミナーノート (O. Tal)](https://cs.tau.ac.il/~ruppin/ALseminar/omri.html)
- ✔ Ackley & Littman の概要: 既存モデルは「聞き手の行動改善に対して話者を直接報酬」しており実質的に「うまい通信=適応度」だったのに対し、本研究は **正直に話しても話者に直接の利得がない** 状況で通信が創発することを示す。空間モデルで「通信範囲 ≒ 繁殖範囲」(たいてい話し相手は家族)となるため血縁選択が通信の創発を後押しする。一方で利他的通信の成立は「情報寄生者 (information parasites)」に利用されるニッチも生む。「wind」(移住)は cheater の侵入を助け、「festival」はスコア依存の移住。要点は通信領域と繁殖領域の **部分的な一致**(完全一致では凡庸な適応度にとどまり、相関が弱すぎると良い通信者が他の部分集団に広がれない)。— [langev 書誌 (Ackley)](https://langev.com/author/dackley); [Tel Aviv 大セミナーノート](https://cs.tau.ac.il/~ruppin/ALseminar/omri.html)
- ✔ Ackley & Littman は後続研究から「track world で、個体に即時の利益がなくても利他的に通信するよう進化しうることを示した」と要約されている。Di Paolo は、同種モデルで血縁度を形式的に分析し「血縁選択による説明」を批判した。— [Jim & Giles 2000 (著者版 PDF)](https://clgiles.ist.psu.edu/pubs/PredPreyCommunicationALife.pdf); [Mirolli & Parisi 2005](https://www.tandfonline.com/doi/full/10.1080/09540090500177539)
- △ 検索要約には「限られた空間環境で、食物と捕食者への反応として通信を扱い、摂食の成功と危害回避に寄与する限りで通信が間接的にのみ報われる構成」という記述も現れたが、これが Ackley & Littman のモデルの説明か、引用元である Grim 自身のモデルの説明かは要約から判別できなかった。— [Grim: Evolution of Communication in Perfect and Imperfect Worlds](https://pgrim.org/pgrim/evolution.htm)
- ✔ **Oliphant, M. (1996)「The Dilemma of Saussurean Communication」**, *BioSystems* 37(1–2): 31–38, DOI 10.1016/0303-2647(95)01543-4(PMID 8924637)。「Saussurean 通信」=集団全体が状態→シンボル、シンボル→状態の単一の対応を共有する系。GA による 4 つのシミュレーション: (1) 送信・受信の両方が上手いことに直接淘汰圧 → 進化する。(2) より現実的な **受信側のみに淘汰圧** → 進化しない。(3) 囚人のジレンマに着想を得て、同じ相手と繰り返し相互作用し過去のやりとりに応じて応答を変えられる → 進化する。(4) **空間的に組織された集団** → 血縁選択を通じて進化する。— [CogPrints 169(要旨)](https://web-archive.southampton.ac.uk/cogprints.org/169/index.html); [PubMed 8924637](https://pubmed.ncbi.nlm.nih.gov/8924637/)
- ✔ Oliphant 1996 の追試(Sangati 2007): 聞き手のみ報酬・非空間条件では Saussurean 通信は「創発しうるが安定しない」。— [Sangati 2007 PDF](https://unora.unior.it/bitstream/11574/191030/3/Sangati_2007_Emergence%2c.pdf)
- ✔ **Levin, M. (1995)「The Evolution of Understanding: A Genetic Algorithm Model of the Evolution of Communication」**, *BioSystems* 36(3): 167–178, DOI 10.1016/0303-2647(95)01557-2(著者は Michael Levin, Harvard Medical School 遺伝学部門)。恣意的な記号コードを使う、内部状態を持つエージェントに「相互理解」を報酬とする淘汰をかけ、**個体学習なしの進化だけ** で有意だが不完全な水準の理解が達成されること、集団全体が 1 つの符号化/復号方式に落ち着くことを示す。— [Scilit](https://scilit.com/publications/7d3343a9e815a389511492802e29edc2); [langev 書誌 (Levin)](https://langev.com/author/mlevin)
- ✔ **Cangelosi, A. & Parisi, D. (1998)「The Emergence of a 'Language' in an Evolving Population of Neural Networks」**, *Connection Science* 10(2): 83–97, DOI 10.1080/095400998116512。ニューラルネット+GA。個体はキノコを採餌し、食用/有毒を区別する。キノコの知覚的性質が見える近くの別個体が、食用なら 1 つの信号、有毒なら別の信号を出し、受け手の「近づく/避ける」判断を助ける。集団は採餌成績で進化する。**言語産出には直接の進化圧がないが、独立に進化するキノコのカテゴリ化能力の副産物として進化する**。— [Taylor & Francis PDF](https://www.tandfonline.com/doi/pdf/10.1080/095400998116512); [CogPrints 621(要旨)](https://web-archive.southampton.ac.uk/cogprints.org/621/index.html); [Manchester Research Explorer](https://research.manchester.ac.uk/en/publications/the-emergence-of-a-language-in-an-evolving-population-of-neural-n/)
- ✔ **Mirolli, M. & Parisi, D. (2005)「How can we explain the emergence of a language that benefits the hearer but not the speaker?」**, *Connection Science* 17(3–4): 307–324, DOI 10.1080/09540090500177539。聞き手だけが得をする言語は標準条件では創発しない。創発が可能になる条件は少なくとも 3 つ: (i) 相手が血縁、(ii) 「従順 (docile)」な集団で通信が文化的に伝達される、(iii) 言語を自分自身に語りかけるためにも使う。— [Taylor & Francis](https://www.tandfonline.com/doi/full/10.1080/09540090500177539)
- ✔ **Mirolli, M. & Parisi, D. (2008)「How producer biases can favor the evolution of communication: an analysis of evolutionary dynamics」**, *Adaptive Behavior* 16(1): 27–52, DOI 10.1177/1059712307087597。「信号を出す能力も応答する能力も、相補的な能力が存在するまでは適応的に中立に見える」という系統発生上の問題に対し、有用な信号を自発的に出してしまう傾向(producer bias)が解決になりうることを示す(receiver bias 仮説と相補的)。— [CNR-ISTC レコード](https://istc.cnr.it/en/node/71364); [公開版 PDF](https://files01.core.ac.uk/download/pdf/207556833.pdf)
- ✔ **Nowak, M. A. & Krakauer, D. C. (1999)「The evolution of language」**, *PNAS* 96(14): 8028–8033, DOI 10.1073/pnas.96.14.8028。同じ言語 L を使う 2 個体の利得は F(L,L) = Σ_i Σ_j p_ij q_ji(p: 話者が対象 i に信号 j を使う確率、q: 聞き手が信号 j を対象 i と解釈する確率)。**話者と聞き手の両方が相互理解の報酬を受ける** と仮定し、「聞き手だけが得をするなら言語の進化には協力が必要になる」と明記。信号の聞き誤りがあると記述できる対象数に限界(error limit)があり、音の種類を増やすのではなく少数の弁別しやすい音を組み合わせる「語形成」で克服される。関連: Nowak, Krakauer & Dress (1999)「An error limit for the evolution of language」Proc. R. Soc. B。— [PMC22182](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182); [Bielefeld 大レコード](https://pub.uni-bielefeld.de/record/1621247)
- ✔ **Jim, K.-C. & Giles, C. L. (2000)「Talking Helps: Evolving Communicating Agents for the Predator-Prey Pursuit Problem」**, *Artificial Life* 6(3): 237–254。2 次元格子上で捕食者 4 体が獲物 1 体を四方から同時に囲んで捕獲する追跡問題。全エージェントが **メッセージボード** に同時に書き込む通信モデルで、各捕食者は 0/1 の短い文字列を「話す」。GA で捕食者の多エージェント言語を進化させる。通信するシステムの挙動は Mealy 型有限状態機械と等価であることを示す。結果: 言語の進化は捕食者の成績を上げ、言語サイズ(=Mealy 機械の状態数)を増やすとさらに向上し、同種の獲物に対する既存研究すべてを有意に上回る。言語サイズを段階的に増やす手法は粗→細の探索となり進化時間を大幅に短縮。多エージェント問題に必要な最小言語サイズの悲観的推定則も導出。— [Penn State Pure](https://pure.psu.edu/en/publications/talking-helps-evolving-communicating-agents-for-the-predator-prey/); [著者版 PDF](https://clgiles.ist.psu.edu/pubs/PredPreyCommunicationALife.pdf); [CogPrints 2686](https://web-archive.southampton.ac.uk/cogprints.org/2686/index.html)
- ✔ **Wagner, K. (2000)「Cooperative Strategies and the Evolution of Communication」**, *Artificial Life* 6(2): 149–179。個体群密度と資源量の相互作用が、どの協力戦略が進化するかを決める。**信号は、個体群密度が高いとき・資源が乏しいとき以外には進化する**。共同で問題を解く必要があっても通信だけが唯一の協力戦略ではない。先行版は GECCO 1999「Habitat, Communication and Cooperative Strategies」(CoopEvol モデル)。— [langev 書誌 (Wagner)](https://langev.com/author/kwagner); [GECCO 1999 PDF](https://gpbib.pmacs.upenn.edu/gecco1999/GA-842.pdf)
- △ **Reggia, J. A., Schulz, R., Wilkinson, G. S. & Uriagereka, J. (2001)「Conditions Enabling the Evolution of Inter-Agent Signaling in an Artificial World」**, *Artificial Life* 7(1): 3–32, DOI 10.1162/106454601300328007(カタログによっては題が「…emergence of inter-agent signalling…」、著者綴りが Schulz/Schultz と揺れる)。食物を探し捕食者を避けるマルチエージェント世界で、最初は通信しない集団が食物源と捕食者について通信するよう進化する条件を調べる。信号は有益(捕食者の警告)にも有害(捕食者や競争相手を引き寄せる)にもなる。エージェント密度・捕食者密度・食物の量と分布・進化の仮定を系統的に変化させた。— [UMIACS レコード](https://umiacs.umd.edu/node/16536); [MIT Press 7(1) 目次](https://direct.mit.edu/artl/issue/7/1); [langev PDF](https://langev.com/pdf/reggia01conditionsEnabling.pdf)
- ✔ Reggia et al. の結果(要旨要約): 食物サイトの密度とサイトあたり食物量が食物信号の進化に影響する。捕食者信号は環境中に捕食者が 3–4 体いるだけで創発し、捕食者密度とエージェント個体数とともに増える。論文には「トーナメントサイズが捕食者信号に与える影響」の表があり、選択にトーナメント方式が使われていることがうかがえる(何の選択に使うかは表題だけでは未確認)。— [Bohrium 要約ページ](https://www.bohrium.com/paper-details/conditions-enabling-the-evolution-of-inter-agent-signaling-in-an-artificial-world/813151121202741249-2887); [ResearchGate の表](https://www.researchgate.net/figure/In-uence-of-tournament-size-on-predator-signaling_tbl1_11879813)
- ✔ **Di Paolo, E. A. (1997)「An Investigation into the Evolution of Communication」**, *Adaptive Behavior* 6(2): 285–324, DOI 10.1177/105971239700600204。通信進化研究の既存アプローチ(情報交換メタファー)への理論的批判とオートポイエーシス理論に基づく代替案。行為協調ゲームの計算モデルでは、**個体コストが不利に働いても、空間的構造化過程のおかげで行為協調が進化する**。拡張ゲームでは、参加者が関連情報をすべて共有していても再帰的協調が非自明に進化し、「情報交換」という比喩が誤解を招くことを示す。— [SAGE](https://journals.sagepub.com/doi/10.1177/105971239700600204); [Sussex CSRP 445](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp445.pdf)
- △ **Di Paolo, E. A. (2000)「Behavioral Coordination, Structural Congruence and Entrainment in a Simulation of Acoustically Coupled Agents」**, *Adaptive Behavior* 8(1)(検索結果では pp. 25–46。私の記憶では 27–48 で不一致、要確認)。音響的に相互作用する自律的な身体化エージェントのシミュレーションで社会的協調を調べる。相互作用するエージェントは単独での能力を超える遂行ができる。— [Sussex Research Online](https://sro.sussex.ac.uk/id/eprint/22306/)
- ✔ **Noble, J. (1999)「Cooperation, Conflict and the Evolution of Communication」**, *Adaptive Behavior* 7(3–4): 349–369(370 とする記録もあり)。Krebs & Dawkins (1984) の枠組み(利害対立 → 操作的な発信者と懐疑的な受信者の軍拡競争で高コスト信号、利害共通 → 安価な信号)を検討。単純なゲーム理論モデルと進化シミュレーションから「**信号は双方の利益になる場合にのみ進化する**」と示唆。— [Southampton ePrints 265232](https://eprints.soton.ac.uk/265232); [White Rose ePrints 1257](https://eprints.whiterose.ac.uk/1257)
- △ **Collins, R. J. & Jefferson, D. R.「AntFarm: Towards Simulated Evolution」**, *Artificial Life II*(1991 または 1992 と引用される)。格子上の人工アリによる「central place foraging」の集団行動の進化を調べた研究として引用される。— [York 大 書誌ページ](https://www-users.cs.york.ac.uk/ss44/books/pages/c/RobertJCollins.htm)
- ✔ AntFarm の追試(Keith Wiley の個人プロジェクト、原論文ではない): 原 AntFarm ではコロニー内の全アリが同一のビット列ゲノムを持ち、それがニューラルネットを符号化する。コロニーはランダムなビット列から始まり、走行中に稼いだ点数が適応度。追試者自身の結果では「餌を持っているときにフェロモンを落とす能力は明確に進化したが、道しるべをたどって餌場に戻る能力は進化しなかった」。— [Keith Wiley: Ant Colony](https://keithwiley.com/artificialLife/antColony.shtml)
- ✔ **Grim, P., Kokalis, T., Alai-Tafti, A., Kilb, N. & St Denis, P. (2004)「Making Meaning Happen」**, *Journal of Experimental & Theoretical Artificial Intelligence* 16(4): 209–243(244 とする資料もあり), DOI 10.1080/09528130412331294715。**動かない(sessile)個体の大きな空間配列** と、その上をさまよう食物源・捕食者。摂食で得点、隠れていないときに捕食者に当たると減点。個体は隣接個体に聞こえる音を出せるが、音に組み込みの意味はない。戦略更新は (1) 成功した隣人の単純模倣、(2) **局所化した遺伝的アルゴリズム**、(3) 成功した隣人の行動で部分的に訓練するニューラルネットの 3 通り。個体の利得最大化だけから単純な信号系がかなり自然に創発する。— [Taylor & Francis](https://www.tandfonline.com/doi/abs/10.1080/09528130412331294715); [Grim の Web サイト](https://pgrim.org/); [Stanford Encyclopedia of Philosophy: Computational Philosophy](https://plato.sydney.edu.au/entries/computational-philosophy/index.html)
- ✔ **Arita, T. & Koyama, Y. (1998)「Evolution of Linguistic Diversity in a Simple Communication System」**, *Artificial Life* 4(1): 109–124, DOI 10.1162/106454698568477(名古屋大学)。ヒト以外の動物の指示的信号に着想を得た単純で抽象的な通信系モデル。空間分布のない環境でも、ごく単純な通信系が多様性(方言的な分化)を生み出し続けることを論じる。※同題を「Artificial Life VI, pp. 9–17」とする書誌もあり(会議版と思われる)。— [CoMSES カタログ](https://catalog.comses.net/publications/42); [langev 書誌 (Koyama)](https://langev.com/author/ykoyama)
- ✔ **Grouchy, P., D'Eleuterio, G. M. T., Christiansen, M. H. & Lipson, H. (2016)「On The Evolutionary Origin of Symbolic Communication」**, *Scientific Reports* 6: 34615(PMC5056373)。最初は通信しない(シミュレートされた)ロボット集団から **記号的通信の自発的創発に至る途切れのない進化経路** を報告。認知的な前適応や既存の類像的通信なしでも、自然選択下で記号的通信が創発しうると主張。二次資料によると集団の 99% が指標的 (indexical) 通信を発達させ、9% が記号的な方式を進化させた(数値は二次資料由来、要原典確認)。— [Nature](https://www.nature.com/articles/srep34615); [PMC5056373](https://pmc.ncbi.nlm.nih.gov/articles/PMC5056373/); [PubMed 27721422](https://pubmed.ncbi.nlm.nih.gov/27721422/)

**(B) 位置づけのための非 GA 系(学習・文化伝達・強化学習)**

- ✔ **Oliphant, M. & Batali, J. (1997)「Learning and the Emergence of Coordinated Communication」**, *Center for Research on Language Newsletter* 11(1)(UCSD, 1997 年 2 月)。単純な信号を出し応答できる動物の間で、新メンバーが他個体を観察して通信を学ぶとき、協調した通信がどう創発・維持されるかを調べ、所与の集団に対して最大の通信精度を達成できる学習手続き(obverter)を示す。— [CRL Newsletter 11-1](https://crl.ucsd.edu/newsletter/11-1)
- △ **Batali, J. (1998)「Computational Simulations of the Emergence of Grammar」**, Hurford, Studdert-Kennedy & Knight 編 *Approaches to the Evolution of Language*(Cambridge University Press)所収。文字列を送受信し構造化された意味と対応づけるエージェント間の「交渉」過程で協調した通信が生じることを示す(頁 405–426 は未確認)。— [langev 書誌 (Batali)](https://langev.com/author/jbatali)
- ✔ **Smith, K. (2002)「The Cultural Evolution of Communication in a Population of Neural Networks」**, *Connection Science* 14(1): 65–84, DOI 10.1080/09540090210164306。通信の文化進化のコネクショニストモデル。個体の生得的資質を「学習バイアスを伴う学習規則」として扱う。— [Scilit](https://scilit.com/publications/b405e0e62b08377a02bac288eeca2988); [著者版 PDF](https://core.ac.uk/download/28971363.pdf)
- ✔ **Kirby, S. (2001)「Spontaneous Evolution of Linguistic Structure: An Iterated Learning Model of the Emergence of Regularity and Irregularity」**, *IEEE Transactions on Evolutionary Computation* 5(2): 102–110。**生物進化も淘汰もなし** に、構造のない原型言語から完全に合成的な意味–文字列写像が創発する計算モデル。— [ACNP 索引](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/81734575)
- ✔ **Steels, L. (1995)「A Self-Organizing Spatial Vocabulary」**, *Artificial Life* 2(3): 319–332。2 次元格子上の分散エージェント群が、名前や空間記述で互いを同定する方法を発達させる計算実験(GA ではなく自己組織化)。— [CORE PDF](https://core.ac.uk/download/45445217.pdf)
- ✔ **Steels, L. (2003)「Evolving Grounded Communication for Robots」**, *Trends in Cognitive Sciences* 7(7): 308–312, DOI 10.1016/S1364-6613(03)00129-3。Talking Heads 実験は 1997 年に VUB AI Lab で始まり、書籍 *The Talking Heads Experiment: Origins of Words and Meanings* にまとめられている。物理学系の naming game モデルも Talking Heads に着想を得ている。— [BibSonomy](https://bibsonomy.org/bibtex/286bf2f293e06853597e336271cb4edd0/yish); [Language Science Press](https://langsci-press.org/catalog/view/49/56/263-2); [arXiv physics/0512045](https://arxiv.org/pdf/physics/0512045)
- △ **Yanco, H. & Stein, L. A. (1993)「An Adaptive Communication Protocol for Cooperating Mobile Robots」**, *From Animals to Animats 2*(SAB92 議事録, MIT Press)。検索では論文そのもののページは得られず、関連する Yanco の MIT 修士論文「Robot Communication: Issues and Implementations」(1994, 指導 Lynn Andrea Stein)の存在のみ確認。— [MIT DSpace](https://dspace.mit.edu/handle/1721.1/37729)

**(C) ロボット系(他の調査者の担当。位置づけのため 1 件のみ)**

- ✔ Floreano, D., Mitri, S., Magnenat, S. & Keller, L. (2007)「Evolutionary Conditions for the Emergence of Communication in Robots」, *Current Biology* 17: 514–519。コロニーが遺伝的に類似した個体からなり、選択がコロニーレベルで働くとき通信は容易に進化する。非血縁ロボットのコロニーで個体選択をかけると、視覚信号を出せることが **欺瞞的通信** の進化とコロニー成績の低下を招いた。いったん確立した通信系は、より効率的な通信系の発達を制約する傾向があった。— [EPFL Infoscience](https://infoscience.epfl.ch/record/99661)

### Inferences
- 「GA で通信が創発した」と言っても、選択が何にかかっているかで 3 系統に分かれる: (i) 話者・聞き手の両方に報酬(MacLennan、Nowak & Krakauer、Oliphant の第 1 実験、Jim & Giles のチーム評価)、(ii) 聞き手のみ・あるいは生存/繁殖を通じた間接的報酬(Werner & Dyer、Ackley & Littman、Cangelosi & Parisi、Reggia et al.)、(iii) 遺伝ではなく学習/文化伝達(Steels、Kirby、Batali、Smith、Oliphant & Batali)。学生の企画(「ランダムな信号 → GA で規則的な信号 → 協調タスクが効率化」)は (i) に最も近く、(i) は創発が最も確実に起こる設定である。
- 依頼文にあった「Yanco & Stein」「Steels」「Kirby」「Batali」「Smith」は GA ではない(強化学習・言語ゲーム・反復学習)ので、レポートでは「関連するが手法の異なる系譜」として扱うのが正確。
- *Artificial Life II* 所収論文(MacLennan、Werner & Dyer、Collins & Jefferson)は、ワークショップ 1990 年・書籍 1992 年刊のため、引用年が 1991 と 1992 で揺れる。レポートでは「1991/1992」と併記するか、書籍刊行年に統一するのが安全。

### Gaps
- **Yanco & Stein (1993) の内容・頁は未確認**。【未検証・記憶ベース】頁は 478–485、リーダー役ロボットが人間の指示(例: 回転/直進)を受けて信号を送り、フォロワーがその解釈を学ぶ課題で、全員が正しく行動したときだけ報酬を与える「タスクベース強化」+ Kaelbling の interval estimation を用いた強化学習(GA ではない)、実機と模擬の両方、という記憶だが検索で裏づけられなかった。
- **Collins & Jefferson の頁(記憶では 579–601)と数値は未確認**。【未検証・記憶ベース】16,384 コロニー × 各 128 匹、ゲノム 25,590 ビット、Connection Machine CM-2 上で実行、という記憶。原論文で通信(フェロモン)がどの程度進化したかも未確認。
- **Batali (1998) の頁(記憶では 405–426)は未確認**。
- **Noble & Cliff (1996) の議事録頁(記憶では *From Animals to Animats 4*, pp. 608–617)は未確認**。追試で見つかった「具体的な相違点」の中身も確認できなかった(CSRP 420 PDF 本文が必要)。
- Noble, Di Paolo & Bullock「Adaptive Factors in the Evolution of Signalling Systems」(Cangelosi & Parisi 2002 所収とされる)は、Southampton ePrints にファイル(`https://eprints.soton.ac.uk/261447/1/noble01adaptiveFactors.pdf`)が検索結果リンクとして現れたのみで、章題・頁は確認できていない。
- 次の関連研究は **検索上限のため書誌確認ができなかった**(存在は私の記憶のみ。引用する前に要確認): Bullock (1997)「An exploration of signalling behaviour by both analytic and simulation means for both discrete and continuous models」(ECAL97); Saunders & Pollack (1996)「The evolution of communication schemes over continuous channels」(SAB96); Quinn (2001)「Evolving communication without dedicated communication channels」(ECAL 2001); Kvasnicka & Pospichal (1999)「An emergence of coordinated communication in populations of agents」(*Artificial Life* 5(4)); Hurford (1989)「Biological evolution of the Saussurean sign as a component of the language acquisition device」(*Lingua* 77); Skyrms の Lewis シグナリングゲームのレプリケータ動力学(*Evolution of the Social Contract* 1996 / *Signals* 2010); Di Paolo (1999)「A little more than kind and less than kin: the unwarranted use of kin selection in spatial models of communication」(ECAL99)。
- 検索結果にタイトルだけ現れ、内容未確認のもの: Buzing, Eiben & Schut (2005)「Emerging communication and cooperation in evolving agent societies」[JASSS 8(1) 2](https://www.jasss.org/8/1/2.html); Marocco & Nolfi (2007)「Emergence of communication in embodied agents evolved for the ability to solve a collective navigation problem」[Connection Science](https://www.tandfonline.com/doi/full/10.1080/09540090601015067)(模擬ロボット)。
- Steels (2003) について Sony CSL の業績ページの 1 つは共著者に J. C. Baillie を挙げるが、書誌レコードと PDF は Steels 単著としており、単著が正しいと思われる(未確定)。

---

## 2. 各研究のタスク・ゲノム表現・信号チャネル・選択方式・数値(再実装に必要な詳細)

### Takeaway
検索結果で確認できたのは「タスクの種類・表現の種類(遷移表/ニューラルネット/行列)・誰が報酬を得るか・定性的な結果」までで、集団サイズ・世代数・ゲノム長・突然変異率などの数値は原典本文を読めなかったためほぼ確認できなかった。再実装仕様として確定的に書けるのは Nowak & Krakauer の利得式、Oliphant の 4 条件、MacLennan の「両者に credit」規則、Jim & Giles のメッセージボード方式、Grim らの 3 種の更新則くらいである。

### Cited Findings

| 研究 | タスク | エージェント/ゲノム | 信号チャネル | 選択・報酬の帰属 | 確認できた結果 | 出典 |
|---|---|---|---|---|---|---|
| MacLennan 1991/92; MacLennan & Burghardt 1993 | 発信者の私的ローカル環境の状態を受信者が当てる協力課題 | 有限状態機械。遺伝子型=遷移表(学習用に表現型の表も別に持つ) | 全員が読み書きできる共有(グローバル)環境に 1 シンボル | 一致すると **発信者・受信者の両方** に credit。credit が高いほど交配に選ばれやすい。世代重複あり | 通信許可条件は抑制条件より平均適応度がはるかに速く上昇。5000 回以上の breeding cycle。第 2 系列では信号ペアが必要な言語が進化 | [会議報告](https://shinyverse.org/larryy/ALife2.html); [Crossref](https://api.crossref.org/works/10.1177%2F105971239300200203) |
| Werner & Dyer 1991/92 | 配偶者探索(メスがオスを誘導) | ニューラルネット(ゲノムで符号化) | メスが出す「音」をオスが聞く(一方向) | 明示的な通信報酬なし。配偶者に到達できた個体だけが繁殖(間接選択) | 話者の音が聞き手の取るべき行動に対応する通信系が徐々に進化 | [技術報告告知](https://mailman.srv.cs.cmu.edu/pipermail/connectionists/1990-November/012855.html); [Mirolli & Nolfi ch.7](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_7) |
| Ackley & Littman 1994 | 食物/捕食者に関する情報の伝達(track world) | (詳細未確認) | 近傍への信号。通信範囲 ≒ 繁殖範囲 | **話者に直接報酬なし**。局所的繁殖による血縁選択。wind / festival による移住 | 利他的通信が創発するが、情報寄生者のニッチも生まれる | [langev](https://langev.com/author/dackley); [セミナーノート](https://cs.tau.ac.il/~ruppin/ALseminar/omri.html) |
| Oliphant 1996 | 状態↔シンボルの対応づけ(Saussurean 通信) | 送信写像と受信写像を持つ個体(GA) | 離散シンボル | 4 条件: 両方に淘汰圧/受信のみ/反復相互作用+応答の使い分け/空間構造 | 両方報酬 ○、受信のみ ×、反復相互作用 ○、空間構造 ○(血縁選択) | [CogPrints 169](https://web-archive.southampton.ac.uk/cogprints.org/169/index.html) |
| Levin 1995 | 内部状態の相互理解 | 内部状態を持つエージェント、恣意的な符号化/復号(GA) | 記号コード | 相互理解を報酬とする淘汰。個体学習なし | 有意だが不完全な理解水準。集団は 1 つの符号化方式に収束 | [Scilit](https://scilit.com/publications/7d3343a9e815a389511492802e29edc2); [langev](https://langev.com/author/mlevin) |
| Cangelosi & Parisi 1998 | キノコ採餌(食用/有毒の区別) | ニューラルネット(重みを GA で進化) | キノコを見ている近くの個体が出す信号を受け手が入力として受ける | 採餌成績で選択。**話者には直接の利益なし** | 言語は categorization 能力の副産物として進化 | [CogPrints 621](https://web-archive.southampton.ac.uk/cogprints.org/621/index.html); [T&F](https://www.tandfonline.com/doi/pdf/10.1080/095400998116512) |
| Nowak & Krakauer 1999 | n 個の対象を m 個の信号で指示する言語ゲーム | 行列 P(話者)、Q(聞き手) | 離散信号(聞き誤りあり) | F(L,L)=Σ_iΣ_j p_ij q_ji。**話者・聞き手とも報酬** | error limit、語形成、文法が有利になる条件 | [PMC22182](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182) |
| Jim & Giles 2000 | 追跡問題(捕食者 4 体が獲物を四方から包囲) | GA で進化させる捕食者の方策(系全体は Mealy 機械と等価) | 共有メッセージボードに各自がビット列を同時に書く | GA による捕食者言語の進化 | 言語あり > なし、言語サイズ大 > 小、既存研究を有意に上回る。言語サイズの段階的拡大で進化時間短縮 | [Pure PSU](https://pure.psu.edu/en/publications/talking-helps-evolving-communicating-agents-for-the-predator-prey/); [PDF](https://clgiles.ist.psu.edu/pubs/PredPreyCommunicationALife.pdf) |
| Wagner 2000 | 資源採取における協力戦略(CoopEvol) | (詳細未確認) | 信号 | (詳細未確認) | 高密度または資源が乏しいとき以外は信号が進化 | [langev](https://langev.com/author/kwagner) |
| Reggia et al. 2001 | 食物探索+捕食者回避 | (詳細未確認)。トーナメント方式の選択を使用(表題から) | 食物信号・捕食者警報 | 生存・繁殖を通じた間接選択 | 食物信号は食物サイト密度とサイトあたり量に依存。捕食者信号は捕食者 3–4 体で創発 | [UMIACS](https://umiacs.umd.edu/node/16536); [Bohrium](https://www.bohrium.com/paper-details/conditions-enabling-the-evolution-of-inter-agent-signaling-in-an-artificial-world/813151121202741249-2887) |
| Grim et al. 2004 | 固着個体の配列上をさまよう食物/捕食者に対する摂食・隠蔽 | 戦略(模倣/局所 GA/ニューラルネットで更新) | 隣接個体に聞こえる音(意味は未定義) | 個体得点(摂食で加点、捕食で減点)。成功した隣人から更新 | 単純な信号系が自然に創発 | [T&F](https://www.tandfonline.com/doi/abs/10.1080/09528130412331294715) |
| Di Paolo 1997 | 行為協調ゲーム(空間モデル) | (詳細未確認) | 行為/信号 | 個体コストあり | 空間的クラスタにより協調が進化的に安定 | [SAGE](https://journals.sagepub.com/doi/10.1177/105971239700600204) |
| Grouchy et al. 2016 | (詳細未確認。NoiseWorld、1 次元チャネル) | (詳細未確認) | 1 次元チャネル | 自然選択 | 99% が指標的通信、9% が記号的通信(二次資料) | [Nature](https://www.nature.com/articles/srep34615); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5056373/) |

- Di Paolo の行為協調ゲームでは、協力的な行為協調が進化的に安定になるのは個体ベースモデルにおいてのみで、機構はプレイヤーの空間分布における空間クラスタの創発である。— [Sussex CSRP 445](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp445.pdf)
- Cangelosi & Parisi (1998) の現代的な拡張実装が GitHub にある(非エピソード環境・オープンエンドなニューロ進化・内生的選択。**拡張版の** パラメータは 100×100 トーラス、キノコ 100 個、最大 5000 個体で、1998 年原論文の値ではない)。後年の類似「mushroom world」研究では食用 210・有毒 210 とするものもあり、版によって値が異なる。— [GitHub: migarak2908/mushroom_world](https://github.com/migarak2908/mushroom_world); [arXiv 2411.10536](https://arxiv.org/pdf/2411.10536)

### Inferences
- 再実装の難度は表現で決まる: **遷移表・写像表・確率行列**(MacLennan、Oliphant、Levin、Nowak & Krakauer、Grim の模倣/局所 GA 版)は数十〜数百行で書けるのに対し、**ニューラルネット+空間世界**(Werner & Dyer、Ackley & Littman、Cangelosi & Parisi、AntFarm)は世界の仕様(知覚範囲、移動規則、エネルギー)に未確認事項が多く、原典なしでの忠実な再現は難しい。
- Jim & Giles の「系全体が Mealy 機械と等価」「言語サイズを段階的に増やす」という知見は、学生のシミュレータで「信号の語彙サイズ」をスライダーにする設計の根拠になる。

### Gaps
以下はすべて **【未検証・記憶ベース】**。検索で裏づけが取れなかったので、原典確認なしにレポートへ事実として書かないこと。

- **MacLennan & Burghardt (1993)**: 集団 100 simorg、グローバル環境の状態数 G=8、ローカル環境の状態数 L=8、内部状態 1 個のとき遺伝子型は G×L=64 エントリの表で、各エントリは「シンボル g を emit」または「値 l で act」。act の値が「直近の発信者のローカル環境状態」と一致すると両者が加点(会議報告の「直近のシンボルと一致」という表現はこの意味の簡略化と思われる)。親 2 個体を適応度比例で選び、適応度に反比例する確率で 1 個体を死なせて子に置換する定常状態型 GA、2 点交叉、突然変異確率 0.01 程度。対照条件はグローバル環境を毎回ランダム化して通信を無効化。結果は「通信許可で適応度上昇率が抑制条件の約 26 倍、学習も加えると約 100 倍」、評価指標は denotation matrix(シンボル×状況の共起表)のエントロピー、第 2 系列は L を増やして信号ペアが必要になる設定、という記憶。検索(4 回)では 100・8・64・26 倍のいずれも確認できなかった。
- **Werner & Dyer**: 200×200 トーラス格子、オス 800・メス 800、メスの視野 5×5、交配すると交叉+突然変異で子 2 個体(雌雄各 1)を作りランダムな既存個体と置換、明示的な適応度関数なし、進化の途中で「直進するオス」→「信号で曲がるオス」と戦略が移り変わる、障壁で隔離すると方言が生じる、という記憶。数値はいずれも未確認(最後の検索は上限のため実行されず)。
- **Ackley & Littman**: track(1 次元の通路)上で前方の個体ほど遠くが見え、後方へ信号を送るという構成、4 個体単位の局所集団、ニューラルネットのゲノム、という記憶があるが確度は低い。検索では「tracks」「quads」「ニューラルネット」は確認できなかった。
- **Oliphant (1996)**: 2 状態×2 シンボルの二値モデルで、送信 2 ビット+受信 2 ビット程度の小さなゲノム、集団 100、という記憶。未確認。
- **Cangelosi & Parisi (1998)**: 集団 100、各個体は 20×20 格子(キノコ 20 個=食用 10+有毒 10)で生活、キノコは 10 ビットの知覚パターン、ネットワークは入力(キノコの方向 1+知覚 10+信号 3)→ 隠れ 5 → 出力(移動 2+信号 3)、上位 20 個体が各 5 個体の子を作る(無性・重みの約 10% を変異)、1000 世代、食用 +10/有毒 −11 のエネルギー、条件は「言語なし/外部から与えた言語/進化した言語」の 3 群で、キノコの知覚的性質は隣接時にしか見えないため遠方では信号に頼る、という記憶。検索(3 回)では数値を確認できなかった。
- **Nowak & Krakauer (1999)**: シミュレーションは集団 100 程度で、子は親の応答を対象ごとに k 回サンプリングして連想行列 A を作り、A を行正規化して P、列正規化して Q を得る、異なる言語間の利得は F(L,L') = ½ Σ_i Σ_j (p_ij q'_ji + p'_ij q_ji)、という記憶。検索では同一言語の F(L,L) の式と「両者に報酬」の仮定までしか確認できなかった。
- **Jim & Giles (2000)**: 30×30 トーラス格子、メッセージ長 0/1/2 ビットの比較、という記憶。集団サイズ・世代数・捕獲率の数値は未確認。
- **Reggia et al. (2001)**: エージェントの行動は手書きの有限状態機械で、進化するのは「食物信号を出す/応答するか」「捕食者信号を出す/応答するか」を表すごく短いゲノム(2 ビット程度)であり、非通信型・食物信号型・警報型・両方型の 4 種の頻度変化を追う、という記憶。未確認。なお検索要約には「警報信号は暗黙のコストを伴い、長生きより摂食が繁殖に重要な条件では進化しなかった」「配偶者選択の空間的制約は警報信号の進化に影響しなかった」「エージェント間の期待平均距離が通信範囲より小さいと通信は容易に創発した」「警報を聞ける個体は必ず警報を出すので cheating が起こりえず、これは重要な限界」という記述が現れたが、**どの論文についての記述か(Reggia et al. か、Wagner et al. 2003 が紹介する別研究か、Ackley & Littman か)を検索要約から特定できなかった**。原典で要確認。
- **Levin (1995)**、**Wagner (2000)**、**Di Paolo (1997, 2000)**、**Grim et al. (2004)**、**Grouchy et al. (2016)**: ゲノム表現・集団サイズ・世代数は確認できず、記憶も不確か。Grouchy らの「99% / 9%」は二次資料の数値で、タスクの力学(1 次元世界での出会い/交配など)や interbreeding の役割は確認できなかった。
- 原典本文が読めれば解消する。著者版 PDF の所在(検索結果で確認): MacLennan [技術報告 CS-90-104](https://library.eecs.utk.edu/files/ut-cs-90-104.pdf)、Noble & Cliff [CSRP 420](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf)、Jim & Giles [PDF](https://clgiles.ist.psu.edu/pubs/PredPreyCommunicationALife.pdf)、Reggia et al. [PDF](https://langev.com/pdf/reggia01conditionsEnabling.pdf)、Wagner et al. 2003 [PDF](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf)、Nowak & Krakauer [PMC22182](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182)、Grouchy et al. [PMC5056373](https://pmc.ncbi.nlm.nih.gov/articles/PMC5056373/)、Di Paolo 1997 [CSRP 445](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp445.pdf)、Noble 1999 [ePrints](https://eprints.soton.ac.uk/265232)。

---

## 3. この分野を整理するサーベイ・レビューと、その分類体系

### Takeaway
最も直接的に使えるサーベイは Wagner, Reggia, Uriagereka & Wilkinson (2003) で、シミュレーションを「nonsituated / situated」×「unstructured / structured」の 2 軸で分類する。Kirby (2002) は統語・意味の接地・反復学習に重点を置いたレビュー、Cangelosi & Parisi (2002) と Nolfi & Mirolli (2010) は編著書で、前者は信号系の進化・接地・行動/神経要因・自己組織化の 4 部、後者は「通信の進化」「言語の進化」の 2 部構成である。

### Cited Findings
- ✔ **Wagner, K., Reggia, J. A., Uriagereka, J. & Wilkinson, G. S. (2003)「Progress in the Simulation of Emergent Communication and Language」**, *Adaptive Behavior* 11(1): 37–69, DOI 10.1177/10597123030111003。エージェント集団における通信の創発(学習または進化機構による)を調べた計算研究をレビュー・批評する。— [著者版 PDF](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf); [SAGE](https://journals.sagepub.com/doi/10.1177/10597123030111003)
- ✔ Wagner et al. の分類軸は **nonsituated / situated**(エージェントが環境に埋め込まれているか)と **structured / unstructured**(信号に内部構造があるか)で、タイプごとに通信の異なる側面が明らかになったとする。本文には「situated なエージェントと unstructured な通信を扱う 17 研究を検討する(Table 3)」とある。— [著者版 PDF](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf); [Bohrium 要約](https://www.bohrium.com/paper-details/progress-in-the-simulation-of-emergent-communication-and-language/812388752096755713-2868)
- ✔ Wagner et al. の主な指摘: 空間配置と個体群密度が通信創発の成否に影響する。集団サイズ・エージェント間相互作用への空間的制約・課題の種類が、通信系の性質と学習/進化のしやすさに影響する。集団が大きいほど合意に達しやすいという効果は、学習より進化のときに顕著(Wagner & Reggia 2002)。複雑な統語に関する進展は弱く、実験統制にも限界があり、言語の多くの特徴が未検討。— [Bohrium 要約](https://www.bohrium.com/paper-details/progress-in-the-simulation-of-emergent-communication-and-language/812388752096755713-2868); [著者版 PDF](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf)
- ✔ **Kirby, S. (2002)「Natural Language From Artificial Life」**, *Artificial Life* 8(2): 185–215, DOI 10.1162/106454602320184248。語彙・統語的な言語の研究が ALife モデリングの生産的な場であると論じ、過去約 15 年のモデルを概観する。Wagner et al. (2003) は Kirby のレビューを「統語・意味(接地)・反復学習法に焦点を当てたもの」と位置づけている。— [Crossref](https://api.crossref.org/works/10.1162%2F106454602320184248); [dblp: Artificial Life vol. 8](https://dblp.org/db/journals/alife/alife8.html); [Wagner et al. 2003 PDF](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf)
- ✔ **Cangelosi, A. & Parisi, D. (編) (2002) *Simulating the Evolution of Language***, Springer London, DOI 10.1007/978-1-4471-0663-0。全 15 章、4 部構成: 「Evolution of Signaling Systems」「Grounding of Language」「Behavioral and Neural Factors」「Auto-Organization and Dynamic Factors」。第 1 章は「Computer simulation: A new scientific approach to the study of language evolution」(pp. 3–28)。— [Springer](https://link.springer.com/doi/10.1007/978-1-4471-0663-0); [CogPrints 2014](https://web-archive.southampton.ac.uk/cogprints.org/2014/index.html)
- ✔ **Nolfi, S. & Mirolli, M. (編) (2010) *Evolution of Communication and Language in Embodied Agents***, Springer, DOI 10.1007/978-3-642-01250-1。全 20 章、「Evolution of Communication」「Evolution of Language」の 2 部。第 7 章 Mirolli & Nolfi「Evolving Communication in Embodied Agents: Theory, Methods, and Evaluation」(pp. 105–121)は理論的前提・構築方法・評価基準を扱い、「Assessment and Open Challenges」(pp. 215–220)は信号系の **表現力・安定性・進化可能性** と未解決課題を論じる。第 9 章は「Producer Biases and Kin Selection in the Evolution of Communication」。— [Springer](https://link.springer.com/doi/10.1007/978-3-642-01250-1); [CNR レコード(ch.7)](https://www.istc.cnr.it/it/node/73583); [CNR レコード(Assessment)](https://www.istc.cnr.it/it/node/73586); [Springer ch.9](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_9)
- ✔ 近年のサーベイもこの古典群を起点として引用している(タイトルと一部要約のみ確認)。2024 年のサーベイは Wagner et al. (2003) を「単純でほぼ手作りのエージェントを用い、周到に設計したシミュレーションでごく特定の問いを探った初期研究」として位置づける。— [Emergent Language: A Survey and Taxonomy (arXiv 2409.02645)](https://arxiv.org/pdf/2409.02645); [同 JAAMAS 版](https://dl.acm.org/doi/abs/10.1007/s10458-025-09691-y); [Emergent Multi-Agent Communication in the Deep Learning Era (arXiv 2006.02419)](https://arxiv.org/pdf/2006.02419); [Models of symbol emergence in communication (arXiv 2303.04544)](https://arxiv.org/pdf/2303.04544)

### Inferences
- Wagner et al. の 2×2 に当てはめると(私の分類であり原論文の表は未確認)、nonsituated・unstructured = MacLennan、Oliphant、Levin、Nowak & Krakauer、Arita & Koyama、Steels の naming game。situated・unstructured = Werner & Dyer、Ackley & Littman、Cangelosi & Parisi、Reggia et al.、Wagner 2000、Jim & Giles、Grim et al.、AntFarm。structured(統語あり)= Batali 1998、Kirby の反復学習、MacLennan & Burghardt の第 2 系列(信号ペア)など。
- 学生のシミュレータは「situated(格子世界の協調タスク)・unstructured(単一シンボル)」で始め、発展課題として「structured(信号ペア)」を置くと、サーベイの分類とそのまま対応づけて説明できる。

### Gaps
- Wagner et al. (2003) の Table 1–4 の中身(どの研究がどのセルに入るか、nonsituated・unstructured などの各件数、結論節・将来課題の列挙)は確認できなかった(検索 3 回、PDF 本文は取得不可)。「17 研究」は situated・unstructured の件数のみ確認。
- Kirby (2002) 自身の分類枠組み、Cangelosi & Parisi (2002) の各章の題目・著者(第 1 章と Parisi & Cangelosi の統一シナリオ章 pp. 255–276 を除く)は未確認。
- Nolfi & Mirolli (2010) 第 9 章の内容(producer bias と血縁選択の結果)は章題のみ確認。

---

## 4. 通信が「進化しない」のはどんなときか(繰り返し報告される知見)

### Takeaway
最も一貫した知見は「**話者に利益が返らない(聞き手だけが得をする)設定では、通信は進化しないか、進化しても不安定**」であり、これを解消する条件として (a) 話者と聞き手の両方に報酬、(b) 空間構造/局所的繁殖による血縁選択、(c) 同じ相手との反復相互作用(互恵性)、(d) コロニー/チーム単位の選択、(e) 文化伝達や producer bias が繰り返し挙げられる。加えて、利害対立下では欺瞞や高コスト信号への軍拡が起こり、生態条件(密度・資源・捕食圧)が悪いと信号以外の戦略が勝つ。

### Cited Findings
- 受信側のみに淘汰圧をかけると Saussurean 通信は進化しない。両方に淘汰圧、同一相手との反復相互作用、空間的に組織された集団(血縁選択)のいずれかで進化する。— [Oliphant 1996(CogPrints 要旨)](https://web-archive.southampton.ac.uk/cogprints.org/169/index.html)
- 聞き手のみ報酬・非空間条件では通信は「創発しうるが安定しない」。— [Sangati 2007](https://unora.unior.it/bitstream/11574/191030/3/Sangati_2007_Emergence%2c.pdf)
- 聞き手だけが得をする言語は標準条件では創発しない。血縁の相手、従順な集団での文化伝達、自分自身への語りかけ、のいずれかが必要。同グループの後続研究は「話者と聞き手が同じ遺伝子を共有するときにのみ言語が創発する(血縁選択の予測どおり)」とまとめる。— [Mirolli & Parisi 2005](https://www.tandfonline.com/doi/full/10.1080/09540090500177539); [Nolfi & Mirolli 2010 ch.9](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_9)
- 多くのモデルが通信を創発させられたのは、聞き手の行動改善に対して話者を直接報酬していたからである(「うまい通信=適応度」)。話者に直接利得がない場合は、通信範囲と繁殖範囲の部分的一致による血縁選択が必要で、それでも「情報寄生者」が侵入し、移住(wind)は cheater の侵入を助ける。— [langev: Ackley & Littman 1994](https://langev.com/author/dackley); [セミナーノート](https://cs.tau.ac.il/~ruppin/ALseminar/omri.html)
- Nowak & Krakauer は話者と聞き手の両方が報酬を受けると仮定しており、「聞き手だけが得をするなら言語の進化には協力が必要」と述べる。— [PMC22182](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182)
- 信号は双方の利益になる場合にのみ進化する。利害対立は操作的な発信者と懐疑的な受信者の軍拡競争と高コスト信号を、利害共通は安価な信号をもたらす(Krebs & Dawkins 1984 の枠組み)。— [Noble 1999](https://eprints.soton.ac.uk/265232)
- 遺伝的に類似した個体からなるコロニー+コロニーレベル選択では通信が容易に進化するが、非血縁個体+個体選択では欺瞞的通信が進化して集団成績が下がる。確立した通信系はより効率的な通信系の発達を制約する(歴史的拘束)。— [Floreano et al. 2007](https://infoscience.epfl.ch/record/99661)
- 空間的構造化(空間クラスタの創発)があれば、個体コストがあっても行為協調が進化的に安定になる。ただし Di Paolo は、これを単純に「血縁選択」と解釈することを、血縁度の形式的分析に基づいて批判している。— [Di Paolo 1997 (SAGE)](https://journals.sagepub.com/doi/10.1177/105971239700600204); [Sussex CSRP 445](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp445.pdf); [Mirolli & Parisi 2005](https://www.tandfonline.com/doi/full/10.1080/09540090500177539)
- ブートストラップ問題: 信号を出す能力と信号に応答する能力は、相補的な能力が存在するまではどちらも適応的に中立に見える。producer bias(有用な信号を自発的に出す傾向)や receiver bias がこれを緩和する。— [Mirolli & Parisi 2008(CNR レコード)](https://istc.cnr.it/en/node/71364)
- 情報の非対称性が前提: 通信が創発するのは、他個体には見えないが有益な情報を個体が知覚でき、かつ発信者が受信者に検出可能な変化を環境に起こせる場合に限られる。— [Dyer ポジションペーパー](http://web.cs.ucla.edu/~dyer/Papers/Alife94Position.html); [Artificial Life II Conference Report](https://shinyverse.org/larryy/ALife2.html)
- 生態条件: 信号は個体群密度が高いとき、資源が乏しいときには進化しない。通信が課題解決に寄与する領域でも、通信形質に大きなコストがあると進化しないことがある(Wagner の指摘として後続研究が引用)。— [langev: Wagner 2000](https://langev.com/author/kwagner); [UT Austin 技術報告 AI-TR-01-287](https://www.cs.utexas.edu/ftp/AI-Lab/tech-reports/UT-AI-TR-01-287.pdf)
- 生態条件: 食物信号の進化は食物サイトの密度とサイトあたりの量に左右され、信号は捕食者や競争相手を引き寄せるというコストにもなりうる。捕食者警報は捕食者が 3–4 体いれば創発する。— [Reggia et al. 2001(UMIACS)](https://umiacs.umd.edu/node/16536); [Bohrium 要約](https://www.bohrium.com/paper-details/conditions-enabling-the-evolution-of-inter-agent-signaling-in-an-artificial-world/813151121202741249-2887)
- 役割固定・間接選択の例: Werner & Dyer ではメス=話者、オス=聞き手に役割が固定され、自力で配偶者を見つけた個体だけが繁殖する。ある二次レビューは「性選択が協力的通信を生みうることを示したシミュレーション」と評している(どの二次文献の文かは検索要約から特定できず、候補は次の 2 つ)。— [Mirolli & Nolfi 2010 ch.7 公開版](https://files01.core.ac.uk/download/pdf/37835626.pdf); [CogSci 論文の先行研究節](https://journalpub.escholarship.org/cognitivesciencesociety/article/31928/galley/22993/download)
- 副産物としての創発: Cangelosi & Parisi では言語産出に直接の淘汰圧がなくても、カテゴリ化能力の進化の副産物として良い信号が生じた。— [CogPrints 621](https://web-archive.southampton.ac.uk/cogprints.org/621/index.html)
- チャネル容量と誤り: 聞き誤りがあると記述できる対象数に上限(error limit)が生じる。— [PMC22182](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182)
- 方法論上の注意: Noble & Cliff は、通信が「進化した」ことを示すだけでは不十分で、対照条件・意図的語彙の扱い・理論生物学への接地が必要だと批判した。— [CSRP 420](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf)

### Inferences
- 学生のシミュレータ設計への含意(推論): 「まず確実に創発させたい」なら **話者・聞き手の両方に得点を与える(MacLennan 型)か、チーム全体を 1 つの個体として評価する(Jim & Giles 型/コロニー選択)** のが安全。逆に「創発しない条件」を体験させる教育的デモとして、(1) 聞き手のみ報酬に切り替える、(2) 全球混合から局所交配に切り替える、(3) 通信遮断の対照条件を置く、の 3 つのトグルを付けると、Oliphant・Ackley & Littman・MacLennan の主要結果を 1 画面で再現的に示せる。
- 「通信を抑制した対照条件」と比べて初めて「信号が課題を効率化した」と言える(MacLennan の実験設計と Noble & Cliff の批判の両方が示す点)。適応度曲線だけでなく、信号と状況の対応表(共起行列)やそのエントロピーを可視化するのが望ましい。
- 小集団の GA は遺伝的浮動で集団が均質化しやすく、均質化そのものが「血縁度が高い」状態を作るため、聞き手のみ報酬でも一時的に通信が現れることがありうる(Sangati の「創発するが不安定」と整合する解釈。未検証の推論)。

### Gaps
- 正直な信号の理論(Zahavi のハンディキャップ原理、Grafen 1990、Krebs & Dawkins 1984 の原典)は今回検索していない。Noble (1999) の要旨経由でのみ言及を確認。
- Bullock (1997) などハンディキャップ信号の進化シミュレーションは書誌未確認(検索上限)。
- Di Paolo (1999) の「血縁選択の不当な援用」批判論文そのものは未確認(Mirolli & Parisi 2005 の記述経由)。
- 「聞き手のみ報酬」条件で通信がどの程度の世代まで持続するか等の定量値は、どの研究についても確認できなかった。

---

## 5. ブラウザ(単一 HTML + 素の JavaScript)で再現しやすい研究はどれか

### Takeaway
表(遷移表・写像表・確率行列)をゲノムとし、1 回の適応度評価が表引きだけで済む MacLennan & Burghardt 型、Oliphant 型、Nowak & Krakauer 型、Grim et al. の空間配列型(模倣/局所 GA 版)がブラウザ再現に最も向く。格子世界で「協調タスクが効率化する」様子を見せたいなら Jim & Giles の追跡問題+メッセージボード、あるいは Reggia et al. / Cangelosi & Parisi の食物・毒信号を単純化したものが候補になる。これらの古典には既に第三者による追試・再実装の実績がある。

### Cited Findings
- MacLennan のモデルは遺伝子型が遷移表で、評価は「共有環境のシンボルを読む → 表を引く → 行動が一致すれば両者に credit」という単純な手続きである。— [Artificial Life II Conference Report](https://shinyverse.org/larryy/ALife2.html)
- MacLennan & Burghardt の実験は第三者(Noble & Cliff)によって追試され、進化した通信が再現されている(ただし相違点あり)。— [CSRP 420](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf)
- Oliphant (1996) は GA による 4 つの小規模シミュレーション(報酬の帰属・反復相互作用・空間構造の切り替え)からなり、第三者(Sangati 2007)による追試がある。— [CogPrints 169](https://web-archive.southampton.ac.uk/cogprints.org/169/index.html); [Sangati 2007](https://unora.unior.it/bitstream/11574/191030/3/Sangati_2007_Emergence%2c.pdf)
- Nowak & Krakauer の利得は P・Q 行列の要素積の二重和 F(L,L)=Σ_iΣ_j p_ij q_ji で、計算は行列演算のみ。— [PMC22182](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182)
- Grim et al. (2004) は動かない個体の 2 次元配列+さまよう食物/捕食者+隣接個体への音、というセルオートマトン的構成で、「成功した隣人の模倣」「局所化した GA」という軽い更新則でも信号系が創発する。— [Taylor & Francis](https://www.tandfonline.com/doi/abs/10.1080/09528130412331294715); [Grim の Web サイト](https://pgrim.org/)
- Jim & Giles (2000) は格子上の 5 エージェント(捕食者 4+獲物 1)と短いビット列のメッセージボードという小さな構成で、通信あり/なし・言語サイズ別の成績差が明確に出る。言語サイズを段階的に増やすと進化時間が短縮される。— [Penn State Pure](https://pure.psu.edu/en/publications/talking-helps-evolving-communicating-agents-for-the-predator-prey/); [著者版 PDF](https://clgiles.ist.psu.edu/pubs/PredPreyCommunicationALife.pdf)
- 再実装・拡張の実例(調査中に見つかったもの): (1) Cangelosi & Parisi (1998) の拡張実装(非エピソード環境・オープンエンドなニューロ進化)— [GitHub: migarak2908/mushroom_world](https://github.com/migarak2908/mushroom_world)、関連論文 [arXiv 2411.10536](https://arxiv.org/pdf/2411.10536)。(2) AntFarm の個人による追試 — [Keith Wiley: Ant Colony](https://keithwiley.com/artificialLife/antColony.shtml)。(3) Reggia et al. の検索結果に現れた最近の研究(animat の通信範囲と創発の関係に言及。Reggia らのモデルとの関係の詳細は未確認)— [Signal Use and Emergent Cooperation (arXiv 2506.18920)](https://arxiv.org/pdf/2506.18920)。(4) エディンバラ大の授業「Simulating Language」が Smith (2002) を反復学習の導入文献として使用 — [Simulating Language 2016 lecture 7 pre-reading](https://www.lel.ed.ac.uk/lec/simlang2016/simulating-language-2016-lecture-7-pre-reading/)。
- 2026 年にもこの系譜の研究が出ている(タイトルのみ確認、内容未確認): 「The value of information and the emergence of communication in evolved e-puck robots」— [arXiv 2610.13118](https://arxiv.org/pdf/2610.13118); 「Evaluating the Transfer of Co-Evolved Communication from 2D to 3D Simulation」— [arXiv 2610.09280](https://arxiv.org/pdf/2610.09280)。

### Inferences
以下は調査者による再現容易性の評価と設計案(推論。原論文の仕様ではない)。

| 候補 | ブラウザ再現の容易さ | 理由 | 「協調タスクが効率化」の見せやすさ |
|---|---|---|---|
| MacLennan & Burghardt 型(状況当て) | ◎ | ゲノム=小さな表。評価は表引きのみ。集団 100 程度なら毎フレーム数千回の相互作用が可能 | ○(適応度曲線と共起行列で示す。空間的な動きはない) |
| Oliphant 型(送信表+受信表) | ◎ | ゲノム数ビット〜数十ビット。4 条件の切り替えで「進化しない場合」も示せる | △(抽象的。正答率のみ) |
| Nowak & Krakauer 型(P・Q 行列) | ◎ | 行列積のみ。誤り率・対象数のスライダーで error limit を体験できる | △(抽象的) |
| Grim et al. 型(固着個体の格子+さまよう食物/捕食者) | ○ | セルオートマトン的で Canvas 描画と相性が良い。局所 GA/模倣で更新 | ◎(信号が波のように広がる様子が見える) |
| Jim & Giles 型(追跡+メッセージボード) | ○ | エージェント 5 体。ただし方策の表が大きくなりやすく、評価に多数の試行が要る | ◎(捕獲までのステップ数短縮が直接見える) |
| Reggia et al. / Wagner 型(食物・警報信号) | ○ | 行動を手書き FSM にしてゲノムを「信号を出すか/応じるか」に絞れば軽い | ○(生存数・採餌量で示す) |
| Cangelosi & Parisi 型(キノコ+NN) | △ | NN 順伝播は軽いが、世界仕様の未確認事項が多い。既存の拡張実装が参考になる | ○ |
| Werner & Dyer 型(配偶者探索+NN) | △ | 大集団・再帰 NN・明示的適応度なしの定常状態進化で調整が難しい | ○(オスが誘導される動きは視覚的) |
| Ackley & Littman、AntFarm | × | 世界・集団構造が複雑、原論文の規模が大きい | — |

- 最小構成の設計案(推論): 「聞き手は対象(例: 食物の位置や種類)を直接見られず、話者だけが見える」という情報の非対称性を必ず作る(MacLennan の創発条件 (a)(b))。ゲノムは「状況 → 信号」表と「信号 → 行動」表の 2 つ。初期値は一様乱数なので初期の信号は無意味で、世代が進むと共起行列が対角化(1 対 1 対応)していく過程を可視化する。評価は話者・聞き手のペア(またはチーム)の課題成功数。対照として「信号をランダムに差し替える」条件を同時に走らせ、差を表示する。
- 可視化指標の案(推論): (1) 平均適応度の世代推移(通信あり/なし)、(2) 状況×信号の共起行列のヒートマップ、(3) そのエントロピーまたは相互情報量、(4) 課題完了までのステップ数。
- JavaScript の計算量見積もり(推論): 集団 100、1 世代あたり各個体 100 回程度の相互作用、表引き評価なら 1 世代 10^4 回程度の演算で、毎フレーム数十〜数百世代を回せる。NN 型でも数十個体・小さな格子なら実時間で動く見込み。

### Gaps
- ブラウザ向け(JavaScript / NetLogo Web など)の既存デモ・チュートリアルの検索は **検索上限に達したため実行できなかった**。Lewis シグナリングゲームのインタラクティブ実装や、MacLennan / Oliphant モデルの公開コードの有無は未調査。
- 各古典の原パラメータ(集団サイズ・世代数・突然変異率)が未確認のため、「原論文どおりの設定でブラウザ実行に何秒かかるか」は見積もれていない。上表の評価は表現の種類からの定性的判断である。
- Grim et al. (2004) の格子サイズ(記憶では 64×64)、戦略数、音の種類数は未確認。
