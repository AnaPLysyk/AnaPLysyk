// Dados controlados do "resumo do CI" que o portfólio lê. Os testes com mock usam estes objetos
// no lugar do arquivo real publicado pelo GitHub Actions, para o resultado ser sempre o mesmo.

export const URL_DO_RESUMO = '**/AnaPLysyk/qa-api-node-playwright/evidencias/ultima-execucao.json'
export const REPOSITORIO_DA_API = 'https://github.com/AnaPLysyk/qa-api-node-playwright'

export type ResumoCi = {
  geradoEm: string
  inicioDosTestes: string
  duracaoMs: number
  commit: string
  ramo: string
  repositorio: string
  execucao: string
  resultado: 'passou' | 'falhou'
  totais: { passaram: number; falharam: number; instaveis: number; ignorados: number }
  cenarios: Array<{ ct: string; titulo: string; casos: number; resultado: 'passou' | 'falhou' }>
  exemplo: { ct: string; chamadas: Array<{ chamada: string; enviado?: unknown; status: number; recebido: unknown }> }
}

export const COMMIT_DE_TESTE = '0123456789abcdef0123456789abcdef01234567'

const CENARIOS = [
  ['CT-001', 'Criar agendamento'], ['CT-002', 'Impedir conflito de horário'], ['CT-003', 'Cancelar agendamento'],
  ['CT-004', 'Recusar dados inválidos'], ['CT-005', 'Consultar agendamento que não existe'], ['CT-006', 'Recusar horário no passado'],
  ['CT-007', 'Impedir conflito mesmo com o horário escrito em outro fuso'], ['CT-008', 'Duas solicitações simultâneas para o mesmo horário'],
  ['CT-009', 'Recusar corpo que não é um JSON válido'],
] as const

// Monta um resumo válido. `reprovados` marca o último cenário como falho; `diasAtras` envelhece a execução.
export function criarResumoCi(opcoes: { reprovados?: number; diasAtras?: number } = {}): ResumoCi {
  const { reprovados = 0, diasAtras = 0 } = opcoes
  const inicio = new Date(Date.now() - diasAtras * 86_400_000).toISOString()
  const total = 18
  return {
    geradoEm: inicio,
    inicioDosTestes: inicio,
    duracaoMs: 1600,
    commit: COMMIT_DE_TESTE,
    ramo: 'main',
    repositorio: 'AnaPLysyk/qa-api-node-playwright',
    execucao: `${REPOSITORIO_DA_API}/actions/runs/1234567890`,
    resultado: reprovados === 0 ? 'passou' : 'falhou',
    totais: { passaram: total - reprovados, falharam: reprovados, instaveis: 0, ignorados: 0 },
    cenarios: CENARIOS.map(([ct, titulo], i) => ({
      ct, titulo, casos: 1,
      resultado: reprovados > 0 && i === CENARIOS.length - 1 ? 'falhou' : 'passou',
    })),
    exemplo: {
      ct: 'CT-002',
      chamadas: [
        { chamada: 'POST /api/v1/agendamentos', enviado: { cliente: 'Maria Souza', profissional: 'Profissional de teste', inicio: '2030-01-10T13:00:00.000Z' }, status: 201, recebido: { id: 'a1b2c3d4-0000-4000-8000-000000000001', status: 'confirmado' } },
        { chamada: 'POST /api/v1/agendamentos', enviado: { cliente: 'João Pereira', profissional: 'Profissional de teste', inicio: '2030-01-10T13:00:00.000Z' }, status: 409, recebido: { codigo: 'HORARIO_INDISPONIVEL', mensagem: 'O profissional já tem um agendamento confirmado nesse horário.' } },
        { chamada: 'GET /api/v1/agendamentos/a1b2c3d4-0000-4000-8000-000000000001', status: 200, recebido: { status: 'confirmado' } },
      ],
    },
  }
}
