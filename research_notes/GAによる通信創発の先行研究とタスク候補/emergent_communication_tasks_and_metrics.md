# 創発コミュニケーション(Emergent Communication, 2016–2026)文献の標準タスクと評価指標 — GA への移植を前提としたカタログ

**調査上の制約と検証ラベル(レポート執筆者向け・必読)**

- このセッションでは `arxiv.org` と `pettingzoo.farama.org` への WebFetch がネットワーク設定で拒否され、論文本文を直接取得できなかった。さらに Web 検索は全エージェント共有の上限(200回/ターン)に達し、本調査では計27クエリしか実行できなかった。
- そのため、一次情報は (a) Web 検索が返した要約とURL、(b) セッションの git プロキシ経由で shallow clone した公開 GitHub リポジトリ(公式実装・README・ソースコード)の2系統に限られる。
- 各 Cited Finding の末尾に **[検索確認]**(検索結果で確認)/ **[リポジトリ確認]**(公式コード・README を直接読んで確認)を付けた。どちらでも確認できなかった内容は Cited Findings に入れず、各節の **Gaps** に「[記憶ベース・未検証]」として分離した(調査者の事前知識であり、引用前に原典確認が必要)。
- 論文タイトル・著者名・技術用語は原語のまま。数式はプレーンテキスト表記。

---

## 1. 標準タスクは何で、それぞれ厳密にどう定義されているか(エージェント数・観測・通信路・行動・報酬)

### Takeaway
創発コミュニケーションの標準タスクは、(i) 1往復の Lewis signaling / referential game(送信者が対象を見て離散記号を送り、受信者が対象を当てる)、(ii) 部分観測の協調制御に通信路を足した MARL タスク(switch riddle、lever pulling、traffic junction、predator-prey、MPE の speaker-listener 等)、(iii) 対話・交渉・混合動機ゲーム(Task & Talk、negotiation、matrix communication games)の3系統に整理できる。公式実装を読む限り、多くは「意味 3〜64 個・記号 2〜10 個・エージェント 2〜5 体」の規模で定義されており、画像入力や連続運動を記号的な入力に置き換えればルックアップ表で表現できる大きさである。

### Cited Findings

#### 1-A. Lewis signaling game / referential game 系

- **Lazaridou, Peysakhovich & Baroni (2017) "Multi-Agent Cooperation and the Emergence of (Natural) Language"** は ICLR 2017(OpenReview 上は Oral)、arXiv:1612.07182。sender と receiver が画像ペアを見る referential game で、単純な構成の2つのネットワークが協調を学習できることを示し、「単語の意味」が画像の直観的な意味特性を反映するかも調べた。[検索確認] — [arXiv](https://arxiv.org/pdf/1612.07182); [OpenReview](https://openreview.net/forum?id=Hk8N3Sclg)
- 同ゲームの手順(EGG による再実装の記述):Sender は target 画像と1枚以上の distractor 画像を見る → **1記号のメッセージ**を送る → Receiver はメッセージと全画像(順序ランダム)を受け取る → target を当てれば両者に報酬。EGG 実装の既定値は `game_size=2`(target 1 + distractor 1)、`vocab_size=100`、通信路の最適化は REINFORCE(`--mode=rf`)または Gumbel-Softmax。損失が微分不可能なので signal game は REINFORCE で最適化される。[リポジトリ確認] — [EGG signal_game README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/signal_game); [EGG README](https://github.com/facebookresearch/EGG)
- **Havrylov & Titov (2017) "Emergence of Language with Multi-agent Games: Learning to Communicate with Sequences of Symbols"** は NIPS 2017(ICLR 2017 workshop に extended abstract)、arXiv:1705.11192。2体が referential game でプロトコルをゼロから作る。メッセージは原子的な1記号ではなく**可変長の離散記号列**。one-hot 記号のサンプリングを Gumbel-softmax 分布による連続緩和で置き換えて学習する。長い系列を使うほうがプロトコルの学習が速いと報告。[検索確認] — [arXiv](https://arxiv.org/abs/1705.11192); [NeurIPS proceedings PDF](https://papers.nips.cc/paper/2017/file/70222949cc0db89ab32c9969754d4758-Paper.pdf)
- **Lazaridou, Hermann, Tuyls & Clark (2018) "Emergence of Linguistic Communication from Referential Games with Symbolic and Pixel Input"** は ICLR 2018、arXiv:1804.03984。属性ベースの記号的な物体ベクトルを使う研究と、生画像(ピクセル)を使う研究の2本立てで、両設定で通信が成立することを示した。[検索確認] — [arXiv](https://arxiv.org/pdf/1804.03984); [ICLR poster page](https://www.iclr.cc/virtual/2018/poster/138)
- **属性値ベクトル版 referential game(EGG `objects_game`)**:Sender は離散属性ベクトル(例: 4次元で各値 1〜3 の [1,2,3,1])を見て可変長メッセージを送り、Receiver は target + distractor の並びから target の位置を指す。既定は `perceptual_dimensions=[4,4,4,4,4]`、`n_distractors=3`、`vocab_size=10`(`<eos>` を含む)、`max_len=1`。出典は Dessì, Bouchacourt, Crepaldi & Baroni "Focus on What's Informative and Ignore What's not: Communication Strategies in a Referential Game"(NeurIPS Workshop on Emergent Communication 2019)。[リポジトリ確認] — [EGG objects_game README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/objects_game); [EGG README](https://github.com/facebookresearch/EGG)
- **reconstruction game と discrimination game の区別(EGG `basic_games`)**:reconstruction では Receiver が Sender の入力と同一の出力を生成する。discrimination では Receiver が target + distractors(順序ランダム)を受け取り target の位置を出力する。入力は離散要素のベクトル(カテゴリ属性・値の対のリスト)で、値は整数表記でも categorical として扱う(one-hot 化され、数値の近さに意味はない)。[リポジトリ確認] — [EGG basic_games README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/basic_games)
- **Chaabouni, Kharitonov, Bouchacourt, Dupoux & Baroni (2020) "Compositionality and Generalization In Emergent Languages"** は ACL 2020(DOI 10.18653/v1/2020.acl-main.407)。EGG 実装は属性値世界(`n_attributes` × `n_values`)の reconstruction game。公開されているハイパーパラメータ格子の例:`n_attributes=2, n_values=10, vocab_size∈{50,100}, max_len∈{6,8}`、`n_attributes=3, n_values=5, vocab_size∈{50,100}, max_len∈{2,6,8}`、`n_attributes=4, n_values=5, vocab_size=5, max_len∈{4,6,8}`(いずれも GRU、hidden 500、seed 10個、3000 epoch)。[検索確認 + リポジトリ確認] — [ACL Anthology](https://aclanthology.org/2020.acl-main.407/); [EGG compo_vs_generalization](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/compo_vs_generalization)
- **Chaabouni, Kharitonov, Dupoux & Baroni (2019) "Anti-efficient encoding in emergent communication"** は NeurIPS 2019、arXiv:1905.12561。EGG `channel` ゲームは「固定次元の one-hot ベクトルを可変長メッセージで自己符号化する Sender/Receiver ゲーム」で、入力分布は uniform・powerlaw・任意指定から選べる。同梱 `params.json` は `n_features=1000, vocab_size=5, max_len=30, probs="powerlaw"`、LSTM hidden 100。`vocab_size` は `<eos>` を含む。[リポジトリ確認] — [EGG channel README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/channel); [arXiv](https://arxiv.org/pdf/1905.12561)
- **Chaabouni, Strub, Altché, Tallec, Trassov, Davoodi, Mathewson, Tieleman, Lazaridou & Piot (2022) "Emergent Communication At Scale"** は ICLR 2022。エージェント集団が referential game(Lewis game)を解く設定で、データは CelebA / ImageNet の BYOL logits。公開 config の既定は `vocab_size=20`、メッセージ長 `length=10`、`batch_size=1024`、speaker 1 体 / listener 1 体(集団実験の sweep `imagenet_imitation` では speaker 10・listener 10)。[リポジトリ確認] — [google-deepmind/emergent_communication_at_scale](https://github.com/google-deepmind/emergent_communication_at_scale); [OpenReview](https://openreview.net/forum?id=AUGBfDIV9rL)
- **Evtimova, Drozdov, Kiela & Cho (2018) "Emergent Communication in a Multi-Modal, Multi-Step Referential Game"** は ICLR 2018、arXiv:1705.10369。sender と receiver は同じ物体の**異なるモダリティ**にアクセスし、情報交換は**双方向かつ任意長**。データは哺乳類の画像とテキスト記述で、エージェントは正しい物体を同定する。先行研究との主な違いは可変の会話長、マルチモーダル性、メッセージの性質。[検索確認] — [arXiv](https://arxiv.org/abs/1705.10369)

#### 1-B. 通信路つき協調 MARL タスク

- **Foerster, Assael, de Freitas & Whiteson (2016) "Learning to Communicate with Deep Multi-Agent Reinforcement Learning"** は NIPS 2016(pp. 2137–2145)、arXiv:1605.06676。RIAL は DRQN + independent Q-learning で行動と通信を選ぶ。DIAL は集中学習中にエージェント間で勾配を流し、通信を連続値として扱って分散実行時に2値化する。[検索確認 + リポジトリ確認] — [arXiv](https://arxiv.org/abs/1605.06676); [公式コード readme](https://github.com/iassael/learning-to-communicate)
- **Switch riddle の定義**:n 人の囚人が毎日1人ずつランダムに尋問室へ送られる。室内には電球とスイッチがあり、室内の囚人だけが状態を見られる。囚人は電球を on/off して次の囚人に合図でき、「全員が一度は部屋に来た」と看守に宣言(tell)するか、何もしないかを選ぶ。宣言が正しければ全員 +1、誤りなら全員 −1、それ以外(最大ステップ到達を含む)は 0。[リポジトリ確認] — [JaxMARL switch_riddle README](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/switch_riddle)
- Switch riddle の公式実装パラメータ:エピソード長は `nsteps = 4 * n − 6`(コード内で上書き)、通信は `game_comm_bits=1`(**1ビット**)、`game_comm_limited=1`(部屋に入った者だけが直前の入室者のビットを読む)、DRU のノイズ `game_comm_sigma=2`、環境行動は `game_action_space=2`。実験スクリプトは n=3(5000 episodes)と n=4(RIAL は 50000 episodes)。各エージェントの観測は「自分が今部屋にいるか否か」の2値。[リポジトリ確認] — [code/game/Switch.lua と run_switch_*.sh](https://github.com/iassael/learning-to-communicate/tree/HEAD/code)
- Switch riddle の結果:n=3 では全手法が最終的に最適方策に到達し、DIAL + パラメータ共有が大幅に速い。n=4 でも DIAL + パラメータ共有が一貫して優位。パラメータ共有なしの DIAL は RIAL と同程度。[検索確認] — [arXiv](https://arxiv.org/pdf/1605.06676); [NeurIPS PDF](https://proceedings.neurips.cc/paper_files/paper/2016/file/c7635bfd99248a2cdef8249ef7bfbef4-Paper.pdf)
- **Colour-digit MNIST(公式コードの `extra_hard_local`)**:2 体、`nsteps=2`、行動空間 2、通信 1 ビット(全員が聞く)、σ=2。エージェント2の行動 a2 に対する報酬は `2·(−1)^(digit_1 + a_2 + color_2) + (−1)^(digit_2 + a_2 + color_1)`(エージェント1は対称)。つまり「相手の数字のパリティ × 自分の色」の項に重み2、「自分の数字 × 相手の色」の項に重み1がかかる。**Multi-step MNIST(`many_bits`)**:2 体、色なし、行動空間 10、`nsteps=5`、各ステップ 1 ビット、σ=0.5。最終ステップで相手の数字を当てると各 0.5。[リポジトリ確認] — [code/game/ColorDigit.lua と run_colordigit*.sh](https://github.com/iassael/learning-to-communicate/tree/HEAD/code)
- DIAL は colour-digit MNIST の確率的な報酬を RIAL より効果的に扱う、と論文は述べている。[検索確認] — [arXiv](https://arxiv.org/pdf/1605.06676)
- **Sukhbaatar, Szlam & Fergus (2016) "Learning Multiagent Communication with Backpropagation"(CommNet)** は NIPS 2016、arXiv:1605.07736。公式コードの通信は**連続ベクトル**で、受信側は他エージェントの通信ベクトルを `avg`(既定)または `sum` で集約する。離散通信の比較条件は `--nactions_comm 10`(10 語)。[リポジトリ確認] — [facebookarchive/CommNet README](https://github.com/facebookarchive/CommNet)
- **Lever pulling task**:m 本のレバーと N 体のプール。各ラウンドで m 体をランダムに選び、各自が**同時に**1本選ぶ。目標は全員が別々のレバーを引くことで、報酬は「引かれた相異なるレバー数」に比例。各エージェントが見られるのは**自分の ID だけ**。論文実験の再現コマンドは `--nlevers 5 --apg 5`(1ゲーム5体)、プール既定 `--nagents 500`。[リポジトリ確認] — [CommNet levers README](https://github.com/facebookarchive/CommNet/tree/HEAD/levers)
- Lever pulling の成績(相異なるレバー数 / レバー数):CommNet はある設定で 0.99、別の設定で 0.94。二次情報源によれば連続通信の 0.94 に対し通信なしベースラインは 0.59。(0.99 が教師あり学習、0.94 が強化学習の条件だというのは調査者の記憶で、検索では確認できていない。)[検索確認] — [NeurIPS PDF](https://papers.neurips.cc/paper_files/paper/2016/file/55b1927fdafef39c48e5b73b5d61ea60-Paper.pdf); [Liner review(二次情報)](https://liner.com/review/learning-multiagent-communication-with-backpropagation)
- **Traffic junction(CommNet 版 `crossing`)**:14×14 グリッド、衝突コスト 10、待ちコスト 0.01、行動は 2 種(`--nactions 2`)、`--nagents 10`、`--max_steps 40`、流入率 0.05→0.2 のカリキュラム。easy 版は 7×7・5 体・20 ステップ・流入率 0.1→0.3・`--visibility 0`。hard 版は 18×18・20 体・`--comm_range 5`。[リポジトリ確認] — [CommNet README と games/config](https://github.com/facebookarchive/CommNet)
- **Traffic junction(IC3Net 版、JaxMARL が移植)**:車は道路端から入り、固定経路で交差点を抜けて出る。観測は直前行動(GAS/BRAKE)、経路 ID、視野 `(2·vision+1)^2` セルの内容。行動は GAS(1セル前進)/ BRAKE(停止)。報酬は道路上の車に毎ステップ `−0.01 × wait`(wait は道路上にいたステップ数)、他車と同セルにいるステップごとに `−10`。成功はエピソード中に衝突ゼロ。難易度は easy(7×7、交差点1、5台、20ステップ、add_rate 0.3)、medium(14×14、10台、40ステップ、0.2)、hard(18×18、交差点4、20台、80ステップ、0.05)。`vision` は既定 0。[リポジトリ確認] — [JaxMARL traffic_junction_grid README](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/traffic_junction_grid); [IC3Net ic3net-envs](https://github.com/IC3Net/IC3Net/tree/master/ic3net-envs)
- CommNet の traffic junction の失敗率(衝突率)は、二次情報源によると CommNet 2.2% に対し dense(fully-connected)通信 12.5%。[検索確認(二次情報)] — [Liner review](https://liner.com/review/learning-multiagent-communication-with-backpropagation)
- **Singh, Jain & Sukhbaatar (2019) "Learning when to Communicate at Scale in Multiagent Cooperative and Competitive Tasks"(IC3Net)** は ICLR 2019、arXiv:1812.09755。公式コードは IC3Net / CommNet / IC(independent controller、通信なし)/ IRIC を同一タスクで比較する。[リポジトリ確認] — [IC3Net README](https://github.com/IC3Net/IC3Net)
- **Predator-prey(グリッド版、IC3Net)**:`num_agents` 体の predator が `dim × dim` グリッドで固定された prey 1体を探す。各 predator は自分の周囲 `(2·vision+1)^2` の窓だけを見る。行動は上下左右 + stay。prey 上にいない predator は毎ステップ −0.05。prey 上の報酬は mode で異なり、cooperative は `0.05 × n`(n は prey 上の predator 数)、competitive は `0.05 / n`、mixed(既定)は 0。難易度は easy(3体、5×5、vision 0、20ステップ)、medium(5体、10×10、vision 1、40ステップ)、hard(10体、20×20、vision 1、80ステップ)。[リポジトリ確認] — [JaxMARL predator_prey_grid README](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/predator_prey_grid); [IC3Net README](https://github.com/IC3Net/IC3Net)
- **Das, Gervet, Romoff, Batra, Parikh, Rabbat & Pineau (2019) "TarMAC: Targeted Multi-Agent Communication"** は ICML 2019(pp. 1538–1546)、arXiv:1810.11187。部分観測の協調タスクで「何を送るか」と「誰に宛てるか」を同時に学習する。宛先指定は signature ベースの soft attention で実装され、通信の教師信号なしに下流タスクの報酬だけで学習される。行動前に複数ラウンドの通信を行う。[検索確認] — [dblp](https://dblp.org/rec/conf/icml/DasGRBPRP19.html); [arXiv](https://arxiv.org/abs/1810.11187)
- Traffic junction は「CommNet、IC3Net、TarMAC およびそれ以降の手法が使う、学習型通信の標準ベンチマーク」と JaxMARL が記述している。[リポジトリ確認] — [JaxMARL traffic_junction_grid README](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/traffic_junction_grid)

#### 1-C. Multi-agent Particle Environment(MPE / PettingZoo MPE / MPE2)

- **Mordatch & Abbeel (2018) "Emergence of Grounded Compositional Language in Multi-Agent Populations"** は AAAI 2018(DOI 10.1609/aaai.v32i1.11492)、arXiv:1703.04908。言語は「エージェントが時間にわたって発する抽象的な離散記号のストリーム」。例示される発話は GOTO トークン + 色トークン(GOTO, GREEN)。言語理解を、非言語コミュニケーションや物理的行為と併用して目標を達成することとして位置づける。OpenAI MPE の README はこの論文を "Original particle world environment" として引用している。[検索確認 + リポジトリ確認] — [AAAI](https://ojs.aaai.org/index.php/AAAI/article/view/11492); [arXiv](https://arxiv.org/abs/1703.04908); [openai/multiagent-particle-envs README](https://github.com/openai/multiagent-particle-envs)
- **Lowe, Wu, Tamar, Harb, Abbeel & Mordatch (2017) "Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments"(MADDPG)** は NIPS 2017、arXiv:1706.02275(Lowe と Wu が共同第一著者)。cooperative communication では、学習した listener が 84.0% のエピソードで target に到達した。[検索確認] — [arXiv](https://arxiv.org/abs/1706.02275)
- **OpenAI MPE の環境一覧(コード名 / 論文名 / 通信の有無 / 競争の有無)**:`simple_speaker_listener`(Cooperative communication、通信 Y・競争 N)、`simple_reference`(通信 Y・競争 N)、`simple_spread`(Cooperative navigation、**通信 N**・競争 N)、`simple_crypto`(Covert communication、Y・Y)、`simple_world_comm`(Y・Y)、`simple_adversary`(Physical deception、N・Y)、`simple_push`(Keep-away、N・Y)、`simple_tag`(Predator-prey、N・Y)。[リポジトリ確認] — [openai/multiagent-particle-envs README](https://github.com/openai/multiagent-particle-envs)
- **`simple_speaker_listener`(MPE2 では `simple_speaker_listener_v4`)**:2 体(`speaker_0`, `listener_0`)。speaker は話せるが動けず、listener は話せず正しい landmark へ移動する。speaker の観測は `[goal_landmark_color]`(3次元)、listener の観測は `[self_vel, all_landmark_rel_positions, communication]`(11次元)。speaker の行動は `[say_0, say_1, say_2]`(Discrete(3))、listener の行動は `[no_action, move_left, move_right, move_down, move_up]`(Discrete(5))。`max_cycles=25`。ソース上の報酬は**listener と目標 landmark の二乗距離の負値**(`-dist2`)で両者共有、通信次元は `world.dim_c = 3`。[リポジトリ確認] — [MPE2 simple_speaker_listener.py](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_speaker_listener/simple_speaker_listener.py); [PettingZoo docs](https://pettingzoo.farama.org/environments/mpe/simple_speaker_listener/)
- **`simple_reference`(`simple_reference_v3`)**:2 体と色の異なる 3 landmark。各エージェントは自分の target landmark に近づきたいが、**target を知っているのは相手だけ**。両者が同時に speaker かつ listener。観測は `[self_vel, all_landmark_rel_positions, goal_landmark_color, communication]`(21次元)。離散行動は `[say_0..say_9] × [no_action, move_left, move_right, move_down, move_up]` の直積で 50 通り。報酬は local(自分の target までの距離)と global(全員の平均距離)を `local_ratio=0.5` で混合。`max_cycles=25`。[リポジトリ確認] — [MPE2 simple_reference.py](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_reference/simple_reference.py); [openai MPE README](https://github.com/openai/multiagent-particle-envs)
- **`simple_spread`(cooperative navigation、`simple_spread_v4`)**:N 体・N landmark(既定 N=3)。全 landmark を覆いつつ衝突を避ける。global 報酬は「各 landmark に最も近いエージェントまでの距離の和」に基づき、local では衝突1回につき −1。観測は `[self_vel, self_pos, landmark_rel_positions, other_agent_rel_positions, communication]`(18次元)、行動は移動 5 種のみ。[リポジトリ確認] — [MPE2 simple_spread.py](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_spread/simple_spread.py)
- **`simple_crypto`(covert communication)**:Alice・Bob(善玉)と Eve(敵)。Alice は公開チャネルで**1ビットの私的メッセージ**を Bob に送る。Bob が復元できれば Alice と Bob に +2、Eve が復元すれば −2。Alice と Bob は毎エピソード乱数生成される秘密鍵を共有。全員の行動は `[say_0..say_3]`。[リポジトリ確認] — [MPE2 simple_crypto.py](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_crypto/simple_crypto.py)
- **`simple_world_comm`**:`simple_tag`(predator-prey)に food・forest(中の個体を隠す)・leader adversary を加えたもの。leader は forest の中も見通せ、`[say_0..say_3] × 移動5種`(20通り)で他の adversary に通信して追跡を調整する。既定は good 2・adversary 4・obstacle 1・food 2・forest 2。[リポジトリ確認] — [MPE2 simple_world_comm.py](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_world_comm/simple_world_comm.py)
- **`simple_tag`(predator-prey)**:速い good agent 1体と遅い adversary 3体、obstacle 2(既定)。衝突ごとに adversary +10、good −10。通信路はない。[リポジトリ確認] — [MPE2 simple_tag.py](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_tag/simple_tag.py)
- **MPE の保守状況**:OpenAI 版は Archive。PettingZoo の MPE は Farama の別プロジェクト **MPE2** に移管され、PettingZoo 側のドキュメントは `mpe2.simple_speaker_listener_v4` への import 変更を求めている(検索結果には「非推奨」とする記述と「`pettingzoo.mpe` からの import は ImportError」とする記述の両方があり、PettingZoo のバージョンによって挙動が異なる)。MPE2 は OpenAI 版に対し「行動空間を既定で離散化、報酬の一貫化、観測空間の整理」の修正を行い、新環境を3つ追加している。[検索確認 + リポジトリ確認] — [PettingZoo MPE docs](https://pettingzoo.farama.org/environments/mpe/); [MPE2 README](https://github.com/Farama-Foundation/MPE2)

#### 1-D. 対話・交渉・社会的ジレンマ

- **Kottur, Moura, Lee & Batra (2017) "Natural Language Does Not Emerge 'Naturally' in Multi-Agent Dialog"** は EMNLP 2017(pp. 2962–2967、DOI 10.18653/v1/D17-1321)、arXiv:1706.08502。Q-bot と A-bot の2体による参照ゲーム(Task & Talk)。[検索確認 + リポジトリ確認] — [ACL Anthology](https://aclanthology.org/D17-1321/); [batra-mlp-lab/lang-emerge](https://github.com/batra-mlp-lab/lang-emerge)
- Task & Talk の公式実装:世界は属性3種(colors / shapes / styles)× 各4値 = **64 インスタンス**(colors: red, green, blue, purple / shapes: square, triangle, circle, star / styles: dotted, solid, filled, dashed)。タスクは属性の順序対(データ定義 `taskDefn` は異なる属性の順序対6通り + 同一属性対3通りの計9エントリ)。既定の語彙は Q-bot 3 記号(`qOutVocab=3`)、A-bot 4 記号(`aOutVocab=4`)、対話は 2 ラウンド(`numRounds=2`)。`-remember` フラグで A-bot の記憶の有無を切り替える。報酬は Q-bot の予測が2属性とも一致すれば +1、それ以外は −10(コードでは `rlScale=100` 倍)。[リポジトリ確認] — [lang-emerge options.py / chatbots.py / data](https://github.com/batra-mlp-lab/lang-emerge)
- **Cao, Lazaridou, Lanctot, Leibo, Tuyls & Clark (2018) "Emergent Communication through Negotiation"** は ICLR 2018、arXiv:1804.03980。半協調的(semi-cooperative)な交渉環境で、通信プロトコルは2種:ゲームの意味論に接地したチャネルと、接地されていない cheap talk チャネル。利己的エージェントは接地チャネルで公平に交渉できるが、cheap talk は有効に使えない。prosocial なエージェントは cheap talk を使って最適な交渉を学ぶ(後者は二次情報源の要約)。[検索確認] — [arXiv](https://arxiv.org/abs/1804.03980); [Liner review(二次情報)](https://liner.com/review/emergent-communication-through-negotiation)
- **Jaques, Lazaridou, Hughes, Gulcehre, Ortega, Strouse, Leibo & de Freitas (2019) "Social Influence as Intrinsic Motivation for Multi-Agent Deep Reinforcement Learning"** は ICML 2019(PMLR 97:3040–3049、Oral)、arXiv:1810.08647。他エージェントの行動への因果的影響に報酬を与える。因果的影響は反実仮想推論で評価し、各ステップで「自分が取りえた別の行動」をシミュレートして他者の行動への効果を計算する。環境は Leibo らの Sequential Social Dilemma(SSD)。[検索確認。ただし著者列のうち検索結果に明示されたのは Jaques と Lazaridou のみで、残りは調査者の記憶による補完] — [PMLR](http://proceedings.mlr.press/v97/jaques19a.html); [arXiv](https://arxiv.org/abs/1810.08647)
- SSD 環境のオープン実装には Cleanup(川を掃除しないとリンゴが育たない公共財ジレンマ)と Harvest(リンゴの再生率が近傍のリンゴ量に依存する共有地の悲劇)がある。同リポジトリは現在 Melting Pot の利用を推奨している。[リポジトリ確認] — [eugenevinitsky/sequential_social_dilemma_games](https://github.com/eugenevinitsky/sequential_social_dilemma_games)
- **Eccles, Bachrach, Lever, Lazaridou & Graepel (2019) "Biases for Emergent Communication in Multi-agent Reinforcement Learning"** は NeurIPS 2019、arXiv:1912.05676。時間的に延長された RL では集中学習なしに通信を学ぶのが難しく、その一因は困難な joint exploration 問題である。positive signalling と positive listening の帰納バイアスを、RIAL の枠組み内の補助的な speaker 損失・listener 損失として導入する。1ステップ環境は MNIST の数字の和に基づく。[検索確認] — [arXiv](https://arxiv.org/abs/1912.05676); [NeurIPS](https://papers.nips.cc/paper/9470-biases-for-emergent-communication-in-multi-agent-reinforcement-learning)

#### 1-E. Hanabi と matrix communication games

- **Hanabi(Hanabi Learning Environment、arXiv:1902.00506)**:完全協調・部分観測の多人数カードゲーム。手番制で、手番のプレイヤーは手札の discard / play、または味方1人への色もしくは数字の hint を選ぶ。既定は 2〜5 人、5色 × 5ランク、各色のランク別枚数 `[3,2,2,2,1]`、手札 5 枚(2〜3人)または 4 枚(4〜5人)、info token 8、life token 3。2人ゲームの行動数は 21、観測は 658 特徴。[リポジトリ確認] — [JaxMARL hanabi README](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/hanabi); [google-deepmind/hanabi-learning-environment](https://github.com/google-deepmind/hanabi-learning-environment)
- **Matrix Communication Games(MCG; Lowe, Foerster, Boureau, Pineau & Dauphin 2019)**:公式コードの定義では 2 体。各ステップで各エージェントの利得行列 `n_acts × n_acts` を `3 × 標準正規乱数` で独立に生成する(`game='random'`、general-sum)。`adv_coeff=−1` で完全協調、`+1` で完全競争、既定 0。既定は `n_acts=2`(2×2 行列)、語彙は `n_comm = n_acts + 2`(= 4)。通信様式 `turns`(既定)では、エージェント j が先にメッセージを送り、相手がそれを見てからメッセージを返し、その後に両者が行動する。観測は両利得行列(flatten)+ 両者のメッセージ(one-hot)+ 任意の記憶。REINFORCE、250000 episodes、batch 64。`garble` モードは送られたメッセージをランダムなメッセージに置換する。[リポジトリ確認] — [measuring-emergent-comm mcg.py / main.py](https://github.com/facebookresearch/measuring-emergent-comm/tree/HEAD/measuring_emergent_comm)

#### 1-F. タスク一覧表(上記の確認済み情報の要約)

| タスク | エージェント | 観測 | 通信路 | 行動 | 報酬 | 出典 |
|---|---|---|---|---|---|---|
| Referential game(1記号) | sender 1 + receiver 1 | S: target+distractor 画像 / R: 画像(順序ランダム)+ 記号 | 離散 1 記号、語彙 100(EGG既定) | R が target を指す | 正解で共有報酬 | [EGG signal_game](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/signal_game) |
| 属性値 referential(objects_game) | 1 + 1 | S: 属性ベクトル / R: target+distractor 3 | 離散、語彙 10(eos込)、長さ 1〜 | target 位置 | 正解 | [EGG objects_game](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/objects_game) |
| Reconstruction(compo_vs_generalization) | 1 + 1 | S: n_att × n_val の属性値 | 離散、語彙 5〜100、長さ 2〜8 | 全属性の再構成 | 再構成損失 | [EGG compo_vs_generalization](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/compo_vs_generalization) |
| Switch riddle | n=3,4 | 入室中か否か(+入室者は電球) | 1 ビット(電球) | tell / none | +1 / −1 / 0、4n−6 ステップ | [Switch.lua](https://github.com/iassael/learning-to-communicate/tree/HEAD/code) |
| Colour-digit MNIST | 2 | 各自の色つき数字画像 | 1 ビット × 1〜数ステップ | 2 値(または数字10値) | パリティ式 / 正解 0.5 ずつ | [ColorDigit.lua](https://github.com/iassael/learning-to-communicate/tree/HEAD/code) |
| Lever pulling | プール 500 から 5 体 | 自分の ID のみ | 連続ベクトル(平均) | レバー 5 本から1本 | 相異なるレバー数に比例 | [CommNet levers](https://github.com/facebookarchive/CommNet/tree/HEAD/levers) |
| Traffic junction | 最大 5 / 10 / 20 台 | 直前行動・経路ID・視野 | 連続(CommNet系)/ 離散 | GAS / BRAKE | −0.01·wait、衝突 −10 | [JaxMARL TJ](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/traffic_junction_grid) |
| Predator-prey(grid) | 3 / 5 / 10 predator | 周囲の窓 | 連続(CommNet / IC3Net) | 上下左右+stay | 毎ステップ −0.05、prey 上は mode 依存 | [JaxMARL PP](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/predator_prey_grid) |
| simple_speaker_listener | 2 | S: 目標色(3) / L: 速度+landmark相対位置+通信(11) | 離散 3 記号 | L: 移動 5 種 | −(L と目標の二乗距離)、共有 | [MPE2](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_speaker_listener/simple_speaker_listener.py) |
| simple_reference | 2(双方向) | 速度+landmark+相手の目標色+通信(21) | 離散 10 記号 | 記号 10 × 移動 5 = 50 | local / global 距離の混合 | [MPE2](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_reference/simple_reference.py) |
| Task & Talk | Q-bot + A-bot | Q: タスク / A: 物体(3属性×4値) | Q 3 記号・A 4 記号、2 往復 | Q が属性値2つを予測 | +1 / −10 | [lang-emerge](https://github.com/batra-mlp-lab/lang-emerge) |
| Matrix communication game | 2 | 両者の 2×2 利得行列+メッセージ | 離散 4 記号、交互 | 行動 2 値 | 利得行列(general-sum) | [mcg.py](https://github.com/facebookresearch/measuring-emergent-comm/tree/HEAD/measuring_emergent_comm) |
| Hanabi | 2〜5 | 他人の手札・盤面・直前行動(658特徴) | 専用通信路なし(hint 行動、token 8) | play / discard / hint | スコア(5色なら最大25) | [JaxMARL hanabi](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/hanabi) |

### Inferences
- 「通信が必要なタスク」は共通して**情報の非対称性**(ある個体だけが知っている状態を、別の個体の行動に反映させる必要がある)で定義されている。speaker-listener、referential game、switch riddle、Task & Talk はいずれも「知っている側が動けない/決められない」構造であり、GA 用タスクを設計する際の必須条件はこの非対称性だと考えられる。
- `simple_spread`(cooperative navigation)は OpenAI MPE の表で "Communication? N" とされており、通信の創発を主張するタスクとしては不適切。通信の必要性が構造的に保証されるのは `simple_speaker_listener` と `simple_reference` のほうである。
- Hanabi の5色×5ランクから5色を取った最大スコア 25 は、JaxMARL README の「6色で最大 30」という記述からの逆算であり、README に直接の記載はない。
- 連続ベクトル通信(CommNet、DIAL の学習時)は「勾配を通信路に流す」ための設計なので、勾配を使わない GA では離散記号(RIAL、REINFORCE 系のタスク定義)のほうがそのまま移植できる。

### Gaps
- **論文本文を直接読めなかったため確認できなかった定義の細部**(以下は調査者の記憶に基づく。引用前に原典確認が必要):
  - [記憶ベース・未検証] Lazaridou et al. (2017):画像は ImageNet 由来の 463 概念・20 カテゴリ、語彙サイズ 10 と 100 を比較、sender は agnostic / informed の2構成、REINFORCE で学習、symbol purity で意味を分析、教師あり画像ラベリングとの混合で自然言語に接地。原典: https://arxiv.org/abs/1612.07182
  - [記憶ベース・未検証] Havrylov & Titov (2017):MSCOCO 画像、distractor 127 枚、語彙 10000、最大メッセージ長 14、straight-through Gumbel-softmax。原典: https://arxiv.org/abs/1705.11192
  - [記憶ベース・未検証] Lazaridou et al. (2018):記号入力は Visual Attributes for Concepts データセット(463 概念・573 属性)、ピクセル入力は MuJoCo で描画した色×形の物体、語彙 10〜40・最大長 2〜10 程度を比較。原典: https://arxiv.org/abs/1804.03984
  - [記憶ベース・未検証] Mordatch & Abbeel (2018):N 体と M 個の landmark、各エージェントに私的な目標(go to / look at / do nothing。他エージェントを対象にしうる)、毎ステップ語彙サイズ K から1記号、Gumbel-softmax + 微分可能な物理で end-to-end 学習、共有報酬、語彙サイズ抑制の補助報酬(Dirichlet process 的な "rich get richer")、通信不可のときは指差し・誘導・押すなどの非言語行動が創発。検索では語彙サイズ K・Gumbel-softmax・"look at" は確認できなかった。原典: https://arxiv.org/abs/1703.04908
  - [記憶ベース・未検証] Cao et al. (2018):アイテム 3 種(各個数 0〜5)、私的効用 0〜10、ターン数 4〜10、linguistic channel は語彙 11・長さ 6 の発話、proposal channel はアイテム配分の提案、報酬は selfish(自分の効用)または prosocial(両者の和)。原典: https://arxiv.org/abs/1804.03980
  - [記憶ベース・未検証] Evtimova et al. (2018):メッセージは2値ベクトル、receiver が会話の終了時点を決める。検索ではメッセージが2値かどうかを確認できなかった。原典: https://arxiv.org/abs/1705.10369
  - [記憶ベース・未検証] Eccles et al. (2019) の多ステップ環境の名称は Treasure Hunt。検索では名称を確認できなかった。原典: https://arxiv.org/abs/1912.05676
  - [記憶ベース・未検証] Das et al. (2019) TarMAC の評価タスクは SHAPES、traffic junction、House3D、predator-prey(IC3Net との組合せ)。検索ではタスク名を確認できなかった(traffic junction のみ JaxMARL README の記述で間接確認)。原典: https://arxiv.org/abs/1810.11187
  - [記憶ベース・未検証] Jaques et al. (2019) の通信実験:各エージェントが毎ステップ離散記号を発し、メッセージの影響に対して influence 報酬を与える。検索では離散記号チャネルの詳細を確認できなかった。
  - [記憶ベース・未検証] Hanabi の原論文は Bard et al. (2020) "The Hanabi Challenge: A New Frontier for AI Research"、掲載誌は Artificial Intelligence 280。セッション内で確認できたのは arXiv:1902.00506 という番号と HLE リポジトリの存在のみで、タイトル・著者・掲載誌は未確認。
  - [記憶ベース・未検証] Lowe et al. (2017) の cooperative communication は landmark 3 個(赤・緑・青)。OpenAI README で確認できたのは「色の異なる 3 landmark」まで。
- Switch riddle の n=3 が「約 55k エピソードで最適」という数値は二次要約サイトの情報で、原論文で確認できていない([AGI Hunt](https://agihunt.info/papers/1605.06676))。
- PettingZoo 公式ドキュメント(pettingzoo.farama.org)は直接取得できなかった。MPE の定義は MPE2 のソースコード docstring(2026-12-08 時点の HEAD)に依拠しており、PettingZoo 旧版(`simple_speaker_listener_v3` 等)との数値差は未確認。
- Chaabouni et al. (2019–2022) のうち 2021 年の研究(色名体系など)は調査できなかった。

---

## 2. どの指標が使われ、どう計算されるか(および「通信が創発した」と主張する際の落とし穴)

### Takeaway
指標は「メッセージが送信者の状態・行動と統計的に関係しているか(positive signaling)」「受信者がメッセージによって行動を変えるか(positive listening)」「言語が構造を持つか(構成性)」「新しい相手・新しい入力に通用するか(汎化)」の4群に分かれ、公式コードで見るかぎりすべて**メッセージログの度数表**または**方策への介入**から計算できる。最重要の落とし穴は Lowe et al. (2019) の指摘で、positive signaling は positive listening を含意せず、メッセージを攪乱しても speaker consistency はほぼ変わらない。したがって介入にもとづく指標(CIC、メッセージ攪乱時の成績低下)を必ず併用する必要がある。

### Cited Findings

#### 2-A. タスク成績と通信なしベースライン

- CommNet の lever pulling は「相異なるレバー数 / レバー数」で評価され、二次情報源によれば連続通信あり 0.94 に対し通信なしベースライン 0.59。[検索確認(一部二次情報)] — [NeurIPS PDF](https://papers.neurips.cc/paper_files/paper/2016/file/55b1927fdafef39c48e5b73b5d61ea60-Paper.pdf); [Liner review](https://liner.com/review/learning-multiagent-communication-with-backpropagation)
- IC3Net の公式コードは、同一タスクで通信あり(IC3Net、CommNet)と通信なし(IC = independent controller、IRIC)を比較する実行例を並べており、通信なし条件との比較が標準的な評価設計になっている。traffic junction の成功は「エピソード中に衝突なし」(`success = 1 − has_failed`)。[リポジトリ確認] — [IC3Net README](https://github.com/IC3Net/IC3Net); [ic3net-envs](https://github.com/IC3Net/IC3Net/tree/master/ic3net-envs)
- Lowe et al. (2019) の公式コードは通信様式として `turns`(通常)、`none`(通信なし)、`garble`(メッセージをランダムなものに置換)、`random` を切り替えられ、通信の有無・攪乱の有無を同一コードで比較できる。[リポジトリ確認] — [measuring-emergent-comm main.py / mcg.py](https://github.com/facebookresearch/measuring-emergent-comm/tree/HEAD/measuring_emergent_comm)
- MADDPG の cooperative communication では「listener が target に到達したエピソードの割合」(84.0%)が成績指標。[検索確認] — [arXiv](https://arxiv.org/abs/1706.02275)

#### 2-B. Positive signaling 系(メッセージが送信者の状態・行動と関係しているか)

- **Lowe, Foerster, Boureau, Pineau & Dauphin (2019) "On the Pitfalls of Measuring Emergent Communication"** は AAMAS 2019、arXiv:1903.05168。よく使われる指標を概観し、いつ使うべきかの推奨を与える。positive signaling は「メッセージが送信者の観測または行動と統計的に関係していること」、positive listening は「受信者がメッセージのために行動を変えること」。[検索確認 + リポジトリ確認] — [arXiv](https://arxiv.org/pdf/1903.05168); [AAMAS PDF](https://www.ifaamas.org/Proceedings/aamas2019/pdfs/p693.pdf); [公式コード README](https://github.com/facebookresearch/measuring-emergent-comm)
- **Speaker consistency(SC)**(公式コード `calc_mutinfo`):**同じエージェント**のメッセージ m と行動 a の共起度数から同時分布 p(a,m) を作り、相互情報量 `SC = Σ_m Σ_a p(a,m) · log[ p(a,m) / (p(m)·p(a)) ]` を計算する。同時分布は介入ではなく共起カウントで求める。[リポジトリ確認] — [eval.py](https://github.com/facebookresearch/measuring-emergent-comm/blob/HEAD/measuring_emergent_comm/eval.py)
- **メッセージ分布のエントロピー**(公式コード `calc_entropy`):`H(M) = −Σ_m p(m) · log p(m)`。p(m) はエピソード平均の度数(自然対数、eps=1e-9 で平滑化)。EGG の `MessageEntropy` は同じ量を、メッセージ列全体を1つのシンボルとみなして bit(log2)で計算する。[リポジトリ確認] — [eval.py](https://github.com/facebookresearch/measuring-emergent-comm/blob/HEAD/measuring_emergent_comm/eval.py); [EGG language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- **Context independence(CI; Bogin et al. 2018 に由来)**(Lowe 公式コード `calc_context_indep`):p(a|c) と p(c|a) を共起度数から求め、各行動(概念)a について `c*(a) = argmax_c p(a|c)` を取り、`CI = (1/|A|) · Σ_a p(a|c*(a)) · p(c*(a)|a)`。Korbak らの実装も同型で、概念 c ごとに最頻記号 v_c を取り `p(v_c|c) · p(c|v_c)` を概念について平均する。[リポジトリ確認] — [eval.py](https://github.com/facebookresearch/measuring-emergent-comm/blob/HEAD/measuring_emergent_comm/eval.py); [Korbak et al. context_independence.py](https://github.com/tomekkorbak/measuring-non-trivial-compositionality/blob/HEAD/metrics/context_independence.py)
- **状態(意味)とメッセージの相互情報量**(EGG `mutual_info`):`I(X;Y) = H(X) + H(Y) − H(X,Y)`、各エントロピーは度数表から計算(bit)。[リポジトリ確認] — [EGG language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- Eccles et al. (2019) は positive signalling と positive listening を促す帰納バイアスを補助損失として定式化した。[検索確認] — [arXiv](https://arxiv.org/abs/1912.05676)

#### 2-C. Positive listening 系(受信者がメッセージで行動を変えるか)

- **Instantaneous coordination(IC)**(公式コード `calc_mutinfo` を別エージェント間に適用):エージェント i のメッセージと**相手** j の行動の相互情報量 `IC = Σ_m Σ_a p(a_j, m_i) · log[ p(a_j, m_i) / (p(m_i)·p(a_j)) ]`。共起カウントから計算する。[リポジトリ確認] — [eval.py](https://github.com/facebookresearch/measuring-emergent-comm/blob/HEAD/measuring_emergent_comm/eval.py)
- **Causal influence of communication(CIC)**(公式コード `calc_cic` / `get_p_a_given_do_c`):環境でメッセージ c を強制する介入を行い(`step_c_single`)、相手の方策ネットワークから `p(a | do(c))` を得る。送信者の方策から p(c) を得て `p(a,c) = p(a|do(c)) · p(c)` とし、`CIC = Σ_c Σ_a p(a,c) · log[ p(a,c) / (p(c)·p(a)) ]`(1ステップ CIC)。既定では 1000 個のランダムゲームで平均する。SC・IC は学習中にメッセージと行動のリストだけから追跡でき、CIC は保存済みモデルへのアクセスが必要。[リポジトリ確認] — [eval.py](https://github.com/facebookresearch/measuring-emergent-comm/blob/HEAD/measuring_emergent_comm/eval.py)
- Lowe et al. (2019) は CIC を、エージェントが受信メッセージに本当に行動を条件づけているかを検証する頑健な指標として提案している。[検索確認] — [alphaXiv overview](https://www.alphaxiv.org/abs/1903.05168); [arXiv](https://arxiv.org/pdf/1903.05168)
- Jaques et al. (2019) は反実仮想的に「自分が別の行動を取った場合の他者の行動分布の変化」を計算し、これを内発的報酬にした。Lazaridou & Baroni (2020) はこの系統を「あるエージェントのチャネルを黙らせたときの他エージェントの行動への効果を測り、有用な通信戦略を学ぶ内発的動機づけとする」手法として紹介している。[検索確認] — [PMLR](http://proceedings.mlr.press/v97/jaques19a.html); [Lazaridou & Baroni arXiv](https://arxiv.org/pdf/2006.02419)

#### 2-D. 構成性(compositionality)

- **Topographic similarity(topsim)**(EGG `TopographicSimilarity.compute_topsim`):意味の全ペア間距離とメッセージの全ペア間距離の **Spearman 順位相関**。既定は意味側が Hamming 距離、メッセージ側が編集距離(`editdistance(x,y) / ((len(x)+len(y))/2)` で正規化)。cosine / jaccard / euclidean も選べる。Korbak らの実装も Spearman 相関で、距離関数は引数で渡す。Emergent Communication at Scale の実装も Spearman 相関で、メッセージ側は長さで正規化した編集距離、意味側は cosine 距離を使う。[リポジトリ確認] — [EGG language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py); [Korbak topographic_similarity.py](https://github.com/tomekkorbak/measuring-non-trivial-compositionality/blob/HEAD/metrics/topographic_similarity.py); [emergent_communication_at_scale utils/language_measures.py](https://github.com/google-deepmind/emergent_communication_at_scale)
- **Positional disentanglement(posdis)**(EGG `Disent.posdis` → `gap_mi_first_second`):メッセージの各位置 j について、位置 j の記号 s_j と各属性 a_i の相互情報量 I(s_j; a_i) を計算し、最大値 I1 と2番目 I2 を取る。`posdis = (1/L') · Σ_j (I1_j − I2_j) / H(s_j)`。H(s_j)=0 の位置は和からも分母 L' からも除外する。[リポジトリ確認] — [EGG language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- **Bag-of-symbols disentanglement(bosdis)**(EGG `Disent.bosdis`):各メッセージを「語彙の各記号 v の出現回数 n_v」のヒストグラムに変換し(記号 0 = eos は除外)、位置の代わりに n_v に対して posdis と同じ計算を行う。語順に依存しない構成性を測る。[リポジトリ確認] — [EGG language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- posdis と bosdis は Chaabouni et al. (ACL 2020) が表現学習に着想を得て導入した。[検索確認 + リポジトリ確認] — [ACL Anthology](https://aclanthology.org/2020.acl-main.407/); [EGG language_analysis.py の docstring](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- **Tree reconstruction error(TRE; Andreas)**(公式コード `evals2.py`):各プリミティブに埋め込みベクトルを割り当て、導出木に沿って合成関数 `comp_fn` で合成した表現と、実際の表現との距離 `err_fn`(L1 や cosine)の総和を、埋め込みについて勾配法(RMSprop、既定 400 ステップ)で最小化する。残った誤差が TRE で、小さいほど構成的。[リポジトリ確認] — [jacobandreas/tre evals2.py](https://github.com/jacobandreas/tre/blob/HEAD/evals2.py)
- **Conflict count**(Korbak らの実装):「メッセージ位置 → 属性」の全順列について、各位置の各記号が最頻で対応する属性値以外に使われた回数(conflict)を数え、順列についての最小値を取る。0 なら完全に位置ごとの一対一対応。[リポジトリ確認] — [conflict_count.py](https://github.com/tomekkorbak/measuring-non-trivial-compositionality/blob/HEAD/metrics/conflict_count.py)
- **Korbak, Zubek & Rączaszek-Leonardi (2020) "Measuring non-trivial compositionality in emergent communication"**(arXiv:2010.15058、NeurIPS 2020 workshop "Talking to Strangers: Zero-Shot Emergent Communication")は、topographic similarity、context independence、disentanglement(posdis / bosdis)、TRE、conflict count、generalisation を共通 API で実装し、各指標が各種プロトコルをどう採点するかを比較した。[リポジトリ確認] — [tomekkorbak/measuring-non-trivial-compositionality](https://github.com/tomekkorbak/measuring-non-trivial-compositionality)
- Neural iterated learning の公式実装は "topological similarity" を構成性指標として世代ごとに記録し、数世代後にほぼ 1.0 に達するとしている。[リポジトリ確認] — [Joshua-Ren/Neural_Iterated_Learning](https://github.com/Joshua-Ren/Neural_Iterated_Learning)
- Dagan らの Cultural Evolution Engine は言語評価指標として Representational Similarity Analysis(RSA)と言語のエントロピーを実装している。[リポジトリ確認] — [gautierdag/cultural-evolution-engine](https://github.com/gautierdag/cultural-evolution-engine)

#### 2-E. 汎化・新しい相手への転移・学習容易性

- Chaabouni et al. (2020):入力空間が大きいとき創発言語は未知の合成概念に汎化できるが、それは高い構成性を必ずしも必要としない。一方、より構成的な言語は新しいエージェント(異なるアーキテクチャを含む)にとって学習・伝達しやすい。[検索確認(要約サイト経由)] — [ACL Anthology](https://aclanthology.org/2020.acl-main.407/); [Liner review](https://liner.com/review/compositionality-and-generalization-in-emergent-languages)
- **Ease of learning**(Chaabouni et al. 2022):創発言語が**新しい listener にどれだけ容易かつ速く伝達されるか**を、Lewis 実験で保存したチェックポイントを使って測る。[リポジトリ確認] — [emergent_communication_at_scale README](https://github.com/google-deepmind/emergent_communication_at_scale)
- **Generalisation 指標**(Korbak らの実装):固定プロトコルの sender に対して新しい receiver(LSTM)を学習させ、精度を測る。[リポジトリ確認] — [generalisation.py](https://github.com/tomekkorbak/measuring-non-trivial-compositionality/blob/HEAD/metrics/generalisation.py)
- EGG `pop`("Referential communication in heterogeneous communities of pre-trained visual deep networks"、arXiv:2302.08913)は「新しい referent への汎化」と「新しいエージェントへの汎化」を評価項目に挙げる。[リポジトリ確認] — [EGG pop README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/pop)
- ゼロショット創発コミュニケーションを扱う研究として "Quasi-Equivalence Discovery for Zero-Shot Emergent Communication"(arXiv:2103.08067)が検索結果に現れた(タイトルとURLのみ確認)。[検索確認(タイトルのみ)] — [arXiv](https://arxiv.org/pdf/2103.08067)

#### 2-F. 符号の効率性(Zipf's law of abbreviation)

- Chaabouni et al. (2019) "Anti-efficient encoding in emergent communication"(NeurIPS 2019)の実験ゲームは、頻度分布(powerlaw 等)つきの one-hot 入力を可変長メッセージで伝えるもので、「入力の頻度」と「メッセージ長」の関係を調べる設計になっている。[リポジトリ確認] — [EGG channel README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/channel)
- Kharitonov, Chaabouni, Bouchacourt & Baroni (2020) "Entropy Minimization In Emergent Languages"(ICML 2020)は、離散通信路の情報ボトルネック性を調べるゲーム群(EGG `language_bottleneck`)を使う。[リポジトリ確認] — [EGG README](https://github.com/facebookresearch/EGG); [arXiv](https://arxiv.org/pdf/1905.13687)

#### 2-G. 「通信が創発した」と主張する際の既知の落とし穴

- **Positive signaling は positive listening を含意しない**。Lowe et al. (2019) の中心的な結論。[検索確認] — [arXiv](https://arxiv.org/pdf/1903.05168)
- **メッセージを攪乱しても SC はほぼ変わらない**:受信メッセージを相手が観測する前にランダムに攪乱した場合、2×2 設定の speaker consistency は 0.198 ± 0.038、通常時は 0.202 ± 0.040。したがって SC は「聞かれている」証拠にならない。[検索確認] — [arXiv HTML](https://arxiv.org/html/1903.05168.pdf); [AAMAS PDF](https://www.ifaamas.org/Proceedings/aamas2019/pdfs/p693.pdf)
- SC は signaling の指標であって、メッセージがどう解釈されるかの指標ではない。また SC は「話者が入力ごとに異なるメッセージを使っているか」を測らない。[検索確認] — [arXiv](https://arxiv.org/pdf/1903.05168)
- **タスクに成功しても言語は解釈可能・構成的とは限らない**:Kottur et al. (2017) は、エージェントが発明した言語の大半は効果的(ほぼ完全な報酬)だが、解釈可能でも構成的でもないと結論した。memoryless な A-bot と最小語彙という制約を課す設定を調べている。[検索確認] — [arXiv](https://arxiv.org/abs/1706.08502); [ACL Anthology](https://aclanthology.org/D17-1321/)
- **汎化と構成性は別物**:Chaabouni et al. (2020) によれば汎化は高い構成性を必要としない。[検索確認] — [ACL Anthology](https://aclanthology.org/2020.acl-main.407/)
- **利害が一致しないと cheap talk は機能しない**:Cao et al. (2018) では利己的エージェントは接地されていないチャネルを有効に使えなかった。[検索確認] — [arXiv](https://arxiv.org/abs/1804.03980)
- **Joint exploration 問題**:Eccles et al. (2019) は、signalling / listening バイアスは「何らかの有用なプロトコル」を見つける助けになるが、joint exploration 問題を完全には解決しないと限界を述べている。[検索確認] — [arXiv](https://arxiv.org/pdf/1912.05676)
- **Language drift**:Lazaridou & Baroni (2020) は、マルチエージェント課題の圧力がプロトコルを人間言語から遠ざける language drift を、対話的学習と自然言語を組み合わせる際の主要課題と呼ぶ。[検索確認] — [arXiv](https://arxiv.org/pdf/2006.02419)
- **指標の未統一**:Peters et al. (2025) は、創発言語研究には統一的枠組みが欠けており、現行の指標は基本的特徴に偏って複雑な側面を捉えられていないと論じる。[検索確認] — [Springer](https://link.springer.com/article/10.1007/s10458-025-09691-y)
- **実装差による数値のずれ**:EGG は「後のバージョンでは一部の指標の集計方法が異なり、小さな食い違いが生じうる」ため、論文の再現には v1.0 を使うよう注意している。[リポジトリ確認] — [EGG channel README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/channel)
- **有限標本の影響**:EGG の docstring の例では、2属性を2位置で完全に一対一符号化した言語でも、1000 サンプルでの posdis は 1.0 ではなく 0.978656 になる。[リポジトリ確認] — [EGG language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- **(査読なしの実践報告)メッセージエントロピーだけでは証拠にならない**:MPE2 `simple_speaker_listener` を PPO で学習した個人プロジェクトの報告では、報酬が改善しメッセージエントロピーが最大値の 98〜99.6% でも、メッセージと目標の相互情報量は最大値の 0.9〜13.5% にとどまった(語彙は使い切っているが情報を運んでいない)。また同一設定の 3 seed で相互情報量が 99.7% / 0.0% / 55.3% に分かれ、単一 seed の結論が覆ったと報告している。[リポジトリ確認・査読なし] — [ara-5/multi-agent-system README](https://github.com/ara-5/multi-agent-system)

### Inferences
- **ルックアップ表エージェントでは全指標が厳密に計算できる**。送信表 S(意味→メッセージ)と受信表 R(メッセージ→行動)が決定的なら、意味の事前分布のもとで p(m)、p(a,m)、I(S;M)、H(M)、topsim、posdis を標本誤差なしに列挙計算できる。CIC の `p(a|do(m))` は受信表の行そのものなので、ニューラルネットで必要だった「モデルへの介入」が表引きで済む。
- **CIC 公式コードの癖**:`calc_cic` は p(a) を `np.mean(p_ac, axis=0)` で計算しており、厳密な周辺化(sum)と比べて 1/n_comm 倍になる。このため出力には定数 log(n_comm) が加わると考えられる。JS へ移植する際は定義どおり `p(a) = Σ_c p(a,c)` を使うべきである(コードを読んだうえでの調査者の推論。論文の式とは未照合)。
- **posdis の盲点**:エントロピー 0 の位置を平均から除外する実装なので、「1 つの位置だけが 1 属性を完全に符号化し、残りの位置が定数」という言語でも高得点になりうる。属性数とメッセージ長が等しい設定では、I(M;全属性) や成功率と併せて見る必要がある。
- **最低限の主張セット**:文献の指摘を合わせると、「通信が創発した」と言うには (1) 通信なし条件より成績が高い、(2) メッセージを攪乱・遮断すると成績が落ちる(介入)、(3) I(状態;メッセージ) が高い(signaling)、(4) CIC または I(メッセージ;受信者行動) が高い(listening)、(5) 複数 seed で再現する、の5点をそろえるのが安全である。
- 指標名の揺れに注意が必要である。Ren らのコードは "topological similarity"、EGG は "topographic similarity" と呼ぶが、コード上はどちらも意味距離とメッセージ距離の相関であり、同じ概念を指していると判断できる。

### Gaps
- **Brighton & Kirby (2006) "Understanding linguistic evolution by visualizing the emergence of topographic mappings"(Artificial Life 12(2))** は、検索予算切れのため本セッションで書誌を確認できなかった。topsim の原定義(Pearson か Spearman か、距離の取り方)は原典で要確認。EGG・Korbak・DeepMind の3実装はいずれも Spearman を使う。
- **Andreas (2019) "Measuring Compositionality in Representation Learning"(ICLR 2019、arXiv:1902.07181)** の書誌も検索では未確認(公式コード jacobandreas/tre の存在と中身のみ確認)。
- **Bogin, Geva & Berant (2018) "Emergence of Communication in an Interactive World with Consistent Speakers"** は Lowe のコード内コメント "(Bogin et al., 2018)" でしか確認できていない。
- Lowe et al. (2019) 論文中の数式表記・指標分類表・推奨事項の原文は読めていない。SC / IC / CI / CIC の式は公式コードからの復元である。
- [記憶ベース・未検証] Jaques et al. (2019) は speaker consistency(p(a|m) と p(m|a) のエントロピーに基づく [0,1] 正規化スコア)と instantaneous coordination(記号→相手の次行動、行動→相手の次行動の相互情報量)を導入し、Lowe et al. がそれを相互情報量の形に整理した。検索では Jaques 論文内の SC / IC の記述を確認できなかった。
- [記憶ベース・未検証] Chaabouni et al. (2019) の主結果:標準的な LSTM エージェントは高頻度入力ほど**長い**メッセージを割り当て(Zipf's law of abbreviation の逆 = anti-efficient)、メッセージ長へのペナルティを加えると人間言語に近い効率的符号になる。検索予算切れで確認できず、確認できたのはタイトル・会議・ゲーム定義のみ。
- [記憶ベース・未検証] Kharitonov et al. (2020) の主結果:メッセージのエントロピーはタスクに必要な最小限に近づく傾向がある。
- [記憶ベース・未検証] Cross-play / zero-shot coordination の定義(独立に学習した別 run のエージェント同士を組ませた成績。Hu, Lerer, Peysakhovich & Foerster 2020 "Other-Play for Zero-Shot Coordination"、ICML 2020)は本セッションで確認できなかった。
- [記憶ベース・未検証] Bouchacourt & Baroni (2018) "How agents see things"(EMNLP 2018):referential game のエージェントは概念ではなく低レベルの画像特徴で成功しうる(ノイズ画像でも通信が成立する)。確認できたのは、EGG signal_game が Bouchacourt のコードに基づくという記述のみ。
- Residual entropy(Resnick et al. 2020)など他の構成性指標は調査できなかった。

---

## 3. 主要サーベイ論文はタスクのタクソノミーと未解決問題について何を述べているか(書誌の検証を含む)

### Takeaway
指定された6本はすべて実在を確認でき、うち4本は査読つき媒体(IEEE Access、JAAMAS ×2、TMLR)に掲載されている。タクソノミーとして最も体系的なのは Peters et al. (2025) の「通信設定(エージェント数 × 協調タイプ)/ language games / language priors / language characteristics」と、Zhu et al. (2024) の Comm-MADRL 9 次元分類である。未解決問題としては、指標の未統一(Peters)、人間言語らしい性質が再現されないこと(Galke et al.)、language drift(Lazaridou & Baroni)が挙げられている。

### Cited Findings

- **Lazaridou & Baroni (2020) "Emergent Multi-Agent Communication in the Deep Learning Era"**:著者 Angeliki Lazaridou, Marco Baroni。arXiv:2006.02419(v1 2020-06-03、v2 2020-07-14、cs.CL)。dblp でも CoRR 収録のプレプリントとして登録されている。代表的な言語創発研究を科学的視点と応用的視点から概観する。RIAL(Foerster et al., 2016)を離散通信の "vanilla" モデルとして扱い、「各エージェントが受け取る唯一の学習信号はタスク報酬」と整理する。language drift への対策として Lee, Cho & Kiela (2019) の「創発通信 + 教師ありキャプション生成のマルチタスク」を挙げる。[検索確認] — [arXiv](https://arxiv.org/pdf/2006.02419); [dblp](https://dblp.org/rec/journals/corr/abs-2006-02419.html)
- **Brandizzi (2023) "Toward More Human-Like AI Communication: A Review of Emergent Communication Research"**:IEEE Access, vol. 11, pp. 142317–142340, 2023。arXiv 版は 2308.02541 で、タイトルは "Towards More Human-like AI Communication: ..."("Towards" と表記が異なる)。[検索確認] — [arXiv](https://arxiv.org/pdf/2308.02541); [IEEE Xplore 著者版PDF](https://ieeexplore.ieee.org/ielaam/6287639/10005208/10343141-aam.pdf)
- **Zhu, Dastani & Wang (2024) "A survey of multi-agent deep reinforcement learning with communication"**:著者 Changxi Zhu, Mehdi Dastani, Shihan Wang(Utrecht University)。Autonomous Agents and Multi-Agent Systems, vol. 38 (2024)、DOI 10.1007/s10458-023-09633-6。arXiv:2203.08975。AAMAS 2024 の JAAMAS track にも掲載(pp. 2845–2847)。分類次元として Controlled Goals、Communication Constraints、Communicatee Type、Communication Policy、Communicated Messages、Message Combination、Inner Integration、Learning … が挙げられており、第三者の概要によれば 9 次元の分類枠組みで既存 41 モデルを体系化している。[検索確認] — [Springer](https://link.springer.com/article/10.1007/s10458-023-09633-6); [AAMAS 2024 PDF](https://www.ifaamas.org/Proceedings/aamas2024/pdfs/p2845.pdf); [alphaXiv overview(第三者)](https://www.alphaxiv.org/overview/2203.08975v2)
- **Boldt & Mortensen (2024) "A Review of the Applications of Deep Learning-Based Emergent Communication"**:著者 Brendon Boldt, David R. Mortensen。Transactions on Machine Learning Research (TMLR), 2024。arXiv:2407.03302。機械学習・自然言語処理・言語学・認知科学にまたがる応用を対象とし、応用ごとに「範囲、創発通信が固有に貢献できる点、文献の要約、近い将来の研究への提言」を記す。EmeCom ワークショップ全年度の論文も収集している。[検索確認] — [mlanthology](https://mlanthology.org/tmlr/2024/boldt2024tmlr-review/); [arXiv](https://arxiv.org/pdf/2407.03302); [dblp TMLR 2024](https://dblp.org/db/journals/tmlr/tmlr2024.html)
- **Peters, Waubert de Puiseau, Tercan, Gopikrishnan, Lucas de Carvalho, Bitter & Meisen (2025) "Emergent language: a survey and taxonomy"**:Autonomous Agents and Multi-Agent Systems 39, 18 (2025)、DOI 10.1007/s10458-025-09691-y(Springer のオンライン公開日は 2025-03-07)。arXiv:2409.02645(2024年9月の初版タイトルは "A Survey on Emergent Language")。181 本の科学論文を包括的にレビューする。タクソノミーは communication settings、language games、language priors、language characteristics を扱い、communication settings はエージェント数(single agent / dual agent / population)と協調タイプ(cooperative / semi-cooperative / competitive)で分ける。[検索確認] — [Springer](https://link.springer.com/article/10.1007/s10458-025-09691-y); [arXiv](https://arxiv.org/abs/2409.02645)
- **Galke, Ram & Raviv (2022) "Emergent Communication for Understanding Human Language Evolution: What's Missing?"**:著者 Lukas Galke, Yoav Ram, Limor Raviv。arXiv:2204.10590(2022-04-22 投稿)。Emergent Communication Workshop at ICLR 2022(EmeCom @ ICLR 2022)で発表。構成性に関連する3つの現象(学習の容易さ、汎化、集団サイズ効果)を取り上げ、後二者はニューラルエージェントで十分に再現されていないと指摘する。原因として人間の言語進化を駆動する認知的・コミュニケーション的要因の欠如、具体的には**記憶の制約**と**話者・聞き手の役割交替**を挙げる。[検索確認] — [arXiv](https://arxiv.org/html/2204.10590v1); [ICLR 2022 virtual](https://iclr.cc/virtual/2022/8514)
- **(追加)Rita, Michel, Chaabouni, Pietquin, Dupoux & Strub (2024) "Language Evolution with Deep Learning"**:arXiv:2403.11958(2024-03-18)。Oxford Handbook of Approaches to Language Evolution 向けの章で、言語学者・認知科学者向けに深層学習と強化学習の基礎、主要な知見、限界、より現実的なシミュレーションへの取り組みを概説する。ケーススタディは Lewis referential game の一種である Visual Discrimination Game。[検索確認] — [arXiv](https://arxiv.org/abs/2403.11958)
- **(追加・2025–2026)"The Five Ws of Multi-Agent Communication: Who Talks to Whom, When, What, and Why — A Survey from MARL to Emergent Language and LLMs"**:TechRxiv(2025年9月)、後に arXiv:2602.11583。MARL ベース、emergent language、LLM 駆動の3系統の通信を扱う。「創発通信のサーベイは言語発達と解釈可能性に集中し、より広いマルチエージェント学習の議論から孤立しがち」と述べる。[検索確認(詳細は未確認)] — [TechRxiv](https://www.techrxiv.org/doi/full/10.36227/techrxiv.175760290.08279849/v1); [arXiv](https://arxiv.org/pdf/2602.11583v1)
- 検索の範囲では、創発通信の**評価指標やベンチマークそのもの**を主題とする 2025–2026 年のサーベイは見つからなかった(実行できたのは1クエリのみ)。[検索確認] — [検索結果中の最近接文献: The Five Ws …](https://www.techrxiv.org/doi/full/10.36227/techrxiv.175760290.08279849/v1)

### Inferences
- Peters et al. の「エージェント数 × 協調タイプ」の軸で見ると、GA シミュレータの第一候補(sender 1 + receiver 1 の協調的 signaling game)は "dual agent / cooperative" に、集団内でランダムに対戦させる拡張は "population / cooperative" に位置づけられる。
- Galke et al. が欠落要因とする「記憶制約」と「役割交替」は、GA 設定では (a) ゲノム長(表のサイズ)の制限、(b) 同一個体が sender 表と receiver 表の両方を持ち両役で評価される設計、として安価に導入できる。
- 6本のうち Lazaridou & Baroni (2020) と Galke et al. (2022) は査読つき論文誌ではない(前者は arXiv プレプリント、後者はワークショップ論文)。レポートでは掲載形態を区別して書くのがよい。

### Gaps
- 各サーベイの本文(タクソノミーの全項目、未解決問題の一覧、指標の表)は読めていない。上記は検索が返した要約の範囲に限られる。
- Zhu et al. の 9 次元目は検索結果で確認できなかった([記憶ベース・未検証] Training Schemes と記憶している)。「41 モデル」という数は第三者概要の記述で、論文本体では未確認。
- Brandizzi (2023) の著者フルネーム(Nicolo' Brandizzi、単著)は検索結果に明示されておらず、調査者の記憶による。IEEE Access の掲載月も情報源で食い違う(ResearchGate は 2023年1月と表示するが、プレプリントが 2023年8月なので整合しない)。
- Boldt & Mortensen の TMLR 巻号・ページは確認できなかった(TMLR は巻号を持たない運用と思われるが未確認)。
- Peters et al. の出版日は情報源で異なる(Springer は 2025-03-07 オンライン公開、Drexel の記録は 2025-06-01)。
- 検索結果にタイトルとURLだけ現れ、内容を確認していない関連文献(2023–2026):"Learning and communication pressures in neural networks: Lessons from emergent communication"(arXiv:2403.14427)、"ELCC: the Emergent Language Corpus Collection"(arXiv:2407.04158)、"Semantics and Spatiality of Emergent Communication"(arXiv:2411.10173)、"Humanlike Emergent Language in Multi-Agent Systems"(AAMAS 2025)、"From Grunts to Lexicons: Emergent Language from Cooperative Foraging"(arXiv:2505.12872)、"Morpheme Induction for Emergent Language"(arXiv:2510.03439)、"Inductive Bias for Emergent Communication in a Continuous Setting"(arXiv:2306.03830)、"Models of symbol emergence in communication: a conceptual review and a guide for avoiding local minima"(arXiv:2303.04544)。

---

## 4. どんなツールキット/リファレンス実装があるか(EGG、PettingZoo MPE、JavaScript・ブラウザのデモ)

### Takeaway
離散通信の signaling / referential game には EGG(PyTorch、指標コールバック付き)が、通信つき MARL タスクには MPE2(旧 PettingZoo MPE)と JaxMARL(switch riddle、traffic junction、predator-prey、Hanabi、MPE を収録)が現行のリファレンス実装である。ブラウザで動く例として確認できたのは NetLogo の "Signaling Game" モデル(状態・信号とも最大8、Skyrms 流の強化学習)と、学習済み方策をブラウザで推論する個人プロジェクト1件で、現代的な創発通信タスクを JavaScript だけで実装した公開デモは確認できなかった。

### Cited Findings

- **EGG(Emergence of lanGuage in Games)**:離散チャネル通信のマルチエージェントゲームを素早く実装するための PyTorch ツールキット。主な機能は、単一記号または可変長・離散または連続の通信プリミティブ(FFN / RNN / GRU / LSTM / Transformer)、単一ペアとエージェント集団の両対応、REINFORCE と Gumbel-Softmax 緩和による通信路最適化の共通インターフェース、グリッドサーチ用ツール。Gumbel-Softmax 最適化はゲームの損失が微分可能な場合のみ対応する。概要論文は EMNLP 2019 Demo(ACL Anthology D19-3010)。リポジトリの引用指定は Kharitonov, Dessì, Chaabouni, Bouchacourt & Baroni (2021) "EGG: a toolkit for research on Emergence of lanGuage in Games"。[リポジトリ確認] — [facebookresearch/EGG README](https://github.com/facebookresearch/EGG); [EMNLP'19 Demo paper](https://aclanthology.org/D19-3010/)
- EGG の実装済みゲーム:`basic_games`(reconstruction / discrimination、入力はテキストファイル)、`signal_game`(Lewis signaling game の現代版)、`simple_autoenc`(one-hot の可変長メッセージ自己符号化)、`mnist_autoenc`(MNIST を1記号で送る)、`mnist_vae`、`summation`(a^n b^n 文法の認識)、`external_game`(CSV 入力の signaling game)、`channel`、`objects_game`、`compo_vs_generalization`、`compo_vs_generalization_ood`(Auersperger & Pecina, NAACL SRW 2022 "Defending Compositionality in Emergent Languages")、`language_bottleneck`、`pop`、`template`。[リポジトリ確認] — [EGG README](https://github.com/facebookresearch/EGG)
- EGG の分析用コールバック(`egg/core/language_analysis.py`):`MessageEntropy`、`TopographicSimilarity`、`Disent`(posdis / bosdis)、`PrintValidationEvents`(検証集合の入力・ラベル・メッセージ・受信者出力をすべて出力)。[リポジトリ確認] — [language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- **MPE2(Farama Foundation)**:「粒子エージェントが(場合により)移動し、通信し、互いを見て、押し合い、固定 landmark と相互作用する、通信志向の環境群」。`pip install mpe2`。PettingZoo 1.27 以降では `mpe2` を import して環境を登録し、AEC または Parallel API を選ぶ。2026-12-08 時点の HEAD には `simple_speaker_listener_v4`、`simple_reference_v3`、`simple_spread_v4`、`simple_tag_v4`、`simple_world_comm_v3`、`simple_crypto_v3`、`simple_adversary_v3`、`simple_push_v3` に加えて `collect_treasure_v1`、`simple_formation_v2`、`simple_line_v2` があり、一部の環境に curriculum や部分観測(`num_agent_neighbors`、`radius`)のオプションが追加されている。[リポジトリ確認] — [Farama-Foundation/MPE2](https://github.com/Farama-Foundation/MPE2)
- **OpenAI multiagent-particle-envs** は Archive 状態で、保守版として PettingZoo を案内している。[リポジトリ確認] — [openai/multiagent-particle-envs](https://github.com/openai/multiagent-particle-envs)
- **JaxMARL**(arXiv:2311.10090):JAX による MARL 環境・アルゴリズム集。README の環境表に MPE("Communication orientated tasks in a multi-agent particle world")、Hanabi、Overcooked、SMAX、STORM などを載せ、リポジトリには `switch_riddle`、`traffic_junction_grid`、`predator_prey_grid` の実装と README がある。traffic junction と predator-prey は IC3Net の参照実装を移植し、遷移を参照実装と突き合わせてテストしているとする。[リポジトリ確認] — [FLAIROx/JaxMARL](https://github.com/FLAIROx/JaxMARL)
- **Foerster et al. (2016) の公式実装**(Torch / Lua)は switch riddle と colour-digit MNIST を含み、PyTorch 再実装(minqi/learning-to-communicate-pytorch)と Colab の簡易版へのリンクを掲載している。[リポジトリ確認] — [iassael/learning-to-communicate](https://github.com/iassael/learning-to-communicate)
- **Lowe et al. (2019) の公式実装**:MCG 上で REINFORCE エージェントを学習する `main.py`(既定で各エージェントの報酬と SC を表示、`--verbose` で IC と行動予測精度も表示)、CIC を計算する `eval.py` の `calc_model_cic`、MCG 環境単体の `mcg.py`。ライセンスは CC BY 4.0。[リポジトリ確認] — [facebookresearch/measuring-emergent-comm](https://github.com/facebookresearch/measuring-emergent-comm)
- **構成性指標の再利用可能な実装**:Korbak らのリポジトリは全指標を共通 API(`metrics.base.Metric`、`protocols.Protocol`)で実装している。[リポジトリ確認] — [tomekkorbak/measuring-non-trivial-compositionality](https://github.com/tomekkorbak/measuring-non-trivial-compositionality)
- **ブラウザで動く例 1:NetLogo "Signaling Game"(Wilensky, 2016)**。NetLogo Models Library の Sample Models / Philosophy に収録。David Lewis の signaling game を Brian Skyrms (2006) の定式化で実装し、**状態・信号とも最大8**まで設定できる。毎 tick、(1) 世界状態をランダムに選ぶ、(2) sender が状態を知覚する、(3) sender が信号を選ぶ、(4) receiver が信号を知覚する、(5) receiver が状態を推測する、の順に進み、通信が成功すると sender・receiver 双方で「その状態とその信号の結びつき」が強化される。sender の「状態→信号」確率表と receiver の「信号→状態」確率表を表示し、状態数が信号数より多いと生じる "bottleneck"、信号が余ると生じる "synonyms" を観察課題にしている。初期の成功確率は2状態で50%、4状態で25%。[リポジトリ確認] — [NetLogo/models: Signaling Game.nlogox](https://github.com/NetLogo/models/blob/HEAD/Sample%20Models/Philosophy/Signaling%20Game.nlogox); [モデル配布ページ](http://ccl.northwestern.edu/netlogo/models/SignalingGame)
- **ブラウザで動く例 2(個人プロジェクト・査読なし)**:`ara-5/multi-agent-system` は MPE2 の `simple_spread` / `simple_tag` / `simple_speaker_listener` を PPO(Stable-Baselines3)で学習し、エクスポートした重みで**ブラウザ内推論**を行う `web_demo/`(index.html + data)を含む。メッセージ↔目標の相互情報量、混同行列、プラセボ補正つきの因果介入("Causal Audit")を可視化する。[リポジトリ確認] — [ara-5/multi-agent-system](https://github.com/ara-5/multi-agent-system)

### Inferences
- EGG の `PrintValidationEvents` が出力する「入力・メッセージ・受信者出力の全列挙」は、GA シミュレータで保存すべきログ形式の雛形になる。意味 × メッセージ × 行動の3つ組を世代ごとに保存しておけば、2節の指標はすべて後から計算できる。
- NetLogo の Signaling Game は学習則が強化学習(成功した結びつきの強化)であり GA ではないが、「状態数・信号数を 2〜8 で変えて bottleneck と synonym を観察する」という課題設定と確率表の表示は、ブラウザ GA シミュレータの UI 設計にそのまま転用できる。
- 現行のリファレンス実装はすべて Python(PyTorch / JAX)または Lua であり、JS への移植は自前実装が前提になる。ただし確認済みの環境定義(1節の表)は数十行で書ける規模である。

### Gaps
- Web 検索の上限に達したため、「JavaScript / ブラウザで動く signaling game・創発通信デモ」を対象にした検索は実行できなかった。上記2件は別目的の検索と調査者の事前知識から辿り着いたもので、網羅性はない。「公開デモは確認できなかった」は「存在しない」を意味しない。
- [記憶ベース・未検証] NetLogo のモデルは NetLogo Web(netlogoweb.org)によりブラウザ上で実行できる。本セッションでは NetLogo Web での当該モデルの動作を確認していない。
- EGG の EMNLP 2019 デモ論文(Kharitonov, Chaabouni, Bouchacourt & Baroni, "EGG: a toolkit for research on Emergence of lanGuage in Games"、arXiv:1907.00852)の著者・ページは、リポジトリ README の ACL Anthology リンク(D19-3010)以外では確認できていない。README の引用指定(2021、著者5名)とは著者構成が異なる点に注意。
- PettingZoo 公式ドキュメントのページは取得できず、PettingZoo 側に残る MPE のバージョンと非推奨の正確な時期は未確認。
- ReferentialGym、ELCC、XferBench など他のツール・コーパスは調査できなかった。

---

## 5. どのタスクが GA(ルックアップ表や極小ニューラルネット)で解ける小ささか、どの指標がメッセージログから安価に計算できるか

### Takeaway
公式実装で確認できた規模から判断すると、ルックアップ表の GA にそのまま載るのは、Lewis signaling / referential game(状態・信号 2〜8)、属性値 referential game(2属性 × 4〜8値、長さ2)、離散化した speaker-listener(色3・記号3)、switch riddle(n=3、1ビット、6ステップ)、Task & Talk(64物体、語彙3と4、2往復)、colour-digit の記号版(1ビット)である。指標は成功率、H(M)、I(S;M)、SC、IC、CI、CIC、topsim、posdis、bosdis、conflict count のいずれも度数表か表引きで計算でき、意味数が16〜64ならブラウザでも毎世代計算できる。

### Cited Findings

- **Lewis signaling game の最小規模**:NetLogo の Signaling Game は状態 2〜8、信号 2〜8、sender 1 + receiver 1 で成立し、方策は「状態→信号」と「信号→状態」の2つの表で表現される。[リポジトリ確認] — [NetLogo Signaling Game](https://github.com/NetLogo/models/blob/HEAD/Sample%20Models/Philosophy/Signaling%20Game.nlogox)
- **属性値 referential game の小規模設定**:Neural iterated learning の公式実装の既定は属性 2 個(`ATTRI_SIZE=2`)× 各 8 値(`NUM_SYSTEM=8`)= 64 物体、メッセージ長 2(`MSG_MAX_LEN = ATTRI_SIZE`)、語彙 8(`MSG_VOCSIZE = NUM_SYSTEM`)、listener の候補数 15(`sel_candi=15`)。[リポジトリ確認] — [Neural_Iterated_Learning utils/conf.py](https://github.com/Joshua-Ren/Neural_Iterated_Learning)
- EGG の `objects_game` は `perceptual_dimensions` で任意の属性数・値数を指定でき(例 [3,4,5,1] → 60 通り)、`compo_vs_generalization` の既定は `n_attributes=4, n_values=4`(256 通り)。[リポジトリ確認] — [EGG objects_game README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/objects_game); [compo_vs_generalization/train.py](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/compo_vs_generalization)
- **Task & Talk** は 64 物体(3属性 × 4値)、Q 語彙 3、A 語彙 4、2 往復で、報酬は +1 / −10。[リポジトリ確認] — [lang-emerge](https://github.com/batra-mlp-lab/lang-emerge)
- **simple_speaker_listener** は目標色 3 通り・記号 3 個・listener 行動 5 種で、speaker の観測は 3 次元、listener は 11 次元。[リポジトリ確認] — [MPE2 simple_speaker_listener.py](https://github.com/Farama-Foundation/MPE2/blob/HEAD/mpe2/simple_speaker_listener/simple_speaker_listener.py)
- **Switch riddle** は n=3 で 6 ステップ(4n−6)、通信 1 ビット、環境行動 2 種(tell / none)、観測は入室の有無(と入室時の電球状態)。[リポジトリ確認] — [Switch.lua](https://github.com/iassael/learning-to-communicate/tree/HEAD/code); [JaxMARL switch_riddle README](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/switch_riddle)
- **Colour-digit ゲーム**は 2 体・2 ステップ・1 ビット・行動 2 値で、報酬は数字のパリティと色だけの関数。[リポジトリ確認] — [ColorDigit.lua](https://github.com/iassael/learning-to-communicate/tree/HEAD/code)
- **Lever pulling** は各エージェントの観測が自分の ID のみ、行動はレバー m 本(論文再現設定 m=5)から1本。[リポジトリ確認] — [CommNet levers README](https://github.com/facebookarchive/CommNet/tree/HEAD/levers)
- **Matrix communication game** は 2 体・行動 2・語彙 4 だが、利得行列が毎ステップ連続値の乱数(3 × 標準正規)で生成される。`game='fixed'` モードではユーザー指定の利得行列集合からサンプルすることもできる。[リポジトリ確認] — [mcg.py](https://github.com/facebookresearch/measuring-emergent-comm/blob/HEAD/measuring_emergent_comm/mcg.py)
- **Predator-prey(easy)** は 3 体・5×5・vision 0・20 ステップ、**traffic junction(easy)** は 7×7・最大 5 台・行動 2 種・20 ステップ。[リポジトリ確認] — [JaxMARL predator_prey_grid](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/predator_prey_grid); [JaxMARL traffic_junction_grid](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/traffic_junction_grid)
- **Hanabi** は 2 人でも観測 658 特徴・行動 21 種。[リポジトリ確認] — [JaxMARL hanabi README](https://github.com/FLAIROx/JaxMARL/tree/main/jaxmarl/environments/hanabi)
- **ログだけで計算できる指標**:SC・IC・エントロピー・CI は Lowe の公式コードで「行動とメッセージのリストだけを取り、モデルへのアクセスを必要としない指標」に分類されている。CIC は「モデルへのアクセスが必要」。[リポジトリ確認] — [eval.py](https://github.com/facebookresearch/measuring-emergent-comm/blob/HEAD/measuring_emergent_comm/eval.py)
- topsim は意味とメッセージの全ペア距離(`pdist`)と Spearman 相関だけで、posdis / bosdis は属性・位置(または記号カウント)ごとの度数表から求まる相互情報量とエントロピーだけで計算される。[リポジトリ確認] — [EGG language_analysis.py](https://github.com/facebookresearch/EGG/blob/main/egg/core/language_analysis.py)
- conflict count は「位置→属性」の全順列を列挙するので、計算量はメッセージ長の階乗に比例する。[リポジトリ確認] — [conflict_count.py](https://github.com/tomekkorbak/measuring-non-trivial-compositionality/blob/HEAD/metrics/conflict_count.py)
- TRE は埋め込みの勾配最適化(RMSprop 400 ステップ)を要する。[リポジトリ確認] — [tre evals2.py](https://github.com/jacobandreas/tre/blob/HEAD/evals2.py)

### Inferences

**GA 適性の評価(調査者の判断。A = ルックアップ表でそのまま、B = 記号化・離散化すれば表または極小 NN で可、C = 不向き)**

| タスク | GA 用の縮約案 | ゲノムの目安 | 適性 | 得られる指標 |
|---|---|---|---|---|
| Lewis signaling game | 状態 N=4〜8、信号 M=4〜8、行動 N | sender 表 N 個 + receiver 表 M 個の整数 | A | 成功率、H(M)、I(S;M)、CIC、同義語・bottleneck の数 |
| 属性値 referential / reconstruction | 2属性 × 4値 = 16 意味、長さ 2、語彙 4(または 3属性 × 2値 = 8 意味) | sender 16×2、receiver 16×2 | A | 上記 + topsim、posdis、bosdis、conflict count、未見の組合せへの汎化 |
| Speaker-listener(離散版) | 移動を省き「listener が landmark 3 個から1つ選ぶ」に置換 | 3 + 3 | A(Lewis game N=3 と等価) | 成功率、I(S;M)、CIC |
| Speaker-listener(原型) | 2D 移動を残し、listener を 11 入力 → 5 出力の極小 NN に | 重み数十〜百個 | B | 平均距離、メッセージ攪乱時の距離悪化 |
| Switch riddle n=3 | 入力 =(入室中か、電球、時刻または自分の入室回数) | 表の項目数は数十 | B(時刻・記憶の符号化が必要) | 成功率、通信なし(電球固定)との差、プロトコルの決定木 |
| Colour-digit(記号版) | MNIST 画像を(色 2値、数字パリティ 2値)の記号に置換 | 4 状態 × 2 ステップ | A | 期待報酬、1ビットが何を符号化するか |
| Task & Talk | 64 物体、Q 3 記号、A 4 記号、2 往復 | A-bot が memoryless なら小さい | B(2往復ぶんの履歴が必要) | 成功率、未見の物体への汎化、対話木 |
| Lever pulling | プール 10、レバー 3 など | ID → レバー(通信なしなら表1つ) | B(離散メッセージの同時ブロードキャストに再定義が必要) | 相異なるレバーの割合 |
| Matrix communication game | 固定の利得行列集合(協調ゲーム数種)に限定 | 行列 ID → メッセージ、メッセージ → 行動 | B | SC、IC、CIC |
| Predator-prey / traffic junction(easy) | 視野 0〜1、離散メッセージ 1〜2 ビット | 極小 NN | B(評価コストが高い) | 成功率、通信なし比 |
| Negotiation、Hanabi、simple_world_comm | — | — | C | — |

- **第一候補は「属性値 referential / reconstruction game(16 意味、長さ 2、語彙 4)」**と考えられる。成功率に加えて構成性指標(topsim、posdis)まで意味のある値が出る最小規模であり、Ren et al.(64 物体・長さ 2・語彙 8)や Chaabouni et al. (2020) の設定と直接比較できる形になるためである。
- **計算コストの見積もり**(意味数 K、語彙 V、長さ L):H(M)、I(S;M)、SC、IC、CI は O(K) の度数集計。CIC は receiver 表から O(V^L × 行動数)。topsim は K(K−1)/2 ペアの距離と順位相関で、K=16 なら 120 ペア、K=64 でも 2016 ペア。posdis / bosdis は O(L × 属性数 × K)。conflict count は L! 通りの順列を回すが L=2〜3 なら無視できる。いずれも毎世代ブラウザで計算できる規模。TRE と ease-of-learning は反復最適化を要するため、最終世代のみ、または数世代おきの計算が現実的。
- **GA 固有の ease-of-learning 代替**:Chaabouni et al. (2022) の ease of learning は勾配で新 listener を学習させるが、GA 設定では「sender 表を固定し、ランダム初期化した receiver 集団だけを GA で進化させて成功率が閾値に届くまでの世代数」で代替できる。
- **Cross-play の代替**:独立な GA run(別 seed)で進化した sender と receiver を組ませた成功率を測れば、プロトコルが run 固有の恣意的規約かどうかを確認できる(Lewis game では規約が恣意的なので低くなるのが自然で、それ自体が「規約の創発」の証拠になる)。
- **Zipf 分析の最小構成**:Chaabouni et al. (2019) の `channel` ゲームに倣い、意味の出現頻度を powerlaw にし、可変長メッセージ(eos 記号つき)を許して「頻度順位 × メッセージ長」をプロットすればよい。メッセージ長ペナルティの有無を比較条件にできる。

### Gaps
- 上の GA 適性の表は、環境定義の規模からの推論であり、「GA で実際に解けた」という実証を本セッションで確認したものではない(GA / ES で現代的タスクを解いた文献の検索は実行できなかった。6節参照)。
- Lewis signaling game で進化的ダイナミクスが partial pooling 均衡に陥る条件など、古典的な進化ゲーム理論の知見(Skyrms ほか)は本調査の範囲外で、別の調査担当の領域と想定している。
- [記憶ベース・未検証] Li & Bowling (2019) の設定は 8 色 × 4 形 = 32 物体、メッセージは 2 トークン(語彙 8)、候補 5 個の referential game。GA 適性 A の具体例になりうるが、検索予算切れで確認できなかった(原典: https://arxiv.org/abs/1906.02403)。
- Switch riddle を表形式の方策で解けるかは、エージェントに与える内部記憶の設計に依存する。原実装は RNN(128 ユニット)を使っており、表形式での可解性は未確認。

---

## 6. 勾配ではなく進化的アルゴリズム/集団ベース/文化進化的手法で、これらの現代的タスクを明示的に解いた論文はあるか

### Takeaway
確認できた範囲では、現代の創発通信タスクに「進化」を持ち込んだ研究の主流は、**世代交代・エージェントの置換・模倣といった文化進化(cultural / generational transmission)を、世代内の勾配学習と組み合わせたもの**であり、重みそのものを GA で進化させる研究は確認できなかった。Cogswell et al. (2019)、Ren et al. (2020)、Dagan et al.、Chaabouni et al. (2022) の公式コードは、いずれも「定期的に個体を初期化し直す/置換する」ことを構成的な言語への圧力として実装している。

### Cited Findings

- **Cogswell, Lu, Lee, Parikh & Batra (2019) "Emergence of Compositional Language with Deep Generational Transmission"**(arXiv:1904.09067):Kottur et al. の Task & Talk のコードを土台に、単純な参照ゲームを解くために通信を学ぶ**エージェント集団**を学習・評価する。置換(replacement)方式は Single No Replacement / Single Random / Single Oldest / Multi No Replacement / Multi Uniform Random / Multi Epsilon Greedy / Multi Oldest の7種。`--kill-epoch`(置換の周期)、`--kill-policy`(どの bot を置換するか)、`--kill-type-policy`(`both` = 常に Q-bot と A-bot を1体ずつ、`alternate` = 交互)で制御する。モデル条件は Memoryless + Minimal Vocab / Overcomplete / Minimal Vocab / Memoryless + Overcomplete。データは独自データ(4-fold 交差検証)と Kottur らのデータ。[リポジトリ確認] — [mcogswell/evolang README / options.py](https://github.com/mcogswell/evolang); [arXiv](https://arxiv.org/abs/1904.09067)
- **Ren et al.(Neural Iterated Learning)"Compositional languages emerge in a neural iterated learning model"**(ICLR 2020、公式リポジトリの表記は "Compositional language emerge in a neural iterated learning"。著者列は Gaps 参照):公式実装は世代ループ(既定 `max_gen=80`)の中で3フェーズを回す。**Phase B(interacting)**:開始時に listener を再初期化し、speaker と listener がゲームをプレイして更新(既定 `Ig=3000` ラウンド、REINFORCE)。**Phase C(transmitting)**:学習済みの2体にゲームをさせて次世代用の(物体, メッセージ)データを生成する。ゲームに失敗した対はランダムなメッセージに置き換える。**Phase A(learning)**:再初期化した speaker を前世代のデータで事前学習する(既定 `Ia=1200` ラウンド)。README は「数世代後に topological similarity がほぼ 1.0 まで上がる」と述べる。[リポジトリ確認] — [Joshua-Ren/Neural_Iterated_Learning README / train.py / utils/conf.py](https://github.com/Joshua-Ren/Neural_Iterated_Learning)
- **Dagan, Hupkes & Bruni "Co-evolution of language and agents in referential games"**(arXiv:2001.03361)に対応する Cultural Evolution Engine:`BaseAgent`(torch モデルのラッパーで、読み書き、culling、年齢・精度・損失の追跡を担う)と `BaseCEE`(2つの集団を管理し、そこからサンプルし、cull する)で構成される。既定値は `population-size=16`、`culling-interval=5000` イテレーション、`culling-rate=0.25`、`culling-mode=random`、`vocab-size=5`、`max-length=5`、50万イテレーション。`--evolution` フラグは「ランダム再初期化の代わりに evolution を使う」(`evolution-mode` 既定 `best`)。比較対象として 2 体のみの baseline がある。[リポジトリ確認(論文タイトルと arXiv 番号は検索確認)] — [gautierdag/cultural-evolution-engine](https://github.com/gautierdag/cultural-evolution-engine); [arXiv](https://arxiv.org/pdf/2001.03361)
- **Chaabouni et al. (2022) "Emergent Communication At Scale"**(ICLR 2022):集団に対する動力学として、speaker 間の **imitation**(`ImitationMode`: BEST / RANDOM / WORST、既定 BEST)と **reset**(`ResetMode`: PAIR / SPEAKER / LISTENER)を実装している。`imagenet_imitation` sweep は speaker 10・listener 10・生徒 4 体(`nbr_students=4`)・`imitation_step=10`。リポジトリの説明は「集団が referential game を解くための、さまざまな動力学と RL アルゴリズムを探る」。[リポジトリ確認] — [google-deepmind/emergent_communication_at_scale](https://github.com/google-deepmind/emergent_communication_at_scale)
- **異種アーキテクチャの集団**:EGG `pop` は "Referential communication in heterogeneous communities of pre-trained visual deep networks"(arXiv:2302.08913)に基づき、ResNet・ViT・Swin など異なるアーキテクチャのエージェント集団でも創発通信が頑健であること、新しいエージェントへの汎化を扱う。[リポジトリ確認] — [EGG pop README](https://github.com/facebookresearch/EGG/tree/main/egg/zoo/pop)
- **世代交代のない強化学習版**:NetLogo の Signaling Game は、ランダムな信号使用から出発し、成功した「状態—信号」の結びつきを強化するだけで規約が収束しうること(Skyrms 2006)を示すモデルで、勾配法ではない単純な学習則でも Lewis game の規約が創発する例になっている。[リポジトリ確認] — [NetLogo Signaling Game](https://github.com/NetLogo/models/blob/HEAD/Sample%20Models/Philosophy/Signaling%20Game.nlogox)
- Galke et al. (2022) は、ニューラルエージェントで人間の集団サイズ効果が十分に再現されていないと指摘しており、集団ベースの創発通信はなお未解決問題とされている。[検索確認] — [arXiv](https://arxiv.org/html/2204.10590v1)

### Inferences
- 上の4つの公式実装に共通する機構は「**定期的に一部の個体を白紙に戻す → 残った個体または前世代のデータから再学習させる**」ことである。これは遺伝的アルゴリズムの選択・交叉・突然変異とは別の機構で、言語に「新参者が学びやすいこと」という淘汰圧をかけている。したがってこれらを「GA で創発通信タスクを解いた先行例」と書くのは不正確で、「文化進化的・世代的伝達」と書くべきである。
- 学生の GA 設定に移植できる要素は次の3点と考えられる。(1) Cogswell 流の置換:数世代ごとに receiver 集団の一部をランダム個体に置換し、sender が新参の receiver にも通じる符号を持つよう圧力をかける。(2) Ren 流の伝達ボトルネック:次世代の初期集団を、前世代の(意味, メッセージ)対の一部だけから再構成する。(3) Chaabouni 流の模倣:適応度の高い sender の表を他個体へ部分コピーする(GA の交叉・エリート保存と自然に対応する)。
- Dagan らのコードの `--evolution`(culling 後の補充を「ランダム再初期化」ではなく「best からの evolution」にする)は、確認できた中で GA の選択に最も近い操作である。ただし README からは、進化させる対象が重みなのかアーキテクチャなのかを判別できない。

### Gaps
- **最重要の欠落**:「referential game / MPE / switch riddle などの現代的タスクを、勾配を一切使わない GA・進化戦略(ES)・neuroevolution で解いた論文」を対象とする検索は、検索上限のため**実行できなかった**。したがって「確認できなかった」は「存在しない」を意味しない。追加検索が必要なら、ユーザーのフォローアップメッセージで続行できる。
- **Li & Bowling (2019) "Ease-of-Teaching and Language Structure from Emergent Communication"(NeurIPS 2019、arXiv:1906.02403)** は検索予算切れで書誌・内容とも本セッションでは確認できなかった。[記憶ベース・未検証] listener を定期的にリセットして新しい listener に教え直させると、「教えやすさ」の圧力がかかり、言語がより構成的になる(topographic similarity が上がる)という内容。
- [記憶ベース・未検証] Cogswell et al. (2019) の主結果は、エージェントの定期的置換(世代的伝達)により、未見の属性組合せへの構成的汎化が改善するというもの。確認できたのは論文タイトルとコードの機能のみ。
- [記憶ベース・未検証] Dagan, Hupkes & Bruni の掲載先は EACL 2021。主張は、言語の文化進化とエージェントのアーキテクチャ進化(DARTS 系の探索空間)を共進化させると、言語の学習しやすさと構造性が向上するというもの。README では論文への言及がなく、コードと論文の対応は、リポジトリ所有者名(gautierdag)と内容からの推定である。
- [記憶ベース・未検証] Ren et al. (2020) の著者は Yi Ren, Shangmin Guo, Matthieu Labeau, Shay B. Cohen, Simon Kirby。リポジトリで確認できたのはタイトル・会議名(ICLR 2020)・所有者名のみ。
- [記憶ベース・未検証] 関連する集団・伝達系の文献(いずれも本セッションで未確認):Guo et al. (2019) "The Emergence of Compositional Languages for Numeric Concepts Through Iterated Learning in Neural Agents"、Lu et al. (2020) "Countering Language Drift with Seeded Iterated Learning"(ICML 2020)、Rita et al. (2022) "On the role of population heterogeneity in emergent communication"(ICLR 2022)、Michel et al. (2023) "Revisiting Populations in multi-agent Communication"(ICLR 2023)、Kim & Oh (2021) "Emergent Communication under Varying Sizes and Connectivities"(NeurIPS 2021)、Graesser, Cho & Kiela (2019) "Emergent Linguistic Phenomena in Multi-Agent Communication Games"(EMNLP 2019。arXiv:1901.08706 のタイトルのみ検索結果で確認)。
- 深層学習以前の進化計算による信号創発研究(1990年代〜2000年代の ALife 系)は本調査の範囲外。
