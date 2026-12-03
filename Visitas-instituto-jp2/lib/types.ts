export type Dependencia = {
  id: string;
  nombre: string;
  whatsapp_numero: string;
  orden: number;
};

export type Visita = {
  id: string;
  anio: number;
  correlativo: number;
  numero_registro: string;
  nombre_apellido: string;
  dependencia_id: string | null;
  dependencia_nombre: string;
  observaciones: string;
  registrado_por_nombre: string;
  registrado_por_email: string;
  fecha_hora_ingreso: string;
  fecha_hora_salida: string | null;
  salida_registrada_por: string | null;
  salida_registrada_por_email: string | null;
  creado_en: string;
};

export type AppConfig = {
  nombre_establecimiento: string;
  logo_url: string;
};