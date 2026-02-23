-- =========================================================
-- Initial Schema Migration
-- workout-tracker アプリの初期スキーマ
-- Created: 2026-02-24
-- =========================================================

-- =========================================================
-- TABLE: exercise_masters — 種目マスタ
-- =========================================================
CREATE TABLE exercise_masters (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT        NOT NULL,
  category     TEXT        NOT NULL,
  muscle_group TEXT,
  is_default   BOOLEAN     NOT NULL DEFAULT true,
  user_id      UUID        REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_exercise_category CHECK (
    category IN ('胸', '背中', '脚', '肩', '腕', '体幹', '有酸素', 'その他')
  )
);

-- デフォルト種目の名前重複防止（冪等な INSERT のため）
CREATE UNIQUE INDEX uq_exercise_masters_default_name
  ON exercise_masters (name)
  WHERE user_id IS NULL;

-- ユーザー独自種目の名前重複防止
CREATE UNIQUE INDEX uq_exercise_masters_user_name
  ON exercise_masters (user_id, name)
  WHERE user_id IS NOT NULL;

-- 種目名検索用インデックス
CREATE INDEX idx_exercise_masters_name ON exercise_masters (name);
CREATE INDEX idx_exercise_masters_category ON exercise_masters (category);

ALTER TABLE exercise_masters ENABLE ROW LEVEL SECURITY;

-- デフォルト種目は全認証ユーザーが参照可能
CREATE POLICY "users can read default exercises"
  ON exercise_masters
  FOR SELECT
  USING (is_default = true);

-- ユーザー独自種目は本人のみ参照可能
CREATE POLICY "users can read own exercises"
  ON exercise_masters
  FOR SELECT
  USING (user_id = auth.uid());

-- ユーザー独自種目の追加（is_default = false 限定）
CREATE POLICY "users can insert own exercises"
  ON exercise_masters
  FOR INSERT
  WITH CHECK (user_id = auth.uid() AND is_default = false);

-- ユーザー独自種目の更新（本人のみ、デフォルト種目は変更不可）
CREATE POLICY "users can update own exercises"
  ON exercise_masters
  FOR UPDATE
  USING (user_id = auth.uid() AND is_default = false)
  WITH CHECK (user_id = auth.uid() AND is_default = false);

-- ユーザー独自種目の削除（本人のみ）
CREATE POLICY "users can delete own exercises"
  ON exercise_masters
  FOR DELETE
  USING (user_id = auth.uid() AND is_default = false);

-- =========================================================
-- TABLE: workout_sessions — ワークアウトセッション
-- =========================================================
CREATE TABLE workout_sessions (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at   TIMESTAMPTZ,
  notes      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 履歴取得クエリ用の複合インデックス
CREATE INDEX idx_workout_sessions_user_started
  ON workout_sessions (user_id, started_at DESC);

ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can read own sessions"
  ON workout_sessions
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "users can insert own sessions"
  ON workout_sessions
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "users can update own sessions"
  ON workout_sessions
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "users can delete own sessions"
  ON workout_sessions
  FOR DELETE
  USING (user_id = auth.uid());

-- =========================================================
-- TABLE: workout_sets — セット記録
-- =========================================================
CREATE TABLE workout_sets (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  UUID         NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id UUID         NOT NULL REFERENCES exercise_masters(id),
  set_number  INTEGER      NOT NULL,
  weight_kg   NUMERIC(6,2),
  reps        INTEGER      NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- セット順序取得用インデックス
CREATE INDEX idx_workout_sets_session_set
  ON workout_sets (session_id, set_number);

-- 前回記録参照用インデックス
CREATE INDEX idx_workout_sets_exercise_created
  ON workout_sets (exercise_id, created_at DESC);

ALTER TABLE workout_sets ENABLE ROW LEVEL SECURITY;

-- workout_sessions の所有者確認（EXISTS を使用）
CREATE POLICY "users can read own sets"
  ON workout_sets
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM workout_sessions ws
      WHERE ws.id = workout_sets.session_id
        AND ws.user_id = auth.uid()
    )
  );

CREATE POLICY "users can insert own sets"
  ON workout_sets
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workout_sessions ws
      WHERE ws.id = workout_sets.session_id
        AND ws.user_id = auth.uid()
    )
  );

CREATE POLICY "users can update own sets"
  ON workout_sets
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM workout_sessions ws
      WHERE ws.id = workout_sets.session_id
        AND ws.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workout_sessions ws
      WHERE ws.id = workout_sets.session_id
        AND ws.user_id = auth.uid()
    )
  );

CREATE POLICY "users can delete own sets"
  ON workout_sets
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM workout_sessions ws
      WHERE ws.id = workout_sets.session_id
        AND ws.user_id = auth.uid()
    )
  );

-- =========================================================
-- DEFAULT EXERCISE DATA — デフォルト種目シードデータ（53種目）
-- =========================================================
INSERT INTO exercise_masters (name, category, muscle_group, is_default, user_id) VALUES
  -- 胸（Chest）: 9種目
  ('ベンチプレス',               '胸', '大胸筋・三角筋前部・上腕三頭筋', true, NULL),
  ('インクラインベンチプレス',   '胸', '大胸筋上部',                      true, NULL),
  ('デクラインベンチプレス',     '胸', '大胸筋下部',                      true, NULL),
  ('ダンベルフライ',             '胸', '大胸筋',                          true, NULL),
  ('ケーブルクロスオーバー',     '胸', '大胸筋',                          true, NULL),
  ('プッシュアップ',             '胸', '大胸筋・上腕三頭筋',              true, NULL),
  ('ディップス',                 '胸', '大胸筋・上腕三頭筋',              true, NULL),
  ('インクラインダンベルプレス', '胸', '大胸筋上部',                      true, NULL),
  ('ペックデッキフライ',         '胸', '大胸筋',                          true, NULL),
  -- 背中（Back）: 9種目
  ('デッドリフト',         '背中', '脊柱起立筋・広背筋・大臀筋', true, NULL),
  ('ラットプルダウン',     '背中', '広背筋',                    true, NULL),
  ('シーテッドローイング', '背中', '広背筋・菱形筋',            true, NULL),
  ('ベントオーバーロウ',   '背中', '広背筋・菱形筋',            true, NULL),
  ('ワンハンドロウ',       '背中', '広背筋',                    true, NULL),
  ('チンニング',           '背中', '広背筋・上腕二頭筋',        true, NULL),
  ('フェイスプル',         '背中', '三角筋後部・菱形筋',        true, NULL),
  ('Tバーロウ',            '背中', '広背筋・菱形筋',            true, NULL),
  ('プルオーバー',         '背中', '広背筋・大胸筋',            true, NULL),
  -- 脚（Legs）: 9種目
  ('スクワット',                     '脚', '大腿四頭筋・大臀筋',      true, NULL),
  ('レッグプレス',                   '脚', '大腿四頭筋・大臀筋',      true, NULL),
  ('ルーマニアンデッドリフト',       '脚', 'ハムストリングス・大臀筋', true, NULL),
  ('レッグカール',                   '脚', 'ハムストリングス',         true, NULL),
  ('レッグエクステンション',         '脚', '大腿四頭筋',              true, NULL),
  ('カーフレイズ',                   '脚', '下腿三頭筋',              true, NULL),
  ('ブルガリアンスプリットスクワット', '脚', '大腿四頭筋・大臀筋',    true, NULL),
  ('ヒップスラスト',                 '脚', '大臀筋',                  true, NULL),
  ('レッグアダクション',             '脚', '内転筋',                  true, NULL),
  -- 肩（Shoulders）: 6種目
  ('ショルダープレス', '肩', '三角筋・上腕三頭筋', true, NULL),
  ('サイドレイズ',     '肩', '三角筋中部',         true, NULL),
  ('フロントレイズ',   '肩', '三角筋前部',         true, NULL),
  ('リアレイズ',       '肩', '三角筋後部',         true, NULL),
  ('アーノルドプレス', '肩', '三角筋',             true, NULL),
  ('アップライトロウ', '肩', '三角筋・僧帽筋',     true, NULL),
  -- 腕（Arms）: 6種目
  ('バーベルカール',             '腕', '上腕二頭筋',       true, NULL),
  ('ダンベルカール',             '腕', '上腕二頭筋',       true, NULL),
  ('ハンマーカール',             '腕', '上腕筋・腕橈骨筋', true, NULL),
  ('トライセプスプッシュダウン', '腕', '上腕三頭筋',       true, NULL),
  ('スカルクラッシャー',         '腕', '上腕三頭筋',       true, NULL),
  ('オーバーヘッドエクステンション', '腕', '上腕三頭筋',   true, NULL),
  -- 体幹（Core）: 6種目
  ('プランク',         '体幹', '腹直筋・腹横筋',         true, NULL),
  ('クランチ',         '体幹', '腹直筋',                 true, NULL),
  ('レッグレイズ',     '体幹', '腹直筋下部・腸腰筋',     true, NULL),
  ('ロシアンツイスト', '体幹', '腹斜筋',                 true, NULL),
  ('アブローラー',     '体幹', '腹直筋・腹横筋',         true, NULL),
  ('バードドッグ',     '体幹', '脊柱起立筋・腹横筋',     true, NULL),
  -- 有酸素（Cardio）: 5種目
  ('ランニング',         '有酸素', '全身',   true, NULL),
  ('エリプティカル',     '有酸素', '全身',   true, NULL),
  ('バイク',             '有酸素', '下半身', true, NULL),
  ('縄跳び',             '有酸素', '全身',   true, NULL),
  ('スイミング',         '有酸素', '全身',   true, NULL),
  -- その他（Other）: 3種目
  ('ファーマーズウォーク',   'その他', '前腕・僧帽筋・体幹',              true, NULL),
  ('ケトルベルスイング',     'その他', '大臀筋・ハムストリングス・体幹',  true, NULL),
  ('バトルロープ',           'その他', '全身',                            true, NULL)
ON CONFLICT (name) WHERE user_id IS NULL DO NOTHING;
