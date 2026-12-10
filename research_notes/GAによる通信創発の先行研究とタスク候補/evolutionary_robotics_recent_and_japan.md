# 進化ロボティクス／群ロボットにおける通信の進化、近年(2013–2026)の進化的手法による通信創発、日本の関連研究

> **調査上の制約（必読）**
> - このセッションでは WebFetch が全ホストで名前解決エラー（許可ドメイン外）となり、論文本文・PDF を一切取得できなかった（失敗ホスト: infoscience.epfl.ch, pmc.ncbi.nlm.nih.gov, www.ncbi.nlm.nih.gov, static.ias.edu, www.cs.swarthmore.edu, langev.com, www.sis.nagoya-u.ac.jp, arxiv.org）。
> - そのため「Cited Findings」は **WebSearch の検索結果（書誌レコード、アブストラクト、出版社ページ・報道記事のスニペット）で確認できた範囲**に限られる。Methods 節の数値（個体数・ゲノム長・適応度関数など）は多くの論文で確認できていない。
> - 検索予算（1ターン200回、全エージェント共有）も途中で尽き、最後の2クエリ（日本語学会誌の横断検索、ES/CMA-ES/QD の横断検索）は実行されなかった。
> - 本文を読めなかったために裏が取れなかった詳細は、各節の **Gaps** に「未検証（調査者の記憶に基づく）」と明示して分離してある。レポートに使う場合は必ず原論文で確認すること。

---

## Q1. 主要研究は具体的に何を行い、何を見出したか（進化ロボティクス／群ロボットでの信号・通信の進化）

### Takeaway
EPFL（Floreano–Keller）系は「餌・毒の探索＋光信号」という同一課題で、血縁度と選択レベルを操作し、**遺伝的に類似した集団＋コロニーレベル選択では信頼できる信号が進化し、非血縁＋個体選択では欺瞞・情報抑制が進化する**ことを示した。CNR（Nolfi）系・IRIDIA（Dorigo）系・Sussex（Quinn）系は、利害対立のない協力課題（同質チームや遺伝的に同一のペアが明記されている研究が複数ある）で、適応度に信号を直接報酬として入れなくても、音・光・赤外線近接センサを介した信号が課題解決の副産物として創発することを示した。

### Cited Findings

#### (1) Floreano, Mitri, Magnenat & Keller (2007) "Evolutionary Conditions for the Emergence of Communication in Robots", Current Biology 17(6): 514–519, DOI 10.1016/j.cub.2007.01.058
- 書誌：Current Biology 17(6), pp. 514–519, DOI 10.1016/j.cub.2007.01.058。EPFL Infoscience にオープンアクセスのプレプリントあり — [EPFL Infoscience record 99661](https://infoscience.epfl.ch/record/99661) / [preprint PDF](https://infoscience.epfl.ch/record/99661/files/florenoetal_preprint.pdf?version=1)
- タスク：餌源を見つけ毒源を避ける採餌。餌と毒はどちらも大きな赤色光で表され、**近接しないと区別できない**。ロボットは青色光を出して他個体に見せることができる — [Science news "It's a Bot-Eat-Bot World"](https://www.science.org/content/article/its-bot-eat-bot-world) / [ResearchGate（論文ページ）](https://www.researchgate.net/publication/6486685_Evolutionary_Conditions_for_the_Emergence_of_Communication_in_Robots)
- 規模：**10台×100コロニー（集団）**、実機の動力学を精密にモデル化した物理シミュレーションで実験進化、500世代 — [ResearchGate（書籍章版）](https://www.researchgate.net/publication/37465080_Evolutionary_Conditions_for_the_Emergence_of_Communication) / [Mitri 博士論文 PDF](https://wp.unil.ch/mitrilab/files/2015/04/mitri_thesis.pdf)
- 制御器：各ロボットは **feed-forward ニューラルネットワーク**で制御され、ゲノムはその結合重みを符号化 — [Mitri 博士論文 PDF](https://wp.unil.ch/mitrilab/files/2015/04/mitri_thesis.pdf)
- 実験計画：**血縁構造2水準（低血縁／高血縁）×選択レベル2水準（個体選択／コロニー選択）**の 2×2 — [Springer 書籍章 "Evolutionary Conditions for the Emergence of Communication"](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_8)
- 主結果：コロニーが遺伝的に類似した個体からなり、かつ選択がコロニーレベルで働くとき通信は容易に進化する。**非血縁ロボット＋個体選択**では、視覚信号を出せることが**欺瞞的な信号戦略**の進化とコロニー成績の低下を招いた — [EPFL Infoscience record 99661](https://infoscience.epfl.ch/record/99661)
- 信号の意味は一意に決まらない：血縁コロニー・集団選択の20反復のうち **12反復では餌の近くで発光、残り8反復では毒の近くで発光**する信号系が進化した（「餌あり」信号でも「毒あり」信号でも情報になる） — [ResearchGate（書籍章版）](https://www.researchgate.net/publication/37465080_Evolutionary_Conditions_for_the_Emergence_of_Communication)
- 実機検証：進化したゲノムを実ロボットに実装し、シミュレーションと同じ通信・採餌行動が再現された — [ScienceDaily プレスリリース](https://www.sciencedaily.com/releases/2007/02/070222155713.htm) / [EurekAlert](https://www.eurekalert.org/news-releases/753362)
- 注意：一般向け記事には「50世代目までに4コロニー中3つで通信を学習」といった記述があり、論文の 12/20 反復という数字と整合しない。報道記事の数値は信用しないこと — [ScienceDaily](https://www.sciencedaily.com/releases/2007/02/070222155713.htm)

#### (2) Mitri, Floreano & Keller (2009) "The evolution of information suppression in communicating robots with conflicting interests", PNAS 106(37): 15786–15790, DOI 10.1073/pnas.0903152106
- 書誌 — [PNAS](https://www.pnas.org/doi/full/10.1073/pnas.0903152106) / [EPFL Infoscience record 139388](https://infoscience.epfl.ch/record/139388) / [PMC2747196](https://pmc.ncbi.nlm.nih.gov/articles/PMC2747196)
- タスク：餌源のあるアリーナでの採餌。ロボットは青色光を発し、他個体はカメラでそれを知覚できる — [EPFL Infoscience record 139388](https://infoscience.epfl.ch/record/139388)
- 利害対立の作り方：10台が小さなアリーナで餌を争い、餌（赤いリング）の周囲には**8台分のスペースしかない**ため押し合いになる — [National Geographic "Robots evolve to deceive one another"](https://www.nationalgeographic.com/science/article/robots-evolve-to-deceive-one-another)
- ゲノム：各ロボットは **264ビットのゲノム**（33遺伝子）を持ち、感覚情報への応答を決める。突然変異はビットあたり 1/100 の確率 — [National Geographic](https://www.nationalgeographic.com/science/article/robots-evolve-to-deceive-one-another)
- 規模：1,000台のロボット集団のシミュレーション（=10台×100群と整合） — [Phys.org](https://phys.org/news/2009-09-robots-reveal-insights-evolution.html)
- 結果の時系列：初期世代ではロボットはランダムに発光しつつ餌を見つけるようになり、**餌に集まる結果として光が餌の位置情報を漏らす（手がかり=cue になる）**。餌を巡る競争があるため、その情報を隠す方向に急速に選択がかかる。ただし情報量が減るにつれ抑制への選択圧も弱まるので、**情報が完全にゼロにはならず**、低情報量かつ通信行動が多様（多型）な安定状態に落ち着く — [PNAS](https://www.pnas.org/doi/full/10.1073/pnas.0903152106) / [NASA ADS abstract](https://ui.adsabs.harvard.edu/abs/2009PNAS..10615786M/abstract)

#### (3) Mitri, Floreano & Keller (2011) "Relatedness influences signal reliability in evolving robots", Proc. R. Soc. B 278(1704): 378–383, DOI 10.1098/rspb.2010.1407
- 書誌（オンライン公開 2010-09-01、冊子 2011-02-07） — [PubMed 20810436](https://pubmed.ncbi.nlm.nih.gov/20810436/) / [PMC3013414](https://pmc.ncbi.nlm.nih.gov/articles/PMC3013414/)
- 内容：信号の信頼性（reliability）の定量指標を考案し、群内血縁度が異なる独立進化集団を比較。**血縁度と信号信頼性の間に強い正の相関**。経験的研究で信頼性の代理指標とされがちな「信号を出す頻度」は**信頼性の予測因子として不適**。結果は血縁選択理論で説明される — [Royal Society](https://royalsocietypublishing.org/rspb/article-abstract/278/1704/378/116391/Relatedness-influences-signal-reliability-in) / [PubMed](https://pubmed.ncbi.nlm.nih.gov/20810436/)
- 信頼性指標と成績の相関は r = 0.25 の条件では有意でなく、それ以外の血縁度では正の相関 — [ResearchGate](https://www.researchgate.net/publication/46110154_Relatedness_influences_signal_reliability_in_evolving_robots)

#### (4) Wischmann, Floreano & Keller (2012) "Historical contingency affects signaling strategies and competitive abilities in evolving populations of simulated robots", PNAS 109(3): 864–868, DOI 10.1073/pnas.1104267109
- 書誌 — [PNAS PDF](https://www.pnas.org/doi/pdf/10.1073/pnas.1104267109) / [EPFL Infoscience record 170548](https://infoscience.epfl.ch/record/170548)
- 設定：協力して採餌するシミュレーションロボットの **20独立集団**。ロボットは2輪、カメラ、餌検出センサ、情報処理プログラム（神経制御器）と、**青または緑の光を出せるリング**を持つ。**1,000世代**の選択 — [PNAS "In This Issue"](https://www.pnas.org/doi/full/10.1073/iti0312109)
- 結果：新しい表現型形質が現れる順序の歴史的偶然により、**2種類の通信戦略（1信号型が11集団、2信号型が9集団）**が生じた。分岐は最初の10世代以内に始まる。1信号型の方が平均して餌を速く見つける（効率的）が、戦略の異なる集団同士を競争させると1信号型が最も弱かった（効率と頑健性のトレードオフ） — [PNAS "In This Issue"](https://www.pnas.org/doi/full/10.1073/iti0312109) / [EPFL Infoscience](https://infoscience.epfl.ch/record/170548)
- 解析手法：2信号型集団で二次色の発光をブロックすると全1,000世代で成績が下がる（=信号が機能していることのアブレーション検証） — [PNAS "In This Issue"](https://www.pnas.org/doi/full/10.1073/iti0312109)

#### (5) Quinn (2001) "Evolving Communication without Dedicated Communication Channels", ECAL 2001, LNCS 2159, pp. 357–366, DOI 10.1007/3-540-44811-X_38
- 書誌 — [Springer](https://link.springer.com/doi/10.1007/3-540-44811-X_38) / [著者 PDF（langev）](https://langev.com/pdf/quinn01evolvingCommunication.pdf)
- 主張：専用の通信チャネルを与えたモデルでは通信の「起源」を説明できない。そこで専用チャネルなしのモデルを提示。エージェントはニューラルネットで制御される**シミュレーション Khepera**で、**能動赤外線（IR）近接センサと2つの駆動輪のみ**。課題は協調移動。初期に進化した非通信的だが機能的な行動が、後の通信行動の土台になる — [Springer](https://link.springer.com/doi/10.1007/3-540-44811-X_38) / [Arranz らによる再検討論文 PDF](https://files01.core.ac.uk/download/pdf/322324038.pdf)
- 創発した役割分担：近接を感知して後退する「leader」型と後退しない「follower」型が生じる。一方が相手のIRセンサに持続的活性を生じさせる接近行動と、それを受けた側が進行方向を反転する行動の2つから成る — [Arranz らの論文 PDF](https://files01.core.ac.uk/download/pdf/322324038.pdf) / [de Greeff 修士論文](https://www.ai.rug.nl/~mwiering/Joachim_de_Greeff.pdf)
- 再現と批判：Arranz, Noble & Silverman (2011) "The origins of communication revisited"（ECAL 2011）は、Quinn の研究がそれまで再現されていなかったことを指摘し、まったく異なるエージェント構造で類似課題を実施。定性的に似た行動は創発したが、**それが真に通信的かは不明**で、課題が "communication hungry" でないと批判 — [Southampton ePrints 197755](https://eprints.soton.ac.uk/197755/)

#### (6) Quinn, Smith, Mayley & Husbands (2003) "Evolving controllers for a homogeneous system of physical robots: structured cooperation with minimal sensors", Phil. Trans. R. Soc. A 361: 2321–2343, DOI 10.1098/rsta.2003.1258
- 書誌（ページを 2321–2344 とする文献もある） — [著者 PDF（Sussex）](http://users.sussex.ac.uk/~philh/pubs/Quinn_PTRSL2003.pdf) / [ResearchGate](https://www.researchgate.net/publication/9025622_Evolving_controllers_for_a_homogeneous_system_of_physical_robots_Structured_cooperation_with_minimal_sensors)
- 位置づけ：マルチロボット系で協調・協力行動を進化させることに成功し、進化ロボティクスの可能性を最初期に示した研究の一つ — [Scholarpedia "Evolutionary Robotics"](http://www.scholarpedia.org/article/Evolutionary_Robotics)

#### (7) Marocco & Nolfi (2007) "Emergence of communication in embodied agents evolved for the ability to solve a collective navigation problem", Connection Science 19(1): 53–74, DOI 10.1080/09540090601015067
- 書誌 — [Taylor & Francis](https://www.tandfonline.com/doi/full/10.1080/09540090601015067) / [ISTC-CNR](https://istc.cnr.it/it/node/73851)
- タスク：**4台のシミュレーションロボット**が壁で囲まれた **270×270 cm** の正方形アリーナ（ターゲットエリアあり）に置かれ、集団ナビゲーション問題を解く能力で進化させられる。進化の結果、より良く協力するための通信システムが発達する — [Taylor & Francis PDF](https://www.tandfonline.com/doi/pdf/10.1080/09540090601015067)
- 結果：自己組織化的に生じた語彙は**4種類の信号**を含み、それらは他個体の運動行動と信号行動の両方に影響する。単方向・双方向の通信形態が使い分けられる。個体行動と社会的／通信的行動の共適応が、より有能な個体を生む鍵 — [Springer "Origins of Communication in Evolving Robots"（SAB 2006 版）](https://link.springer.com/chapter/10.1007/11840541_65) / [ISTC-CNR](https://istc.cnr.it/it/node/73851)

#### (8) Nolfi (2005) "Emergence of communication in embodied agents: co-adapting communicative and non-communicative behaviours", Connection Science 17(3–4): 231–248
- 書誌 — [Nolfi 業績リスト（LARAL）](http://laral.istc.cnr.it/nolfi/nolfipub.html)
- 内容：シミュレーションロボット集団が集団ナビゲーション問題を解くために通信能力を発達させる。報告された知見は (a) **信号発信のオン・オフを切り替える単純な通信プロトコル**の創発、(b) 通信行動と非通信行動が緊密に共適応すること — [ResearchGate](https://www.researchgate.net/publication/278184349_Emergence_of_communication_in_embodied_agents_Co-adapting_communicative_and_noncommunicative_behaviours)

#### (9) de Greeff & Nolfi (2010) "Evolution of Implicit and Explicit Communication in Mobile Robots", in Nolfi & Mirolli (eds.), pp. 179–214, DOI 10.1007/978-3-642-01250-1_11
- 書誌 — [Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_11)
- 設定：正方形アリーナ内の **2台の e-puck**。「明示的通信」（専用の直接通信チャネル。二次文献では bluetooth による直接通信と紹介）と「暗黙的通信」（近接センサ等で知覚される相手の存在・運動行為そのもの）を対比。進化した神経制御器は実機 e-puck に移植された。※検索要約には「青色LEDの点滅を明示的信号とする」という記述も混在しており、チャネルの物理的実体は本文で要確認 — [PeerJ CS 論文中の紹介](https://peerj.com/articles/cs-291/) / [de Greeff 修士論文](https://www.ai.rug.nl/~mwiering/Joachim_de_Greeff.pdf)
- 結果：進化ロボットは (i) 通信的価値のある情報にアクセス／生成する能力、(ii) 有用な規則性を符号化した異なる信号を出す能力、(iii) 明示的・暗黙的信号に適切に反応する能力を発達させる — [Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_11)

#### (10) Trianni & Dorigo (2006) "Self-organisation and communication in groups of simulated and physical robots", Biological Cybernetics 95: 213–231, DOI 10.1007/s00422-006-0080-x
- 書誌（2006-07-05 公開） — [Springer](https://link.springer.com/article/10.1007/s00422-006-0080-x)
- 内容：穴回避（hole avoidance）課題で3つの通信戦略を比較：**直接通信なし／手作りの信号／完全に進化させた信号**。制御器はシミュレーションで人工進化させ、実機 s-bot で検証 — [Springer](https://link.springer.com/article/10.1007/s00422-006-0080-x)
- 結果：直接通信ありの設定では s-bot は音で信号を送れる。進化したロボットは穴を警告する音を発するようになり、ロボット間の牽引力（traction）だけに頼る場合より成績が良い。音を受け取ると、牽引力が十分に溜まるのを待たずに速く反応できる — [Trianni, Tuci, Ampatzis & Dorigo "Evolutionary Swarm Robotics" レビュー PDF](https://iridia.ulb.ac.be/~mdorigo/Published_papers/All_Dorigo_papers/TriTucAmpDor2014her.pdf)

#### (11) Ampatzis, Tuci, Trianni & Dorigo (2008) "Evolution of Signaling in a Multi-Robot System: Categorization and Communication", Adaptive Behavior 16(1): 5–26, DOI 10.1177/1059712307087282
- 書誌 — [Aberystwyth Research Portal](https://research.aber.ac.uk/en/publications/evolution-of-signaling-in-a-multi-robot-system-categorization-and/) / [Crossref](https://api.crossref.org/works/10.1177%2F1059712307087282) / [補足資料 IridiaSupp2006-007](https://iridia.ulb.ac.be/supp/IridiaSupp2006-007/index.html)
- 内容：人工進化で、カテゴリ化課題を行うロボット群の神経制御器を合成。**適応度関数に信号を有利にする明示的な選択圧を入れていないにもかかわらず通信行動が創発**。音は発信個体・非発信個体の双方に反光走性（antiphototaxis）を引き起こし、環境のカテゴリ化と通信に関する機能的意味を持つ。信号は群の意思決定を頑健かつ高速にする — [Aberystwyth Research Portal](https://research.aber.ac.uk/en/publications/evolution-of-signaling-in-a-multi-robot-system-categorization-and/)
- 書籍章版あり（DOI 10.1007/978-3-642-01250-1_10）。意味ある信号系の進化には「適切な信号」と「信号への適切な反応」の両方を進化が生む必要がある、と整理 — [Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_10)

#### (12) Tuci (2009) "An investigation of the evolutionary origin of reciprocal communication using simulated autonomous agents", Biological Cybernetics 101(3): 183–199, DOI 10.1007/s00422-009-0329-2
- 書誌・内容：**遺伝的に同一のエージェントの対**が、相互（reciprocal）の音響通信を使って共有の知覚カテゴリを形成し共同課題を達成する概念実証シミュレーション。通信が進化的に有利なとき、社会行動は音響相互作用を通じてゼロから進化する。成功した通信プロトコルの系統史（後の相互通信・カテゴリ化・協力戦略の発達に道を開いた初期の進化現象）を分析 — [Springer](https://link.springer.com/article/10.1007/s00422-009-0329-2) / [PubMed 19730879](https://pubmed.ncbi.nlm.nih.gov/19730879/)

#### (13) Baldassarre, Nolfi & Parisi (2003) "Evolving Mobile Robots Able to Display Collective Behaviors", Artificial Life 9(3): 255–267
- 書誌（DBLP は 255–268 と記載、要確認） — [Artificial Life 9(3) 目次](https://direct.mit.edu/artl/issue/9/3) / [Nolfi 業績リスト](http://laral.istc.cnr.it/nolfi/nolfipub.html)
- 内容：シミュレーションロボットを「集合して、まとまったまま光ターゲットへ移動する」能力で進化。進化はロボット間・ロボット‐環境間相互作用から生じる自己組織化的性質を利用して集団行動を生む — [CNR データレコード](https://data.cnr.it/data/http:/www.cnr.it/ontology/cnr/individuo/prodotto/ID46715)

#### (14) Mirolli & Parisi (2008) "How producer biases can favor the evolution of communication: An analysis of evolutionary dynamics", Adaptive Behavior 16(1): 27–52, DOI 10.1177/1059712307087597
- 書誌 — [Mirolli 業績リスト](http://laral.istc.cnr.it/mirolli/Publications.html) / [著者 PDF](https://marcomirolli.wordpress.com/wp-content/uploads/2023/07/mirolliparisi2008howproducerbiases-1.pdf)
- 問い：信号を出す能力と信号に応答する能力は、相補的な能力が集団内に存在するまでは**どちらも適応的に中立**に見える。それでも通信はどう創発しうるか。手法は人工生命シミュレーション：**餌コール（food call）系を進化させるニューラルネット集団** — [ISTC-CNR](https://www.istc.cnr.it/en/content/how-producer-biases-can-favor-evolutionof-communication-analysis-evolutionary-dynamics)
- 続編の書籍章：Mirolli & Parisi (2010) "Producer Biases and Kin Selection in the Evolution of Communication"（DOI 10.1007/978-3-642-01250-1_9） — [Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_9)

#### (15) Nolfi & Mirolli (eds.) (2010) "Evolution of Communication and Language in Embodied Agents", Springer
- 書籍 — [Springer](https://springer.com/gp/book/9783642012495)
- 上記の主要研究の章版を収録：Ch.7 "Evolving Communication in Embodied Agents: Theory, Methods, and Evaluation"（[Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_7)）、Ch.8 Mitri/Floreano/Keller（[Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_8)）、Ch.9 Mirolli & Parisi（[Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_9)）、Ch.10 Ampatzis ら（[Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_10)）、Ch.11 de Greeff & Nolfi（[Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_11)）

#### (16) フェロモン／スティグマジー型・経路形成
- Sperati, Trianni & Nolfi (2011) "Self-organised path formation in a swarm of robots", Swarm Intelligence 5: 97–119, DOI 10.1007/s11721-011-0055-y。未知環境を探索し、離れた2つのターゲットエリア間の経路を見つける群ロボットの探索・ナビゲーション戦略を進化で獲得 — [Springer](https://link.springer.com/article/10.1007/s11721-011-0055-y)
- 同研究の前身（ANTS 2010, DOI 10.1007/978-3-642-15461-4_14）：ロボットは近傍個体との**視覚的相互作用**を利用。進化した行動は最短経路の発見に有効で、新しい環境条件に適応でき、より大きな群・環境にスケールし、個体故障に頑健。シミュレーションは Evorobot で実施、ロボットは「動的な鎖（dynamic chain）」を形成 — [Springer（ANTS 2010）](https://link.springer.com/chapter/10.1007/978-3-642-15461-4_14) / [LARAL 補足ページ](http://laral.istc.cnr.it/esm/sperati-etal-2010/)
- Panait & Luke (2004) "Learning Ant Foraging Behaviors", ALIFE IX。**遺伝的プログラミング**で採餌行動を探索。巣から遠い餌の採餌は、単純な行動とフェロモンの組合せで解けること、問題領域が難しくなるほど一般的な採餌戦略が発見されることを報告 — [著者 PDF](https://people.cs.gmu.edu/~sean/papers/panait04learning.pdf) / [MIT Press](https://direct.mit.edu/books/book/4339/chapter/181738/Learning-Ant-Foraging-Behaviors)
- 同著者の関連：「Ant Foraging Revisited」（ALIFE IX、障害物のある環境向けの手書きアルゴリズム）と「A Pheromone-Based Utility Model for Collaborative Foraging」 — [MIT Press](https://direct.mit.edu/books/oa-edited-volume/4339/chapter-standard/181736/Ant-Foraging-Revisited) / [著者 PDF](https://cs.gmu.edu/~sean/papers/panait04pheromone.pdf)

#### (17) 追加で重要な関連文献（確認済み）
- Waibel, Keller & Floreano (2009) "Genetic Team Composition and Level of Selection in the Evolution of Cooperation", IEEE Trans. Evol. Comput. 13(3): 648–660。**同質チーム／異質チーム × 個体選択／チーム選択**の4条件をシミュレーション採餌課題で比較。最良の条件は課題が要求する協力の程度に依存し、協力課題を3タイプに分類して設計指針を提示。先行研究の大半は「同質チーム＋チームレベル選択」を使っていると指摘 — [EPFL Infoscience record 111745](https://infoscience.epfl.ch/record/111745) / [DBLP](https://dblp.org/rec/journals/tec/WaibelKF09)
- Floreano & Keller (2010) "Evolution of Adaptive Behaviour in Robots by Means of Darwinian Selection", PLoS Biology 8(1): e1000292（上記ロボット進化実験の総説エッセイ） — [PLoS Biology](https://journals.plos.org/plosbiology/article?id=10.1371%2Fjournal.pbio.1000292)
- Mitri, Wischmann, Floreano & Keller (2013) "Using robots to understand social behaviour", Biological Reviews, DOI 10.1111/j.1469-185X.2012.00236.x — [Wiley](https://onlinelibrary.wiley.com/doi/10.1111/j.1469-185X.2012.00236.x)
- Trianni, Tuci, Ampatzis & Dorigo "Evolutionary Swarm Robotics: a theoretical and methodological itinerary from individual neuro-controllers to collective behaviour"（レビュー） — [著者 PDF](https://iridia.ulb.ac.be/~mdorigo/Published_papers/All_Dorigo_papers/TriTucAmpDor2014her.pdf)
- Rawal, Rajagopalan, Miikkulainen & Holekamp (2012) "Evolution of a Communication Code in Cooperative Tasks", Artificial Life 13, pp. 243–250。捕食者‐被食者シミュレーションで、複数の捕食者エージェントが**実数値メッセージ**（自然界の発声の近似）を交換。捕食者は**協調共進化（cooperative coevolution）によるニューロエボリューション**で進化。メッセージ交換は環境の非マルコフ性を下げ、協力狩りの成績を上げる。共通の通信コードの創発も分析 — [著者 PDF](https://nn.cs.utexas.edu/downloads/papers/rawal.alife12.pdf) / [UT Austin NN group](https://nn.cs.utexas.edu/?rawal%3Aalife12=)

### Inferences
- 主要研究の「信号チャネル」は大きく4系統に整理できる：(a) 可視光（Floreano 2007／Mitri 2009・2011／Wischmann 2012／de Greeff & Nolfi）、(b) 音（Trianni & Dorigo／Ampatzis／Tuci／Marocco & Nolfi）、(c) 専用チャネルなしで運動＋近接センサ（Quinn 2001・2003）、(d) 環境に痕跡を残す間接通信（Panait & Luke、Sperati らは視覚による鎖形成）。学生のシミュレータでは (a)(b) が「信号の規則性」を可視化しやすい。
- Cited Findings で確認できた範囲では、Quinn ら 2003（題名に "homogeneous system"）と Tuci 2009（アブストラクトに "genetically identical"）が同質／遺伝的同一を明記し、Waibel ら 2009 も先行研究の大半が「同質チーム＋チームレベル選択」だと述べる。Marocco & Nolfi、Ampatzis らも同質チームだったと記憶するが本文未確認、Quinn 2001 は非クローンのペアだったと記憶する（いずれも未検証、Gaps 参照）。確認できた範囲で利害対立そのものを実験変数にしたのは EPFL 系のみ。
- 「信号の意味」は進化の反復ごとに変わりうる（餌で光る／毒で光る、1信号型／2信号型）。したがってシミュレータでは「どの意味に収束したか」を自動分類・表示する仕掛け（状況×信号の同時頻度表など）が必要。
- Arranz らの批判から、「通信が進化した」と主張するには、課題が通信なしでは解けない（communication hungry）ことと、チャネル遮断で成績が落ちることを示すのが望ましい。

### Gaps
- **本文未読のため確認できなかった Methods の数値**：各研究のニューラルネットの入出力数、ゲノム長（Mitri 2009 の 264 bit を除く）、選択方式（上位何%か）、突然変異・交叉率、試行長、適応度関数の正確な式、反復数。以下は**調査者の記憶に基づく未検証情報**であり、原論文で要確認：
  - Floreano 2007（未検証）：ロボットは s-bot。アリーナは約 3 m 四方、餌と毒の各1個が常時赤色光を出し遠方から見えるが、床の紙の色で至近距離でのみ判別。適応度は餌近傍にいた時間ステップで加点・毒近傍で減点。制御器は入力約10・出力3（左右トラック＋青色光 on/off）の単層ネットで、重みを各8ビットで符号化。r=1 はクローンコロニー、r=0 は非血縁。光を出せない対照条件あり、各処理20反復。
  - Mitri 2009（未検証）：毒はなく餌のみ、個体レベル選択・非血縁、100群×10台、500世代、20反復。
  - Mitri 2011（未検証）：血縁度5水準（0, 0.25, 0.5, 0.75, 1）。
  - Wischmann 2012（未検証）：群はクローン＋群レベル選択。2信号型は「餌で一方の色、それ以外で他方の色」を出す戦略。
  - Quinn 2001（未検証）：2台を互いのセンサ範囲内にランダムな向きで置き、衝突せず・離れすぎずに重心を一定距離（約25 cm）動かす課題。ペアは同一集団から抽出した**非クローン**個体で、役割は事前に割り当てない。
  - Quinn 2003（未検証）：実機3台、IRセンサのみで隊列移動、クローンチーム。
  - Marocco & Nolfi 2007（未検証）：ターゲットエリアは2つで「各エリアに2台ずつ」が目標。4台はクローン。各ロボットは [0,1] の連続値信号を出し、4方向の通信センサで約1 m 以内の他個体の信号を受ける。IRセンサ8、床センサ、自分の直前の信号のフィードバック入力あり。適応度は「2台ずつ」の状態にある時間に比例し、3台以上入ると減点。
  - de Greeff & Nolfi 2010（未検証）：2つのターゲットエリアに1台ずつ入り、できるだけ多く同時に入れ替わる課題。
  - Trianni & Dorigo 2006（未検証）：4台の s-bot を物理結合した swarm-bot。センサは牽引力センサ・床センサ・マイク、アクチュエータは車輪とスピーカ（単音）。
  - Ampatzis 2008（未検証）：2台の s-bot。光源を囲む円環状の帯に「入口（way in）」がある環境とない環境を、時間積分で判別。制御器は CTRNN、2台はクローン、音は2値の単音。
  - Baldassarre 2003（未検証）：4台のシミュレーション Khepera。各ロボットは一定振幅の音を常時発し、指向性マイクで他個体の方向を知る（=発信側は進化対象でなく、反応側のみ進化）。
  - Mirolli & Parisi 2008（未検証）：食用／毒キノコの知覚パターンを近くの「話し手」が見て信号を出し、遠くの「聞き手」が接近するかを決める。聞き手のみが利益を得るため、基本設定では通信は創発と崩壊を繰り返す。話し手自身のカテゴリ化の必要性（cognitive pressure）が良い信号を副産物として生む＝producer bias。血縁者同士の対話（kin selection）や自分への語りかけで安定化。
  - Sperati 2011（未検証）：e-puck 型ロボットが前後に色の違うLEDを持ち、カメラで近傍のLEDを見る。適応度は2エリア間の往復回数。
- Floreano 2007 の定量結果（各処理の成績差の%値）は確認できなかった。
- 「Emergence of communication and language in evolving robots」（Nolfi の総説 PDF、laral.istc.cnr.it）と Mitri 博士論文が Methods の一次情報源として最有力だが、未取得。
- 以下の古典は今回検索で裏取りしておらず、**書誌は記憶に基づく（未検証）**：Werner & Dyer (1992) "Evolution of communication in artificial organisms"（Artificial Life II）、MacLennan & Burghardt (1993) "Synthetic ethology and the evolution of cooperative communication"（Adaptive Behavior 2(2)）、Ackley & Littman (1994) "Altruism in the evolution of communication"（Artificial Life IV）、Oliphant (1996) "The dilemma of Saussurean communication"（BioSystems 37）、Cangelosi & Parisi (1998) "The emergence of a 'language' in an evolving population of neural networks"（Connection Science 10(2)）、Di Paolo (2000) "Behavioral coordination, structural congruence and entrainment in a simulation of acoustically coupled agents"（Adaptive Behavior 8(1)）、Jim & Giles (2000) "Talking helps: Evolving communicating agents for the predator-prey pursuit problem"（Artificial Life 6(3)）、Williams, Beer & Gasser (2008) "Evolving referential communication in embodied dynamical agents"（ALIFE XI）。

---

## Q2. 2013〜2026年頃の、進化的（非勾配）手法による通信創発研究には何があるか

### Takeaway
近年も、進化ロボティクスの系譜（EPFL の displaced communication、Nolfi 系の marXbot/e-puck、スパイキングNN＋フェロモン、記号的通信の起源）で進化的手法による通信創発は続いているが、件数は勾配ベースの深層MARLに比べ少ない。進化単独の参照ゲームは「偶然水準を大きく上回るが勾配RLには劣る」と報告されており、進化と学習（文化伝達・構造進化）を組み合わせるハイブリッドが目立つ。

### Cited Findings

#### 進化ロボティクス／群ロボット系
- **Grouchy, D'Eleuterio, Christiansen & Lipson (2016) "On The Evolutionary Origin of Symbolic Communication", Scientific Reports 6: 34615, DOI 10.1038/srep34615**（2016-10-10 公開）。通信チャネルを有効にした **100回の進化シミュレーション中99回**で単純な指標的（indexical）信号が創発（チャネル無効の対照10回）。うち**9集団**は信号同士の関係（sign–sign）で判定される初歩的な記号的スキームに到達。指標的→記号的通信の移行を人工進化で再現し、図像的（iconic）信号を踏み台としない連続的経路を示したと主張 — [Scientific Reports](https://www.nature.com/articles/srep34615)
- **Bernard, Wischmann, Floreano & Keller (2023) "The evolution of behavioral cues and signaling in displaced communication", PLoS Computational Biology 19(3): e1010487, DOI 10.1371/journal.pcbi.1010487**。餌の場所を専用の通信系で伝えられる単純なシミュレーションロボットの実験進化。制御器は**2つの CTRNN（各々、全結合の隠れ層5ニューロン）**。displaced communication（その場にない対象についての通信、ミツバチのダンスに相当）は容易に進化。予想に反し信号の**振幅**は餌位置の符号化に使われず、**開始遅延（onset-delay）と持続時間**が使われた。振幅型は進化に必要な世代数が多いことが追加実験で示唆。通信なし条件では受信者の67%が5試行すべてで同じ採餌場所へ行く戦略を進化。結論：displaced communication は偶発的情報を与える非通信的な行動手がかり（cue）から始まり、儀式化（ritualization）で効率的な信号へ発展しうる — [PLoS Comput Biol](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1010487) / [PubMed 36972310](https://pubmed.ncbi.nlm.nih.gov/36972310/)
- **Jimenez Romero, Yegenoglu, Pérez Martín, Diaz-Pier & Morrison "Emergent communication enhances foraging behavior in evolved swarms controlled by spiking neural networks", Swarm Intelligence, DOI 10.1007/s11721-023-00231-6（arXiv:2212.08484）**。各エージェント（アリ）の「脳」となる**スパイキングNNを進化的アルゴリズムで最適化**。フェロモン利用はネットワークに手で符号化せず最適化の結果として成立。フェロモン通信が創発したコロニーは、創発しなかったコロニーより成績が良い。種子収穫アリを模したルールベース確率モデルと同等の成績。コード公開あり — [Springer](https://link.springer.com/article/10.1007/s11721-023-00231-6) / [arXiv](https://arxiv.org/abs/2212.08484) / [GitHub](https://github.com/Meta-optimization/emergent_communication_in_agents)
- **Aldana-Franco, Montes-González & Nolfi (2024) "The improvement of signal communication for a foraging task using evolutionary robotics", Journal of Applied Research and Technology 22(1): 90–101, DOI 10.22201/icat.24486736e.2024.22.1.1652**。キーワードは evolutionary robotics, communication systems, FARSA, artificial neural networks, marXbot。信号は課題解決に進化的に有用だから創発するとの前提に立ち、餌場を指し示すことの進化的重要性を下げると、信号は近くの物体の存在や毒ゾーンなど別の状況で生じるようになると報告 — [JART](https://jart.icat.unam.mx/index.php/jart/article/view/1652)
- **Montes-Gonzalez (2026) "The value of information and the emergence of communication in evolved e-puck robots", arXiv:2610.13118**（プレプリント、査読状況は不明）。PyBullet で再構成し Webots で検証した**2台の e-puck** が、上を通過したときだけ検出できる給餌ゾーンを探す。各ロボットは**1ビット信号**を出し、受信側はその方向を検出。制御器は GRU ネット（単体または Embedded Action Selection Architecture 内）。主結果：**参照的通信は測定可能な利得をもたらすときに自然に現れ、同等の情報が直接得られるときには消える傾向**。生得的反射はネットワークを制約し成績を下げ、進化はそれを一貫して弱める — [arXiv](https://arxiv.org/abs/2610.13118) / [GitHub](https://github.com/ferdiex/easagru)
- **Montes-Gonzalez (2026) "Evaluating the Transfer of Co-Evolved Communication from 2D to 3D Simulation", arXiv:2610.09280**（2026-10-07 投稿、cs.RO、プレプリント）。離散2Dグリッドシミュレータで共進化させた2体の通信機構（GRU制御器）が、PyBullet の3D物理シミュレータへ移しても機能的役割を保つかを検証。両シミュレータで社会的手がかりは航法ガイドというより**渋滞解消の補助**として機能し、効果は2Dでより顕著。2Dでほぼ完璧な制御器でも3D移行後は成績が下がりうる — [arXiv](https://arxiv.org/abs/2610.09280) / [GitHub](https://github.com/ferdiex/essim2d3d)
- 同著者の関連プレプリント "Behavioral Persistence and Incomplete Functional Transfer of Co-evolved Communication in Evolutionary Robotics"（arXiv:2609.38527）。直接移行は部分的かつ非対称な成績を示すと報告 — [arXiv](https://arxiv.org/pdf/2609.38527)
- **Hiraga, Wei & Ohkura (2019) "Evolving Collective Cognition of Robotic Swarms in the Foraging Task with Poison", IEEE CEC 2019, pp. 3205–3212** — [DBLP](https://dblp.uni-trier.de/rec/conf/cec/HiragaWO19.html)。ジャーナル発展版 "Evolving collective cognition for object identification in foraging robotic swarms"（Artificial Life and Robotics, DOI 10.1007/s10015-020-00628-0）では、ロボットが餌と毒を区別し、餌を協力して巣へ運ぶ課題に対し、**CMA-ES** による進化ロボティクスで制御器を獲得 — [DOI](https://doi.org/10.1007/s10015-020-00628-0)
- **Cazenille, Toquebiau, Lobato-Dauzier, Loi, Macabre, Aubert-Kato, Genot & Bredeche (2025) "Signalling and social learning in swarms of robots", Phil. Trans. R. Soc. A 383(2289): 20240148, DOI 10.1098/rsta.2024.0148**（2025-01-30、特集 'The road forward with swarm systems' の opinion piece）。進化ロボティクス、マルチエージェント（深層）強化学習、言語モデル、生物物理モデルの研究を概観し、学習と実行が同時・分散的に進む設定でのロボット群の通信を論じる。分散学習は**ロボット間の望ましくない逆効果的な競争**という直観に反する帰結を生みうると指摘 — [Royal Society](https://royalsocietypublishing.org/rsta/article/383/2289/20240148/112732/Signalling-and-social-learning-in-swarms-of) / [arXiv:2411.11616](https://arxiv.org/abs/2411.11616)

#### 自動設計（最適化ベース、進化計算に隣接）
- **Hasselmann, Robert & Birattari (2018) "Automatic Design of Communication-Based Behaviors for Robot Swarms", ANTS 2018, LNCS 11172, pp. 16–29, DOI 10.1007/978-3-030-00533-7_2**。通信ベースの行動を自動生成する設計手法 **Gianduja**（Chocolate の拡張）。20台の e-puck で評価し、3ミッションすべてで通信を意味ある形で有効に利用 — [DOI](https://doi.org/10.1007/978-3-030-00533-7_2) / [補足資料](https://iridia.ulb.ac.be/supp/IridiaSupp2018-003/index.html)
- ジャーナル発展版：Hasselmann & Birattari (2020) "Modular automatic design of collective behaviors for robots endowed with local communication capabilities", PeerJ Computer Science（6ミッション） — [PeerJ](https://peerj.com/articles/cs-291/)
- **Salman, Garzón Ramos & Birattari (2024) "Automatic design of stigmergy-based behaviours for robot swarms", Communications Engineering 3: 30**。AutoMoDe 系のオフライン自動設計手法 **Habanero**。従来は手作業で設計されてきたフェロモン型スティグマジーを自動設計し、8台の e-puck、4ミッション（AGGREGATION, DECISION MAKING, RENDEZVOUS POINT, STOP）で手設計と同等以上 — [Communications Engineering](https://www.nature.com/articles/s44172-024-00175-7) / [プロジェクトページ](https://iridia.ulb.ac.be/~mbiro/habanero/)

#### 参照ゲーム・シグナリングゲームでの進化／進化 vs. 強化学習
- **Sirota (2019) "Evolving Recurrent Neural Networks for Emergent Communication", MSc thesis, University of Alberta（Department of Computing Science, Fall 2019）**。個体エージェント用の進化的手法を転用し、**エージェントの対を共進化**させて反復参照ゲームをプレイ。**進化のみ**で訓練したエージェントは偶然水準を大きく上回るが、勾配ベース強化学習で過去に達成された水準には及ばない。エージェントの**構造（アーキテクチャ）も進化**させると固定構造より成績が上がる — [University of Alberta ERA](https://era.library.ualberta.ca/items/2aff2f94-688e-4b36-982a-f9b714db3d61)
- **"Mimicry and the Emergence of Cooperative Communication"（arXiv:2405.16622, 2024）**。最適化手法の比較のため **deep neuroevolution とマルチエージェント強化学習の両方**でエージェントを訓練し、進化的最適化と強化学習のどちらもその介入（擬態に関する設定）から利益を得うると報告 — [arXiv](https://arxiv.org/html/2405.16622v1)
- **Dagan, Hupkes & Bruni (2021) "Co-evolution of language and agents in referential games", EACL 2021, pp. 2993–3004, DOI 10.18653/v1/2021.eacl-main.260**。参照ゲームで、集団の**文化進化とアーキテクチャ進化**を同時にモデル化する Language Transmission Engine を提案。言語とエージェントを共進化させると最良で、アーキテクチャ進化の追加は測定した全指標を改善し、文化伝達のみの効果を上回る（arXiv v2 では "genetic evolution" と表現）。勾配学習と構造進化のハイブリッドである点に注意 — [ACL Anthology](https://aclanthology.org/2021.eacl-main.260) / [arXiv:2001.03361](https://arxiv.org/abs/2001.03361v3)

#### うまくいかなかった例（非査読の学生レポート、教訓として有用）
- Allen & Ballen (2012) "Evolving Grounded Communication in a Navigation Task using NEAT"（Swarthmore College CS81 課題論文）：感覚入力が限られ、通信は間接的にしか報酬されないナビゲーション課題で、**NEAT も標準GAも課題達成・信号系の創発を再現できなかった** — [PDF](https://www.cs.swarthmore.edu/~meeden/cs81/s12/papers/KristenPeterPaper.pdf)
- 同コースの2014年レポート "Comparative Evolutions of Swarm Communication"：ロボットは環境のナビゲーションは学んだが、より複雑な通信行動は発達しなかった — [PDF](https://www.cs.swarthmore.edu/~meeden/cs81/s14/papers/AmyMurphy.pdf)
- 同コース2015年 "Evolving Swarm Communication with NEAT" — [PDF](https://www.cs.swarthmore.edu/~meeden/cs81/f15/papers/RexSedi.pdf)

### Inferences
- 確認できた近年の進化的研究は、(i) 信号の「形」（振幅 vs. タイミング）や「起源」（cue→signal の儀式化）を問う生物学寄りの研究（Bernard 2023、Grouchy 2016）、(ii) 情報価値と通信の出現条件を問う小規模ロボット研究（Montes-Gonzalez 2026、Aldana-Franco 2024）、(iii) フェロモン型（Jimenez Romero）、(iv) 自動設計（Gianduja、Habanero）に分かれる。学生プロジェクトの「ランダム信号→規則的信号」は (i)(ii) に直結する。
- Sirota (2019) と Swarthmore の失敗例から、進化のみで通信を創発させるのは勾配法より難しく、**課題を小さく・情報非対称を明確に・チーム適応度を共有**にしないと失敗しやすい、と読める。逆に Grouchy 2016 の 99/100 という高い成功率は、単純な指標的信号なら進化で頑健に得られることを示す。
- 1ビット信号＋2体（Montes-Gonzalez 2026）、5ニューロン隠れ層のCTRNN（Bernard 2023）という規模は、ブラウザJSで十分再現可能な小ささである。

### Gaps
- **品質多様性（MAP-Elites 等）、CMA-ES、OpenAI-ES を通信創発に直接適用した研究**は、検索予算切れで横断検索ができず、Hiraga ら（CMA-ES、ただし明示的通信ではなく集団認知）以外は確認できなかった。「存在しない」ことを意味しない。
- "Mimicry and the Emergence of Cooperative Communication"（arXiv:2405.16622）の著者・掲載会議は今回確認できていない（記憶では Dylan Cope & Peter McBurney、ALIFE 2024。**未検証**）。
- Grouchy ら (2016) の Methods（エージェントの制御器表現、世界の構造、世代数）は未確認。
- Jimenez Romero らの Swarm Intelligence 掲載巻号・年（DOI からは2023年オンライン公開と推定）は未確認。
- 検索結果に題名のみ現れ、内容を確認できなかった関連候補：「Mechanistic constraint and evolutionary history matter for the origin of innovation in animal communication」（Behavioral Ecology 37(4): arag044、2026 — [OUP](https://academic.oup.com/beheco/article/37/4/arag044/8663034)）、「A Signal-Centric Perspective on the Evolution of Symbolic Communication」（[arXiv:2103.16882](https://arxiv.org/pdf/2103.16882)、Grouchy らの系譜。記憶では Lotito, Custode & Iacca、GECCO 2021。**未検証**）、「Models of symbol emergence in communication: a conceptual review and a guide for avoiding local minima」（[arXiv:2303.04544](https://arxiv.org/pdf/2303.04544)）、「Evolution of Collective Decision-Making Mechanisms for Collective Perception」（[arXiv:2311.02994](https://arxiv.org/pdf/2311.02994)）、「On the Evolution of Homogeneous Multi-robot Teams: Clonal versus Aclonal Approach」（[Springer](https://link.springer.com/chapter/10.1007/978-3-642-33093-3_39)）。
- Gianduja／Habanero の最適化器が何か（記憶では Iterated F-race／irace で、厳密にはGAではない）は今回未確認。
- 2025〜2026年の査読済み論文は Cazenille ら (2025) 以外ほぼ確認できず、2026年分は arXiv プレプリント（Montes-Gonzalez の3本）のみ。

---

## Q3. 日本の研究者・日本語文献（人工生命における通信／言語の進化）

### Takeaway
名古屋大学の有田隆也・鈴木麗璽グループが、言語多様性の進化、進化と学習の相互作用（Baldwin 効果）による通信能力の進化、言語と言語能力の遺伝子‐文化共進化、アリのフェロモン通信の進化を一貫して扱っており、最も直接的な参照先である。北海道大学（川村・山本・大内、飯塚）は進化的フェロモン通信と情報量による評価、東大（池上・飯塚・笹原）はGAで進化させた再帰型NNのターンテイキングや鳥の歌文法の共進化、JAIST（橋本敬）は構成論的言語進化を担う。

### Cited Findings

#### 名古屋大学：有田隆也・鈴木麗璽
- 研究室の業績リスト（日本語／英語）と言語進化プロジェクトページ — [有田 業績（日本語）](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/publications-j.html) / [Papers on Artificial Life（英語）](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/publications-e.html) / [LangE Projects](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/al-lan.html) / [鈴木 発表論文一覧](https://www.alife.cs.is.nagoya-u.ac.jp/~reiji/publications_j.html)
- **Arita & Koyama (1998) "Evolution of Linguistic Diversity in a Simple Communication System", Artificial Life 4(1): 109–124, DOI 10.1162/106454698568477**（所属：名古屋大学大学院人間情報学研究科）。言語多様性の起源と進化を構成論的モデルで検討。抽象モデルの結果を検証するエージェントベースモデルを提示し、分散AI・ロボティクスへの応用も考察。**支配的な共有語が1つの状態と複数の状態が交互に現れる動的平衡**を報告 — [MIT Press](https://direct.mit.edu/artl/article-abstract/4/1/109/2287/Evolution-of-Linguistic-Diversity-in-a-Simple) / [PubMed 9798278](https://pubmed.ncbi.nlm.nih.gov/9798278/)
- **Suzuki & Arita (2008) "How Learning Can Guide Evolution of Communication", Proc. Artificial Life XI, pp. 608–615**。個体間の通信的相互作用から生じる動的環境で、学習が進化を促進しうるか・どう促進するかを問う。通信能力とその表現型可塑性の進化の単純な計算モデルを構築。進化実験で **Baldwin 効果が繰り返し生じ、通信の適応進化を促進**することを示した — [著者 PDF](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/papers/alife08-learncom.pdf)
- 同モデルの日本語要旨：鈴木麗璽・有田隆也「コミュニケーション能力の進化において繰り返し生じるボールドウィン効果」日本進化学会第10回大会ワークショップ「言語の起源と進化」講演要旨 p.166（2008/09/02）。**通信は送受信の「レベル」が一致した場合に成功**し、個体は可塑性に基づく試行錯誤的学習で高いレベルの通信を成立させられる設定。学習なしの比較実験ではレベルが上がらず、学習ありでは Baldwin 効果が繰り返し生じ集団が段階的に高いレベルを獲得 — [鈴木 発表論文一覧](https://www.alife.cs.is.nagoya-u.ac.jp/~reiji/publications_j.html) / [ワークショップ要旨ページ（JAIST 橋本研）](https://www.jaist.ac.jp/ks/labs/hashimoto/esj08_abstract.html)
- 鈴木麗璽・有田隆也 (2000)「進化と学習の相互作用‐繰り返し囚人のジレンマゲームにおけるBaldwin効果‐」人工知能学会誌 15(3): 495–502（査読有り） — [名古屋大学 研究者詳細](https://profs.provost.nagoya-u.ac.jp/html/100002725_ja.html)
- 鈴木麗璽・有田隆也 (2002)「進化と学習の相互作用に対する空間的局所性の影響」人工知能学会誌 17(4): 373–379 — [鈴木 発表論文一覧](https://www.alife.cs.is.nagoya-u.ac.jp/~reiji/publications_j.html)
- 鈴木麗璽・有田隆也 (2006)「進化の過程において学習の役割はいかに変移するか？」情報処理学会論文誌：数理モデル化と応用（TOM14）47(SIG 1): 101–109 — [鈴木 発表論文一覧](https://www.alife.cs.is.nagoya-u.ac.jp/~reiji/publications_j.html)
- 鈴木麗璽・有田隆也 (2014)「言語と言語能力の共進化に対する構成論的アプローチ」計測と制御（特集：言語とコミュニケーションの創発に対する複雑系アプローチ）pp. 794–800（2014/09） — [鈴木 発表論文一覧](https://www.alife.cs.is.nagoya-u.ac.jp/~reiji/publications_j.html)
- **Azumagakito, Suzuki & Arita (2018) "An integrated model of gene-culture coevolution of language mediated by phenotypic plasticity", Scientific Reports, DOI 10.1038/s41598-018-26233-7**（2018-05-23）。言語の遺伝的進化と文化進化を統合した遺伝子‐文化共進化のエージェントベースモデル。文化的変化率は通常は生物学的変化率より速く短期で変動するが、長期では遅くなる傾向があり、言語と関連する生物学的基盤は共進化しうると結論 — [PMC5966417](https://pmc.ncbi.nlm.nih.gov/articles/PMC5966417)
- 関連：Azumagakito, Suzuki & Arita "Cyclic Behavior in Gene-Culture Coevolution Mediated by Phenotypic Plasticity in Language" — [researchr](https://researchr.org/publication/AzumagakitoSA13)
- 関連：Watanabe, Suzuki & Arita "Language Evolution and the Baldwin Effect"（**naming game** モデル） — [ResearchGate](https://www.researchgate.net/publication/250047359_Language_Evolution_and_the_Baldwin_Effect)
- **アリのフェロモン通信の進化（中道義之・有田隆也）**："An Evolutionary Simulation of the Origin of Pheromone Communication"、"Effectiveness of Emerged Pheromone Communication in an Ant Foraging Model"。**神経回路を持つアリエージェントが採餌の結果に基づいて進化**するアリ採餌モデルを提案し、進化の中で人間が設計したフェロモン通信より巧みなものが生じた可能性を示唆 — [Academia.edu](https://www.academia.edu/24774472/Effectiveness_of_Emerged_Pheromone_Communication_in_an_Ant_Foraging_Model) / [ResearchGate](https://www.researchgate.net/publication/228845496_An_Evolutionary_Simulation_of_the_Origin_of_Pheromone_Communication)
- 近年：2025年の人工知能学会全国大会で鈴木・有田「言葉の進化生態モデル」、加藤真紘・鈴木麗璽・有田隆也「LLMエージェントを用いたオープンエンド性を有する文化進化モデルの構築」 — [ALIFE-CORE Publications](https://sites.google.com/view/alife-core/publications) / [名古屋大学 研究者詳細](https://profs.provost.nagoya-u.ac.jp/html/100002725_ja.html)
- **書籍**：有田隆也『人工生命 改訂2版』医学出版、2002年9月、ISBN 4757801025、xiv+269頁（バイオインフォマティクス・シリーズ）。英題 "Artificial life: a constructive approach to the origin/evolution of life, society, and language" — [CiNii Books](https://ci.nii.ac.jp/ncid/BA57086327)
- 有田隆也『生物から生命へ—共進化で読みとく』ちくま新書、2012/04/04、ISBN 978-4-480-06657-2 — [筑摩書房](https://www.chikumashobo.co.jp/product/9784480066572/)
- 有田隆也『心はプログラムできるか』（サイエンス・アイ新書） — [筑摩書房 著者ページ](https://www.chikumashobo.co.jp/author/004193/)

#### 北海道大学：川村秀憲・山本雅人・大内東／飯塚博幸
- **川村秀憲・山本雅人・大内東 (2001)「外部観測に基づく進化的フェロモンコミュニケーションの評価と群知能の創発現象に関する研究」計測自動制御学会論文集 37(5): 455–464**（北大リポジトリで無料公開）。**シャノンのエントロピーと情報量**を導入し、エージェントの意思決定に対する信号の有効性と、信号を発する際の環境状況の特異性を外部から測定。計算機シミュレーションで、**進化の進行に伴いフェロモン感覚入力の情報量とフェロモン信号を出す選択の情報量が相関をもって増加**することを確認 — [HUSCAP](https://eprints.lib.hokudai.ac.jp/repo/huscap/all/64591/)
- Yamazaki, Iizuka & Yamamoto (2020) "Complexity of bird song caused by adversarial imitation learning", Artificial Life and Robotics 25(1): 124–132, DOI 10.1007/s10015-019-00559-5。2体が互いを模倣する「敵対的模倣」学習で歌の複雑さが生じるとするモデル（**GAではなく学習ベース**、参考） — [HUSCAP](https://eprints.lib.hokudai.ac.jp/dspace/handle/2115/80329)

#### 池上高志・飯塚博幸・笹原和俊（発表当時の所属は東京大学と記憶、今回未確認）
- **Iizuka & Ikegami (2004) "Adaptability and Diversity in Simulated Turn-taking Behavior", Artificial Life 10(4): 361–**（arXiv: nlin/0310041）。2次元アリーナ上の**2輪移動エージェント**が交互に役割を取る（ターンテイキング）。運動出力と内部ダイナミクスは**再帰型ニューラルネット**が担い、**GAで進化**。規則的な振る舞いでもカオス的な振る舞いでもターンテイキングは成立し、カオス的な個体は相手からの入力に敏感（適応的）、規則的な個体はノイズに頑健。異なるGA世代の個体を組み合わせると新しいターンテイキングが創発 — [arXiv](https://arxiv.org/abs/nlin/0310041)
- **Sasahara & Ikegami (2007) "Evolution of Birdsong Syntax by Interjection Communication", Artificial Life 13(3): 259–277**。ジュウシマツの歌（有限状態文法で記述可能）を題材に、**共進化するオートマトン**の自己組織化として統語的動物コミュニケーションの進化をモデル化（雄の歌と雌の「合いの手（interjection）」）。3種類の求愛戦略と、歌の統語と雌の選好の関係が創発。前身は ECAL 2003 "Coevolution of Birdsong Grammar without Imitation" — [DBLP](https://dblp.org/rec/journals/alife/SasaharaI07) / [Springer（ECAL 2003）](https://link.springer.com/chapter/10.1007/978-3-540-39432-7_51)

#### JAIST：橋本敬
- 研究室の主題は「構成論的手法による言語進化の研究」。KAKEN のキーワードは言語進化、言語進化実験、記号コミュニケーション、実験記号論、構成論的アプローチなど — [JAIST 研究室紹介 PDF](http://www.jaist.ac.jp/~hash/JAISTAR.pdf) / [KAKEN](https://nrid.nii.ac.jp/nrid/1000090313709/) / [JAIST 研究者総覧](https://fp.jaist.ac.jp/public/Default2.aspx?id=16&l=0)
- 橋本敬「言語進化とはどのような問題か? 〜構成論的な立場から」 — [著者 PDF](https://www.jaist.ac.jp/~hash/papers/AIlecture04.pdf)
- 橋本敬・中塚雅也「文法化の構成的モデル化—進化言語学からの考察—」 — [著者 PDF](http://www.jaist.ac.jp/~hash/papers/Grammaticalization-JCLA06.pdf)
- 講演報告（玉川大学GCOE 若手の会談話会、2010年9月「言語と記号コミュニケーションの進化」）：進化を「variation と selection によって伝達される変化」と規定し、言語進化には生物進化と文化進化の二側面があると整理 — [玉川大学 GCOE レポート](http://gcoe.tamagawa.ac.jp/jpn/report/9_1.html)
- 日本進化学会第10回大会（2008）ワークショップ「言語の起源と進化」要旨集 — [JAIST 橋本研](https://www.jaist.ac.jp/ks/labs/hashimoto/esj08_abstract.html)

#### 大倉和博ら（進化的群ロボティクス。所属は記憶では広島大学、今回未確認）
- Hiraga, Wei & Ohkura (2019)（IEEE CEC）およびジャーナル版（Artificial Life and Robotics, DOI 10.1007/s10015-020-00628-0）：餌と毒を区別し協力運搬する群ロボット制御器を CMA-ES で進化。題名のとおり主題は「集団認知（collective cognition）」で、明示的な信号チャネルの進化を扱っているかは未確認 — [DBLP](https://dblp.uni-trier.de/rec/conf/cec/HiragaWO19.html) / [DOI](https://doi.org/10.1007/s10015-020-00628-0)

#### 参考：進化を使わないフェロモン通信ロボット（日本）
- 藤澤隆介・土畑重人・菅原研「場を改変することでコミュニケーションするロボット群」計測と制御 52(3): 252（特集 スワーム：群れの創発的挙動生成の解説） — [J-STAGE](https://www.jstage.jst.go.jp/article/sicejl/52/3/52_252/_pdf)
- 「フェロモン・コミュニケーションによるロボット群の協調運搬」（情報処理学会 2012年度の表彰ページ） — [情報処理学会](https://www.ipsj.or.jp/award/2012/2012_09.html)

### Inferences
- 学生の課題（GAでランダム信号から規則的信号へ）に最も近い日本語圏の先行例は、(a) 川村・山本・大内 (2001) の「進化的フェロモン通信＋情報量による外部評価」、(b) 中道・有田のアリ採餌モデル、(c) 鈴木・有田の「送受信レベル一致」モデル（最小の抽象モデル）である。特に (a) の**シャノン情報量で信号の有意味化を測る**方法は、シミュレータの可視化指標にそのまま使える。
- 鈴木・有田の結果（学習なしではレベルが上がらず、学習ありで段階的に上がる）は、「送信側と受信側が同時に変わらないと利得が出ない」協調問題を進化単独で越えるのが難しいことを示す。シミュレータに生涯内学習（可塑性）を入れるかどうかは拡張候補。
- 日本語で読める教科書的導入としては有田『人工生命 改訂2版』（英題に "origin/evolution of ... language" を含む）が適切と考えられる。

### Gaps
- www.sis.nagoya-u.ac.jp 等の業績ページを取得できず、**名古屋大グループの日本語論文の網羅的リストは作れなかった**。中道・有田のフェロモン通信研究の正確な書誌（検索要約によれば SEAL 2004、AROB 2005、情報処理学会論文誌 2006、CRC Press 書籍章 2009）は巻号・ページ未確認。
- "Cyclic Behavior in Gene-Culture Coevolution..." の発表年・会議（researchr のキーは 2013 を示唆、記憶では ECAL）と、"Language Evolution and the Baldwin Effect" の掲載誌・年は未確認。Suzuki & Arita "Interactions between learning and evolution: the outstanding strategy generated by the Baldwin effect"（記憶では BioSystems 2004）も未確認。
- 『心はプログラムできるか』の刊行年（記憶では2007年、ソフトバンククリエイティブ）は未確認。
- **岡ノ谷一夫**（相互分節化仮説、ジュウシマツの歌文法）については検索予算切れで一次情報を確認できなかった。笹原・池上モデルがジュウシマツの歌を題材にしている点のみ確認。岡ノ谷の仕事は主に生物学的・実験的研究でありGAシミュレーションではないと理解しているが**未検証**。
- 人工知能学会論文誌・情報処理学会論文誌・進化計算学会論文誌を「GA × 通信創発」で横断検索するクエリは予算切れで実行できず、**これらの誌に該当論文があるかは不明**（確認できたのは鈴木・有田の Baldwin 効果関連のみで、通信そのものを扱う論文誌論文は見つかっていない）。
- 橋本敬の進化シミュレーション論文（例：再帰的結合の適応性に関する進化シミュレーション、Hashimoto & Ikegami の文法進化モデル）の正確な書誌は未確認。確認できたのは「再帰的結合による多様な仮説生成」（日本認知科学会第36回大会、2019）という発表題目のみ — [JAIST 研究者総覧](https://fp.jaist.ac.jp/public/Default2.aspx?id=16&l=0&t=21)
- 伊庭斉志らの遺伝的プログラミングによる通信エージェントの進化（1990年代後半）、川村らの「Ants War」（2コロニーが餌を争う環境でのフェロモン通信進化）は記憶にあるが**未検証**。検索要約に「2005年、2つのアリコロニーが餌を競う環境で人工フェロモンと集団的知能の出現を確認」という記述が出たが、著者帰属が曖昧で確定できなかった。

---

## Q4. 正直で信頼できる信号が進化する条件についての一般的教訓

### Takeaway
信頼できる信号は、**送信者と受信者の利害が一致するとき**（クローン／高血縁チーム＋チーム（コロニー）レベルの適応度共有）に容易に進化し、利害が対立する（非血縁＋個体選択＋資源競争）と欺瞞や情報抑制に向かう。加えて、通信は「送信・受信が片方だけでは中立」という立ち上がり問題を抱えるため、**非通信的行動が偶然もたらす手がかり（cue）や producer bias** が出発点になり、課題が通信を本当に必要とする（情報非対称がある）ことが前提となる。

### Cited Findings
- **血縁＋コロニー選択で通信が進化、非血縁＋個体選択で欺瞞**：Floreano ら (2007) — [EPFL Infoscience](https://infoscience.epfl.ch/record/99661)
- **血縁度と信号信頼性は強く正相関**し、信号頻度は信頼性の良い指標ではない：Mitri ら (2011) — [PubMed](https://pubmed.ncbi.nlm.nih.gov/20810436/)
- **資源競争があると情報は抑制されるが、ゼロにはならない**（情報量が減ると抑制への選択圧も弱まり、多型の平衡に落ち着く）：Mitri ら (2009) — [PNAS](https://www.pnas.org/doi/full/10.1073/pnas.0903152106)
- **手がかり（cue）から信号へ**：Mitri ら (2009) では餌に集まる行動の副産物としてランダムな発光が餌位置の情報になった。Bernard ら (2023) は displaced communication が偶発的情報を与える非通信的行動手がかりから始まり儀式化で信号になると結論 — [PNAS](https://www.pnas.org/doi/full/10.1073/pnas.0903152106) / [PLoS Comput Biol](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1010487)
- **先に非通信的な機能行動が進化し、それが通信の土台になる**：Quinn (2001) — [Springer](https://link.springer.com/doi/10.1007/3-540-44811-X_38)
- **立ち上がり問題と producer bias**：信号産出能力と応答能力は相補的能力が集団内に存在するまでどちらも適応的に中立に見える、という問題設定：Mirolli & Parisi (2008)。続編は producer bias と kin selection を主題とする — [ISTC-CNR](https://www.istc.cnr.it/en/content/how-producer-biases-can-favor-evolutionof-communication-analysis-evolutionary-dynamics) / [Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_9)
- **信号を適応度で直接報酬しなくてよい**：Ampatzis ら (2008) では信号を有利にする明示的選択圧なしで通信が創発。意味ある信号系には適切な信号と適切な反応の両方が必要 — [Aberystwyth Research Portal](https://research.aber.ac.uk/en/publications/evolution-of-signaling-in-a-multi-robot-system-categorization-and/) / [Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_10)
- **通信と非通信行動の共適応**が鍵：Nolfi (2005)、Marocco & Nolfi (2007) — [ResearchGate](https://www.researchgate.net/publication/278184349_Emergence_of_communication_in_embodied_agents_Co-adapting_communicative_and_noncommunicative_behaviours) / [ISTC-CNR](https://istc.cnr.it/it/node/73851)
- **情報の価値**：参照的通信は測定可能な利得があるときに現れ、同等の情報が直接得られると消える：Montes-Gonzalez (2026, プレプリント)。餌場を指し示す重要性を下げると信号は別の状況に付く：Aldana-Franco ら (2024) — [arXiv](https://arxiv.org/abs/2610.13118) / [JART](https://jart.icat.unam.mx/index.php/jart/article/view/1652)
- **課題が "communication hungry" でないと、創発した行動が通信かどうか判定できない**：Arranz, Noble & Silverman (2011) — [Southampton ePrints](https://eprints.soton.ac.uk/197755/)
- **歴史的偶然と経路依存**：同一条件でも1信号型（11集団）と2信号型（9集団）に分かれ、最初の10世代以内に分岐。効率的な系と競争に強い系は一致しない：Wischmann ら (2012)。Floreano ら (2007) でも「餌で発光」12反復、「毒で発光」8反復 — [PNAS "In This Issue"](https://www.pnas.org/doi/full/10.1073/iti0312109) / [ResearchGate](https://www.researchgate.net/publication/37465080_Evolutionary_Conditions_for_the_Emergence_of_Communication)
- **チーム構成と選択レベルの最適な組合せは課題の協力要求度に依存**。先行研究の多くは同質チーム＋チーム選択：Waibel ら (2009) — [EPFL Infoscience](https://infoscience.epfl.ch/record/111745)
- **信号の「形」には進化しやすさの差がある**（振幅符号化は開始遅延・持続時間符号化より多くの世代を要する）：Bernard ら (2023) — [PubMed](https://pubmed.ncbi.nlm.nih.gov/36972310/)
- **学習（可塑性）が進化を助ける**：送受信レベル一致モデルで、学習なしでは通信レベルが上がらず、学習ありでは Baldwin 効果が繰り返し生じ段階的に上昇：鈴木・有田 (2008) — [著者 PDF](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/papers/alife08-learncom.pdf)
- **進化のみでは難しい場合がある**：進化のみの参照ゲームは偶然以上だが勾配RL未満（Sirota 2019）。NEAT・標準GAとも信号系を得られなかった学生実験（Allen & Ballen 2012）。分散的な学習は望ましくない競争を生みうる（Cazenille ら 2025） — [U Alberta ERA](https://era.library.ualberta.ca/items/2aff2f94-688e-4b36-982a-f9b714db3d61) / [Swarthmore PDF](https://www.cs.swarthmore.edu/~meeden/cs81/s12/papers/KristenPeterPaper.pdf) / [Royal Society](https://royalsocietypublishing.org/rsta/article/383/2289/20240148/112732/Signalling-and-social-learning-in-swarms-of)
- **検証方法の定石**：チャネル無効の対照実験（Grouchy ら：100回 vs. 対照10回）、通信なし処理（Bernard ら）、信号ブロックによるアブレーション（Wischmann ら）、シャノン情報量による外部測定（川村ら） — [Scientific Reports](https://www.nature.com/articles/srep34615) / [PNAS "In This Issue"](https://www.pnas.org/doi/full/10.1073/iti0312109) / [HUSCAP](https://eprints.lib.hokudai.ac.jp/repo/huscap/all/64591/)

### Inferences
- 学生のシミュレータで「確実に通信が創発する」既定設定にするなら、**チーム全員が同一ゲノムのクローン、適応度はチーム合計**が最も安全（Floreano 2007 の成功条件、Waibel 2009 が「大半の先行研究の設定」とするもの）。
- 逆に「選択レベル（個体／チーム）」「血縁（クローン／混成）」をUIで切替可能にすれば、Floreano 2007・Mitri 2009・2011 の中心的知見（欺瞞・情報抑制・血縁度と信頼性の相関）を自分で再現する実験になり、レポートの考察材料として強い。
- 信号を出すこと自体に適応度ボーナスを与える必要はなく（Ampatzis 2008）、むしろ与えると「意味のない発信」を進化させる危険がある。**情報非対称（ある個体だけが知りうる情報）と、それを知ることで得をする受信者**を課題に組み込むのが要点（Montes-Gonzalez 2026、Arranz 2011）。
- 立ち上がり問題への実装上の対策として、(i) 初期の重みをランダムにして「状況に相関した発信」が偶然生じやすくする（producer bias の源）、(ii) 餌に集まる等の非通信行動が先に進化できる課題構造にする（cue→signal）、(iii) 信号チャネルを少数ビットに絞る、が考えられる。
- 信号のコスト（ハンディキャップ原理）については、今回確認できた進化ロボティクス研究の中に、コストを主要因として操作したものは見つからなかった。確認できた範囲では、信頼性を支える主因は利害の一致（血縁・選択レベル）である。

### Gaps
- **信号コストが正直さを保証する条件**（ハンディキャップ原理、コスト付き信号ゲーム）を進化シミュレーションで直接検証した研究は、今回の検索では確認できなかった（検索対象外だった可能性が高い）。
- 「初期感覚バイアス（receiver bias / sensory exploitation）」を直接操作した進化ロボティクス研究も未確認。Mirolli & Parisi の producer bias の具体的な実験結果（何が通信を安定化したか）は本文未読のため Cited Findings には入れていない（Q1 Gaps の未検証メモ参照）。
- Floreano 2007 のアブストラクトには「効率の異なる複数の通信系が見つかり、いったん確立した通信系はより効率的な通信系への進化を制約した」という趣旨の記述があったと記憶するが、今回の検索結果では確認できていない（**未検証**）。Wischmann 2012 の経路依存の結果とは整合的。

---

## Q5. 2次元の点エージェント世界に単純化でき、JavaScript で高速（数秒で数千回の適応度評価）に回せるタスクはどれか

### Takeaway
最有力は **(A) Floreano 型「餌・毒＋1ビット光信号」採餌**（選択レベルと血縁の切替で欺瞞まで再現可能）と、**(B) 「情報を持つ送信者→受信者が場所を選ぶ」displaced／参照的信号課題**（最小構成で信号‐意味対応の収束が見やすい）。視覚的に映える第3候補は **(C) フェロモン採餌**。時間積分や精密な身体性に依存する課題（Ampatzis のカテゴリ化、Quinn の専用チャネルなし協調、Trianni & Dorigo の物理結合）は単純化に不向き。

### Cited Findings
- **餌・毒採餌＋青色光**：10台×100コロニー、餌と毒は近接でのみ区別可能、青色光で信号（Floreano ら 2007）。制御器は feed-forward NN — [ResearchGate](https://www.researchgate.net/publication/37465080_Evolutionary_Conditions_for_the_Emergence_of_Communication) / [Science news](https://www.science.org/content/article/its-bot-eat-bot-world)
- **餌のみ＋席数制限（10台に対し8席）**で利害対立を作る変種（Mitri ら 2009）。ゲノムは264ビット（33遺伝子）と小さい — [National Geographic](https://www.nationalgeographic.com/science/article/robots-evolve-to-deceive-one-another)
- **2色の光（青／緑）**を出せる変種では1信号型／2信号型の2戦略が分岐（Wischmann ら 2012） — [PNAS "In This Issue"](https://www.pnas.org/doi/full/10.1073/iti0312109)
- **displaced communication**：餌の場所を専用通信系で伝える単純なシミュレーションロボット。制御器は隠れ層5ニューロンのCTRNN×2。5試行で評価する設定あり（Bernard ら 2023） — [PubMed](https://pubmed.ncbi.nlm.nih.gov/36972310/)
- **2台＋1ビット信号＋隠れた給餌ゾーン**（上を通ったときだけ検出可、受信者は信号の方向を検出）。2D離散グリッド版も存在（Montes-Gonzalez 2026） — [arXiv:2610.13118](https://arxiv.org/abs/2610.13118) / [arXiv:2610.09280](https://arxiv.org/abs/2610.09280)
- **集団ナビゲーション**：4台、270×270 cm の正方形アリーナ、ターゲットエリア、4種類の信号が創発（Marocco & Nolfi 2007） — [Taylor & Francis PDF](https://www.tandfonline.com/doi/pdf/10.1080/09540090601015067) / [Springer](https://link.springer.com/chapter/10.1007/11840541_65)
- **2台の e-puck＋LED**、明示的・暗黙的信号（de Greeff & Nolfi 2010） — [Springer](https://link.springer.com/chapter/10.1007/978-3-642-01250-1_11)
- **警告信号（穴回避）**：穴を検知した個体が音を出し、他個体が速く反応（Trianni & Dorigo 2006） — [レビュー PDF](https://iridia.ulb.ac.be/~mdorigo/Published_papers/All_Dorigo_papers/TriTucAmpDor2014her.pdf)
- **フェロモン採餌**：GPで採餌行動を進化（Panait & Luke 2004）、神経回路を持つアリの進化（中道・有田）、進化的フェロモン通信の情報量評価（川村ら 2001）、スパイキングNN＋進化でフェロモン利用が創発（Jimenez Romero ら） — [Panait & Luke PDF](https://people.cs.gmu.edu/~sean/papers/panait04learning.pdf) / [Academia.edu](https://www.academia.edu/24774472/Effectiveness_of_Emerged_Pheromone_Communication_in_an_Ant_Foraging_Model) / [HUSCAP](https://eprints.lib.hokudai.ac.jp/repo/huscap/all/64591/) / [Springer](https://link.springer.com/article/10.1007/s11721-023-00231-6)
- **2地点間の経路形成**（視覚的相互作用による動的な鎖）（Sperati ら 2011） — [Springer](https://link.springer.com/article/10.1007/s11721-011-0055-y)
- **捕食者‐被食者＋実数値メッセージ**（Rawal ら 2012） — [著者 PDF](https://nn.cs.utexas.edu/downloads/papers/rawal.alife12.pdf)
- **送受信レベル一致の抽象モデル**（鈴木・有田 2008） — [著者 PDF](https://www.alife.cs.is.nagoya-u.ac.jp/~ari/stuff/papers/alife08-learncom.pdf)
- **ターンテイキング**：2輪エージェント＋RNN＋GA（Iizuka & Ikegami 2004） — [arXiv](https://arxiv.org/abs/nlin/0310041)
- **カテゴリ化＋音**：適応度に信号報酬なしで創発するが、環境のカテゴリ化が前提（Ampatzis ら 2008） — [Aberystwyth Research Portal](https://research.aber.ac.uk/en/publications/evolution-of-signaling-in-a-multi-robot-system-categorization-and/)
- **専用チャネルなしの協調移動**：IR近接センサと車輪のみ。通信か否かの判定が難しいとの批判あり（Quinn 2001、Arranz ら 2011） — [Springer](https://link.springer.com/doi/10.1007/3-540-44811-X_38) / [Southampton ePrints](https://eprints.soton.ac.uk/197755/)

### Inferences
以下はすべて調査者による設計上の推論であり、文献に書かれた事実ではない。

**候補タスクの評価（2D点エージェント化の適性）**

| 候補 | 元研究 | 単純化の方法 | 適性 | 理由 |
|---|---|---|---|---|
| A. 餌・毒＋1ビット光 | Floreano 2007 | 点エージェント（位置・向き）、餌と毒は遠くから「何かある」と見えるが種類は至近距離でのみ判別。出力＝左右速度＋光 on/off。入力＝餌毒の方向、他個体の光の方向（4象限）、足元の種類 | ◎ | ゲノムが数十の重みで済む。信号の意味（餌で光る／毒で光る）を集計・可視化しやすい。条件切替で欺瞞も再現できる |
| A'. 餌のみ＋席数制限 | Mitri 2009 | A から毒を除き、餌に同時に入れる数を制限、個体選択にする | ○ | 「情報抑制」の対照実験として A に追加するだけ |
| B. 情報を持つ送信者→受信者 | Bernard 2023、Montes-Gonzalez 2026、鈴木・有田 2008 | N 箇所のうち1箇所に餌。送信者だけが場所を知り、K 種類（または1次元連続値・持続時間）の信号を出す。受信者は信号を見て行き先を選ぶ。両者はクローンで得点共有 | ◎ | 物理シミュレーションがほぼ不要で最速。信号×意味の対応行列がランダムから対角的に収束する様子をヒートマップで見せられる |
| C. フェロモン採餌 | Panait & Luke、中道・有田、川村ら、Jimenez Romero ら | グリッドのフェロモン場（蒸発・拡散）、巣と餌。進化対象は「いつ置くか／どう追うか」の少数パラメータまたは小NN | ○ | 見た目が分かりやすい。場の更新コストがあるが小グリッドなら十分速い。ただし「信号の意味」の分析はやや難 |
| D. 集団ナビゲーション（各エリアに2台ずつ） | Marocco & Nolfi 2007 | 4点エージェント、2エリア、[0,1] の連続信号を近距離で受信 | △〜○ | 面白いが、創発する信号の解釈が難しく、成功率・必要世代数が不明 |
| E. 警告信号 | Trianni & Dorigo 2006 | 危険領域は至近距離でしか見えない。検知した個体が1ビット信号、他個体が回避 | ○ | A の「毒」側だけを取り出した最小版として作りやすい |
| F. 捕食者‐被食者＋メッセージ | Rawal 2012 | グリッド追跡問題 | △ | 通信なしでも解けてしまいやすく、通信の寄与を示しにくい |
| G. カテゴリ化＋音 | Ampatzis 2008 | — | × | 時間積分する CTRNN と環境形状に依存し単純化で本質が失われる |
| H. 専用チャネルなし協調 | Quinn 2001 | — | × | 近接センサの連続的身体性に依存。通信かどうかの判定自体が論争的 |

**計算量の見積り（推論）**
- A の縮小版：1世代＝ゲノム50個 × クローン5体 × 300ステップ × 2試行 ≒ 15万エージェントステップ。各ステップは他個体4体の走査と重み約30〜40個のパーセプトロン計算で、数百万回の浮動小数点演算。現代のブラウザのJSなら1世代は概ね数十ms以下と見込まれ、200世代でも数秒〜十数秒に収まる見込み。元研究の規模（100コロニー×10台）をそのまま再現する必要はない。
- B は1評価が数十回の関数呼び出しで済むため、数千評価は一瞬。可視化のため意図的に速度を落とすことになる。
- C は W×H のフェロモン場更新が支配的。50×50 グリッドなら1ステップ2,500セルで問題ない。

**推奨構成（推論）**
- 第1段階として B（最小の信号ゲーム）で GA・表示・指標の骨格を作り、第2段階で A（2D 空間の餌・毒採餌）に拡張するのが安全。A では「チーム＝クローン＋チーム適応度」を既定にし、「個体選択／混成チーム」への切替を実験条件として用意する。
- ゲノムは実数ベクトル（NNの重み）で、Floreano／Mitri 型の「重みを数ビットで符号化したビット列」でも、実数＋ガウス変異でもよい。選択は上位打ち切り＋変異が元研究に近いと思われるが、元研究の正確な選択方式は未確認（Q1 Gaps）。
- 必須の対照と指標：(i) 信号チャネルを切った対照（Floreano、Grouchy、Bernard に倣う）、(ii) 進化後に信号を遮断するアブレーション（Wischmann に倣う）、(iii) 状況（餌の近く／毒の近く／それ以外）と信号の相互情報量またはエントロピー（川村ら、Mitri らに倣う）の世代推移グラフ。「ランダムな信号→規則的な信号」を定量的に示すのは (iii)。
- 反復ごとに信号の意味が変わる（餌信号型／毒信号型）ことを前提に、乱数シードを変えた複数回実行と結果の分類表示を入れると、Floreano 2007 の 12/8 分岐や Wischmann 2012 の 11/9 分岐に対応する観察ができる。

### Gaps
- 各元研究の正確な感覚入力・行動出力・適応度式を本文で確認できていないため、「元研究に忠実な」パラメータ表は作れなかった（Q1 Gaps の未検証メモを出発点に、原論文で確認が必要）。
- 縮小版でも通信が創発するか、何世代必要かは文献からは分からず、実装して試す必要がある。Floreano 2007 は500世代、Wischmann 2012 は1,000世代（分岐は10世代以内に開始）という元研究の規模だけが確認できている。
- 上記の計算時間は見積りであり実測していない。
- ブラウザ（JavaScript）で通信の進化を実装した既存の公開デモ・教材の有無は調査していない。
