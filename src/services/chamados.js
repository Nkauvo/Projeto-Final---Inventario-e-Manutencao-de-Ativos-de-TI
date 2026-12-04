import { supabase } from './supabase'

const TABLE = 'ativos_manutencao'
const BUCKET = 'ativos-ti'

export const STATUS = {
  aguardando_manutencao: 'Aguardando manutenção',
  em_manutencao: 'Em manutenção',
  resolvido: 'Resolvido',
}
export const TIPOS = { computador: 'Computador', projetor: 'Projetor', switch: 'Switch', outro: 'Outro' }

export async function listChamados() {
  const { data, error } = await supabase.from(TABLE).select('*').order('criado_em', { ascending: false })
  if (error) throw error
  return data
}

export async function getChamado(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Chamado não encontrado.')
  return data
}

export async function contarMeus(userId) {
  const { count, error } = await supabase.from(TABLE).select('id', { count: 'exact', head: true }).eq('user_id', userId)
  if (error) throw error
  return count ?? 0
}

// Só conclui depois do upload E da gravação no banco serem confirmados.
export async function criarChamado({ user, patrimonio, laboratorio, tipo, descricao, status, latitude, longitude, fotoBlob }) {
  const safe = patrimonio.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
  const path = `${user.id}/${safe}_${Date.now()}.jpg`

  const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, fotoBlob, {
    contentType: fotoBlob.type || 'image/jpeg',
    upsert: false,
  })
  if (upErr) throw new Error('Falha no upload da foto: ' + upErr.message)

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path)

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      user_id: user.id,
      patrimonio_tag: patrimonio.trim(),
      laboratorio: laboratorio.trim(),
      tipo_equipamento: tipo,
      descricao_defeito: descricao.trim(),
      status_equip: status,
      foto_url: pub.publicUrl,
      latitude,
      longitude,
      tecnico_nome: user.user_metadata?.nome || user.email,
    })
    .select()
    .single()

  if (error) {
    await supabase.storage.from(BUCKET).remove([path]) // evita foto órfã
    throw new Error('Falha ao gravar o chamado: ' + error.message)
  }
  return data
}

export async function atualizarChamado(id, campos) {
  const { data, error } = await supabase.from(TABLE).update(campos).eq('id', id).select()
  if (error) throw error
  if (!data?.length) throw new Error('Sem permissão: você só pode editar os seus próprios chamados.')
  return data[0]
}

export async function excluirChamado(chamado) {
  const { data, error } = await supabase.from(TABLE).delete().eq('id', chamado.id).select('id')
  if (error) throw error
  if (!data?.length) throw new Error('Sem permissão: você só pode excluir os seus próprios chamados.')
  const marker = `/object/public/${BUCKET}/`
  const i = chamado.foto_url.indexOf(marker)
  if (i >= 0) await supabase.storage.from(BUCKET).remove([decodeURIComponent(chamado.foto_url.slice(i + marker.length))])
}
