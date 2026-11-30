// =========================================================
// FARMACÉUTICOS
// =========================================================

export type EstadoFarmaceutico =
  "ACTIVO" | "INACTIVO";

export interface SedeFarmacia {
  id: number;
  nombre: string;
  direccion: string;
  ciudad: string;
  activa: boolean;
}

export interface Farmaceutico {
  id: number;
  nombres: string;
  apellidos: string;
  numeroDocumento: string;
  correo: string;
  telefono: string;
  sedeId: number;
  estado: EstadoFarmaceutico;
  fechaCreacion: string;
}

export interface FarmaceuticoFormData {
  nombres: string;
  apellidos: string;
  numeroDocumento: string;
  correo: string;
  telefono: string;
  password?: string;
  sedeId: number;
  estado: EstadoFarmaceutico;
}

// =========================================================
// INDICADORES DEL DASHBOARD
// =========================================================

export interface IndicadoresDashboard {
  farmaceuticosActivos: number;
  sedesRegistradas: number;
  reservasTotales: number;
  medicamentosEnAlerta: number;
  medicamentosAgotados?: number;
}

// =========================================================
// ALERTAS DE STOCK
// =========================================================

export type NivelAlerta =
  "CRITICO" | "BAJO";

export interface AlertaStock {
  id: number;
  medicamento: string;
  sedeId: number;
  sedeNombre?: string;
  ciudad?: string;
  unidadesDisponibles: number;
  nivel: NivelAlerta;
}

// =========================================================
// DESABASTECIMIENTO POR SEDE
// =========================================================

export interface DesabastecimientoPorSede {
  sedeId: number;
  sedeNombre: string;
  ciudad: string;
  medicamentosAgotados: number;
  medicamentosStockBajo: number;
  totalEnAlerta: number;
}

// =========================================================
// DEMANDA DE MEDICAMENTOS
// =========================================================

export interface DemandaMedicamentos {
  fecha: string;
  sedeId: number;
  sedeNombre?: string;
  cantidadSolicitudes: number;
}

// =========================================================
// EFECTIVIDAD DE RESERVAS
// =========================================================

export interface EfectividadReservas {
  totalReservas: number;
  reservasEntregadas: number;
  reservasNoEfectuadas: number;
  reservasPendientes?: number;
  porcentajeEfectividad?: number;
}

// =========================================================
// FILTROS DE REPORTES
// =========================================================

export interface FiltroReporteEps {
  sedeId?: number;
  fechaInicio?: string;
  fechaFin?: string;
}

// =========================================================
// FORMATOS DE EXPORTACIÓN
// =========================================================

export type FormatoReporte =
  "excel" | "pdf";

// =========================================================
// RESPUESTA DEL DASHBOARD ADMINISTRATIVO
// =========================================================

export interface AdminDashboardData {
  sedes: SedeFarmacia[];
  indicadores: IndicadoresDashboard;
  alertasStock: AlertaStock[];
  desabastecimientoPorSede?: DesabastecimientoPorSede[];
  demanda: DemandaMedicamentos[];
  efectividad: EfectividadReservas;
}