-- ============================================================
-- PatrimônioFix TI — Script completo (rode no SQL Editor do Supabase)
-- Pode ser executado mais de uma vez com segurança.
-- ============================================================

-- 1) TABELA BASE (script original do aluno, mantido)
CREATE TABLE IF NOT EXISTS public.ativos_manutencao (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patrimonio_tag TEXT NOT NULL,
  laboratorio TEXT NOT NULL,
  status_equip TEXT NOT NULL,
  foto_url TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 2) CAMPOS EXTRAS (nenhum campo original foi removido)
ALTER TABLE public.ativos_manutencao
  ADD COLUMN IF NOT EXISTS tipo_equipamento TEXT NOT NULL DEFAULT 'outro',
  ADD COLUMN IF NOT EXISTS descricao_defeito TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tecnico_nome TEXT,
  ADD COLUMN IF NOT EXISTS atualizado_em TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE public.ativos_manutencao DROP CONSTRAINT IF EXISTS ativos_status_chk;
ALTER TABLE public.ativos_manutencao ADD CONSTRAINT ativos_status_chk
  CHECK (status_equip IN ('aguardando_manutencao','em_manutencao','resolvido'));

ALTER TABLE public.ativos_manutencao DROP CONSTRAINT IF EXISTS ativos_tipo_chk;
ALTER TABLE public.ativos_manutencao ADD CONSTRAINT ativos_tipo_chk
  CHECK (tipo_equipamento IN ('computador','projetor','switch','outro'));

CREATE INDEX IF NOT EXISTS idx_ativos_criado_em ON public.ativos_manutencao (criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_ativos_user ON public.ativos_manutencao (user_id);

-- Atualiza "atualizado_em" automaticamente
CREATE OR REPLACE FUNCTION public.set_atualizado_em() RETURNS trigger AS $$
BEGIN NEW.atualizado_em = NOW(); RETURN NEW; END; $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS trg_ativos_atualizado ON public.ativos_manutencao;
CREATE TRIGGER trg_ativos_atualizado BEFORE UPDATE ON public.ativos_manutencao
  FOR EACH ROW EXECUTE FUNCTION public.set_atualizado_em();

-- 3) RLS
ALTER TABLE public.ativos_manutencao ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuarios autenticados visualizam ativos_manutencao" ON public.ativos_manutencao;
CREATE POLICY "Usuarios autenticados visualizam ativos_manutencao"
  ON public.ativos_manutencao FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Usuario insere proprio registro em ativos_manutencao" ON public.ativos_manutencao;
CREATE POLICY "Usuario insere proprio registro em ativos_manutencao"
  ON public.ativos_manutencao FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuario atualiza proprio registro em ativos_manutencao" ON public.ativos_manutencao;
CREATE POLICY "Usuario atualiza proprio registro em ativos_manutencao"
  ON public.ativos_manutencao FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuario exclui proprio registro em ativos_manutencao" ON public.ativos_manutencao;
CREATE POLICY "Usuario exclui proprio registro em ativos_manutencao"
  ON public.ativos_manutencao FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 4) STORAGE: bucket público para leitura das fotos
INSERT INTO storage.buckets (id, name, public)
VALUES ('ativos-ti', 'ativos-ti', true)
ON CONFLICT (id) DO NOTHING;

-- Estrutura: ativos-ti/<user_id>/<patrimonio>_<timestamp>.jpg
DROP POLICY IF EXISTS "ativos-ti leitura publica" ON storage.objects;
CREATE POLICY "ativos-ti leitura publica"
  ON storage.objects FOR SELECT TO public USING (bucket_id = 'ativos-ti');

DROP POLICY IF EXISTS "ativos-ti upload na propria pasta" ON storage.objects;
CREATE POLICY "ativos-ti upload na propria pasta"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ativos-ti' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "ativos-ti update na propria pasta" ON storage.objects;
CREATE POLICY "ativos-ti update na propria pasta"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'ativos-ti' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "ativos-ti delete na propria pasta" ON storage.objects;
CREATE POLICY "ativos-ti delete na propria pasta"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'ativos-ti' AND (storage.foldername(name))[1] = auth.uid()::text);
