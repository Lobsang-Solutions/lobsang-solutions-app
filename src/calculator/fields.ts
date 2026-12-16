/**
 * Calculator numeric fields, one question per field, EN/ES full
 * questions. Pure data so node unit tests import it directly.
 */
import type { InputId, Track } from './math.ts';

export type CalcLang = 'en' | 'es';

export interface FieldDef {
  id: InputId;
  label: Record<CalcLang, string>;
  min: number;
  max: number;
  step: number;
  unit: '$' | '%' | 'pts' | '/10' | '';
}

const F = (
  id: InputId, en: string, es: string, max: number,
  unit: FieldDef['unit'] = '', step = 1, min = 0,
): FieldDef => ({ id, label: { en, es }, min, max, step, unit });

/** Live field labels and slider ranges (home preset HTML). */
export const FIELDS: Record<Track, FieldDef[]> = {
  missed: [
    F('calls', 'How many calls do you get on an average day?', '¿Cuántas llamadas recibe en un día promedio?', 20, '', 0.5),
    F('missed', 'Out of those, how many do you miss on an average day?', 'De esas, ¿cuántas pierde en un día promedio?', 10, '', 0.5),
    F('value', 'What is your average job worth?', '¿Cuánto vale su trabajo promedio?', 10000, '$', 50),
    F('close', 'When you answer, how many out of 10 callers book?', 'Cuando contesta, ¿cuántas de cada 10 llamadas reservan?', 10, '/10', 0.5),
    F('recover', 'Out of 10 missed calls, how many could your assistant save?', 'De cada 10 llamadas perdidas, ¿cuántas podría salvar su asistente?', 10, '/10', 0.5),
  ],
  reviews: [
    F('revJobs', 'How many jobs do you finish in a month?', '¿Cuántos trabajos termina en un mes?', 600),
    F('revNow', 'Out of 10 customers, how many leave you a review now?', 'De cada 10 clientes, ¿cuántos le dejan una reseña hoy?', 10, '/10', 0.5),
    F('revTarget', 'With review texts sent for you, how many out of 10 customers would leave a review?', 'Con mensajes de reseña enviados por usted, ¿cuántos de cada 10 clientes dejarían una reseña?', 10, '/10', 0.5),
    F('revValue', 'What is your average job worth?', '¿Cuánto vale su trabajo promedio?', 10000, '$', 50, 100),
    F('revCalls', 'How many extra calls a month could stronger reviews bring?', '¿Cuántas llamadas extra al mes podrían traer mejores reseñas?', 30),
    F('revClose', 'Out of 10 extra calls, how many would you book?', 'De cada 10 llamadas extra, ¿cuántas reservaría?', 10, '/10', 0.5),
  ],
  voice: [
    F('ahCalls', 'How many calls do you get after hours on an average day?', '¿Cuántas llamadas recibe fuera de horario en un día promedio?', 10, '', 0.5),
    F('ahValue', 'What is your average job worth?', '¿Cuánto vale su trabajo promedio?', 10000, '$', 50, 100),
    F('ahClose', 'When you answer, how many out of 10 callers book?', 'Cuando contesta, ¿cuántas de cada 10 llamadas reservan?', 10, '/10', 0.5),
    F('ahRecover', 'Out of 10 after-hours calls, how many could your assistant save?', 'De cada 10 llamadas fuera de horario, ¿cuántas podría salvar su asistente?', 10, '/10', 0.5),
  ],
  quotes: [
    F('qCount', 'How many quotes do you send in a month?', '¿Cuántas cotizaciones envía en un mes?', 100),
    F('qValue', 'What is your average quote worth?', '¿Cuánto vale su cotización promedio?', 20000, '$', 100, 100),
    F('qClose', 'Out of 10 quotes, how many do you win now?', 'De cada 10 cotizaciones, ¿cuántas gana hoy?', 10, '/10', 0.5),
    F('qLift', 'With steady follow-up, how many extra quotes out of 10 would you win?', 'Con seguimiento constante, ¿cuántas cotizaciones extra de cada 10 ganaría?', 10, '/10', 0.5),
  ],
  speed: [
    F('webLeads', 'How many website or Google leads do you get in a month?', '¿Cuántos contactos de su sitio web o Google recibe en un mes?', 200),
    F('webHours', 'How many hours do you usually take to reply?', '¿Cuántas horas tarda normalmente en responder?', 48),
    F('webValue', 'What is your average job worth?', '¿Cuánto vale su trabajo promedio?', 10000, '$', 50, 100),
    F('webClose', 'Out of 10 leads, how many do you win now?', 'De cada 10 contactos, ¿cuántos gana hoy?', 10, '/10', 0.5),
    F('webLift', 'Replying in under a minute, how many extra leads out of 10 would you win?', 'Al responder en menos de un minuto, ¿cuántos contactos extra de cada 10 ganaría?', 10, '/10', 0.5),
  ],
  crm: [
    F('crmOld', 'How many old customers and leads are on your list?', '¿Cuántos clientes y contactos anteriores tiene en su lista?', 5000, '', 50),
    F('crmReach', 'Out of 10, how many can you still reach by text or email?', 'De cada 10, ¿a cuántos aún puede llegar por mensaje o correo?', 10, '/10', 0.5),
    F('crmReply', 'Out of 10 you reach, how many would reply to a friendly offer?', 'De cada 10 a los que llega, ¿cuántos responderían a una oferta amable?', 10, '/10', 0.5),
    F('crmBook', 'Out of 10 replies, how many would book a job?', 'De cada 10 respuestas, ¿cuántas reservarían un trabajo?', 10, '/10', 0.5),
    F('crmValue', 'What is your average job worth?', '¿Cuánto vale su trabajo promedio?', 10000, '$', 50, 50),
    F('crmRepeat', 'Out of 10 booked customers, how many come back each month?', 'De cada 10 clientes con reserva, ¿cuántos vuelven cada mes?', 10, '/10', 0.5),
  ],
};
