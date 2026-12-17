/**
 * Searchable business types for the calculator niche step (Dec 16).
 *
 * The owner picks their real trade (HVAC, chiropractor, barbershop...);
 * each type maps to one of the five math/wording presets in math.ts,
 * so defaults and niche wording stay exactly as before. Labels are
 * shown in one language only; search matches EN, ES and keywords,
 * accent-insensitively, in either language.
 *
 * Pure data + helpers, erasable TypeScript only, so node tests import
 * this file directly like math.ts.
 */
import type { Niche } from './math.ts';

export type BizLang = 'en' | 'es';
export type BizGroupId = 'home' | 'health' | 'beauty' | 'food-other';

export interface BusinessType {
  slug: string;
  en: string;
  es: string;
  preset: Niche;
  group: BizGroupId;
  /** Extra search words, EN and ES, space separated. */
  keywords: string;
}

/** What the calculator stores for the picked type (custom included). */
export interface SelectedBizType {
  slug: string;
  en: string;
  es: string;
}

export const BUSINESS_TYPE_GROUPS: Array<{
  id: BizGroupId;
  en: string;
  es: string;
}> = [
  { id: 'home', en: 'Home services', es: 'Servicios para el hogar' },
  { id: 'health', en: 'Health and wellness', es: 'Salud y bienestar' },
  { id: 'beauty', en: 'Beauty and personal care', es: 'Belleza y cuidado personal' },
  { id: 'food-other', en: 'Food and other businesses', es: 'Comida y otros negocios' },
];

const B = (
  slug: string, en: string, es: string, preset: Niche, group: BizGroupId, keywords: string,
): BusinessType => ({ slug, en, es, preset, group, keywords });

export const BUSINESS_TYPES: BusinessType[] = [
  /* Home services -> home preset */
  B('hvac', 'HVAC (heating and air conditioning)', 'Aire acondicionado y calefacción (HVAC)', 'home', 'home', 'ac air conditioner heating furnace calefaccion aire'),
  B('plumbing', 'Plumbing', 'Plomería', 'home', 'home', 'plumber plomero fontaneria tuberia drain water heater'),
  B('roofing', 'Roofing', 'Techos', 'home', 'home', 'roofer techero roof shingles tejado'),
  B('electrical', 'Electrical', 'Electricidad', 'home', 'home', 'electrician electricista wiring panel'),
  B('general-contractor', 'General contractor / remodeling', 'Contratista general y remodelaciones', 'home', 'home', 'remodel renovation remodelacion construccion builder kitchen bathroom'),
  B('handyman', 'Handyman', 'Reparaciones generales del hogar', 'home', 'home', 'handyman reparaciones arreglos odd jobs'),
  B('landscaping', 'Landscaping / lawn care', 'Jardinería y césped', 'home', 'home', 'lawn mower jardineria cesped yard garden'),
  B('tree-service', 'Tree service', 'Poda y tala de árboles', 'home', 'home', 'tree arborist poda tala arboles stump'),
  B('pest-control', 'Pest control', 'Control de plagas', 'home', 'home', 'exterminator fumigacion termites plagas insects'),
  B('house-cleaning', 'House cleaning', 'Limpieza de casas', 'home', 'home', 'maid cleaning limpieza hogar housekeeper'),
  B('carpet-cleaning', 'Carpet cleaning', 'Limpieza de alfombras', 'home', 'home', 'carpet alfombras upholstery tapiceria'),
  B('pressure-washing', 'Pressure washing', 'Lavado a presión', 'home', 'home', 'power washing lavado presion driveway'),
  B('painting', 'Painting', 'Pintura', 'home', 'home', 'painter pintor paint'),
  B('flooring', 'Flooring', 'Pisos', 'home', 'home', 'floor hardwood tile pisos loseta'),
  B('concrete', 'Concrete', 'Concreto', 'home', 'home', 'concrete cemento driveway patio slab'),
  B('fencing', 'Fencing', 'Cercas', 'home', 'home', 'fence cerca valla gate'),
  B('garage-door', 'Garage door', 'Puertas de garaje', 'home', 'home', 'garage door opener puerta garaje'),
  B('appliance-repair', 'Appliance repair', 'Reparación de electrodomésticos', 'home', 'home', 'appliance refrigerator washer dryer electrodomesticos nevera lavadora'),
  B('locksmith', 'Locksmith', 'Cerrajería', 'home', 'home', 'lock key cerrajero cerradura llaves'),
  B('moving', 'Moving', 'Mudanzas', 'home', 'home', 'mover mudanza movers moving company'),
  B('junk-removal', 'Junk removal', 'Retiro de basura y escombros', 'home', 'home', 'junk hauling basura escombros debris'),
  B('pool-service', 'Pool service', 'Servicio de piscinas', 'home', 'home', 'pool piscina alberca spa cleaning'),
  B('septic', 'Septic service', 'Sistemas sépticos', 'home', 'home', 'septic septico tank pumping'),
  B('solar', 'Solar', 'Paneles solares', 'home', 'home', 'solar panels paneles energia'),
  B('windows-doors', 'Windows and doors', 'Ventanas y puertas', 'home', 'home', 'window door ventanas puertas glass vidrio'),
  B('gutters', 'Gutters', 'Canaletas', 'home', 'home', 'gutter canaleta canalones downspout'),
  B('drywall', 'Drywall', 'Panel de yeso (drywall)', 'home', 'home', 'drywall sheetrock yeso tablaroca'),
  B('carpentry', 'Carpentry', 'Carpintería', 'home', 'home', 'carpenter carpintero wood madera cabinets'),
  B('masonry', 'Masonry', 'Albañilería', 'home', 'home', 'mason brick stone albanil ladrillo piedra'),
  B('excavation', 'Excavation', 'Excavación', 'home', 'home', 'excavation grading excavacion tierra bobcat'),
  B('home-inspection', 'Home inspection', 'Inspección de viviendas', 'home', 'home', 'inspector inspeccion vivienda'),
  B('chimney', 'Chimney service', 'Chimeneas', 'home', 'home', 'chimney sweep chimenea fireplace'),
  B('restoration', 'Restoration (water and fire)', 'Restauración por agua e incendio', 'home', 'home', 'restoration water damage fire mold restauracion inundacion incendio moho'),
  B('security-alarms', 'Security / alarms', 'Seguridad y alarmas', 'home', 'home', 'security alarm camera seguridad alarma camaras'),

  /* Health and wellness -> dental preset (appointment wording) */
  B('chiropractor', 'Chiropractor', 'Quiropráctico', 'dental', 'health', 'chiro chiropractic quiropractica ajuste espalda'),
  B('physiotherapist', 'Physiotherapist / physical therapy', 'Fisioterapeuta / fisioterapia', 'dental', 'health', 'physical therapist physiotherapy pt terapia fisica rehabilitacion'),
  B('dental', 'Dental', 'Clínica dental', 'dental', 'health', 'dentist orthodontist dentista dientes'),
  B('medical-clinic', 'Medical clinic', 'Clínica médica', 'dental', 'health', 'doctor physician clinica medico primary care'),
  B('optometry', 'Optometry / eye care', 'Optometría', 'dental', 'health', 'optometrist eye glasses vision ojos lentes'),
  B('veterinary', 'Veterinary', 'Veterinaria', 'dental', 'health', 'vet animal pet veterinario mascotas'),
  B('massage', 'Massage therapy', 'Masajes terapéuticos', 'dental', 'health', 'massage masaje spa therapy'),
  B('acupuncture', 'Acupuncture', 'Acupuntura', 'dental', 'health', 'acupuncture acupuntura needles'),
  B('mental-health', 'Mental health / therapy', 'Salud mental / terapia', 'dental', 'health', 'therapist counseling psychologist terapia psicologo consejeria'),
  B('podiatry', 'Podiatry / foot care', 'Podología', 'dental', 'health', 'podiatrist foot pies podologo'),
  B('dermatology', 'Dermatology / skin care', 'Dermatología', 'dental', 'health', 'dermatologist skin piel dermatologo'),
  B('urgent-care', 'Urgent care', 'Atención urgente', 'dental', 'health', 'urgent care clinic atencion urgente emergencias'),

  /* Beauty and personal care -> salon preset (med spa -> medspa) */
  B('hair-salon', 'Hair salon', 'Salón de belleza / peluquería', 'salon', 'beauty', 'hair stylist salon peluqueria cabello corte'),
  B('barbershop', 'Barbershop', 'Barbería', 'salon', 'beauty', 'barber barbero barberia haircut corte'),
  B('med-spa', 'Med spa', 'Med spa (spa médico)', 'medspa', 'beauty', 'medspa botox aesthetic spa medico estetica'),
  B('nail-salon', 'Nail salon', 'Salón de uñas', 'salon', 'beauty', 'nails manicure pedicure unas manicura'),
  B('spa', 'Spa', 'Spa', 'salon', 'beauty', 'spa facial wellness relajacion'),

  /* Food -> restaurant preset; other businesses -> home preset */
  B('restaurant', 'Restaurant', 'Restaurante', 'restaurant', 'food-other', 'restaurant restaurante food comida cafe'),
  B('catering', 'Catering', 'Banquetes y catering', 'restaurant', 'food-other', 'catering banquetes eventos comida'),
  B('auto-repair', 'Auto repair', 'Taller mecánico', 'home', 'food-other', 'auto mechanic car taller mecanico carros autos'),
  B('towing', 'Towing', 'Grúas / remolque', 'home', 'food-other', 'tow truck grua remolque'),
  B('real-estate', 'Real estate', 'Bienes raíces', 'home', 'food-other', 'realtor real estate bienes raices casas agente'),
  B('law-office', 'Law office', 'Bufete de abogados', 'home', 'food-other', 'lawyer attorney law abogado legal'),
  B('accounting', 'Accounting / tax', 'Contabilidad e impuestos', 'home', 'food-other', 'accountant cpa tax contabilidad impuestos contador'),
  B('insurance', 'Insurance', 'Seguros', 'home', 'food-other', 'insurance agent seguros agente poliza'),
  B('other', 'Other business', 'Otro negocio', 'home', 'food-other', 'other otro'),
];

/** Extra ?niche= aliases that land on a specific business type. */
const SLUG_ALIASES: Record<string, string> = {
  clinic: 'medical-clinic',
  salon: 'hair-salon',
  medspa: 'med-spa',
  'physical-therapy': 'physiotherapist',
  'physical-therapist': 'physiotherapist',
  chiro: 'chiropractor',
  vet: 'veterinary',
  barber: 'barbershop',
  lawyer: 'law-office',
  law: 'law-office',
};

/** Accent/case/punctuation-insensitive form for search matching. */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Types matching every word of the query, in catalog order.
 * Empty query returns the whole catalog.
 */
export function searchBusinessTypes(query: string): BusinessType[] {
  const tokens = normalizeSearch(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return [...BUSINESS_TYPES];
  const matches = BUSINESS_TYPES.filter((type) => {
    const group = BUSINESS_TYPE_GROUPS.find((g) => g.id === type.group);
    const haystack = normalizeSearch(
      `${type.slug} ${type.en} ${type.es} ${type.keywords} ${group?.en ?? ''} ${group?.es ?? ''}`,
    );
    return tokens.every((token) => haystack.includes(token));
  });
  // Exact/leading label matches first ("spa" -> Spa before Med spa),
  // catalog order otherwise (stable sort).
  const phrase = tokens.join(' ');
  const rank = (type: BusinessType): number => {
    const labels = [normalizeSearch(type.en), normalizeSearch(type.es)];
    if (labels.some((label) => label === phrase)) return 0;
    if (labels.some((label) => label.startsWith(phrase))) return 1;
    if (labels.some((label) => label.includes(phrase))) return 2;
    return 3;
  };
  return matches.sort((a, b) => rank(a) - rank(b));
}

/** Catalog lookup for ?niche=<slug>, aliases included. */
export function businessTypeBySlug(slug: string): BusinessType | null {
  const clean = slug.toLowerCase().trim();
  const target = SLUG_ALIASES[clean] ?? clean;
  return BUSINESS_TYPES.find((type) => type.slug === target) ?? null;
}

/**
 * Validate a saved selection. Known slugs restore canonical labels;
 * a custom typed type keeps its text (trimmed, capped); anything
 * else is dropped.
 */
export function sanitizeBizType(value: unknown): SelectedBizType | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const slug = typeof data.slug === 'string' ? data.slug : '';
  const known = businessTypeBySlug(slug);
  if (known && slug === known.slug) {
    return { slug: known.slug, en: known.en, es: known.es };
  }
  if (slug === 'custom') {
    const clean = (v: unknown): string =>
      typeof v === 'string' ? v.trim().slice(0, 80) : '';
    const en = clean(data.en);
    const es = clean(data.es) || en;
    if (en) return { slug: 'custom', en, es };
  }
  return null;
}

/** Display label in the page language; caller supplies preset fallback. */
export function bizTypeLabel(
  bizType: SelectedBizType | null,
  lang: BizLang,
  fallback: string,
): string {
  if (!bizType) return fallback;
  return lang === 'es' ? bizType.es : bizType.en;
}
