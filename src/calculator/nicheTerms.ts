/**
 * Niche wording for the calculator. Home services keep the baseline
 * jobs/shop wording in CalculatorPage; every other niche present in
 * the app (dental, med spa, salon, restaurant) overrides the labels
 * that would otherwise say job/shop/customer in the wrong trade's
 * language. Math and input ids never change, only words.
 *
 * Pure data, erasable TypeScript only, so node tests import it
 * directly like math.ts.
 */
import type { InputId, Niche, Track } from './math';

export type CalcLang = 'en' | 'es';
type L = Record<CalcLang, string>;

/** Field label overrides by niche and input id. */
export const FIELD_LABEL_OVERRIDES: Partial<
  Record<Niche, Partial<Record<InputId, L>>>
> = {
  dental: {
    value: { en: 'Average new patient appointment value', es: 'Valor promedio de la cita de un paciente nuevo' },
    revJobs: { en: 'Appointments per month', es: 'Citas por mes' },
    revNow: { en: 'Patients who review you now', es: 'Pacientes que hoy dejan una reseña' },
    revValue: { en: 'Average appointment value', es: 'Valor promedio de la cita' },
    revCalls: { en: 'Extra new patient calls a month from stronger reviews (estimate)', es: 'Llamadas extra de pacientes nuevos al mes por mejores reseñas (estimado)' },
    revClose: { en: 'Extra calls that book an appointment', es: 'Llamadas extra que reservan una cita' },
    ahValue: { en: 'Average new patient appointment value', es: 'Valor promedio de la cita de un paciente nuevo' },
    qCount: { en: 'Open treatment plans sent per month', es: 'Planes de tratamiento abiertos enviados por mes' },
    qValue: { en: 'Average treatment plan value', es: 'Valor promedio del plan de tratamiento' },
    qClose: { en: 'Treatment plans patients accept now', es: 'Planes de tratamiento que los pacientes aceptan hoy' },
    qLift: { en: 'Extra accepted treatment plans with steady follow up (points)', es: 'Planes de tratamiento extra aceptados con seguimiento constante (puntos)' },
    webValue: { en: 'Average new patient appointment value', es: 'Valor promedio de la cita de un paciente nuevo' },
    webClose: { en: 'Leads who book an appointment now', es: 'Contactos que hoy reservan una cita' },
    webLift: { en: 'Extra booked appointments by replying in under a minute (points)', es: 'Citas extra reservadas al responder en menos de un minuto (puntos)' },
    crmOld: { en: 'Past patients and leads in your database', es: 'Pacientes y contactos anteriores en su base de datos' },
    crmBook: { en: 'Replies that book an appointment', es: 'Respuestas que reservan una cita' },
    crmValue: { en: 'Average appointment value', es: 'Valor promedio de la cita' },
    crmRepeat: { en: 'Booked patients who return monthly', es: 'Pacientes reservados que vuelven cada mes' },
  },
  medspa: {
    value: { en: 'Average treatment value', es: 'Valor promedio del tratamiento' },
    revJobs: { en: 'Treatments per month', es: 'Tratamientos por mes' },
    revNow: { en: 'Clients who review you now', es: 'Clientes que hoy dejan una reseña' },
    revValue: { en: 'Average treatment value', es: 'Valor promedio del tratamiento' },
    revCalls: { en: 'Extra client calls a month from stronger reviews (estimate)', es: 'Llamadas extra de clientes al mes por mejores reseñas (estimado)' },
    revClose: { en: 'Extra calls that book a treatment', es: 'Llamadas extra que reservan un tratamiento' },
    ahValue: { en: 'Average treatment value', es: 'Valor promedio del tratamiento' },
    qCount: { en: 'Open treatment packages sent per month', es: 'Paquetes de tratamiento abiertos enviados por mes' },
    qValue: { en: 'Average treatment package value', es: 'Valor promedio del paquete de tratamiento' },
    qClose: { en: 'Packages clients buy now', es: 'Paquetes que los clientes compran hoy' },
    qLift: { en: 'Extra package sales with steady follow up (points)', es: 'Ventas extra de paquetes con seguimiento constante (puntos)' },
    webValue: { en: 'Average treatment value', es: 'Valor promedio del tratamiento' },
    webClose: { en: 'Leads who book a treatment now', es: 'Contactos que hoy reservan un tratamiento' },
    webLift: { en: 'Extra booked treatments by replying in under a minute (points)', es: 'Tratamientos extra reservados al responder en menos de un minuto (puntos)' },
    crmOld: { en: 'Past clients and leads in your database', es: 'Clientes y contactos anteriores en su base de datos' },
    crmBook: { en: 'Replies that book a treatment', es: 'Respuestas que reservan un tratamiento' },
    crmValue: { en: 'Average treatment value', es: 'Valor promedio del tratamiento' },
    crmRepeat: { en: 'Booked clients who repeat monthly', es: 'Clientes reservados que repiten cada mes' },
  },
  salon: {
    value: { en: 'Average service value', es: 'Valor promedio del servicio' },
    revJobs: { en: 'Appointments per month', es: 'Citas por mes' },
    revNow: { en: 'Clients who review you now', es: 'Clientes que hoy dejan una reseña' },
    revValue: { en: 'Average service value', es: 'Valor promedio del servicio' },
    revCalls: { en: 'Extra client calls a month from stronger reviews (estimate)', es: 'Llamadas extra de clientes al mes por mejores reseñas (estimado)' },
    revClose: { en: 'Extra calls that book an appointment', es: 'Llamadas extra que reservan una cita' },
    ahValue: { en: 'Average service value', es: 'Valor promedio del servicio' },
    qCount: { en: 'Open service packages sent per month', es: 'Paquetes de servicios abiertos enviados por mes' },
    qValue: { en: 'Average service package value', es: 'Valor promedio del paquete de servicios' },
    qClose: { en: 'Packages clients buy now', es: 'Paquetes que los clientes compran hoy' },
    qLift: { en: 'Extra package sales with steady follow up (points)', es: 'Ventas extra de paquetes con seguimiento constante (puntos)' },
    webValue: { en: 'Average service value', es: 'Valor promedio del servicio' },
    webClose: { en: 'Leads who book an appointment now', es: 'Contactos que hoy reservan una cita' },
    webLift: { en: 'Extra booked appointments by replying in under a minute (points)', es: 'Citas extra reservadas al responder en menos de un minuto (puntos)' },
    crmOld: { en: 'Past clients and leads in your database', es: 'Clientes y contactos anteriores en su base de datos' },
    crmBook: { en: 'Replies that book an appointment', es: 'Respuestas que reservan una cita' },
    crmValue: { en: 'Average service value', es: 'Valor promedio del servicio' },
    crmRepeat: { en: 'Booked clients who repeat monthly', es: 'Clientes reservados que repiten cada mes' },
  },
  restaurant: {
    value: { en: 'Average order value', es: 'Valor promedio de la orden' },
    revJobs: { en: 'Orders and guests served per month', es: 'Órdenes e invitados atendidos por mes' },
    revNow: { en: 'Guests who review you now', es: 'Invitados que hoy dejan una reseña' },
    revValue: { en: 'Average order value', es: 'Valor promedio de la orden' },
    revCalls: { en: 'Extra guest calls a month from stronger reviews (estimate)', es: 'Llamadas extra de invitados al mes por mejores reseñas (estimado)' },
    revClose: { en: 'Extra calls that become orders or reservations', es: 'Llamadas extra que se vuelven órdenes o reservaciones' },
    ahValue: { en: 'Average order value', es: 'Valor promedio de la orden' },
    qCount: { en: 'Open catering and event quotes sent per month', es: 'Cotizaciones abiertas de catering y eventos enviadas por mes' },
    qValue: { en: 'Average catering or event order value', es: 'Valor promedio de la orden de catering o evento' },
    qClose: { en: 'Catering quotes you win now', es: 'Cotizaciones de catering que gana hoy' },
    qLift: { en: 'Extra catering wins with steady follow up (points)', es: 'Órdenes extra de catering con seguimiento constante (puntos)' },
    webValue: { en: 'Average order value', es: 'Valor promedio de la orden' },
    webClose: { en: 'Leads who order or reserve now', es: 'Contactos que hoy ordenan o reservan' },
    webLift: { en: 'Extra orders by replying in under a minute (points)', es: 'Órdenes extra al responder en menos de un minuto (puntos)' },
    crmOld: { en: 'Past guests and leads in your database', es: 'Invitados y contactos anteriores en su base de datos' },
    crmBook: { en: 'Replies that place an order or book a table', es: 'Respuestas que hacen una orden o reservan una mesa' },
    crmValue: { en: 'Average order value', es: 'Valor promedio de la orden' },
    crmRepeat: { en: 'Guests who order again monthly', es: 'Invitados que vuelven a ordenar cada mes' },
  },
};

export function fieldLabel(
  niche: Niche,
  lang: CalcLang,
  id: InputId,
  fallback: string,
): string {
  return FIELD_LABEL_OVERRIDES[niche]?.[id]?.[lang] ?? fallback;
}

/** Track picker / Pareto wording overrides (desc and why). */
export const TRACK_TEXT_OVERRIDES: Partial<
  Record<Niche, Partial<Record<Track, { desc?: L; why?: L }>>>
> = {
  dental: {
    missed: {
      desc: { en: 'Calls you cannot answer with a patient in the chair, texted back in under a minute.', es: 'Llamadas que no puede contestar con un paciente en la silla, respondidas por mensaje en menos de un minuto.' },
      why: { en: 'Every missed call can be a new patient who books with the next clinic. Text back in under a minute is the fastest fix.', es: 'Cada llamada perdida puede ser un paciente nuevo que reserva en la siguiente clínica. Responder por mensaje en menos de un minuto es la solución más rápida.' },
    },
    quotes: {
      desc: { en: 'Open treatment plans and old leads get steady follow up until yes or no.', es: 'Planes de tratamiento abiertos y contactos anteriores reciben seguimiento constante hasta el sí o el no.' },
      why: { en: 'Treatment plans you already presented are diagnosed work sitting open. Steady follow up gets more accepted.', es: 'Los planes de tratamiento que ya presentó son trabajo diagnosticado esperando. El seguimiento constante logra que más se acepten.' },
    },
    crm: {
      desc: { en: 'Past patients and leads get one friendly offer.', es: 'Pacientes y contactos anteriores reciben una oferta amable.' },
      why: { en: 'Past patients already trust you. One friendly offer brings appointments back with no ad spend.', es: 'Sus pacientes anteriores ya confían en usted. Una oferta amable trae citas de vuelta sin gasto en anuncios.' },
    },
    speed: {
      why: { en: 'The first clinic to reply usually books the new patient. Under a minute beats hours later.', es: 'La primera clínica que responde suele reservar al paciente nuevo. Menos de un minuto gana a horas después.' },
    },
  },
  medspa: {
    missed: {
      desc: { en: 'Calls you cannot answer during a treatment, texted back in under a minute.', es: 'Llamadas que no puede contestar durante un tratamiento, respondidas por mensaje en menos de un minuto.' },
      why: { en: 'Every missed call can be a treatment booked with the next med spa. Text back in under a minute is the fastest fix.', es: 'Cada llamada perdida puede ser un tratamiento reservado en el siguiente med spa. Responder por mensaje en menos de un minuto es la solución más rápida.' },
    },
    quotes: {
      desc: { en: 'Open treatment packages and old leads get steady follow up until yes or no.', es: 'Paquetes de tratamiento abiertos y contactos anteriores reciben seguimiento constante hasta el sí o el no.' },
      why: { en: 'Packages you already quoted are interested clients sitting open. Steady follow up closes more of them.', es: 'Los paquetes que ya cotizó son clientes interesados esperando. El seguimiento constante cierra más.' },
    },
    crm: {
      desc: { en: 'Past clients and leads get one friendly offer.', es: 'Clientes y contactos anteriores reciben una oferta amable.' },
      why: { en: 'Past clients already trust you. One friendly offer brings treatments back with no ad spend.', es: 'Sus clientes anteriores ya confían en usted. Una oferta amable trae tratamientos de vuelta sin gasto en anuncios.' },
    },
    speed: {
      why: { en: 'The first med spa to reply usually books the client. Under a minute beats hours later.', es: 'El primer med spa que responde suele reservar al cliente. Menos de un minuto gana a horas después.' },
    },
  },
  salon: {
    missed: {
      desc: { en: 'Calls you cannot answer with a client in the chair, texted back in under a minute.', es: 'Llamadas que no puede contestar con un cliente en la silla, respondidas por mensaje en menos de un minuto.' },
      why: { en: 'Every missed call can be an appointment booked with the next salon. Text back in under a minute is the fastest fix.', es: 'Cada llamada perdida puede ser una cita reservada en el siguiente salón. Responder por mensaje en menos de un minuto es la solución más rápida.' },
    },
    quotes: {
      desc: { en: 'Open service packages and old leads get steady follow up until yes or no.', es: 'Paquetes de servicios abiertos y contactos anteriores reciben seguimiento constante hasta el sí o el no.' },
      why: { en: 'Packages you already quoted are interested clients sitting open. Steady follow up closes more of them.', es: 'Los paquetes que ya cotizó son clientes interesados esperando. El seguimiento constante cierra más.' },
    },
    crm: {
      desc: { en: 'Past clients and leads get one friendly offer.', es: 'Clientes y contactos anteriores reciben una oferta amable.' },
      why: { en: 'Past clients already trust you. One friendly offer brings appointments back with no ad spend.', es: 'Sus clientes anteriores ya confían en usted. Una oferta amable trae citas de vuelta sin gasto en anuncios.' },
    },
    speed: {
      why: { en: 'The first salon to reply usually books the client. Under a minute beats hours later.', es: 'El primer salón que responde suele reservar al cliente. Menos de un minuto gana a horas después.' },
    },
  },
  restaurant: {
    missed: {
      desc: { en: 'Calls you cannot answer during service, texted back in under a minute.', es: 'Llamadas que no puede contestar durante el servicio, respondidas por mensaje en menos de un minuto.' },
      why: { en: 'Every missed call can be an order or reservation that goes to the next restaurant. Text back in under a minute is the fastest fix.', es: 'Cada llamada perdida puede ser una orden o reservación que va al siguiente restaurante. Responder por mensaje en menos de un minuto es la solución más rápida.' },
    },
    quotes: {
      desc: { en: 'Open catering and event quotes get steady follow up until yes or no.', es: 'Cotizaciones abiertas de catering y eventos reciben seguimiento constante hasta el sí o el no.' },
      why: { en: 'Catering quotes you already sent are paid-for interest sitting open. Steady follow up closes more of them.', es: 'Las cotizaciones de catering que ya envió son interés pagado esperando. El seguimiento constante cierra más.' },
    },
    crm: {
      desc: { en: 'Past guests and leads get one friendly offer.', es: 'Invitados y contactos anteriores reciben una oferta amable.' },
      why: { en: 'Past guests already know you. One friendly offer brings orders back with no ad spend.', es: 'Sus invitados anteriores ya lo conocen. Una oferta amable trae órdenes de vuelta sin gasto en anuncios.' },
    },
    speed: {
      why: { en: 'The first restaurant to reply usually gets the order. Under a minute beats hours later.', es: 'El primer restaurante que responde suele quedarse con la orden. Menos de un minuto gana a horas después.' },
    },
  },
};

export function trackText(
  niche: Niche,
  lang: CalcLang,
  track: Track,
  kind: 'desc' | 'why',
  fallback: string,
): string {
  return TRACK_TEXT_OVERRIDES[niche]?.[track]?.[kind]?.[lang] ?? fallback;
}

/**
 * String overrides merged over the home-services baseline STR in
 * CalculatorPage. Keys match STR keys; rows merges one level deep.
 */
export const STR_OVERRIDES: Partial<
  Record<Niche, Record<CalcLang, Record<string, unknown>>>
> = {
  dental: {
    en: {
      title: 'Where is your clinic leaking revenue?',
      sizeTitle: 'How big is your clinic? Optional',
      sizeHelp: 'This only sets sensible ranges and defaults. A solo practice and a large clinic should not get the same questions or numbers. You can change every number. Defaults are editable examples, not industry statistics.',
      crew: 'Team size, including you',
      whoSmall: 'When you are with a patient, who answers the phone?',
      whoLarge: 'Bigger clinic check: how do calls and leads get handled today?',
      segSmall: 'Small clinic', segGrowing: 'Growing clinic', segLarge: 'Large clinic',
      grossNote: 'Gross is calls times appointment value. Leak applies your booking rate. Recovered applies your recovery rate. All three are shown separately after the email step.',
      noJobs: 'No appointments yet, so reviews cannot grow yet. We skip the rest.',
      quotesNote: 'Estimate only. Follow up texts and emails go out for you until the patient says yes or no. Old treatment plans and old leads can be worked the same way.',
      speedNote: 'Estimate only. The first clinic to reply usually books the new patient. Your assistant replies right away, day or night, and books the appointment.',
      noList: 'No old list yet, so reactivation cannot work yet. Start with missed calls, where new patients are already calling.',
      recStrong: 'Likely strong fit: start the free 30 day pilot and judge it by real booked appointments.',
      recPilot: 'Worth testing: the free pilot should prove booked appointments before you pay $495 a month.',
      recCaution: 'Caution: at these numbers, $495 a month may not pay for itself. Use the free pilot and do not continue if it does not book real appointments.',
      breakEven: (n: number, value: string) => `Break-even: save ${n} appointment${n === 1 ? '' : 's'} a month at ${value} to cover $495.`,
      breakEvenCaution: (n: string) => ` Caution: at these assumptions you recover about ${n} appointments a month, so $495 may not pay for itself from missed calls alone. Judge the free pilot by real booked appointments.`,
      excludedNote: 'After-hours and speed to lead are left out of this total so the same appointment is not counted twice.',
      pilotBoxText: 'Your assistant answers every call, texts patients back within a minute, asks happy patients for reviews, and follows up on treatment plans. After the pilot it is $495 a month. Judge it by booked appointments, not promises.',
      rows: {
        gross: 'Gross appointment value at risk', jobsLost: 'Appointments lost',
        extraJobs: 'Extra appointments (estimate)',
        bookings: 'Appointments booked from your database (estimate)',
      },
    },
    es: {
      title: '¿Dónde está perdiendo ingresos su clínica?',
      sizeTitle: '¿Qué tamaño tiene su clínica? Opcional',
      sizeHelp: 'Esto solo ajusta rangos y valores sensatos. Una práctica pequeña y una clínica grande no deben recibir las mismas preguntas ni números. Puede cambiar cada número. Los valores iniciales son ejemplos editables, no estadísticas del sector.',
      crew: 'Tamaño del equipo, incluyéndolo a usted',
      whoSmall: 'Cuando está con un paciente, ¿quién contesta el teléfono?',
      whoLarge: 'Clínica más grande: ¿cómo se manejan hoy llamadas y contactos?',
      segSmall: 'Clínica pequeña', segGrowing: 'Clínica en crecimiento', segLarge: 'Clínica grande',
      grossNote: 'Bruto es llamadas por valor de la cita. Fuga aplica su porcentaje de reserva. Recuperado aplica su porcentaje de recuperación. Los tres se muestran por separado después del paso del correo.',
      noJobs: 'Sin citas todavía, las reseñas no pueden crecer todavía. Saltamos el resto.',
      quotesNote: 'Solo es un estimado. Los mensajes y correos de seguimiento salen por usted hasta que el paciente diga sí o no. Los planes de tratamiento y contactos anteriores se pueden trabajar igual.',
      speedNote: 'Solo es un estimado. La primera clínica que responde suele reservar al paciente nuevo. Su asistente responde de inmediato, de día o de noche, y reserva la cita.',
      noList: 'Sin lista anterior, la reactivación no puede funcionar todavía. Empiece por llamadas perdidas, donde los pacientes nuevos ya están llamando.',
      recStrong: 'Buen ajuste probable: empiece con la prueba gratuita de 30 días y mida citas reservadas reales.',
      recPilot: 'Vale la pena probar: la prueba gratuita debe demostrar citas reservadas antes de pagar $495 al mes.',
      recCaution: 'Precaución: con estos números, $495 al mes puede no pagarse solo. Use la prueba gratuita y no continúe si no reserva citas reales.',
      breakEven: (n: number, value: string) => `Punto de equilibrio: salve ${n} cita${n === 1 ? '' : 's'} al mes a ${value} para cubrir $495.`,
      breakEvenCaution: (n: string) => ` Precaución: con estos supuestos recupera unas ${n} citas al mes, así que $495 puede no pagarse solo con llamadas perdidas. Juzgue la prueba gratuita por citas reservadas reales.`,
      excludedNote: 'Fuera de horario y respuesta rápida quedan fuera de este total para no contar la misma cita dos veces.',
      pilotBoxText: 'Su asistente contesta cada llamada, responde a los pacientes por mensaje en menos de un minuto, pide reseñas a pacientes contentos y da seguimiento a planes de tratamiento. Después de la prueba cuesta $495 al mes. Júzguelo por citas reservadas, no por promesas.',
      rows: {
        gross: 'Valor bruto de citas en riesgo', jobsLost: 'Citas perdidas',
        extraJobs: 'Citas extra (estimado)',
        bookings: 'Citas reservadas de su base de datos (estimado)',
      },
    },
  },
  medspa: {
    en: {
      title: 'Where is your med spa leaking revenue?',
      sizeTitle: 'How big is your med spa? Optional',
      sizeHelp: 'This only sets sensible ranges and defaults. A solo provider and a large med spa should not get the same questions or numbers. You can change every number. Defaults are editable examples, not industry statistics.',
      crew: 'Team size, including you',
      whoSmall: 'When you are with a client, who answers the phone?',
      whoLarge: 'Bigger med spa check: how do calls and leads get handled today?',
      segSmall: 'Small med spa', segGrowing: 'Growing med spa', segLarge: 'Large med spa',
      grossNote: 'Gross is calls times treatment value. Leak applies your booking rate. Recovered applies your recovery rate. All three are shown separately after the email step.',
      noJobs: 'No treatments yet, so reviews cannot grow yet. We skip the rest.',
      quotesNote: 'Estimate only. Follow up texts and emails go out for you until the client says yes or no. Old packages and old leads can be worked the same way.',
      speedNote: 'Estimate only. The first med spa to reply usually books the client. Your assistant replies right away, day or night, and books the treatment.',
      noList: 'No old list yet, so reactivation cannot work yet. Start with missed calls, where clients are already calling.',
      recStrong: 'Likely strong fit: start the free 30 day pilot and judge it by real booked treatments.',
      recPilot: 'Worth testing: the free pilot should prove booked treatments before you pay $495 a month.',
      recCaution: 'Caution: at these numbers, $495 a month may not pay for itself. Use the free pilot and do not continue if it does not book real treatments.',
      breakEven: (n: number, value: string) => `Break-even: save ${n} treatment${n === 1 ? '' : 's'} a month at ${value} to cover $495.`,
      breakEvenCaution: (n: string) => ` Caution: at these assumptions you recover about ${n} treatments a month, so $495 may not pay for itself from missed calls alone. Judge the free pilot by real booked treatments.`,
      excludedNote: 'After-hours and speed to lead are left out of this total so the same treatment is not counted twice.',
      pilotBoxText: 'Your assistant answers every call, texts clients back within a minute, asks happy clients for reviews, and follows up on treatment packages. After the pilot it is $495 a month. Judge it by booked treatments, not promises.',
      rows: {
        gross: 'Gross treatment value at risk', jobsLost: 'Treatments lost',
        extraJobs: 'Extra treatments (estimate)',
        bookings: 'Treatments booked from your database (estimate)',
      },
    },
    es: {
      title: '¿Dónde está perdiendo ingresos su med spa?',
      sizeTitle: '¿Qué tamaño tiene su med spa? Opcional',
      sizeHelp: 'Esto solo ajusta rangos y valores sensatos. Una proveedora sola y un med spa grande no deben recibir las mismas preguntas ni números. Puede cambiar cada número. Los valores iniciales son ejemplos editables, no estadísticas del sector.',
      crew: 'Tamaño del equipo, incluyéndolo a usted',
      whoSmall: 'Cuando está con un cliente, ¿quién contesta el teléfono?',
      whoLarge: 'Med spa más grande: ¿cómo se manejan hoy llamadas y contactos?',
      segSmall: 'Med spa pequeño', segGrowing: 'Med spa en crecimiento', segLarge: 'Med spa grande',
      grossNote: 'Bruto es llamadas por valor del tratamiento. Fuga aplica su porcentaje de reserva. Recuperado aplica su porcentaje de recuperación. Los tres se muestran por separado después del paso del correo.',
      noJobs: 'Sin tratamientos todavía, las reseñas no pueden crecer todavía. Saltamos el resto.',
      quotesNote: 'Solo es un estimado. Los mensajes y correos de seguimiento salen por usted hasta que el cliente diga sí o no. Los paquetes y contactos anteriores se pueden trabajar igual.',
      speedNote: 'Solo es un estimado. El primer med spa que responde suele reservar al cliente. Su asistente responde de inmediato, de día o de noche, y reserva el tratamiento.',
      noList: 'Sin lista anterior, la reactivación no puede funcionar todavía. Empiece por llamadas perdidas, donde los clientes ya están llamando.',
      recStrong: 'Buen ajuste probable: empiece con la prueba gratuita de 30 días y mida tratamientos reservados reales.',
      recPilot: 'Vale la pena probar: la prueba gratuita debe demostrar tratamientos reservados antes de pagar $495 al mes.',
      recCaution: 'Precaución: con estos números, $495 al mes puede no pagarse solo. Use la prueba gratuita y no continúe si no reserva tratamientos reales.',
      breakEven: (n: number, value: string) => `Punto de equilibrio: salve ${n} tratamiento${n === 1 ? '' : 's'} al mes a ${value} para cubrir $495.`,
      breakEvenCaution: (n: string) => ` Precaución: con estos supuestos recupera unos ${n} tratamientos al mes, así que $495 puede no pagarse solo con llamadas perdidas. Juzgue la prueba gratuita por tratamientos reservados reales.`,
      excludedNote: 'Fuera de horario y respuesta rápida quedan fuera de este total para no contar el mismo tratamiento dos veces.',
      pilotBoxText: 'Su asistente contesta cada llamada, responde a los clientes por mensaje en menos de un minuto, pide reseñas a clientes contentos y da seguimiento a paquetes de tratamiento. Después de la prueba cuesta $495 al mes. Júzguelo por tratamientos reservados, no por promesas.',
      rows: {
        gross: 'Valor bruto de tratamientos en riesgo', jobsLost: 'Tratamientos perdidos',
        extraJobs: 'Tratamientos extra (estimado)',
        bookings: 'Tratamientos reservados de su base de datos (estimado)',
      },
    },
  },
  salon: {
    en: {
      title: 'Where is your salon leaking revenue?',
      sizeTitle: 'How big is your salon? Optional',
      sizeHelp: 'This only sets sensible ranges and defaults. A solo stylist and a large salon should not get the same questions or numbers. You can change every number. Defaults are editable examples, not industry statistics.',
      crew: 'Team size, including you',
      whoSmall: 'When you are with a client, who answers the phone?',
      whoLarge: 'Bigger salon check: how do calls and leads get handled today?',
      segSmall: 'Small salon', segGrowing: 'Growing salon', segLarge: 'Large salon',
      grossNote: 'Gross is calls times service value. Leak applies your booking rate. Recovered applies your recovery rate. All three are shown separately after the email step.',
      noJobs: 'No appointments yet, so reviews cannot grow yet. We skip the rest.',
      quotesNote: 'Estimate only. Follow up texts and emails go out for you until the client says yes or no. Old packages and old leads can be worked the same way.',
      speedNote: 'Estimate only. The first salon to reply usually books the client. Your assistant replies right away, day or night, and books the appointment.',
      noList: 'No old list yet, so reactivation cannot work yet. Start with missed calls, where clients are already calling.',
      recStrong: 'Likely strong fit: start the free 30 day pilot and judge it by real booked appointments.',
      recPilot: 'Worth testing: the free pilot should prove booked appointments before you pay $495 a month.',
      recCaution: 'Caution: at these numbers, $495 a month may not pay for itself. Use the free pilot and do not continue if it does not book real appointments.',
      breakEven: (n: number, value: string) => `Break-even: save ${n} appointment${n === 1 ? '' : 's'} a month at ${value} to cover $495.`,
      breakEvenCaution: (n: string) => ` Caution: at these assumptions you recover about ${n} appointments a month, so $495 may not pay for itself from missed calls alone. Judge the free pilot by real booked appointments.`,
      excludedNote: 'After-hours and speed to lead are left out of this total so the same appointment is not counted twice.',
      pilotBoxText: 'Your assistant answers every call, texts clients back within a minute, asks happy clients for reviews, and follows up on service packages. After the pilot it is $495 a month. Judge it by booked appointments, not promises.',
      rows: {
        gross: 'Gross service value at risk', jobsLost: 'Appointments lost',
        extraJobs: 'Extra appointments (estimate)',
        bookings: 'Appointments booked from your database (estimate)',
      },
    },
    es: {
      title: '¿Dónde está perdiendo ingresos su salón?',
      sizeTitle: '¿Qué tamaño tiene su salón? Opcional',
      sizeHelp: 'Esto solo ajusta rangos y valores sensatos. Una estilista sola y un salón grande no deben recibir las mismas preguntas ni números. Puede cambiar cada número. Los valores iniciales son ejemplos editables, no estadísticas del sector.',
      crew: 'Tamaño del equipo, incluyéndolo a usted',
      whoSmall: 'Cuando está con un cliente, ¿quién contesta el teléfono?',
      whoLarge: 'Salón más grande: ¿cómo se manejan hoy llamadas y contactos?',
      segSmall: 'Salón pequeño', segGrowing: 'Salón en crecimiento', segLarge: 'Salón grande',
      grossNote: 'Bruto es llamadas por valor del servicio. Fuga aplica su porcentaje de reserva. Recuperado aplica su porcentaje de recuperación. Los tres se muestran por separado después del paso del correo.',
      noJobs: 'Sin citas todavía, las reseñas no pueden crecer todavía. Saltamos el resto.',
      quotesNote: 'Solo es un estimado. Los mensajes y correos de seguimiento salen por usted hasta que el cliente diga sí o no. Los paquetes y contactos anteriores se pueden trabajar igual.',
      speedNote: 'Solo es un estimado. El primer salón que responde suele reservar al cliente. Su asistente responde de inmediato, de día o de noche, y reserva la cita.',
      noList: 'Sin lista anterior, la reactivación no puede funcionar todavía. Empiece por llamadas perdidas, donde los clientes ya están llamando.',
      recStrong: 'Buen ajuste probable: empiece con la prueba gratuita de 30 días y mida citas reservadas reales.',
      recPilot: 'Vale la pena probar: la prueba gratuita debe demostrar citas reservadas antes de pagar $495 al mes.',
      recCaution: 'Precaución: con estos números, $495 al mes puede no pagarse solo. Use la prueba gratuita y no continúe si no reserva citas reales.',
      breakEven: (n: number, value: string) => `Punto de equilibrio: salve ${n} cita${n === 1 ? '' : 's'} al mes a ${value} para cubrir $495.`,
      breakEvenCaution: (n: string) => ` Precaución: con estos supuestos recupera unas ${n} citas al mes, así que $495 puede no pagarse solo con llamadas perdidas. Juzgue la prueba gratuita por citas reservadas reales.`,
      excludedNote: 'Fuera de horario y respuesta rápida quedan fuera de este total para no contar la misma cita dos veces.',
      pilotBoxText: 'Su asistente contesta cada llamada, responde a los clientes por mensaje en menos de un minuto, pide reseñas a clientes contentos y da seguimiento a paquetes de servicios. Después de la prueba cuesta $495 al mes. Júzguelo por citas reservadas, no por promesas.',
      rows: {
        gross: 'Valor bruto de servicios en riesgo', jobsLost: 'Citas perdidas',
        extraJobs: 'Citas extra (estimado)',
        bookings: 'Citas reservadas de su base de datos (estimado)',
      },
    },
  },
  restaurant: {
    en: {
      title: 'Where is your restaurant leaking revenue?',
      sizeTitle: 'How big is your restaurant? Optional',
      sizeHelp: 'This only sets sensible ranges and defaults. A small restaurant and a large one should not get the same questions or numbers. You can change every number. Defaults are editable examples, not industry statistics.',
      crew: 'Team size, including you',
      whoSmall: 'During service, who answers the phone?',
      whoLarge: 'Bigger restaurant check: how do calls and leads get handled today?',
      segSmall: 'Small restaurant', segGrowing: 'Growing restaurant', segLarge: 'Large restaurant',
      grossNote: 'Gross is calls times order value. Leak applies your order rate. Recovered applies your recovery rate. All three are shown separately after the email step.',
      noJobs: 'No orders yet, so reviews cannot grow yet. We skip the rest.',
      quotesNote: 'Estimate only. Follow up texts and emails go out for you until the guest says yes or no. Old catering quotes and old leads can be worked the same way.',
      speedNote: 'Estimate only. The first restaurant to reply usually gets the order. Your assistant replies right away, day or night, and takes the order or reservation.',
      noList: 'No old list yet, so reactivation cannot work yet. Start with missed calls, where guests are already calling.',
      recStrong: 'Likely strong fit: start the free 30 day pilot and judge it by real orders and reservations.',
      recPilot: 'Worth testing: the free pilot should prove orders and reservations before you pay $495 a month.',
      recCaution: 'Caution: at these numbers, $495 a month may not pay for itself. Use the free pilot and do not continue if it does not bring real orders.',
      breakEven: (n: number, value: string) => `Break-even: save ${n} order${n === 1 ? '' : 's'} a month at ${value} to cover $495.`,
      breakEvenCaution: (n: string) => ` Caution: at these assumptions you recover about ${n} orders a month, so $495 may not pay for itself from missed calls alone. Judge the free pilot by real orders and reservations.`,
      excludedNote: 'After-hours and speed to lead are left out of this total so the same order is not counted twice.',
      pilotBoxText: 'Your assistant answers every call, texts guests back within a minute, asks happy guests for reviews, and follows up on catering quotes. After the pilot it is $495 a month. Judge it by orders and reservations, not promises.',
      rows: {
        gross: 'Gross order value at risk', jobsLost: 'Orders lost',
        extraJobs: 'Extra orders (estimate)',
        bookings: 'Orders from your database (estimate)',
      },
    },
    es: {
      title: '¿Dónde está perdiendo ingresos su restaurante?',
      sizeTitle: '¿Qué tamaño tiene su restaurante? Opcional',
      sizeHelp: 'Esto solo ajusta rangos y valores sensatos. Un restaurante pequeño y uno grande no deben recibir las mismas preguntas ni números. Puede cambiar cada número. Los valores iniciales son ejemplos editables, no estadísticas del sector.',
      crew: 'Tamaño del equipo, incluyéndolo a usted',
      whoSmall: 'Durante el servicio, ¿quién contesta el teléfono?',
      whoLarge: 'Restaurante más grande: ¿cómo se manejan hoy llamadas y contactos?',
      segSmall: 'Restaurante pequeño', segGrowing: 'Restaurante en crecimiento', segLarge: 'Restaurante grande',
      grossNote: 'Bruto es llamadas por valor de la orden. Fuga aplica su porcentaje de órdenes. Recuperado aplica su porcentaje de recuperación. Los tres se muestran por separado después del paso del correo.',
      noJobs: 'Sin órdenes todavía, las reseñas no pueden crecer todavía. Saltamos el resto.',
      quotesNote: 'Solo es un estimado. Los mensajes y correos de seguimiento salen por usted hasta que el invitado diga sí o no. Las cotizaciones de catering y contactos anteriores se pueden trabajar igual.',
      speedNote: 'Solo es un estimado. El primer restaurante que responde suele quedarse con la orden. Su asistente responde de inmediato, de día o de noche, y toma la orden o reservación.',
      noList: 'Sin lista anterior, la reactivación no puede funcionar todavía. Empiece por llamadas perdidas, donde los invitados ya están llamando.',
      recStrong: 'Buen ajuste probable: empiece con la prueba gratuita de 30 días y mida órdenes y reservaciones reales.',
      recPilot: 'Vale la pena probar: la prueba gratuita debe demostrar órdenes y reservaciones antes de pagar $495 al mes.',
      recCaution: 'Precaución: con estos números, $495 al mes puede no pagarse solo. Use la prueba gratuita y no continúe si no trae órdenes reales.',
      breakEven: (n: number, value: string) => `Punto de equilibrio: salve ${n} orden${n === 1 ? '' : 'es'} al mes a ${value} para cubrir $495.`,
      breakEvenCaution: (n: string) => ` Precaución: con estos supuestos recupera unas ${n} órdenes al mes, así que $495 puede no pagarse solo con llamadas perdidas. Juzgue la prueba gratuita por órdenes y reservaciones reales.`,
      excludedNote: 'Fuera de horario y respuesta rápida quedan fuera de este total para no contar la misma orden dos veces.',
      pilotBoxText: 'Su asistente contesta cada llamada, responde a los invitados por mensaje en menos de un minuto, pide reseñas a invitados contentos y da seguimiento a cotizaciones de catering. Después de la prueba cuesta $495 al mes. Júzguelo por órdenes y reservaciones, no por promesas.',
      rows: {
        gross: 'Valor bruto de órdenes en riesgo', jobsLost: 'Órdenes perdidas',
        extraJobs: 'Órdenes extra (estimado)',
        bookings: 'Órdenes de su base de datos (estimado)',
      },
    },
  },
};
