import { Button, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ConsultaConTipo } from '../types/api'
import { codigoDe, formatFecha, investigadorDe, nombreInvestigador, ticketDe, TIPO_INFO, tipoKey, tituloConsulta } from '../lib/consultas'
import EstadoChip from './EstadoChip'
import TipoConsultaChip from './TipoConsultaChip'
import PrioridadChip from './PrioridadChip'
import VencidaChip from './VencidaChip'
import { Eye } from 'lucide-react'

type ColKey = 'id' | 'tipo' | 'titulo' | 'solicitante' | 'investigador' | 'prioridad' | 'estado' | 'fecha' | 'acciones'

interface ConsultasTableProps {
  items: ConsultaConTipo[]
  ariaLabel?: string
  showTipo?: boolean
  showSolicitante?: boolean
  showInvestigador?: boolean
  showPrioridad?: boolean
  emptyContent?: ReactNode
  bottomContent?: ReactNode
}

const COLS: Record<ColKey, { label: string; className?: string }> = {
  id: { label: 'CÓDIGO', className: 'hidden sm:table-cell' },
  tipo: { label: 'TIPO', className: 'hidden md:table-cell' },
  titulo: { label: 'CONSULTA' },
  solicitante: { label: 'SOLICITANTE', className: 'hidden lg:table-cell' },
  investigador: { label: 'INVESTIGADOR', className: 'hidden lg:table-cell' },
  prioridad: { label: 'PRIORIDAD', className: 'hidden md:table-cell' },
  estado: { label: 'ESTADO' },
  fecha: { label: 'FECHA', className: 'hidden sm:table-cell' },
  acciones: { label: 'ACCIONES' },
}

export default function ConsultasTable({
  items,
  ariaLabel = 'Consultas',
  showTipo = true,
  showSolicitante = false,
  showInvestigador = false,
  showPrioridad = true,
  emptyContent = 'No hay consultas para mostrar.',
  bottomContent,
}: ConsultasTableProps) {
  const navigate = useNavigate()

  const keys: ColKey[] = [
    'id',
    ...(showTipo ? (['tipo'] as const) : []),
    'titulo',
    ...(showSolicitante ? (['solicitante'] as const) : []),
    ...(showInvestigador ? (['investigador'] as const) : []),
    ...(showPrioridad ? (['prioridad'] as const) : []),
    'estado',
    'fecha',
    'acciones',
  ]
  const columns = keys.map((key) => ({ key, ...COLS[key] }))
  const rows = items.map((item) => ({ ...item, key: tipoKey(item) }))

  const renderCell = (row: ConsultaConTipo, key: ColKey): ReactNode => {
    const { tipo, consulta } = row
    switch (key) {
      case 'id':
        return <span className="font-mono text-xs whitespace-nowrap">{codigoDe(consulta)}</span>
      case 'tipo':
        return <TipoConsultaChip tipo={tipo} />
      case 'titulo':
        return (
          <div className="min-w-0">
            <span className="block font-mono text-[11px] text-gray-500 sm:hidden">{codigoDe(consulta)}</span>
            <span className="text-xs sm:text-sm line-clamp-2">{tituloConsulta(tipo, consulta)}</span>
          </div>
        )
      case 'solicitante':
        // Las consultas rápidas no traen la relación `usuario`: se muestra el id.
        return consulta.usuario ? `${consulta.usuario.nombres} ${consulta.usuario.apellidos}` : `Usuario #${consulta.usuarioId}`
      case 'investigador':
        return tipo === 'rapidas' ? '—' : nombreInvestigador(investigadorDe(tipo, consulta))
      case 'prioridad': {
        const p = ticketDe(tipo, consulta)?.prioridad
        return p ? <PrioridadChip prioridad={p} /> : <span className="text-gray-400">—</span>
      }
      case 'estado':
        return (
          <div className="flex flex-wrap gap-1">
            <EstadoChip estado={consulta.estado} />
            {ticketDe(tipo, consulta)?.vencida && <VencidaChip />}
          </div>
        )
      case 'fecha':
        return <span className="text-xs sm:text-sm whitespace-nowrap">{formatFecha(consulta.createdAt)}</span>
      case 'acciones':
        return (
          <Button
            size="sm"
            variant="light"
            isIconOnly
            aria-label={`Ver ${TIPO_INFO[tipo].label.toLowerCase()} #${consulta.id}`}
            title={`Ver ${codigoDe(consulta)}`}
            onPress={() => navigate(`/consultations/${tipo}/${consulta.id}`)}
          >
            <Eye className="h-4 w-4" />
          </Button>
        )
    }
  }

  return (
    <Table aria-label={ariaLabel} removeWrapper className="min-w-full" bottomContent={bottomContent}>
      <TableHeader columns={columns}>
        {(col) => (
          <TableColumn key={col.key} className={col.className}>
            {col.label}
          </TableColumn>
        )}
      </TableHeader>
      <TableBody items={rows} emptyContent={emptyContent}>
        {(row) => (
          <TableRow key={row.key}>
            {(colKey) => {
              const k = colKey as ColKey
              return <TableCell className={COLS[k].className}>{renderCell(row, k)}</TableCell>
            }}
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
