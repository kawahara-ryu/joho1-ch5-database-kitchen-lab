/**
 * 共通テスト実戦演習 ＆ LegoSuite 全マシマシ統合モジュール
 * 対象: （5章体験型）データベース食堂の表結合キッチン_データベース
 */
(function initCh5DatabaseSuite() {
    if (typeof LegoSuite === 'undefined') return;

    const sound = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : null;
    const APP_ID = 'ch5-database';
    const PASSCODE = '排他制御なしで限定プリンがマイナス1個';

    let suiteScore = 0;
    const syncStampIfReady = () => {
        if (typeof LegoUI !== 'undefined' && LegoUI.recordStamp) {
            LegoUI.recordStamp(APP_ID, {
                title: 'データベース食堂の表結合キッチン_データベース',
                chapter: 5,
                charName: '店主トマトマン＆DBMSシバ管理長',
                bestScore: Math.max(1800, suiteScore),
                rank: suiteScore >= 2400 ? 'SSS' : 'AAA',
                passcode: PASSCODE
            });
        }
    };

    const suite = LegoSuite.create({
        appId: APP_ID,
        appTitle: 'データベース食堂の表結合キッチン_データベース',
        chapter: 5,
        unitTitle: 'リレーショナルDB（主キー・結合/選択/射影・排他制御＆復旧）',
        charName: '食堂店主トマトマン＆DBMSシバ管理長',
        mascotSrc: './tomato_master.jpg',
        mascotQuote: '行(横)を切り抜くのが選択、列(縦)を切り抜くのが射影！排他制御でプリン在庫を守るぜ！',
        passcode: PASSCODE,
        sound,
        getScore: () => suiteScore,
        addScore: (pts) => {
            suiteScore += pts;
            if (suiteScore >= 1200) syncStampIfReady();
        },
        onMiss: () => {},
        jobLadder: [
            { minScore: 0, title: '伝票整理見習い' },
            { minScore: 1000, title: '主キー鑑定スタッフ' },
            { minScore: 2200, title: 'SQL結合＆射影シェフ' },
            { minScore: 3400, title: '伝説のDBMS料理長' }
        ],
        cramFormulas: [
            { head: '表の3大用語とキー', body: '行＝レコード / 列＝カラム(属性) ／ 主キー＝重複・NULL禁止 ／ 外部キー＝他表の主キー参照' },
            { head: '関係代数 3大操作', body: '結合(共通キーで2表を連結) / 選択(条件に合う【行・横】抽出) / 射影(必要な【列・縦】抽出)' },
            { head: '排他制御（ロック）', body: '複数人が同時に同じ在庫を更新して矛盾(残り1個→2人購入で-1個)が起きるのをロックで防止！' },
            { head: 'リストア vs リカバリ', body: 'リストア＝バックアップ時点へ復元 ／ リカバリ＝更新ログを使い障害発生直前まで完全復旧！' }
        ],
        diagnoseMistake: (q) => {
            if (['ア', 'イ', 'ウ'].includes(q.label)) {
                return { id: 'db_keys', name: '主キー⇔外部キーごっちゃ症', tip: '自分の表で行を1つに決める＝主キー（重複・空欄NG）！別の表の主キーと繋ぐ＝外部キー！' };
            }
            if (['エ', 'オ', 'カ'].includes(q.label)) {
                return { id: 'sel_proj', name: '選択(横行)⇔射影(縦列)あべこべ病', tip: '選択＝WHEREで「行（横）」を絞る！射影＝SELECTで「列（縦）」を取り出す！' };
            }
            return { id: 'dbms_ops', name: '排他制御・リストア⇔リカバリ混同症', tip: 'バックアップ戻し＝リストア、さらにログで障害直前まで進める＝リカバリ！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：主キー・外部キー ＆ 結合・選択・射影（共テ定番）',
                badge: '注文表＆商品表の実物テーブル・3大操作フロー（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：主キーと外部キー', body: '注文表の「注文ID」＝重複NGの<b>主キー</b>！商品表の主キーを参照する注文表の「商品ID」＝<b>外部キー</b>！' },
                    { head: 'STEP 2：選択(横) vs 射影(縦)', body: '条件に合う<b>行（横＝レコード）</b>を抜き出す＝<b>選択</b>、必要な<b>列（縦＝カラム）</b>だけ取り出す＝<b>射影</b>！' },
                    { head: 'STEP 3：実データで件数チェック', body: '表1と表2を商品IDで結合→単価400円以上で選択すると「P01(プリン500円)」の2件（O101とO103）が残る！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        複数の2次元の表（テーブル）を関連付けて管理するデータベースを <span class="ls-blank-chip" id="ls-chip-0">ア</span> データベースという。表の横の1行をレコード、縦の1列をカラム（属性）と呼び、<strong>表1</strong>の「注文ID」のようにレコードを一意に特定でき、重複や空欄（NULL）が許されない列を <span class="ls-blank-chip" id="ls-chip-1">イ</span> という。また、表1の「商品ID」のように別の表（表2）の主キーを参照して表どうしを結び付ける列を <span class="ls-blank-chip" id="ls-chip-2">ウ</span> という。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🥘 表1：注文表 ＆ 表2：商品マスタ表（データベース食堂の実物テーブル）</div>
                        <div class="ls-img-figure">
                            <img src="./tomato_master.jpg" alt="食堂店主トマトマン" class="ls-img-thumb">
                            <div class="ls-fig-grid2" style="flex:1;min-width:220px;">
                                <div class="ls-fig-sub">
                                    <div class="ls-fig-cap">表1：注文表</div>
                                    <table class="ls-table">
                                        <thead><tr><th>注文ID🔑</th><th>商品ID🔗</th><th>個数</th></tr></thead>
                                        <tbody>
                                            <tr><td>O101</td><td>P01</td><td>2</td></tr>
                                            <tr><td>O102</td><td>P02</td><td>1</td></tr>
                                            <tr><td>O103</td><td>P01</td><td>3</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div class="ls-fig-sub">
                                    <div class="ls-fig-cap">表2：商品表</div>
                                    <table class="ls-table">
                                        <thead><tr><th>商品ID🔑</th><th>商品名</th><th>単価</th></tr></thead>
                                        <tbody>
                                            <tr><td>P01</td><td>限定プリン</td><td>500</td></tr>
                                            <tr><td>P02</td><td>ちくわ天</td><td>250</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                        <div class="ls-mini-note" style="margin-top:6px;">💡 🔑＝［イ］（重複・空欄NG） ／ 🔗＝［ウ］（表2の主キーを参照して表1と表2を［エ］する！）</div>
                    </div>

                    <p class="ls-passage-text">
                        表1と表2から「単価が400円以上の注文の『注文ID』と『商品名』だけの一覧」を作るには3つの操作を組み合わせる。まず共通の「商品ID」で2つの表を連結する操作を <span class="ls-blank-chip" id="ls-chip-3">エ</span> といい、次に「単価≧400」という条件を満たす<strong>行（横）</strong>だけを絞り込む操作を <span class="ls-blank-chip" id="ls-chip-4">オ</span>、さらに必要な「注文ID・商品名」の<strong>列（縦）</strong>だけを抜き出す操作を <span class="ls-blank-chip" id="ls-chip-5">カ</span> という。この操作で得られるレコード件数は表1・表2から <span class="ls-blank-chip" id="ls-chip-6">キ</span> 件となる。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：複数の2次元表を関連付けて管理する標準的なDBモデル', opts: ['リレーショナル', '階層ツリー型', 'ネットワーク型', 'フラット型'], ans: 0, hint: '英語の Relation（関係・表）に由来する関係データベース！', exp: '複数の表（テーブル）をキーで関連付けて管理する方式を<strong>リレーショナル</strong>データベースといいます。' },
                    { label: 'イ', title: '空欄［イ］：表の中で1つの行を一意に特定する列（重複・空欄NG）（表1・表2🔑）', opts: ['主キー', '外部キー', '公開鍵', '共通鍵'], ans: 0, hint: '英語では Primary Key！表の主役となる識別列！', exp: 'レコードを一意に識別し重複・NULLが禁止される列を<strong>主キー</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：他表の主キーを参照して表どうしを関連付ける列（表1🔗）', opts: ['外部キー', '主キー', '候補キー', '秘密鍵'], ans: 0, hint: '外部の表（商品表）を参照する Foreign Key！', exp: '他の表の主キーと結び付けて関連性を持たせる列を<strong>外部キー</strong>といいます。' },
                    { label: 'エ', title: '空欄［エ］：共通の列（商品ID）で複数の表を1つに連結するデータベース操作', opts: ['結合', '選択', '射影', '正規化'], ans: 0, hint: 'SQLでは JOIN にあたる、2つの表をくっつける操作！', exp: '共通項目を軸に複数の表を1つへ繋ぎ合わせる操作を<strong>結合</strong>といいます。' },
                    { label: 'オ', title: '空欄［オ］：条件（単価≧400）を満たす「行（横）」だけを取り出す操作', opts: ['選択', '射影', '結合', '更新'], ans: 0, hint: 'SQLの WHERE に相当！条件でレコード（横の行）を絞り込むよ！', exp: '条件に一致する行（レコード）を抽出する操作を<strong>選択</strong>といいます。' },
                    { label: 'カ', title: '空欄［カ］：必要な「列（縦）」（注文ID・商品名）だけを取り出す操作', opts: ['射影', '選択', '結合', '削除'], ans: 0, hint: 'SQLの SELECT 列指定に相当！縦のカラムだけを抜き出す操作！', exp: '特定の列（カラム）だけを抜き出す操作を<strong>射影</strong>といいます。' },
                    { label: 'キ', title: '空欄［キ］：表1・表2を結合し「単価≧400」で選択したときに残るレコード件数', opts: ['2', '1', '3', '5'], ans: 0, hint: '単価400円以上は P01（限定プリン500円）！表1で商品ID=P01の注文は何行ある？', exp: '単価500円のP01を注文しているのは O101 と O103 の <strong>2件</strong> です。' }
                ]
            },
            {
                shortName: '類題2（応用）：排他制御（同時更新ロック）＆ リストア・リカバリ復旧',
                badge: '同時更新バグSVG・バックアップ＆ログ復旧タイムラインSVG（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：排他制御の必要性', body: '図1のとおりロック無しだと2人が同時に「在庫1」を読んで両方購入→<b>在庫マイナス1個</b>の矛盾が発生！' },
                    { head: 'STEP 2：バックアップ・リストア・リカバリ', body: '図2のとおり定期複製＝<b>バックアップ</b>、複製から戻す＝<b>リストア</b>、さらに<b>ログ</b>で障害直前まで戻す＝<b>リカバリ</b>！' },
                    { head: 'STEP 3：SQL と正規化', body: 'DB操作言語＝<b>SQL</b>！重複・更新矛盾をなくす表の分割設計＝<b>正規化</b>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        データベースを総合管理するソフトウェアをDBMSという。<strong>図1</strong>のように限定プリン残り1個へ2人の客が同時に注文アクセスしたとき、一方の処理が終わるまで他方の更新をロックして待たせ、データ矛盾を防ぐ仕組みを <span class="ls-blank-chip" id="ls-chip-0">ア</span> 制御という。一連のまとまった処理単位は <span class="ls-blank-chip" id="ls-chip-1">イ</span> と呼ばれ、途中で失敗した場合は処理開始前の状態へ戻される。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🛡️ 図1：［ア］制御なし同時更新バグ ＆ 図2：障害からの2段階復旧タイムライン</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：ロック無しで在庫1→マイナス1!</div>
                                <svg class="ls-svg-light" viewBox="0 0 250 124" aria-label="排他制御なし同時更新バグ">
                                    <rect x="8" y="10" width="96" height="24" rx="4" fill="#dbeafe" stroke="#2563eb"/>
                                    <text x="56" y="25" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1e3a8a">客A: 在庫1読込</text>
                                    <rect x="146" y="10" width="96" height="24" rx="4" fill="#fce7f3" stroke="#db2777"/>
                                    <text x="194" y="25" text-anchor="middle" font-size="8.5" font-weight="800" fill="#9d174d">客B: 在庫1読込</text>
                                    <path d="M56 34 L56 54 M194 34 L194 54" stroke="#64748b" stroke-width="1.8"/>
                                    <rect x="8" y="54" width="96" height="24" rx="4" fill="#fef3c7" stroke="#d97706"/>
                                    <text x="56" y="69" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">客A: 1個購入OK!</text>
                                    <rect x="146" y="54" width="96" height="24" rx="4" fill="#fef3c7" stroke="#d97706"/>
                                    <text x="194" y="69" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">客B: 1個購入OK!</text>
                                    <rect x="18" y="90" width="214" height="26" rx="5" fill="#fee2e2" stroke="#dc2626" stroke-width="1.6"/>
                                    <text x="125" y="106" text-anchor="middle" font-size="9" font-weight="800" fill="#991b1b">💥 在庫−1個! → ［ア］ロックで防止!</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図2：バックアップ → ［ウ］ → ［エ］</div>
                                <svg class="ls-svg-light" viewBox="0 0 250 124" aria-label="リストアとリカバリのタイムライン">
                                    <line x1="16" y1="68" x2="236" y2="68" stroke="#334155" stroke-width="2"/>
                                    <circle cx="38" cy="68" r="6" fill="#2563eb"/>
                                    <text x="38" y="88" text-anchor="middle" font-size="8" font-weight="800" fill="#1d4ed8">朝9時</text>
                                    <text x="38" y="100" text-anchor="middle" font-size="7.5" font-weight="700" fill="#1e40af">バックアップ</text>
                                    <circle cx="196" cy="68" r="6" fill="#dc2626"/>
                                    <text x="196" y="88" text-anchor="middle" font-size="8" font-weight="800" fill="#dc2626">15時障害!</text>
                                    <text x="196" y="100" text-anchor="middle" font-size="7.5" font-weight="700" fill="#991b1b">直前まで復旧</text>
                                    <path d="M196 58 Q117 16 42 58" fill="none" stroke="#0284c7" stroke-width="2" stroke-dasharray="4 2"/>
                                    <rect x="74" y="12" width="88" height="18" rx="4" fill="#e0f2fe" stroke="#0284c7"/>
                                    <text x="118" y="24" text-anchor="middle" font-size="8" font-weight="800" fill="#0369a1">①［ウ］(9時復元)</text>
                                    <path d="M46 64 L188 64" stroke="#16a34a" stroke-width="3"/>
                                    <rect x="66" y="42" width="112" height="18" rx="4" fill="#dcfce7" stroke="#16a34a"/>
                                    <text x="122" y="54" text-anchor="middle" font-size="8" font-weight="800" fill="#14532d">②ログ適用＝［エ］</text>
                                </svg>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        また障害対策では<strong>図2</strong>のように、定期保存したバックアップから保存時点（朝9時）の状態へ戻す作業を <span class="ls-blank-chip" id="ls-chip-2">ウ</span> といい、さらに更新履歴（トランザクションログ）を適用して障害直前（15時）の状態まで完全復旧する作業を <span class="ls-blank-chip" id="ls-chip-3">エ</span> という。なお、リレーショナルDBの検索・更新に広く用いられる問い合わせ言語は <span class="ls-blank-chip" id="ls-chip-4">オ</span> であり、データの重複や更新時の矛盾を防ぐために表を適切に分割して整理する設計手法を <span class="ls-blank-chip" id="ls-chip-5">カ</span> という。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：同時更新によるデータ矛盾を防ぐためロックをかける制御（図1）', opts: ['排他', '暗号', '圧縮', '帯域'], ans: 0, hint: '他のアクセスを一時的に「排他（排除・ロック）」する制御！', exp: '複数人の同時アクセスによる不整合を防ぐロック制御が<strong>排他制御</strong>です。' },
                    { label: 'イ', title: '空欄［イ］：振込の引落しと入金のように不可分な一連のデータベース処理単位', opts: ['トランザクション', 'プロトコル', 'インデックス', 'パケット'], ans: 0, hint: 'すべて成功（コミット）か、すべて取消し（ロールバック）かで扱う処理単位！', exp: '分割できない一連の処理単位を<strong>トランザクション</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：バックアップデータを用いて保存時点の状態へ復元する作業（図2①）', opts: ['リストア', 'リカバリ', 'マイニング', 'エンコード'], ans: 0, hint: '英語の Restore（元に戻す）！バックアップ時点（9時）へ戻す第1段階！', exp: 'バックアップ媒体から保存時点の状態を復元する作業を<strong>リストア</strong>といいます。' },
                    { label: 'エ', title: '空欄［エ］：更新ログを適用して障害発生直前の状態まで完全復旧する作業（図2②）', opts: ['リカバリ', 'リストア', 'フィルタ', 'リネーム'], ans: 0, hint: '英語の Recovery（回復）！リストア後にログを当てて障害直前へ進める！', exp: 'ログを用いて障害発生直前まで復旧する作業を<strong>リカバリ</strong>といいます。' },
                    { label: 'オ', title: '空欄［オ］：リレーショナルDBの検索・結合・更新に用いる標準問い合わせ言語', opts: ['SQL', 'HTML', 'CSS', 'DNS'], ans: 0, hint: 'SELECT / FROM / WHERE などを書く3文字のデータベース言語！', exp: 'リレーショナルDBの操作言語は <strong>SQL</strong>（Structured Query Language）です。' },
                    { label: 'カ', title: '空欄［カ］：データの重複や更新矛盾をなくすため表を分割・整理する設計手法', opts: ['正規化', '量子化', '符号化', 'モデル化'], ans: 0, hint: '商品情報を注文表へ毎回重複して書かず「商品表」へ分ける整理手法！', exp: '重複・更新時の矛盾を排除するため表を分割する設計を<strong>正規化</strong>といいます。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'db-rp1', tab: '答案1：選択と射影が逆！', student: '🍅 あわて店主トマトマンの答案',
                intro: 'データベースの「選択」と「射影」の向き（縦・横）が丸々逆だ！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'リレーショナルDBの3大操作は「結合」「選択」「射影」だぜ。', isWrong: false },
                    { text: '条件に合う行（横）を取り出すのが「射影」で、必要な列（縦）を取り出すのが「選択」だぜ！', isWrong: true },
                    { text: '共通のキー列を使って2つの表をくっつける操作は「結合」と呼ぶぜ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 横(行)と縦(列)の操作名を正しく直せ！',
                tsukkomiOpts: [
                    '逆だ！条件に合う「行（横）」の抽出が選択、必要な「列（縦）」の抽出が射影だ！',
                    '選択も射影もどちらも2つの表をくっつける操作の別名だ！',
                    '行を取り出すのが結合で、列を取り出すのが正規化だ！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'sel_proj', name: '選択(横行)⇔射影(縦列)あべこべ病', tip: '選択＝行（横）の絞り込み ／ 射影＝列（縦）の抜き出し！' },
                exp: '条件で<strong>行（横）</strong>を絞るのが<strong>選択</strong>、必要な<strong>列（縦）</strong>を抜くのが<strong>射影</strong>です！'
            },
            {
                id: 'db-rp2', tab: '答案2：名前を主キーに？', student: '🍆 ナスバイトのDB設計案',
                intro: '顧客名簿の「主キー」にヤバい列を選んでしまった！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '食堂の会員テーブルで各会員を1人に特定する主キーを決めるナ〜ス。', isWrong: false },
                    { text: '「会員氏名」の列を主キーにすれば、誰でも分かりやすくて重複も起きず完璧ナ〜ス！', isWrong: true },
                    { text: '同姓同名の会員が入会すると主キー重複エラーになるため、一意な「会員ID」を使うべきだ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 主キーの絶対条件で論破せよ！',
                tsukkomiOpts: [
                    '氏名は同姓同名で重複する！重複・空欄NGの主キーには一意な「会員ID」を使え！',
                    '主キーは何度重複してもいいので「性別」や「学年」がベストだ！',
                    '主キーは空欄(NULL)にしておけば自動で番号が入るので何でもよい！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'db_keys', name: '主キー重複OK勘違い病', tip: '主キーは「重複絶対NG・空欄(NULL)絶対NG」！氏名は同姓同名があるから不適！' },
                exp: '主キーは重複もNULLも禁止。同姓同名の可能性がある氏名ではなく、<strong>会員ID</strong>等を主キーにします。'
            },
            {
                id: 'db-rp3', tab: '答案3：リストアだけで直前復旧？', student: '🐕 寝起きシバ管理長の答案',
                intro: '障害復旧の「リストア」と「リカバリ」を混同している！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '朝9時にバックアップを取り、15時にディスク障害が発生したワン。', isWrong: false },
                    { text: 'バックアップを戻す「リストア」だけ実行すれば、15時直前の最新注文まで全部復旧するワン！', isWrong: true },
                    { text: '9時〜15時の注文を戻すには、リストア後に更新履歴（ログ）を適用する「リカバリ」が必要だワン。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 障害直前まで戻す正しい手順を教え込め！',
                tsukkomiOpts: [
                    'リストアは朝9時の状態へ戻るだけ！更新ログを適用する「リカバリ」で15時直前まで戻せ！',
                    'バックアップは不要で排他制御だけONにすれば壊れたハードディスクが自動修復される！',
                    'リカバリを先に実行してから最後にバックアップを削除するのが手順だ！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'dbms_ops', name: 'リストア⇔リカバリ混同症', tip: 'リストア＝バックアップ時点へ復元 ／ リカバリ＝ログ適用で障害直前へ復旧！' },
                exp: 'リストアだけではバックアップ時点止まり。更新ログを適用する<strong>リカバリ</strong>で障害直前まで戻します。'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: 'DBキー', text: '重複・空欄(NULL)禁止で行を一意に特定する列は？', o: ['主キー', '外部キー', '公開鍵', 'ソートキー'], a: 0 },
                { tag: 'DBキー', text: '別の表の主キーを参照して表どうしを繋ぐ列は？', o: ['外部キー', '主キー', '共通鍵', '複合値'], a: 0 },
                { tag: '3大操作', text: '条件に合う「行（横・レコード）」を絞り込む操作は？', o: ['選択', '射影', '結合', '正規化'], a: 0 },
                { tag: '3大操作', text: '必要な「列（縦・カラム）」だけを抜き出す操作は？', o: ['射影', '選択', '結合', '更新'], a: 0 },
                { tag: 'DBMS', text: '同時更新による在庫矛盾をロックで防ぐ仕組みは？', o: ['排他制御', '圧縮制御', '経路制御', '帯域制御'], a: 0 },
                { tag: '復旧', text: '更新ログを使い障害発生直前の状態まで完全復旧するのは？', o: ['リカバリ', 'リストア', 'バックアップ', 'マイニング'], a: 0 },
                { tag: '言語', text: 'リレーショナルDBの検索・更新に使う標準言語は？', o: ['SQL', 'HTML', 'CSS', 'DNS'], a: 0 },
                { tag: '設計', text: 'データ重複や更新矛盾をなくすため表を分割整理する手法は？', o: ['正規化', '量子化', '符号化', '暗号化'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 選択 vs 射影', q: 'テーブルから条件に合う「行（横）」を絞る操作と、必要な「列（縦）」を抜く操作の組合せは？', choices: ['① 行=射影 / 列=選択', '② 行=選択 / 列=射影', '③ 行=結合 / 列=選択', '④ 行=正規化 / 列=射影'], ans: 1, exp: '行（横）＝選択（WHERE）、列（縦）＝射影（SELECT）！' },
            { badge: 'LIVE Q2 // 主キーの条件', q: 'リレーショナルDBの「主キー」に絶対に許されない2つのことは？', choices: ['① 数値と英字', '② 重複と空欄(NULL)', '③ 昇順と降順', '④ 結合と検索'], ans: 1, exp: '主キーはレコードを一意特定するため「重複禁止・空欄(NULL)禁止」！' },
            { badge: 'LIVE Q3 // 排他制御', q: '残り1個の限定商品へ2人が同時注文したとき在庫−1個になるのを防ぐDBMSの機能は？', choices: ['① 排他制御', '② 暗号化制御', '③ ルーティング', '④ 正規化'], ans: 0, exp: '一方の更新中にロックをかけて他方を待たせる「排他制御」！' },
            { badge: 'LIVE Q4 // リストアvsリカバリ', q: 'バックアップ時点へ戻した後、更新ログを適用して障害発生直前まで復旧する作業は？', choices: ['① バックアップ', '② リストア', '③ リカバリ', '④ フォーマット'], ans: 2, exp: 'バックアップ戻し＝リストア、ログ適用で障害直前まで完全復旧＝リカバリ！' },
            { badge: 'LIVE Q5 // 外部キー', q: '注文表の「商品ID」のように、別の商品表の主キーを参照して関連付ける列を何という？', choices: ['① 外部キー', '② 公開鍵', '③ 共通鍵', '④ 仮キー'], ans: 0, exp: '他表の主キーを参照して表どうしを繋ぐのが「外部キー」！' }
        ]
    });

    window.appExamSuite = suite;
    const bindBtns = () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
        document.querySelectorAll('[data-suite-open="mock"]').forEach((b) => b.addEventListener('click', () => suite.openMock()));
        document.querySelectorAll('[data-suite-open="hub"]').forEach((b) => b.addEventListener('click', () => suite.openHub()));
    };
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindBtns);
    else bindBtns();
})();
