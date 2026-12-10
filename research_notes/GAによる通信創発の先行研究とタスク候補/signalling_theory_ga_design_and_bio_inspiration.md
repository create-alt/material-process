# シグナリングゲーム理論・GAによる通信創発の設計知見・生物学的シグナル系(タスク候補)調査ノート

> **検証状況についての注意(必読)**
> - 本セッションでは WebFetch がネットワーク許可リストにより全ホストで失敗した(escholarship.org, ccl.northwestern.edu, pmc.ncbi.nlm.nih.gov, langev.com, infoscience.epfl.ch, en.wikipedia.org, web-archive.southampton.ac.uk など)。そのため **論文・ページの全文は一切開けておらず**、以下の内容はすべて WebSearch の検索結果(出版社ページ・PubMed/PMC・機関リポジトリ・RePEc 等の書誌レコード、abstract、スニペット、二次文献の記述)に基づく。
> - 終盤で WebSearch の回数上限にも達したため、一部の文献は確認できないまま残った。各セクションの「Gaps」に **【未確認】** として明記した。
> - 凡例:**【書誌確認】**=著者・年・掲載誌・巻号頁または DOI を検索結果上の実在ページで確認。**【要旨レベル】**=内容は abstract/スニペット/二次文献要約のみに依拠(数値や式は原典で再確認が望ましい)。**【二次】**=他の論文・レビューが紹介している内容。
> - 論文名・著者名・専門用語は原語のまま記載。

---

## 1. 理論:シグナリングシステムはいつ創発するか(Lewis / Skyrms / pooling / mutation / conflict of interest / Nowak)

### Takeaway
共通利益の Lewis signaling game では、完全な対応(signaling system)が唯一の進化的に安定な戦略だが、**進化ダイナミクスが必ずそこへ到達するわけではない**。状態が2つで等確率なら(ほぼ)必ず到達するが、状態数が3以上になると partial pooling(同義語・同音異義語を含む不完全な符号)に、状態確率が不均等だと pooling に、正の割合で捕まる。突然変異(selection–mutation dynamics)・負の強化・忘却はこの罠を弱め、利害対立があるとそもそも通信が成立しにくい(血縁・集団レベルの淘汰やコストが必要)。

### Cited Findings

**1-1. Lewis signaling game の定義と均衡概念**
- ゲームの構造:Nature が state を選び、Sender が signal を送り、Receiver が state を当てる行為を選ぶ。Receiver の推測が Nature の state と一致したときにだけ両者が勝つ(完全な共通利益)。【要旨レベル】 — [Argiento, Pemantle, Skyrms & Volkov 2009, Stochastic Processes and their Applications 119(2):373–390 (EconPapers)](https://econpapers.repec.org/RePEc:eee:spapps:v:119:y:2009:i:2:p:373-390)
- 起源:signaling game は哲学者 David Lewis が著書 *Convention*(1969)で論じたもの。Lewis の枠組みは「エージェントが既に合意された convention を持ち、それに従うだけの合理性がある」ことを前提にしている(=創発の説明にはなっていない)と NetLogo モデルの解説は指摘する。 — [NetLogo Models Library: Signaling Game](https://ccl.northwestern.edu/netlogo/models/SignalingGame)
- Lewis 自身は sender–receiver game が説明するのは "rudimentary language" にすぎないと見ていた。 — [SEP "Evolutionary Game Theory" Notes](https://plato.stanford.edu/entries/game-evolutionary/notes.html)
- signaling system の数:m 個の state と n 個の signal がある問題では signaling system は n!/(n−m)! 通り(m=n=N なら N! 通り)。 — [SEP "Evolutionary Game Theory" Notes](https://plato.stanford.edu/entries/game-evolutionary/notes.html)
- N>2 の場合、「一部の情報は伝わるが全部は伝わらない」partial pooling equilibria が存在する。 — [Huttegger, Skyrms, Smead & Zollman, 2006 working version (kevinzollman.com)](http://www.kevinzollman.com/uploads/5/0/3/6/50361245/evolutionary_dynamics_of_lewis_signaling_games.pdf)
- 進化的安定性:Wärneryd (1993, "Cheap Talk, Coordination, and Evolutionary Stability", Games and Economic Behavior 5(4):532–546) は Lewis のモデルを取り上げ、Lewis の意味での conventional signaling systems が(混合戦略を捨象すれば)唯一の evolutionarily stable strategies であることを示した。【二次】 — [Pawlowitsch, Univ. Vienna Working Paper 0604](https://papersecon.univie.ac.at/RePEc/vie/viennp/vie0604.pdf)
- Trapa & Nowak (2000, "Nash equilibria for an evolutionary language game", J. Math. Biol. 41(2):172–188) は言語 L(P,Q) を分類し、ESS は strict Nash な言語、すなわち各 referent を1つの signal に排他的に対応させる(bijective な)言語に限られることを示した。【二次】 — [ResearchGate record](https://www.researchgate.net/publication/12284156_Nash_equilibria_for_an_evolutionary_language_game); [langev bibliography](https://langev.com/author/ptrapa)
- ただし homonymy や synonymy を含む言語は、ESS(厳密な意味)ではなくても neutral stability を満たしうる。 — [Pawlowitsch, Univ. Vienna Working Paper 0509](https://papersecon.univie.ac.at/RePEc/vie/viennp/vie0509.pdf)

**1-2. Skyrms の結果(replicator dynamics と reinforcement learning)**
- Skyrms *Evolution of the Social Contract*(Cambridge University Press, 初版1996)で signaling game の進化が論じられ、最も単純なモデル(signaling system 均衡1つと anti-signaling 均衡2つを持つ random-encounter モデル)では signaling system 均衡が global attractor であり、正の相関を加えても成り立つ。signaling system 均衡が多数あるより大きなモデルでは「ほとんどすべての(almost all)」初期集団がいずれかの signaling system に運ばれる、とされる。【二次・原典の章題と文言は要確認】 — [Cambridge Core book page](https://www.cambridge.org/core/books/evolution-of-the-social-contract/3565986C7EC209D2E0E477DB9B07D50D); [Skyrms "Stability…" notes (Scribd)](https://www.scribd.com/document/336551983/Skirms-Stability)
- Skyrms (2000) は同書で扱った単純な signaling game について、replicator dynamics が signaling system 均衡へ大域収束することの証明を与えている。【二次】 — [Springer chapter 10.1007/978-94-015-9616-9_9](https://rd.springer.com/chapter/10.1007/978-94-015-9616-9_9)
- Skyrms *Signals: Evolution, Learning, and Information*(2010)は「最初は何の情報も運ばない signal が、進化または学習のダイナミクスによって自発的に informational content を獲得しうる」と論じ、"Evolution in Lewis Signaling Games" と学習に関する章を持つ。【書誌は目次PDFと書評で確認、出版社ページは未取得】 — [Skyrms, Signals (目次・抜粋PDF, UCI)](https://sites.socsci.uci.edu/~bskyrms/bio/books/signals.pdf); [Godfrey-Smith による Mind 誌書評](https://petergodfreysmith.com/PGS%20Mind%20review%20of%20Skyrms%20Signals.pdf)
- *Signals* 第5章:等確率の3 state・3 signal・3 act の Lewis game では total pooling 均衡は観察されないが partial pooling は観察される。進化ダイナミクスは signaling system に当たることも pooling 均衡に当たることもあり、後者の可能性は state 間の確率の偏りが大きいほど高まる。【要旨レベル】 — [Skyrms, Signals ch.5 (講義用コピー)](<https://joelvelasco.net/teaching/5330(fall2015)/Skyrms_signals_ch5.pdf>)
- Skyrms (2009, "Evolution of signalling systems with multiple senders and receivers", Phil. Trans. R. Soc. B 364(1518):771–779, DOI 10.1098/rstb.2008.0258):signalling system は evolutionarily stable state だが、進化ダイナミクスは常にそこへ到達するわけではない。replicator dynamics は文化的模倣のモデルとしても、reinforcement learning の極限としても解釈できる。「均衡分析からは進化が常に(ほぼ常に)signalling system に至ると期待したくなるが、そうではない(Huttegger 2007; Pawlowitsch 2008)」。【書誌確認・要旨レベル】 — [PMC2689717](https://pmc.ncbi.nlm.nih.gov/articles/PMC2689717)
- 学習版:2 state・2 signal のゲームで、各決定ノードに urn を置き成功した選択を強化する urn scheme(Roth–Erev 型の reinforcement)は、非最適な均衡が存在するにもかかわらず漸近的に最適な協調へ収束する(DOI 10.1016/j.spa.2008.02.014)。【書誌確認・要旨レベル】 — [Argiento et al. 2009 (IDEAS)](https://ideas.repec.org/a/eee/spapps/v119y2009i2p373-390.html); [著者版PDF (Pemantle)](https://www2.math.upenn.edu/%7Epemantle/papers/signalling.pdf)

**1-3. Pooling / partial pooling と「捕まる」条件**
- Pawlowitsch (2008, "Why evolution does not always lead to an optimal signaling system", Games and Economic Behavior 63(1):203–226, DOI 10.1016/j.geb.2007.08.009):進化ダイナミクスは、2つ以上の signal が同じ event に使われる(synonymy)、または2つ以上の event が同一の signal に結びつく(homonymy)ような準最適状態に落ち着きうる。Bomze (2002) の結果に基づき、neutral stability / replicator dynamics / Lyapunov stability を鍵概念とする。【書誌確認・要旨レベル】 — [IDEAS/RePEc](https://ideas.repec.org/a/eee/gamebe/v63y2008i1p203-226.html); [前身の Working Paper](https://papersecon.univie.ac.at/RePEc/vie/viennp/vie0604.pdf)
- Huttegger (2007, "Evolution and the Explanation of Meaning", Philosophy of Science 74:1–27):signaling game を rational choice と evolutionary game theory の両面から分析。後続文献では「進化ダイナミクスは常に signaling system に至るわけではない」ことを示した文献として引用される。【書誌確認・内容は二次】 — [Cambridge Core](https://cambridge.org/core/journals/philosophy-of-science/article/evolution-and-the-explanation-of-meaning/D6B2A9E5BF85C34E49108E74BC682F84); [PMC2689717](https://pmc.ncbi.nlm.nih.gov/articles/PMC2689717)
- Huttegger, Skyrms, Smead & Zollman (2010, "Evolutionary dynamics of Lewis signaling games: signaling systems vs. partial pooling", Synthese 172(1):177–191, DOI 10.1007/s11229-009-9477-0):replicator dynamics の下では「あるときは partial pooling 均衡が、あるときは signaling system 均衡が自発的に進化する」。大半の partial pooling 均衡は(neutrally)stable。有限・無限集団、突然変異あり・なしの両方を扱う。【書誌確認・要旨レベル】 — [Springer](https://link.springer.com/article/10.1007/s11229-009-9477-0); [2006 working version](http://www.kevinzollman.com/uploads/5/0/3/6/50361245/evolutionary_dynamics_of_lewis_signaling_games.pdf)
- 3 state・3 signal・3 act では、Nature が等確率で state を選ぶ場合でも partial pooling 均衡は正の測度の basin of attraction を持つ。state が等確率でない場合は、pooling 均衡の連結成分が正の測度の basin を持つ。【要旨レベル:検索要約経由で、出典文書は下記のいずれか】 — [Skyrms 2009 preprint (UCI)](https://sites.socsci.uci.edu/~bskyrms/bio/papers/signalingwithmultiplesendersandreceivers.pdf); [Alexander, Skyrms & Zabell 2012 "Inventing New Signals", Dyn. Games Appl. 2:129–145](https://jmckalex.org/files/publications/inventing-new-signals.pdf)
- 数値の目安(replicator dynamics, 3 state 等確率):Zollman によるシミュレーションで partial pooling に至ったのは試行の約 **4.7%**。【二次・スニペット。原典の表は未確認】 — [Skyrms, Signals ch.5 (講義用コピー)](<https://joelvelasco.net/teaching/5330(fall2015)/Skyrms_signals_ch5.pdf>)
- 数値の目安(reinforcement learning):Barrett (2006, "Numerical simulations of the Lewis signaling game: learning strategies, pooling equilibria, and the evolution of grammar", UC Irvine report, 2006-09-22) の urn learning シミュレーションでは、最終的な signal success rate が 0.8 未満の run を失敗とすると、run failure rate は **3-state/3-term 0.096、4-state/4-term 0.219、8-state/8-term 0.594**。2-state では基本的な urn learning で確実に signaling system に達する。失敗した run は準最適な pooling 均衡に落ち着き、4-state では success rate 約 3/4 に近づく。8-state は success rate の異なる複数の partial pooling 均衡があり挙動がより複雑。【書誌確認・数値は検索スニペット】 — [eScholarship record](https://escholarship.org/uc/item/5xr0b0vp); [Barrett らの後続論文 (UCI)](https://faculty.sites.uci.edu/jeffreybarrett/files/2021/02/Revision__How_signaling_conventions_are_established.pdf)
- 同じく Barrett (2006):state 分布が不均等(inhomogeneous)だと pooling 均衡の可能性が高まる。一方、負の強化(negative reinforcement)やある種の mutation を伴う学習戦略は pooling 均衡の可能性を下げ、消すことさえできる。同報告は order-based grammar の創発モデルも含む。 — [eScholarship record](https://escholarship.org/uc/item/5xr0b0vp)
- 2×2×2 で Nature が偏っていない場合、単純な reinforcement learning の下でエージェントの disposition はほぼ確実に最適な signaling に収束することが証明できる。n=3 では約 0.09、n=4 では約 0.21 の run が失敗する。 — [Barrett らの後続論文 (UCI)](https://faculty.sites.uci.edu/jeffreybarrett/files/2021/02/Revision__How_signaling_conventions_are_established.pdf)

**1-4. Mutation(selection–mutation dynamics)と有限集団**
- Hofbauer & Huttegger (2008, "Feasibility of communication in binary signaling games", J. Theor. Biol. 254(4):843–849, DOI 10.1016/j.jtbi.2008.07.010):signaling game では replicator dynamics は「ほとんど常に」完全な通信状態へ収束するわけではなく、状態空間のかなりの部分が部分的通信を表す Nash 均衡の成分へ収束する。selection–mutation dynamics を replicator dynamics の摂動として調べると、長期挙動は **sender と receiver の mutation rate、および通信の重要度(payoff パラメータ)に依存**する。【書誌確認・要旨レベル】 — [KLI publication record](https://kli.ac.at/en/publications/kli_publications/view/10136); [Bohrium summary](https://www.bohrium.com/paper-details/feasibility-of-communication-in-binary-signaling-games/811912282689765377-5883)
- 同論文の二次要約:通信が創発するかは receiver 側と sender 側の「実験(mutation)率」の比と payoff パラメータで決まり、receiver の実験頻度が相対的に低いと通信が生じない場合がある。【二次要約・式は未確認】 — [Bohrium summary](https://www.bohrium.com/paper-details/feasibility-of-communication-in-binary-signaling-games/811912282689765377-5883)
- Huttegger et al. (2010):state 確率が不均等なとき pooling 均衡は集合として存続するが、mutation を入れるとその集合は1点に潰れ、その点の安定性は2 state 間の確率の偏りの大きさに依存する。有限集団の Moran process に mutation を加えると partial pooling を避けて(近似的な)signaling system が促進され、過程は ergodic になり大半の時間を摂動された signaling system 均衡の近くで過ごす。【要旨レベル】 — [PhilPapers record](https://philpapers.org/rec/HUTEDO-2); [著者版PDF (UCI)](https://sites.socsci.uci.edu/~shuttegg/bio/Huttegger&al2009.pdf)
- Huttegger et al. (2010) の有限集団シミュレーション:結果を平均 payoff で分類している(perturbed signaling=平均 payoff > 0.85、partial pooling=0.60〜0.67 付近、および遷移中)。大集団での結論は「集団が非常に小さい場合を除き」近似的に成り立つが、mutation なしの小集団(例:100)では様々な absorbing state がありうる。【スニペットレベル。集団サイズ別の割合(検索スニペットには 1,000 で98%超が signaling system、あるいは 86%/14%、100 で約41% 等の断片が現れたが、どの設定の数値か特定できなかった)は原典確認が必要】 — [著者版PDF (UCI)](https://sites.socsci.uci.edu/~shuttegg/bio/Huttegger&al2009.pdf)
- Pawlowitsch (2007, "Finite populations choose an optimal language", J. Theor. Biol. 249(3):606–616, DOI 10.1016/j.jtbi.2007.08.009):有限集団の frequency-dependent Moran process では、efficient な proto-language(対象と記号の bijective な対応)だけが selection によって守られる戦略であり、それに対してはどの mutant も中立ベンチマークを超える fixation probability を持てない。【書誌確認・要旨レベル】 — [Scilit record](https://scilit.com/publications/39bfea751ba55e9aceeface025adbf9a); [langev bibliography](https://langev.com/author/cpawlowitsch)
- 忘却:Skyrms–Alexander–Zabell の設定で、reinforcement learning にある種の forgetting を組み合わせると、効率的かつ最小限の signalling system がしばしば得られる(NetLogo モデルとして公開)。【要旨レベル】 — [J. McKenzie Alexander の NetLogo ページ](https://jmckalex.org/NetLogo/sar/index.php)

**1-5. 利害対立(conflict of interest)と正直なシグナル**
- Crawford & Sobel (1982, "Strategic Information Transmission", Econometrica 50(6):1431–1451, DOI 10.2307/1913390):state を私的に観察する sender と行為を選ぶ receiver の選好が bias 分だけずれている cheap talk モデル。均衡は state 空間の partition の形をとり、均衡で誘導される行為の数には有限の上限があり、何も伝わらない babbling equilibrium が常に存在する。追加の仮定の下では partition 要素が最も多い均衡が Pareto 優位。【書誌確認・内容は二次要約含む】 — [Econometric Society](https://www.econometricsociety.org/publications/econometrica/1982/11/01/Strategic-Information-Transmission); [IDEAS](https://ideas.repec.org/a/ecm/emetrp/v50y1982i6p1431-51.html); [Chen, Kartik & Sobel による整理](https://eprints.soton.ac.uk/353790/1/_userfiles.soton.ac.uk_Users_nsc_mydesktop_selecting-cheap-talk-equilibria.pdf)
- Zahavi (1975, "Mate selection—a selection for a handicap", J. Theor. Biol. 53(1):205–214) の handicap principle を、Grafen (1990, "Biological signals as handicaps", J. Theor. Biol. 144(4):517–546) が "strategic handicap" モデルとして定式化し、これにより handicap principle は広く受け入れられた。ただし Grafen のモデルが handicap 仮説そのものを支持するかには批判がある。【書誌確認】 — [PMC7004190 (批判的レビュー)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7004190); [Grafen 1990 PDF copy (MIT)](https://smg.media.mit.edu/library/Grafen.BioSignalsHandicaps.pdf)
- Lachmann, Számadó & Bergstrom (2001, "Cost and conflict in animal signals and human language", PNAS 98:13189–13194, DOI 10.1073/pnas.231216498):正直さの維持に必要なのは「均衡から逸脱したとき」のコストであり、均衡で使われる signal 自体は安価・無コストでありうる。利害が対立する非血縁個体間でも安価な signal で正直な通信が可能。【書誌確認・要旨レベル】 — [PMC60846](https://pmc.ncbi.nlm.nih.gov/articles/PMC60846)
- 血縁:Maynard Smith (1991) の Sir Philip Sidney game はプレイヤー間の relatedness を仮定したモデルで、コスト c の値によっては honest signalling が ESS になる。Johnstone & Grafen (1992) の拡張では、安定性の維持に必要なコスト水準は relatedness に反比例する。Bergstrom & Lachmann (1997) は、安定な costly signalling の下では全員が「signal なし」より損をしうると論じた。【二次】 — [Wikipedia: Sir Philip Sidney game](https://en.wikipedia.org/wiki/Sir_Philip_Sidney_game); [Bergstrom & Lachmann 1997 PDF](https://www.zoology.ubc.ca/~mmosmond/let/pdfs/BergstromLachmann1997.pdf); [PMC1691946](https://pmc.ncbi.nlm.nih.gov/articles/PMC1691946)
- Maynard Smith & Harper (2003, *Animal Signals*, Oxford University Press) は、signal を「送り手が受け手の行動を変えるもの」とする適応主義的定義(p.3)で引用される標準的教科書。【書誌確認・内容は二次】 — [Billings & Blumstein 2019 encyclopedia entry](https://blumsteinlab.eeb.ucla.edu/wp-content/uploads/sites/104/2018/12/BillingsBlumstein_2019_Encyclopedia.pdf)
- Searcy & Nowicki (2005, *The Evolution of Animal Communication: Reliability and Deception in Signaling Systems*, Princeton University Press):動物のコミュニケーションはおおむね reliable だが、その基本的な信頼性こそが欺瞞者の繁栄を可能にする、というのが中心主題。【書誌確認(2005/2006 の年表記ゆれあり)】 — [Princeton University Press](https://press.princeton.edu/node/51509)
- Noble (1999, "Cooperation, conflict and the evolution of communication", Adaptive Behavior 7(3–4):349–369):ゲーム理論モデルと進化シミュレーションの結果、signaling は **双方の利益になる場合にのみ** 進化する。Krebs & Dawkins (1984) の「利害対立は manipulative な signaller と sceptical な receiver の軍拡競争を生み、共通利益は安価な signal を好む」という見方を出発点とする。【書誌確認・要旨レベル】 — [Univ. Southampton ePrints](https://eprints.soton.ac.uk/265232)
- cheap と costly の中間として hybrid equilibrium(部分的に正直な通信)と handicap principle を進化的に比較した研究がある。【題名とURLのみ確認】 — [PMC4562630 "An Evolutionary Comparison of the Handicap Principle and Hybrid Equilibrium Theories of Signaling"](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4562630/)

**1-6. Nowak らの evolutionary language game**
- Nowak, Plotkin & Krakauer (1999, "The evolutionary language game", J. Theor. Biol. 200(2):147–162, DOI 10.1006/jtbi.1999.0981):言語 L は話し手用の行列 P(active matrix)と聞き手用の行列 Q(passive matrix)の組。各個体は一度ずつ話し手と聞き手になるので payoff は対称 F(L,L′)=F(L′,L)。同じ言語を共有する2個体では F(L,L)=Σ_i Σ_j p_ij q_ji、最大値は F_max=min{m,n}(n 対象・m 信号)。【書誌確認・式は検索要約】 — [著者版PDF (UPenn)](https://evolution.sas.upenn.edu/Papers/NowakPlotkinKrakJTB1999.pdf)
- 学習機構:各個体は親の各対象への応答を k 回サンプルして association matrix A を作り、A の行・列を正規化して P, Q を得る(p_ij = a_ij/Σ_l a_il, q_ji = a_ij/Σ_l a_lj)。一定確率で誤った項目を記入する学習エラーも扱う。親からの学習、payoff の高い role model からの学習、ランダムな学習を比較している。【要旨レベル】 — [著者版PDF (UPenn)](https://evolution.sas.upenn.edu/Papers/NowakPlotkinKrakJTB1999.pdf)
- Nowak & Krakauer (1999, "The evolution of language", PNAS 96(14):8028–, DOI 10.1073/pnas.96.14.8028):聞き間違い(error)があると情報伝達の最大容量は制限され、誤りのない 1/ε 個の音で達成できる量に等しい("error limit")。この限界は音の種類を増やしても越えられず、**識別しやすい少数の音を組み合わせて word を作る**ことで越えられる(word formation により実質的に無制限の対象を符号化できる)。【書誌確認・要旨レベル】 — [PNAS](https://www.pnas.org/doi/10.1073/pnas.96.14.8028); [PMC22182](https://pmc.ncbi.nlm.nih.gov/articles/PMC22182)
- Nowak, Krakauer & Dress (1999, "An error limit for the evolution of language", Proc. R. Soc. B):進化的最適は少数の signal で少数の価値ある concept を表すことで達成され、signal をさらに増やしても言語の fitness は上がらない。 — [Bielefeld PUB record](https://pub.uni-bielefeld.de/record/1621247); [PMC1690318](https://pmc.ncbi.nlm.nih.gov/articles/PMC1690318)
- Plotkin & Nowak (2000) の拡張:word の長さを線形に増やすと最大 fitness は指数的に増加する。【二次】 — [langev PDF](https://langev.com/pdf../../pdf/plotkin00languageEvolution.pdf)

### Inferences
- **「2 state・2 signal なら簡単、3 以上で罠が出る」**ことは replicator dynamics(Huttegger ら)・reinforcement learning(Barrett)・ESS 解析(Pawlowitsch)の3系統で一致しており、GA でも同じ構造(partial pooling という局所最適)が現れると予想される。N=3 の partial pooling の payoff は 2/3、N=4 では 3/4 で頭打ちになるはずで、fitness 曲線がこの値で停滞したら「罠に入った」と判定できる(Barrett の 3/4、Huttegger らの 0.60〜0.67 という分類帯と整合)。
- GA の突然変異は selection–mutation dynamics に相当するので、**mutation rate を 0 にしない/sender 側だけでなく receiver 側の遺伝子にも十分な変異を入れる**ことが、pooling から抜ける鍵になる(Hofbauer & Huttegger、Huttegger et al. の示唆からの推論)。
- state の出現確率を不均等にすると pooling(「常に一番多い state を当てにいく」)が安定化しやすいので、最初の実験では **等確率** にするのが安全。逆に「不均等にすると通信が創発しにくくなる」こと自体を比較実験として見せることもできる。
- signal の種類を state より多くすると synonymy(同義語)が中立的に残りやすい(Pawlowitsch の neutral stability からの推論)。payoff は最大でも「使われる signal の数」は収束しない、という現象として観察されるはず。
- 学生の課題は協力タスク(共通利益)なので、Crawford–Sobel/handicap の議論は「なぜ共通利益・クローン・チーム適応度にするか」の理論的根拠として使うのがよい。利害対立を入れるのは発展課題。
- Nowak らの error limit は、「通信路ノイズを入れると有用な signal 数に上限ができ、組合せ信号(2文字語)が有利になる」という発展実験の根拠になる。

### Gaps
- Stanford Encyclopedia of Philosophy に signaling game 専用の項目があるかは確認できなかった(検索では "Evolutionary Game Theory" 項目の Notes のみヒット)。
- Huttegger (2007) の具体的定理、Huttegger et al. (2010) の集団サイズ別・mutation rate 別の割合、「4.7%」の原典での条件(試行回数・初期条件の取り方)は全文未読のため未確認。
- Hofbauer & Huttegger (2008) の mutation rate 比に関する正確な条件式は未確認(二次要約のみ)。
- Lewis (1969) *Convention: A Philosophical Study* の出版社等の書誌詳細、Skyrms (2010) の Oxford University Press ページ、Skyrms (1996) の該当章の題名は検索で直接確認できなかった【未確認】。
- Barrett (2006) の 1 run あたりのプレイ回数・run 数は未確認。
- Wagner (2009) "Communication and structured correlation"(Erkenntnis)、Zollman, Bergstrom & Huttegger (2013) "Between cheap and costly signals"、Franke & Wagner (2014) "Game theory and the evolution of meaning" は検索上限のため存在確認ができなかった【未確認・本ノートでは根拠として使用していない】。
- Huttegger & Zollman のレビュー "Signaling games: dynamics of evolution and learning" は PDF の存在のみ確認([kevinzollman.com](https://www.kevinzollman.com/uploads/5/0/3/6/50361245/huttegger_and_zollman_-_signaling_games.pdf))、掲載書誌は未確認。
- Maynard Smith (1991) "Honest signalling: the Philip Sidney game" の巻号頁は直接確認できず(二次文献の記述のみ)。

---

## 2. GA 設計:符号化・集団構成・適応度割当・空間構造・集団サイズ等の既知の効果

### Takeaway
GA で通信を進化させた研究で一貫している教訓は、**(1) 送信と受信の両方に淘汰圧がかかること(受信者だけが得をする設計は失敗する)、(2) それが無理なら血縁(クローン/空間的近接)かチーム・コロニー単位の淘汰で補うこと、(3) 一度確立した符号は後からより良い符号への移行を妨げること**の3点である。符号化は「state→signal 表+signal→act 表」が最も単純で解析しやすく、ニューラルネットは表現力はあるが解釈しにくい手がかり(cue)ベースの通信に流れやすい。

### Cited Findings

**2-1. Genome の符号化(encoding)**
- 行列(確率的な表):Nowak らのモデルでは言語を話し手行列 P と聞き手行列 Q の組で表し、同一個体が両方を持つ。payoff は話し手・聞き手の両役割を合算した対称形。 — [Nowak, Plotkin & Krakauer 1999 (UPenn PDF)](https://evolution.sas.upenn.edu/Papers/NowakPlotkinKrakJTB1999.pdf)
- 有限状態機械:MacLennan & Burghardt (1993, "Synthetic Ethology and the Evolution of Cooperative Communication", Adaptive Behavior 2(2):161–188) の "simorg" は genotype も phenotype も transition table で表される有限状態機械で、共有チャネルに signal を発する。直近に出された signal に合致する行為をした simorg に credit が与えられ、credit の高い個体ほど交配に選ばれやすい(二次要約の表現。何との一致で credit が与えられるかの正確な定義は原典で要確認)。**通信を許可した場合は抑止した場合よりも集団の平均 fitness がはるかに速く上昇**した。実験は少なくとも 5000 breeding cycles。【書誌確認(年は1993/1994の表記ゆれあり)・内容は二次要約】 — [Crossref record](https://api.crossref.org/works/10.1177%2F105971239300200203); [Semantic Scholar](https://www.semanticscholar.org/paper/Synthetic-Ethology-and-the-Evolution-of-Cooperative-MacLennan-Burghardt/a691b9a05d56e4bbfe3ccf0b4c89c5ccf4cdb2b8)
- MacLennan の整理:通信が創発するのは、(a) 個体が他個体の持たない有用な局所情報を感知でき、(b) 発信者が受信者に検知可能な形で環境を変えられる、という条件が揃うときに限られる。【二次】 — [Semantic Scholar](https://www.semanticscholar.org/paper/Synthetic-Ethology-and-the-Evolution-of-Cooperative-MacLennan-Burghardt/a691b9a05d56e4bbfe3ccf0b4c89c5ccf4cdb2b8)
- Sussex の追試報告は MacLennan & Burghardt の実験を再現し、通信の進化は観察されたが相違点も議論している。 — [Sussex CSRP 420](https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp420.pdf)
- ニューラルネット(性による役割の非対称):Werner & Dyer("Evolution of communication in artificial organisms", UCLA-AI-90-06 → *Artificial Life II*, Addison-Wesley, 1991/1992)では、メスはオスが見えて音を出せるが、オスは盲目でメスの信号だけが聞こえる。ランダムなニューラルネットから出発し、配偶者探索のための通信プロトコルが進化した。【書誌確認(年の表記ゆれあり)・要旨レベル】 — [connectionists ML での tech report 告知](https://mailman.srv.cs.cmu.edu/pipermail/connectionists/1990-November/012855.html)
- ニューラルネット+GA(食物の分類):Cangelosi & Parisi (1998, "The Emergence of a 'Language' in an Evolving Population of Neural Networks", Connection Science 10(2):83–97, DOI 10.1080/095400998116512)。各個体は 20×20 セルの環境に 20 個のキノコ(食用10・毒10)がランダムに置かれた世界で生き、signal は他個体が食用/毒を区別するのを助ける。**signal の産出には直接の淘汰圧がかかっておらず、キノコを分類する知覚能力の進化の副産物として**言語が現れた。【書誌確認・要旨レベル】 — [Univ. Manchester record](https://research.manchester.ac.uk/en/publications/the-emergence-of-a-language-in-an-evolving-population-of-neural-n/); [Taylor & Francis](https://www.tandfonline.com/doi/pdf/10.1080/095400998116512)
- ニューラルネットの落とし穴:Bernard, Wischmann, Floreano & Keller (2023, "The evolution of behavioral cues and signaling in displaced communication", PLoS Comput. Biol. 19(3):e1010487)。接続重みを人工ゲノムに符号化したニューラルネット採餌エージェントをランダム初期状態から実験進化させると通信は進化した(signal を遮断した対照より明確に良い)が、設計者が想定した signal の振幅ではなく、**発信開始の遅れや持続時間といった移動に依存する cue** が主に使われた。より効率的な振幅ベースの通信は、他のモードを実験的に塞いだときにだけ現れた(出現により多くの世代を要するため)。【書誌確認・要旨レベル】 — [PMC10079217](https://pmc.ncbi.nlm.nih.gov/articles/PMC10079217)

**2-2. Sender と receiver を1つの genome に入れるか、2集団で共進化させるか**
- Hofbauer & Huttegger (2008) は sender 集団と receiver 集団で別々の mutation rate を持つ selection–mutation dynamics を解析し、結果が両者の mutation rate に依存することを示した(=2集団モデルでは両集団の変異のバランスが設計パラメータになる)。 — [KLI publication record](https://kli.ac.at/en/publications/kli_publications/view/10136)
- Oliphant (1996) の "Saussurean" な通信系とは、集団全体が state→symbol とその逆写像からなる単一の code を共有している状態であり、個体は送信者にも受信者にもなる(1 genome に両機能)。 — [PubMed 8924637](https://pubmed.ncbi.nlm.nih.gov/8924637/)
- Nowak らも 1 個体が P と Q の両方を持ち、両役割の payoff を合算する。 — [Nowak, Plotkin & Krakauer 1999 (UPenn PDF)](https://evolution.sas.upenn.edu/Papers/NowakPlotkinKrakJTB1999.pdf)

**2-3. 適応度(fitness)の割当:なぜ「受信者だけ」では失敗するか**
- Oliphant (1996, "The dilemma of Saussurean communication", BioSystems 37(1–2):31–38, DOI 10.1016/0303-2647(95)01543-4)は GA で4つのシミュレーションを行った。(1) 良い送信者かつ良い受信者であることに直接の淘汰圧がある単純な場合 → Saussurean な通信が進化。(2) 受信だけが報われる場合 → 進化しない。(3) Prisoner's Dilemma に着想を得た対策(同じ相手との反復的相互作用など)→ 改善。(4) 空間的に組織された集団 → kin selection を通じて進化。空間モデルは本質的に Moran model で、子が親の影響圏内に置かれるため近傍が遺伝的に似る。【書誌確認・要旨レベル】 — [PubMed 8924637](https://pubmed.ncbi.nlm.nih.gov/8924637/); [ScienceDirect](https://www.sciencedirect.com/science/article/abs/pii/0303264795015434)
- レビューによる要約:送り手と聞き手の双方が正確な通信から利益を得る場合は合意(consensus)が進化しうるが、聞き手だけが利益を得る場合は空間的制約が必要だった。 — [Wagner et al. 2003 "Progress in the Simulation of Emergent Communication and Language" (PDF)](https://science.umd.edu/faculty/wilkinson/Wagneretal03.pdf)
- Ackley & Littman (1994, "Altruism in the evolution of communication", *Artificial Life IV*, pp. 40–48, MIT Press):話し手に直接の利益がない状況でも、大集団を空間的に分布させて「通信の届く範囲」と「繁殖の範囲」がおおよそ相関するようにすると(たいてい家族に話しかけていることになり)kin selection によって通信が創発する。ただし利他的通信の創発は "information parasites" に利用されるニッチも生む。【書誌確認(題名・巻に異表記の報告あり)・二次要約】 — [langev bibliography](https://langev.com/author/dackley); [Tel Aviv Univ. seminar summary](https://cs.tau.ac.il/~ruppin/ALseminar/omri.html)
- Mirolli & Parisi (2005, "How can we explain the emergence of a language that benefits the hearer but not the speaker?", Connection Science 17(3–4):307–324, DOI 10.1080/09540090500177539):聞き手だけが得をする言語は基本条件では進化しにくいが、少なくとも3つの条件下では創発しうる。第1の条件は話し手と聞き手が同じ/似た遺伝子を共有すること(kin selection)。また言語が自分自身への語りかけ(個体内の認知的道具)にも使われる場合は、遺伝子を共有していなくても創発する。【書誌確認(頁に 325–341 とする異表記あり)・要旨レベル】 — [ISTC-CNR record](https://istc.cnr.it/en/node/71126); [Taylor & Francis](https://www.tandfonline.com/doi/pdf/10.1080/09540090500177539)
- 同著者の後続論文(2008)では、kin selection と事前適応済みネットワークを用いても、良い通信系が進化したのは 10 回の replication 中 7 回だけだった。 — [Mirolli & Parisi 2008 "How producer biases can favor the evolution of communication" (著者PDF)](https://marcomirolli.wordpress.com/wp-content/uploads/2023/07/mirolliparisi2008howproducerbiases-1.pdf)
- Floreano, Mitri, Magnenat & Keller (2007, "Evolutionary Conditions for the Emergence of Communication in Robots", Current Biology 17(6):514–519):血縁構造(低/高 relatedness)×淘汰レベル(個体/コロニー)の4条件。**コロニーが遺伝的に似た個体で構成されるとき、および淘汰がコロニーレベルで働くときに通信は容易に進化**した(abstract の表現は "when colonies consist of genetically similar individuals and when selection acts at the colony level")。非血縁+個体淘汰では、視覚 signal を出せることが **欺瞞的な通信戦略** の進化とコロニー成績の低下を招いた。さらに、**いったん確立した通信系は、より効率的な通信系の進化を制約**した。規模は 100 コロニー×10 台の仮想ロボット、500 世代。【書誌確認・要旨レベル】 — [EPFL Infoscience record](https://infoscience.epfl.ch/record/99661); [ScienceDaily 解説](https://www.sciencedaily.com/releases/2007/02/070222155713.htm)
- Mitri, Floreano & Keller (2009, "The evolution of information suppression in communicating robots with conflicting interests", PNAS 106(37):15786–15790, DOI 10.1073/pnas.0903152106):100 グループ×10 台。餌を巡って競合するロボットでは、餌の位置を漏らす光の発信を抑える方向に進化したが、情報は完全には消えなかった(情報量が減るにつれて抑制への淘汰圧も弱まるため)。結果として、情報量が低く通信行動のばらつきが大きい mutation–selection 平衡に落ち着いた。【書誌確認・要旨レベル】 — [PMC2747196](https://pmc.ncbi.nlm.nih.gov/articles/PMC2747196)
- Waibel, Keller & Floreano (2009, "Genetic Team Composition and Level of Selection in the Evolution of Cooperation", IEEE Trans. Evolutionary Computation 13(3):648–660):従来研究の多くは「同一制御則のチーム(genetically homogeneous)+チームレベル淘汰」を使っているが、同論文は チーム構成(homogeneous/heterogeneous)×淘汰レベル(individual/team)の4組合せを模擬採餌タスクで比較し、**最適な組合せはタスクが要求する協力の量に依存**することを示して、3種類の協力タスクを区別した設計指針を提案した。後続文献は、heterogeneous チームは homogeneous に比べ利他的行動の創発が低いという結果として引用している。【書誌確認・要旨レベル】 — [EPFL Infoscience record](https://infoscience.epfl.ch/record/111745); [DBLP](https://dblp.org/rec/journals/tec/WaibelKF09)
- Noble (1999):前掲。signaling は双方の利益になる場合にのみ進化する。 — [Univ. Southampton ePrints](https://eprints.soton.ac.uk/265232)

**2-4. 空間構造・ネットワーク構造**
- Zollman (2005, "Talking to Neighbors: The Evolution of Regional Meaning", Philosophy of Science 72(1):69–85, DOI 10.1086/428390):格子上で「最も成績の良い隣人を模倣する」エージェントに Lewis sender–receiver game をさせると、各エージェントは必ず signaling system 戦略を採用するが、格子全体が同一の戦略になるとは限らず **地域ごとの signaling system(方言)** に収束する。これは replicator dynamics の下で集団全体が同一戦略に収束する大集団モデルと対照的。【書誌確認・内容は二次】 — [Cambridge Core](https://www.cambridge.org/core/journals/philosophy-of-science/article/talking-to-neighbors-the-evolution-of-regional-meaning/313C22052DE4CE50E8AA55B3FE3FAF01); [レビュー記事 (O. Bochman blog)](https://orenbochman.github.io/blog/reviews/2005/zolman-talking-to-neighbours)
- 動的ネットワーク上で Lewis sender–receiver game を行うと、構造のない集団では見られない signaling system(グループと signal の多様性)が創発する。 — [arXiv:2210.17309](https://arxiv.org/pdf/2210.17309)
- Reggia, Schulz, Wilkinson & Uriagereka (2001, "Conditions Enabling the Evolution of Inter-Agent Signaling in an Artificial World", Artificial Life 7(1):3–32, DOI 10.1162/106454601300328007):餌探索と捕食者回避をする人工世界で、**エージェント密度にしきい値があり、それを超えると signaling が広がる**。餌場の密度と1か所あたりの餌量が food signaling に影響する。【書誌確認・要旨レベル】 — [langev PDF](https://langev.com/pdf/reggia01conditionsEnabling.pdf); [UMIACS record](https://umiacs.umd.edu/node/16536)
- Czárán & Hoekstra (2009):確率的 cellular automaton 上では、細菌の限られた移動性が自動的に kin selection の機構を与える。【二次】 — [PMC2722019](https://pmc.ncbi.nlm.nih.gov/articles/PMC2722019)

**2-5. 集団サイズ・mutation rate・評価ノイズ・報告されている規模**
- ロボット進化系の典型規模:100 コロニー(グループ)×10 個体、500 世代(Floreano et al. 2007; Mitri et al. 2009)。 — [ScienceDaily](https://www.sciencedaily.com/releases/2007/02/070222155713.htm); [PMC2747196](https://pmc.ncbi.nlm.nih.gov/articles/PMC2747196)
- 有限状態機械系:少なくとも 5000 breeding cycles(MacLennan & Burghardt)。 — [Semantic Scholar](https://www.semanticscholar.org/paper/Synthetic-Ethology-and-the-Evolution-of-Cooperative-MacLennan-Burghardt/a691b9a05d56e4bbfe3ccf0b4c89c5ccf4cdb2b8)
- 再現性:ニューラルネット系では結果を 10 replication の平均で報告し、成功が 7/10 にとどまる条件もある(Mirolli & Parisi)。 — [Mirolli & Parisi 2008 (著者PDF)](https://marcomirolli.wordpress.com/wp-content/uploads/2023/07/mirolliparisi2008howproducerbiases-1.pdf)
- 小さな Lewis game の失敗率:学習モデルで N=3 約 9.6%、N=4 約 21.9%、N=8 約 59.4%(Barrett 2006)、replicator dynamics の N=3 で約 4.7%(二次)。 — [eScholarship record](https://escholarship.org/uc/item/5xr0b0vp); [Skyrms, Signals ch.5 (講義用コピー)](<https://joelvelasco.net/teaching/5330(fall2015)/Skyrms_signals_ch5.pdf>)
- 有限集団:mutation なしの小集団では様々な absorbing state に吸収されうる一方、mutation を加えた Moran process は partial pooling を避けやすい(Huttegger et al. 2010)。有限集団の Moran process では efficient な言語だけが selection に守られる(Pawlowitsch 2007)。 — [著者版PDF (UCI)](https://sites.socsci.uci.edu/~shuttegg/bio/Huttegger&al2009.pdf); [Scilit record](https://scilit.com/publications/39bfea751ba55e9aceeface025adbf9a)

### Inferences
- **推奨の基本形(本調査からの推論)**:genome = [sender 表:N 個の整数(state→signal)] + [receiver 表:M 個の整数(signal→act)]。1 個体が両方を持ち、(a) ランダムな相手と sender/receiver の両役割で対戦し成功を **双方に加点**(Oliphant の条件1)、または (b) 同一 genome のクローン同士のチームで評価(Floreano/Waibel の homogeneous+team selection)にする。どちらも「受信者だけが得をする」構造を避けられる。
- (a) は「集団で1つの慣習(convention)に合意していく」過程が見え、(b) は最適化としては易しいが「集団内の合意形成」という面白さが薄れる。レポートの主題が「信号が規則的になる過程」なら (a) を主、(b) を対照に置くとよい。
- 決定論的な表にすれば、各ペアについて全 state を総当たりで評価でき、評価ノイズをゼロにできる(サンプリング回数というパラメータが不要になる)。確率的行列や NN にするとエピソード数に応じたノイズが入り、小集団では drift と区別しにくくなる。
- 以前の課題の「16 個体×8 世代」は通信創発には小さすぎる可能性が高い。N=2 では sender 表 4 通り×receiver 表 4 通り=16 通りしかなく初期集団に解が含まれてしまい「創発」に見えない。N=3(27×27=729 通り、signaling system は 6 通り)や N=4(256×256=65,536 通り、24 通り)なら、数十〜数百個体・数百世代で遷移が見える規模になる(組合せ数は単純計算、必要世代数は未検証の見積り)。
- Floreano らの「確立した通信系がより効率的な系への移行を妨げる」と Zollman の「地域方言」は、GA では「早い者勝ちの慣習への lock-in」「空間構造を入れると複数の方言が共存」として現れると予想され、可視化の題材になる。
- 利害対立を入れる場合(餌の奪い合い等)は Mitri らのように情報抑制が進化しうるので、「協力タスクの効率が上がる」ことを見せたい本課題では、報酬を共有(チーム適応度)にしておくべき。

### Gaps
- Oliphant (1996) の GA パラメータ(集団サイズ、世代数、遺伝子表現、対戦回数)は全文未読のため未確認。
- Waibel et al. (2009) の具体的な数値(チーム数、世代数、mutation rate)と「3種のタスクそれぞれでどの組合せが最良か」の詳細は未確認。記憶では「協力不要のタスクでは heterogeneous+individual selection、利他的協力が必要なタスクでは homogeneous チームが有利」という指針だが、今回の検索では原文で裏付けられなかった【未確認】。
- Mirolli & Parisi (2005) の3条件のうち第2・第3の正確な内容(「docility」=文化的伝達を含むか等)は abstract 全文を取得できず部分的にしか確認できていない。集団サイズ・世代数も未確認。
- Cangelosi & Parisi (1998) の集団サイズ・世代数、MacLennan & Burghardt の集団サイズ・状態数は未確認。
- 「sender と receiver を別集団にした GA」と「1 genome」を同一タスクで直接比較した実験結果は見つけられなかった。
- 評価エピソード数(ノイズ)と mutation rate の感度を系統的に調べた signaling game の GA 研究は今回の検索では特定できなかった。

---

## 3. 「信号が規則的になる」ことの定量指標

### Takeaway
ランダム→規則的の遷移は、**(i) 通信成功率(期待 payoff)、(ii) 相互情報量 I(state; signal)、(iii) 条件付きエントロピー H(signal | state)** の3本を世代ごとにプロットすれば十分に示せる。補助として使用 signal 数・synonymy/homonymy の個数・個体間の表の一致度を出す。signal のエントロピー単独は「意味のある通信」の証拠にならない点に注意。

### Cited Findings
- **通信成功率/期待 payoff**:Nowak らの言語ゲームでは、言語を共有する2個体の payoff は F(L,L)=Σ_i Σ_j p_ij q_ji(p_ij:対象 i に signal j を使う確率、q_ji:signal j を対象 i と解釈する確率)で、最大値は min{m,n}。異なる言語間は両役割を合算した対称な F(L,L′)。 — [Nowak, Plotkin & Krakauer 1999 (UPenn PDF)](https://evolution.sas.upenn.edu/Papers/NowakPlotkinKrakJTB1999.pdf)
- 成功率のしきい値の実例:Barrett (2006) は最終 signal success rate が 0.8 未満の run を「失敗」と判定。Huttegger et al. (2010) は平均 payoff > 0.85 を perturbed signaling、0.60〜0.67 を partial pooling と分類。 — [eScholarship record](https://escholarship.org/uc/item/5xr0b0vp); [著者版PDF (UCI)](https://sites.socsci.uci.edu/~shuttegg/bio/Huttegger&al2009.pdf)
- **signal が運ぶ情報量(Skyrms)**:Skyrms (2010) は signal の informational content を「signal が確率をどう変えるか」、quantity of information を「どれだけ動かすか」と区別し、後者を Kullback–Leibler divergence で測る。signal m が state について運ぶ情報量は Σ_s P(s|m) log[P(s|m)/P(s)](signal で条件付けた分布と周辺分布の KL divergence)。 — [Godfrey-Smith による Mind 誌書評](https://petergodfreysmith.com/PGS%20Mind%20review%20of%20Skyrms%20Signals.pdf); [arXiv:2507.15706 "Compositional Understanding in Signaling Games"](https://arxiv.org/html/2507.15706v1)
- Skyrms の測度への批判:Calcott, Griffiths & Pocheville はこの測度が情報の「運搬」を捉えていないと論じ、Godfrey-Smith も「content は確率の変化だけの問題ではない」という反論がありうると指摘。 — [Calcott et al. (PhilArchive)](https://philarchive.org/archive/CALSTM-3); [Godfrey-Smith 書評](https://petergodfreysmith.com/PGS%20Mind%20review%20of%20Skyrms%20Signals.pdf)
- **message と行為の相互情報量(speaker consistency / instantaneous coordination)**:emergent communication 研究では、エージェントの行為 a と message m の相互情報量 Σ_a Σ_m P(a,m) log[P(a,m)/(P(a)P(m))] が speaker consistency として使われる(Jaques et al. の概念を Lowe et al. が定式化、とサーベイは整理)。 — [Emergent Language: A Survey and Taxonomy (arXiv:2409.02645)](https://arxiv.org/pdf/2409.02645)
- **指標の落とし穴**:Lowe, Foerster, Boureau, Pineau & Dauphin (2019, "On the Pitfalls of Measuring Emergent Communication", AAMAS 2019, arXiv:1903.05168) は指標を positive signaling(message が発信者の観測・行為と関係しているか)と positive listening(message が受信者の行動を変えているか)に分け、**message の entropy はどちらも測らない**こと、通信しているように見えても message が相手にも環境にも影響していない場合があることを示し、positive listening を直接測る causal influence of communication (CIC) を提案した。【書誌確認・要旨レベル】 — [arXiv:1903.05168](https://arxiv.org/abs/1903.05168)
- context independence と speaker consistency の違い:前者は「1つの symbol が1つの概念を表す」ことを重視し、後者は入力ごとに(互いにほぼ重ならない)symbol の集合を使っていても高くなる(=synonymy を許容する)。 — [arXiv:1903.05168 (ar5iv)](https://ar5iv.labs.arxiv.org/html/1903.05168)
- **synonymy / homonymy の計数**:準最適状態は「2つ以上の signal が同じ event に使われる(synonymy)」「2つ以上の event が同じ signal に結びつく(homonymy)」として特徴づけられる(Pawlowitsch 2008)。Lipowska & Lipowski (2022, "Stability and Evolution of Synonyms and Homonyms in Signaling Game", Entropy 24(2):194) は signaling game における synonym と homonym の時間発展を追い、それが淘汰(選択)機構の実装に依存し、ある領域では synonym が非常に安定で homonym が比較的速く減ることを報告。 — [IDEAS/RePEc (Pawlowitsch 2008)](https://ideas.repec.org/a/eee/gamebe/v63y2008i1p203-226.html); [arXiv:2201.11680](https://arxiv.org/abs/2201.11680); [MDPI Entropy](https://mdpi.com/1099-4300/24/2/194)
- **通信路を塞いだ対照との比較**:MacLennan & Burghardt は通信を許可した条件と抑止した条件の平均 fitness の上昇速度を比較。Bernard et al. (2023) も signal が receiver に届かないよう遮断した対照と比較している。 — [Semantic Scholar](https://www.semanticscholar.org/paper/Synthetic-Ethology-and-the-Evolution-of-Cooperative-MacLennan-Burghardt/a691b9a05d56e4bbfe3ccf0b4c89c5ccf4cdb2b8); [PMC10079217](https://pmc.ncbi.nlm.nih.gov/articles/PMC10079217)
- 進化した pheromone 通信のパターンを Shannon entropy で分析した例がある。 — [IGI Global chapter "Pheromone-style Communication for Swarm Intelligence"](https://www.igi-global.com/chapter/pheromone-style-communication-swarm-intelligence/46211/)

### Inferences
以下は上記の出典と標準的な情報理論の定義に基づく、実装向けの整理(式そのものは教科書的定義であり特定論文の引用ではない)。集団全体の sender 表を集計して p(m|s)=「state s のとき signal m を出す個体の割合」、p(s)=state の出現確率とする。
- **通信成功率** π = Σ_s p(s) Σ_m p(m|s) q(s|m)(q は receiver 側の集計)。ランダムな決定論的表どうしの期待値は 1/N、signaling system で 1。N=3 の partial pooling では 2/3。
- **相互情報量** I(S;M) = Σ_s Σ_m p(s) p(m|s) log2[ p(m|s) / p(m) ]、p(m)=Σ_s p(s)p(m|s)。Skyrms の signal ごとの KL 情報量を p(m) で平均したものに等しい。ランダム初期集団では ≈0、signaling system では log2 N(N=3 で 1.585 bit、N=4 で 2 bit)。N=3 の partial pooling(2 state が同じ signal)では H(1/3,2/3)=0.918 bit で頭打ち。
- **条件付きエントロピー** H(M|S) = −Σ_s p(s) Σ_m p(m|s) log2 p(m|s)。「同じ状況で出す signal のばらつき」=不規則さそのもの。集団レベルで計算すると、個体間の不一致(方言)も含めて測れる。0 に近づく=「信号が規則的になった」。逆向きの H(S|M) は homonymy(聞き手側の曖昧さ)を測る。
- **signal entropy** H(M) は「使い分けの多様さ」しか示さず、ランダムな発信でも最大になるので単独では使わない(Lowe らの指摘と整合)。I(S;M)=H(M)−H(M|S) の分解として併記するのがよい。
- **使用 signal 数**(p(m)>閾値の m の数)、**synonymy 数**(同じ state に対して閾値以上の割合で使われる signal が2つ以上ある state の数)、**homonymy 数**(2つ以上の state の最頻 signal になっている signal の数)。
- **集団の収束度**:個体ペア間の sender 表の Hamming 距離の平均(0=完全に同じ慣習)、または最頻の表を共有する個体の割合。空間版では隣接個体間の一致率を色分け表示すると Zollman の「地域方言」が見える。
- **因果的な確認**:進化後の集団で signal をシャッフル/遮断して成功率が 1/N に落ちることを示せば、「signal が実際に使われている(positive listening)」ことの簡便な証拠になる(MacLennan & Burghardt、Bernard らの対照条件の考え方)。

### Gaps
- MacLennan & Burghardt が signal と状況の共起行列(denotation matrix)のエントロピーを指標に使ったという記憶があるが、今回の検索では確認できなかった【未確認】。
- 「個体間の表の距離」を収束指標として使った Lewis game の GA 研究の具体的な出典は特定できなかった(上記は一般的な実装上の提案)。
- Lowe et al. の CIC、context independence の正確な式は取得できなかった。
- Oliphant & Batali (1997, "Learning and the Emergence of Coordinated Communication", CRL Newsletter 11(1), UCSD) は communicative accuracy と obverter 学習の出典として知られるが、send/receive 関数と accuracy の式は確認できなかった(存在と概要のみ [CRL Newsletter](https://crl.ucsd.edu/newsletter/11-1) で確認)。

---

## 4. 単純なタスクに写像できる生物のシグナリング系

### Takeaway
Lewis game にそのまま写像できるのは **ベルベットモンキーの警戒声(捕食者の種類→逃げ方)** と **food call(餌の有無・種類→接近/回避)** で、ミツバチの waggle dance は「方向を state とする Lewis game(近い方向に部分点)」として単純化できる。ホタルの同期・quorum sensing・アリの pheromone は「恣意的な符号の創発」というより同期・密度検知・stigmergy のダイナミクスであり、GA で進化させる対象はパラメータ(しきい値・放出率)になる。

### Cited Findings

**4-1. ベルベットモンキーの alarm call**
- Seyfarth, Cheney & Marler (1980, "Monkey responses to three different alarm calls: evidence of predator classification and semantic communication", Science 210(4471):801–803):playback 実験で、ベルベットモンキーは alarm call の種類に応じて捕食者本体に対するのと同じ反応を示した。leopard alarm では木に駆け上がり、eagle alarm では上を見上げ、snake alarm では下を見る。成体は主に leopard・martial eagle・python に対して鳴き、幼体は(様々な哺乳類・鳥・蛇状の物体に)過剰般化し、年齢と経験で分類が改善する。【書誌確認・要旨レベル】 — [PubMed 7433999](https://pubmed.ncbi.nlm.nih.gov/7433999/)
- 留意点:当初の「semantic」解釈は Price (2013)、Price et al. (2015)、Seyfarth & Cheney (2017) により後に撤回・修正されたと整理するレビューがある(1980年論文は2020年末までに約1,500回被引用)。音響的には捕食者タイプ間で区別可能だが、動機状態の共有を反映している可能性も指摘される。 — [PMC8345011](https://pmc.ncbi.nlm.nih.gov/articles/PMC8345011); [Psychonomic Bulletin & Review (Springer)](https://link.springer.com/10.3758/s13423-016-1076-8)
- 理論・シミュレーション研究:Donaldson, Lachmann & Bergstrom (2007, "The evolution of functionally referential meaning in a structured world", J. Theor. Biol. 246(2):225–233) は alarm call を題材に、状況間の類似度に構造がある世界(「惜しい行為」と「致命的な行為」を区別)でのゲーム理論モデルを提示し、motivational な通信と referential な通信のどちらが進化するかを予測。Reggia et al. (2001) は捕食者回避と餌探索の人工世界で alarm signal と food signal の進化条件を調べた。 — [Donaldson et al. 2007 (SFI PDF)](https://sites.santafe.edu/~lachmann/publications/2007_Donaldson_The%20evolution%20of%20functionally%20referential%20meaning%20in%20a%20structured%20world.pdf); [Reggia et al. 2001 (langev PDF)](https://langev.com/pdf/reggia01conditionsEnabling.pdf)

**4-2. ミツバチの waggle dance**
- Riley, Greggers, Smith, Reynolds & Menzel (2005, "The flight paths of honeybees recruited by the waggle dance", Nature 435:205–207, DOI 10.1038/nature03526):harmonic radar で dance を見た後に巣を出た recruit を追跡。大半は餌場の近傍までまっすぐ飛び、そこで探索飛行に長い時間を費やした(=dance は方向と距離の情報を伝えるが、最後は局所探索)。風による偏流も補正する。【書誌確認・要旨レベル】 — [Nature](https://www.nature.com/articles/nature03526); [Rothamsted Repository](https://repository.rothamsted.ac.uk/item/896y6/the-flight-paths-of-honeybees-recruited-by-the-waggle-dance)
- 誰が得をするか(コロニー):Schürch & Grüter (2014, PLoS ONE "Dancing Bees Improve Colony Foraging Success as Long-Term Benefits Outweigh Short-Term Costs") の agent-based モデルでは、空間情報はほぼすべての生態条件で有益。Dornhaus et al. (2006) は、recruitment は資源がパッチ状・変動的・見つけにくいときに最も有利で、効果はコロニーサイズに依存すると報告。一方 2019 年の研究は、厳しい条件下では dance 情報を待つことがコロニーの採餌成功を下げると報告。【二次含む】 — [PMC4139316](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4139316/); [arXiv:2608.25779 による整理](https://arxiv.org/pdf/2608.25779); [PMC6374110](https://pmc.ncbi.nlm.nih.gov/articles/PMC6374110)
- 模擬進化研究:上記の費用便益モデルは「進化も生涯内学習も表現していない」が、Bernard et al. (2023) は displaced communication を進化過程として扱った(前掲)。2026年の arXiv preprint "The rise and evolution of a referential code in populations of bee-like agents" も bee 型エージェント集団での referential code の創発を扱う。【preprint は題名とURLのみ確認】 — [arXiv:2608.25779](https://arxiv.org/pdf/2608.25779); [PMC10079217](https://pmc.ncbi.nlm.nih.gov/articles/PMC10079217)
- 教育用モデル:NetLogo "BeeSmart Hive Finding" は巣場所選びの swarm intelligence を示す状態機械モデルで、scout は質の高い候補地ほど長く dance し、dance のパターンが方向・距離・質を示す。piping を聞いた蜂は自分も piping し、全員が piping すると群れが飛び立つ(進化は含まない)。 — [NetLogo: BeeSmart Hive Finding](https://ccl.northwestern.edu/netlogo/models/BeeSmartHiveFinding)

**4-3. アリの pheromone trail と recruitment**
- Deneubourg, Aron, Goss & Pasteels (1990, "The self-organizing exploratory pattern of the Argentine ant", J. Insect Behav. 3:159–168):化学的に未標識の領域をランダムに探索し始めた働きアリの前線が進むにつれ他の探索者が recruit され、前線から巣へ trail が伸びる。この集団パターンは個体の単純な trail-laying / trail-following 行動から生成できる(self-organization)。【書誌確認・要旨レベル】 — [DOI 10.1007/BF01417909](https://www.doi.org/10.1007/BF01417909)
- 教育用モデル:NetLogo "Ants" は、餌を巣に運ぶアリが chemical を落とし、他のアリがそれを辿る。近い餌を取り尽くすとその trail は自然に消える(進化は含まない)。 — [NetLogo: Ants](https://ccl.northwestern.edu/netlogo/models/Ants)
- 模擬進化研究:(a) Letendre (2010, UNM 修士論文 "Simulating the evolution of recruitment behavior in foraging ants"):帰巣のたびに pheromone を置くモデルと餌密度に応じて選択的に置くモデルを比較し、後者が野外データによく合う。(b) spiking neural network で制御される swarm を進化させた研究では、pheromone の放出に fitness 上のコストを課すことで、有用な情報にだけ pheromone を使う方向への淘汰圧が生じる。(c) GA による競争的共進化で2種類の pheromone 通信パターンが創発し、Shannon entropy で分析した研究。 — [UNM Digital Repository](https://digitalrepository.unm.edu/cs_etds/57); [arXiv:2212.08484](https://arxiv.org/pdf/2212.08484); [IGI Global chapter](https://www.igi-global.com/chapter/pheromone-style-communication-swarm-intelligence/46211/)

**4-4. ホタルの発光同期と発光パターンによる配偶者認識**
- Buck & Buck (1968, "Mechanism of rhythmic synchronous flashing of fireflies", Science 159(3821):1319–1327, DOI 10.1126/science.159.3821.1319):タイで木に集まる *Pteroptyx malaccae* のオスは一定のリズムで同期発光する。周期は眼から発光器への最速応答より短いので、同期は隣の発光への逐次反応ではなく、前の周期を基準にした神経系のペースメーカーの調整による。【書誌確認・要旨レベル】 — [Scilit record](https://scilit.net/publications/8d99dce814258fda8403860b93d33e79)
- Mirollo & Strogatz (1990, "Synchronization of Pulse-Coupled Biological Oscillators", SIAM J. Appl. Math. 50(6):1645–1662, DOI 10.1137/0150098):Peskin の心臓ペースメーカーモデルに着想を得て、全結合した同一の pulse-coupled oscillator は(測度ゼロの初期条件を除き)完全に同期することを証明。相互作用は「他個体の発光を見て自分のリズムをずらす」ときだけ生じる。【書誌確認・要旨レベル】 — [Scilit record](https://www.scilit.net/publications/c939d8180447b5c6afdedc7afd76aade); [AMS Feature Column](https://www.ams.org/publicoutreach/feature-column/fc-2018-08)
- 同期の機能:メスが同期して発光するオスを配偶者として選ぶ、という Lloyd 型のモデルが議論されている。 — [American Naturalist "Toward a Functional Interpretation of Synchronous Flashing by Fireflies"](https://www.journals.uchicago.edu/doi/10.1086/283291)
- 欺瞞の例:Lloyd (1965, "Aggressive Mimicry in Photuris: Firefly Femmes Fatales", Science 149:653–654)。*Photuris* のメスは他種のオスの求愛発光に対し、その種のメスの応答を模倣しておびき寄せる。 — [Time 誌記事](https://content.time.com/time/subscriber/article/0,33009,912898,00.html)
- 模擬進化研究:Nguyen, Huang & Peleg の "Firefly-inspired vocabulary generator for communication in multi-agent systems" は、互いの類似度・エネルギーコスト・捕食リスクを最小化する進化過程で、識別可能なホタル風発光系列を生成する。規則性を課していないのに最適系列に周期性が創発する。また、firefly synchronization task を解く cellular automata を局所的な共進化(cellular programming)で進化させた研究がある。 — [bioRxiv 2022.05.19.492736](https://www.biorxiv.org/content/10.1101/2022.05.19.492736.full.pdf); [Springer chapter 10.1007/3-540-36553-2_1](https://link.springer.com/chapter/10.1007/3-540-36553-2_1)
- 教育用モデル:NetLogo "Fireflies" は、知覚した発光で自分の時計をリセットし近傍と同期していく様子を示す(参考文献は Buck 1988、Carlson & Copeland 1985。進化は含まない)。 — [NetLogo: Fireflies](https://ccl.northwestern.edu/netlogo/models/Fireflies)

**4-5. 細菌の quorum sensing**
- Miller & Bassler (2001, "Quorum Sensing in Bacteria", Annu. Rev. Microbiol. 55:165–199, DOI 10.1146/annurev.micro.55.1.165):quorum sensing 細菌は autoinducer と呼ばれる化学シグナル分子を産生・放出し、その濃度は細胞密度の関数として上昇する。グラム陽性・陰性菌ともこの回路で多様な生理活動を制御する。【書誌確認・要旨レベル】 — [Annual Reviews](https://www.annualreviews.org/doi/abs/10.1146/annurev.micro.55.1.165)
- 模擬進化研究:Czárán & Hoekstra (2009, "Microbial Communication, Cooperation and Cheating: Quorum Sensing Drives the Evolution of Cooperation in Bacteria", PLoS ONE, DOI 10.1371/journal.pone.0006655) は確率的 cellular automaton で、非協力・非通信の株に mutation を許すと協力とそれに伴う通信系の両方が進化・拡散・持続しうることを示した。QS 遺伝子は協力の侵入を助け、逆も成り立つ(共進化的な相乗効果)。ただし協力集団は、貢献せず利益だけ得る cheater に搾取されうる。【書誌確認・要旨レベル】 — [PMC2722019](https://pmc.ncbi.nlm.nih.gov/articles/PMC2722019)
- Beckmann & McKinley (2009, "Evolving quorum sensing in digital organisms", GECCO 2009):Avida の digital organism 集団で quorum sensing 行動が進化することを実証。【書誌は索引サイトで確認】 — [Sciweavers record](https://sciweavers.org/node/69751); [後続研究 (PMC4138831)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4138831)

**4-6. 鳥・霊長類の food call**
- Evans & Evans (1999, "Chicken food calls are functionally referential", Animal Behaviour 58(2):307–319):録音した food call を隔離した雌鶏に再生すると、下方を注視する採餌反応が food call に特異的に生じ、対照(地上捕食者 alarm call、contact call)では生じなかった。food call は同種個体に餌の存在についての情報を与える。非霊長類での最初の実証とされる。【書誌確認・要旨レベル】 — [Macquarie Univ. record](https://researchers.mq.edu.au/en/publications/chicken-food-calls-are-functionally-referential/)
- food call は聴衆(audience)の性質・構成に左右される(Marler et al. 1986; Evans & Marler 1994 など)とレビューは整理している。【二次】 — [Clay et al. 2012 review (Animal Behaviour)](https://www.emory.edu/LIVING_LINKS/publications/articles/Clay_etal_2012.pdf)
- 模擬進化研究:Cangelosi & Parisi (1998) の食用/毒キノコ signal、Reggia et al. (2001) の food signaling(餌場密度と餌量が影響)、Mitri et al. (2009) の餌位置を漏らす光 signal と情報抑制(いずれも前掲)。 — [Univ. Manchester record](https://research.manchester.ac.uk/en/publications/the-emergence-of-a-language-in-an-evolving-population-of-neural-n/); [langev PDF](https://langev.com/pdf/reggia01conditionsEnabling.pdf); [PMC2747196](https://pmc.ncbi.nlm.nih.gov/articles/PMC2747196)

### Inferences
各系の「signal/運ばれる情報/受益者/タスクへの写像」の整理(受益者と写像は上記出典からの推論を含む)。

| 生物系 | signal | 運ばれる情報 | 主な受益者 | 単純タスクへの写像 | 模擬進化研究 |
|---|---|---|---|---|---|
| ベルベットモンキー alarm call | 3種の音声 | 捕食者の種類(→適切な逃げ方) | 受信者(群れ・血縁)。発信者の利益は血縁/互恵経由と考えられる | N-state Lewis game(捕食者 N 種→signal→逃避行動 N 種) | あり(Reggia 2001、理論は Donaldson 2007) |
| food call(鶏・霊長類) | 音声 | 餌の存在(・質) | 受信者。競合があると発信者に不利益 | 2〜N-state Lewis game(食用/毒→接近/回避) | あり(Cangelosi & Parisi 1998、Reggia 2001、Mitri 2009) |
| ミツバチ waggle dance | ダンスの向き・長さ | 餌場の方向・距離(・質) | コロニー(血縁個体の集団) | 方向 K 分割を state とする Lewis game+近い方向に部分点 | あり(Bernard 2023、2026 preprint) |
| アリ pheromone trail | 地面の化学物質 | 餌への経路 | コロニー | stigmergy:放出条件・追従確率を進化 | あり(Letendre 2010、arXiv:2212.08484) |
| ホタル同期/発光パターン | 光パルスの時刻・パターン | 位相/種・性の同一性 | 発信オスと受信メス(欺瞞もあり) | 同期:結合パラメータの進化。種認識:時系列パターンの Lewis game | 部分的(vocabulary generator、同期 CA の進化) |
| quorum sensing | autoinducer 濃度 | 細胞密度 | 集団(公共財)。cheater 問題あり | 放出率+応答しきい値の2遺伝子、密度依存の協力 | あり(Czárán & Hoekstra 2009、Beckmann & McKinley 2009) |

- 「警戒声」スキンの利点は、state(捕食者)・signal(鳴き声=色や記号)・act(逃げ方)の3層が直感的で、Lewis game の定義と1対1に対応すること。1980年論文の「semantic」解釈には後の修正があるので、レポートでは「functionally referential な信号の古典例として着想を得た」程度の表現が安全。
- waggle dance 型は「近い方向なら部分点」という構造化された payoff(Donaldson らの structured world に相当)を入れると、partial pooling 的な「大まかな方向だけ伝える符号」が中間段階として現れる可能性があり、段階的な改善が見やすいと予想される(未検証)。
- ホタルの同期は固定ルール(Mirollo–Strogatz)だけで創発するので、GA の役割が薄くなる。「GA による通信の創発」という課題の趣旨には quorum sensing・同期より Lewis 型(alarm/food/dance)が合う。

### Gaps
- von Frisch の原典(*The Dance Language and Orientation of Bees* など)は今回検索できず書誌未確認【未確認】。waggle dance の符号(角度=太陽方位に対する方向、持続時間=距離)の一次出典は別途確認が必要。
- Hölldobler & Wilson (1990) *The Ants* は他論文の参考文献欄での言及のみ確認(内容未確認)。Collins & Jefferson の "AntFarm" は検索でヒットせず【未確認】。
- Marler, Dufty & Pickert (1986) の原論文、Lloyd (1975, Science 187:452–453) の題名は直接確認できなかった。American Naturalist の同期発光論文(DOI 10.1086/283291)の著者名も未確認。
- ベルベットモンキーの alarm call の「受益者(血縁選択か互恵か)」を直接論じた一次出典は今回取得していない。
- 「ホタルの同期そのものを、配偶者認識を fitness として GA でゼロから進化させた研究」は見つからなかった(検索要約でも該当なしとされた)。
- arXiv:2608.25779(2026)の著者・手法の詳細、PMC6374110(2019)の著者名は未確認。

---

## 5. 既存のデモ・教育用実装(NetLogo / Web / GitHub)

### Takeaway
ブラウザで動く既存デモとしては **NetLogo Models Library の "Signaling Game"(Wilensky 2016、NetLogo Web で実行可)** が最も近いが、これは Lewis/Skyrms 型ゲームのモデルであって GA による進化ではない。Python では **Evoke**(Skyrms 2010 の図を再現できるライブラリ)がある。**素の JavaScript / p5.js / Observable で「GA による signaling の創発」を示す既製デモは今回の検索では見つからなかった**(=学生の課題には新規性の余地がある)。

### Cited Findings
- **NetLogo Models Library "Signaling Game"**(Sample Models > Philosophy):プレイヤーが異なる signal を使って世界の現在の state を伝えようとするモデル。David Lewis の *Convention* の signaling game に基づく。検索要約の一つは「Skyrms の非常に単純な版(2 state・2 signal)に従う」と述べ、別の要約は「最大 8 state・8 signal まで試せる」と述べている(両者の関係は Info タブ未読のため要確認)。エージェントは最初 **ランダムな signal** で state を表す。NetLogo 本体に同梱され NetLogo Web でも実行可能。Copyright 2016 Uri Wilensky、CC BY-NC-SA 3.0、Ryan Muldoon への謝辞あり。引用形式は "Wilensky, U. (2016). NetLogo Signaling Game model"。NetLogo 6.0.1(2017)と 7.0.0(2025)で更新されている。 — [NetLogo: Signaling Game](https://ccl.northwestern.edu/netlogo/models/SignalingGame); [NetLogo 7.0.0 release notes](https://docs.netlogo.org/7.0.0/versions.html)
- **Modeling Commons "multi-agent signaling game"(Fabrizio Cariani, model ID 5672)**:標準の signaling game モデルの多エージェント一般化。2体以上のエージェントが同じ patch にいると、1体が sender、もう1体が receiver となってゲームが起こる。state は世界の特徴ではなくエージェントの「内部」属性。NUM-STATES と NUM-SIGNALS のパラメータを標準モデルと共有。NetLogo 6.0.3 製。 — [Modeling Commons 5672](https://modelingcommons.org/browse/one_model/5672)
- **J. McKenzie Alexander の NetLogo ページ**:reinforcement learning にある種の forgetting を組み合わせると効率的で最小限の signalling system がしばしば得られる、という Skyrms–Alexander–Zabell 設定のモデルを公開。【ページ内容は検索要約のみ】 — [jmckalex.org/NetLogo](https://jmckalex.org/NetLogo/sar/index.php)
- **Evoke(Python)**:Mann & Martínez, "Evoke: A Python package for evolutionary signalling games", Journal of Open Source Software 9(103):6703(2024-11-20, DOI 10.21105/joss.06703)。signalling game を作成し、様々なゲーム種別・進化/学習ダイナミクスで戦略の進化をシミュレートできる。Skyrms (2010) や Godfrey-Smith & Martínez (2013) の図を再現・カスタマイズする例を同梱(例:`evoke.examples.skyrms2010signals` の `Skyrms2010_1_1`)。`pip install evoke_signals`、Google Colab のチュートリアルあり、GPL-3.0。 — [JOSS](https://joss.theoj.org/papers/10.21105/joss.06703); [GitHub: signalling-games-org/evoke](https://github.com/signalling-games-org/evoke); [Read the Docs](https://evoke.readthedocs.io/en/latest/); [PyPI](https://pypi.org/project/evoke-signals/)
- **nathimel/rdsg(Python)**:sim-max game の研究用コード。適応ダイナミクスとして replicator dynamic と reinforcement learning を切り替えられる(論文の実験再現用で、対話的デモではない)。 — [GitHub: nathimel/rdsg](https://github.com/nathimel/rdsg)
- **phierhager/game_vis**:sender–receiver signaling のダイナミクスを静的な図と対話的ページ(`docs/signaling.html`:4次元の signaling flow を sender/receiver の正方形などの連動ビューで表示)で可視化するリポジトリ。【github.io でのホスティング有無は未確認】 — [GitHub: phierhager/game_vis](https://github.com/phierhager/game_vis)
- **btgaskin/self-assembling-games**:Barrett & Skyrms の self-assembling games を reinforcement learning と進化ダイナミクスで実装したコマンドラインツール(Skyrms 2009 の複数 sender/receiver モデルを含む)。 — [GitHub: btgaskin/self-assembling-games](https://github.com/btgaskin/self-assembling-games)
- **教科書・講義資料**:*The Oxford Handbook of Approaches to Language Evolution* の communication game の章は Python のコード例を使う。ワシントン大学の講義スライドは "Does Signaling Always Evolve?" を論点として扱う。Cambridge Elements "Games in the Philosophy of Biology" は Lewis の common-interest signaling game から議論を始める。 — [OUP Handbook chapter](https://academic.oup.com/edited-volume/60324/chapter/521017334); [UW lecture slides](https://faculty.washington.edu/conormw/Teaching/Files/Models/Models_Winter_2013/Lectures/9_Models_Lecture.pdf); [Cambridge Elements](https://www.cambridge.org/core/product/FCDD0C503BF03939372682AE5AFD6BA0)
- **生物系の教育モデル(進化なし)**:NetLogo "Fireflies"(発光同期)、"Ants"(pheromone trail)、"BeeSmart Hive Finding"(dance による巣場所選び、CC BY-NC-SA 3.0、Wilensky 2014)。 — [Fireflies](https://ccl.northwestern.edu/netlogo/models/Fireflies); [Ants](https://ccl.northwestern.edu/netlogo/models/Ants); [BeeSmart Hive Finding](https://ccl.northwestern.edu/netlogo/models/BeeSmartHiveFinding)
- 検索要約は「JavaScript 専用の GitHub プロジェクトや、Skyrms の replicator dynamics を直接ブラウザで実装した Observable / p5.js / github.io のデモは見つからなかった」と報告している(否定的結果)。 — [検索で最も近かった候補:phierhager/game_vis](https://github.com/phierhager/game_vis)

### Inferences
- 既存デモはいずれも (a) 学習(urn/reinforcement)または replicator dynamics、(b) NetLogo か Python であり、「単一 HTML+素の JavaScript+GA」で「協力タスクの効率向上と signal の規則化を同時に可視化する」ものは見当たらない。課題の位置づけとして「NetLogo Signaling Game(学習による慣習形成)の GA 版・タスク付き版」と説明できる。
- 実装の検算には Evoke(Skyrms 2010 の図の再現)と NetLogo Signaling Game(N を増やすと失敗が増える挙動)が参照実装として使える。
- NetLogo モデルのライセンスは CC BY-NC-SA 3.0 なので、コードを移植する場合は表示・非営利・継承の条件に注意(アイデアを参考に独自実装する分には問題になりにくい)。

### Gaps
- NetLogo "Signaling Game" の更新規則(urn 型 reinforcement か否か)、スライダー・プロットの詳細は Info タブを開けず未確認(ccl.northwestern.edu への fetch が遮断)。
- Complexity Explorer の該当コース、Observable ノートブック、p5.js スケッチは検索で見つからなかったが、検索回数の制約上、網羅的ではない(「存在しない」とは断定できない)。
- jmckalex.org のページ題名は "scientific-research-programmes" と表示されており、signalling モデルが同ページにあるかは要確認。
- Cambridge Elements "Games in the Philosophy of Biology" の著者名・刊行年は検索結果に表示されず未確認。
- GitHub 上の各リポジトリのスター数・保守状況・ライセンス(Evoke 以外)は未確認。

---

## 6. タスク設計の比較と推奨:(a) 明瞭な random→regular 遷移、(b) JavaScript で毎秒数千評価、(c) 見た目の分かりやすさ

### Takeaway
第一候補は **「警戒声」型の N-state Lewis game(N=3〜5、等確率、sender 表+receiver 表を1 genome、成功を双方に加点、mutation あり)**。評価が表引きだけなので極めて軽く、成功率・相互情報量・条件付きエントロピーが 1/N→1、0→log2 N、log2 N→0 と明瞭に動き、partial pooling という既知の失敗モード自体が「観察して説明できる現象」になる。第二候補はそれを「方向を伝える採餌(waggle dance 型)」の見た目に載せたもの、発展として格子空間(方言)・signal 数過剰(同義語)・利害対立(情報抑制)を足す。

### Cited Findings
- 2-state の Lewis game は学習・進化ともほぼ確実に signaling system へ至るが、N=3 で約 5〜10%、N=4 で約 22%、N=8 で約 59% の run が partial pooling に落ちる(replicator: 4.7%【二次】、urn learning: 0.096/0.219/0.594)。 — [Skyrms, Signals ch.5 (講義用コピー)](<https://joelvelasco.net/teaching/5330(fall2015)/Skyrms_signals_ch5.pdf>); [Barrett 2006 (eScholarship)](https://escholarship.org/uc/item/5xr0b0vp)
- state 確率の不均等は pooling を増やす。mutation・負の強化・忘却は pooling を減らす。 — [Barrett 2006 (eScholarship)](https://escholarship.org/uc/item/5xr0b0vp); [Hofbauer & Huttegger 2008 (KLI record)](https://kli.ac.at/en/publications/kli_publications/view/10136); [PhilPapers: Huttegger et al. 2010](https://philpapers.org/rec/HUTEDO-2)
- 送信と受信の両方が報われれば GA で Saussurean な通信が進化し、受信だけが報われると失敗する。空間構造(kin selection)は後者を救う。 — [Oliphant 1996 (PubMed)](https://pubmed.ncbi.nlm.nih.gov/8924637/)
- 遺伝的に似たコロニー+コロニーレベル淘汰で通信は容易に進化し、非血縁+個体淘汰では欺瞞が進化する。確立した通信系はより効率的な系への移行を制約する。 — [Floreano et al. 2007 (EPFL)](https://infoscience.epfl.ch/record/99661)
- 餌を奪い合う設定では情報抑制が進化し、低情報でばらつきの大きい mutation–selection 平衡になる。 — [Mitri et al. 2009 (PMC2747196)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2747196)
- ニューラルネット+連続チャネルでは、設計者の想定と異なる cue ベースの通信が先に進化し、効率的な符号は現れにくい。 — [Bernard et al. 2023 (PMC10079217)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10079217)
- 格子上の模倣ダイナミクスでは地域ごとに異なる signaling system が共存する。 — [Zollman 2005 (Cambridge Core)](https://www.cambridge.org/core/journals/philosophy-of-science/article/talking-to-neighbors-the-evolution-of-regional-meaning/313C22052DE4CE50E8AA55B3FE3FAF01)
- エージェント密度にはしきい値があり、それ以下では signaling が広がらない(空間採餌型)。 — [Reggia et al. 2001 (UMIACS)](https://umiacs.umd.edu/node/16536)
- 通信ありと通信遮断の対照比較は、通信の効果を示す標準的な手法。 — [MacLennan & Burghardt (Semantic Scholar)](https://www.semanticscholar.org/paper/Synthetic-Ethology-and-the-Evolution-of-Cooperative-MacLennan-Burghardt/a691b9a05d56e4bbfe3ccf0b4c89c5ccf4cdb2b8)
- 既存のブラウザ実行可能な参照実装は NetLogo "Signaling Game"(最大 8 state・8 signal、初期はランダムな signal)。 — [NetLogo: Signaling Game](https://ccl.northwestern.edu/netlogo/models/SignalingGame)

### Inferences
以下はすべて上記出典に基づく設計上の推論・見積りであり、実測ではない。

**候補の比較**

| 候補 | (a) 数百世代で明瞭な遷移 | (b) 計算コスト | (c) 視認性 | 既知の失敗モード |
|---|---|---|---|---|
| **A. 警戒声型 Lewis game**(捕食者 N 種→signal→逃避行動。genome=sender 表+receiver 表) | ◎ 理論的裏付けが最も厚い。N=3〜5 で成功率 1/N→1 | ◎ 1 評価=表引き N 回。集団 100・総当たり・N=4 で 1 世代あたり約 4×10^4 回の表引き(概算) | ○ state×signal のヒートマップ(行列が置換行列に「結晶化」する様子)+捕食者/鳴き声/逃げ方のアニメ | partial pooling(N≥3、payoff 2/3 や 3/4 で停滞)/不均等確率での pooling/signal 過剰時の同義語残存/最初の慣習への lock-in/受信者のみ加点だと不成立/mutation 0・極小集団での吸収 |
| **B. 方向伝達型採餌(waggle dance 型)**(餌の方向 K 種→signal→進む方向。近い方向に部分点) | ○ 部分点により段階的改善が出やすい見込み(未検証)。粗い符号で停滞する可能性 | ◎ A と同等(表引き+距離計算) | ◎ 巣・餌・矢印で直感的。成功率が「餌の回収量」として見える | A の失敗モードに加え、部分点が大きいと「大まかな方向だけ」の符号(partial pooling 相当)で満足してしまう |
| **C. 格子空間上の A(近傍とだけ対話・近傍に子を置く)** | ○ 局所的には速いが全体統一は遅い/起きない | ○ 近傍数×N | ◎ 方言の領域が色のパッチとして見える | 全体が1つの符号に統一されない(Zollman)。境界で成功率が下がる |
| **D. 食用/毒の food call 型グリッド採餌**(Cangelosi–Parisi 型) | △ 移動・知覚の進化と通信の進化が絡み、遅くノイズが大きい | △ 1 評価に数十〜数百ステップのシミュレーション | ◎ エージェントが動くので見栄えは良い | 個体間競合があると情報抑制・欺瞞(Mitri, Floreano)。密度しきい値(Reggia)。NN にすると解釈困難な cue(Bernard) |
| **E. quorum sensing 型**(放出率+しきい値の実数遺伝子) | △ 「符号の規則化」ではなくパラメータの収束 | ◎ | ○ 濃度場の色表示 | cheater の侵入(Czárán & Hoekstra)。「意味」の創発としては弱い |
| **F. ホタル同期型** | × GA なしでも同期が創発するため GA の寄与が見えにくい | ◎ | ◎ | 課題の趣旨(GA による信号の規則化)とずれる |
| **G. アリ pheromone 型** | △ stigmergy のパラメータ進化 | △ 場の拡散・蒸発の計算が必要 | ◎ | 恣意的符号の創発ではない。評価が重くノイズ大 |

**推奨構成(A を核に B の見た目)**
- genome:sender 表(長さ N、各要素 0..M−1)+receiver 表(長さ M、各要素 0..N−1)。まず M=N=3 で動作確認し、N=4〜5 で本実験。整数配列なので以前の課題の GA(選択・交叉・突然変異)をほぼそのまま流用できる。
- 評価:各個体をランダムな K 人(または全員)と組ませ、sender/receiver の両役割で全 state を総当たり。成功数を **双方の fitness に加算**。決定論的なので評価ノイズなし。
- 集団サイズと世代数:理論・シミュレーション文献の規模(100 グループ、数百〜数千世代)と、小集団・mutation なしでは任意の状態に吸収されるという知見から、**集団 50〜200、200〜500 世代、遺伝子あたり mutation rate 1〜5% 程度**を出発点にし、16 個体×8 世代との比較を「小さすぎる場合に何が起こるか」の実験として残すのが良い(数値は見積りで、要調整)。
- 必ず入れる対照:(1) 通信遮断(receiver に届く signal をランダム化)→成功率が 1/N に張り付くこと、(2) 受信者のみ加点→創発しない/不安定(Oliphant の条件2の再現)、(3) mutation rate 0 と高すぎる場合。
- プロット:成功率、I(S;M)、H(M|S)、使用 signal 数、個体間 Hamming 距離の平均。画面には「集団の p(m|s) ヒートマップ」を常時表示すると、ぼやけた一様な行列が置換行列に変わる瞬間が視覚的に分かる。
- 複数 seed で回し「何回中何回が partial pooling で止まったか」を数えると、Barrett/Huttegger らの失敗率(N=3 で 5〜10% 程度)と定性的に比較できる(GA は replicator dynamics とも urn learning とも同一ではないので、数値の一致は期待しない)。

**発展課題の候補(理論との対応)**
- state 確率を不均等にする → pooling の増加(Barrett、Huttegger ら)。
- M>N(signal 過剰)→ 同義語の中立的残存(Pawlowitsch)。M<N → 必然的な homonymy(情報のボトルネック)。
- 格子配置+近傍対戦 → 方言(Zollman)と kin selection(Oliphant、Ackley & Littman)。
- signal の聞き間違い確率 ε を導入 → error limit、2文字語の有利さ(Nowak & Krakauer)。
- 発信者にコスト/受信者のみ報酬/餌の奪い合い → 通信の崩壊・情報抑制(Oliphant、Mitri ら)、クローンチーム化で回復(Floreano、Waibel ら)。

### Gaps
- 「素の GA(世代交代型、交叉あり)で N-state Lewis game を解いたときの収束世代数・失敗率」を直接報告した文献値は今回取得できなかった(Oliphant 1996 の全文が未読)。上の集団サイズ・世代数・mutation rate は理論と関連研究の規模からの見積りであり、実装して確かめる必要がある。
- JavaScript での実行速度(毎秒の評価数)は未計測。表引き中心なので十分軽いと見込まれるが、ヒートマップや Canvas 描画の方が律速になる可能性がある。
- B(方向伝達+部分点)で中間的な符号が実際に段階的に現れるかは未検証の仮説。
- 交叉(crossover)が慣習の合意形成を助けるか妨げるか(異なる方言どうしの交叉は不整合な表を生みうる)について、直接の文献的根拠は今回見つけていない。
