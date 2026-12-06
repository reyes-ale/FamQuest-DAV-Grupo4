export const IP_COMPUTADORA = '192.168.0.100';

const base = (puerto) => `http://${IP_COMPUTADORA}:${puerto}/famquest/v1`;

export const URL_USUARIOS = base(3001);
export const URL_TAREAS = base(3002);
export const URL_RECOMPENSAS = base(3003);

export const ID_PADRE_PRUEBA = 1;
export const ID_HIJO_PRUEBA = 2;
