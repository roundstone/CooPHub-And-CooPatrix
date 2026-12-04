'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useUiStore } from '@/stores/use-ui-store';
import type { SupportedLanguageCode } from '@/types';

type NonEnglishLocale = Exclude<SupportedLanguageCode, 'en'>;

/**
 * Live Override Registry (populated & updated automatically + editable from SH-14 Studio)
 */
const customOverridesByLocale: Record<NonEnglishLocale, Map<string, string>> = {
  fr: new Map(),
  sw: new Map(),
  ar: new Map(),
  ha: new Map(),
  yo: new Map(),
  ig: new Map(),
  st: new Map(),
  tn: new Map(),
  ak: new Map(),
  rw: new Map(),
};

const listeners = new Set<() => void>();

export function registerLiveTranslationOverride(
  englishSource: string,
  locale: SupportedLanguageCode,
  localizedText: string,
) {
  if (locale === 'en') return;
  const normalized = englishSource.trim();
  if (!normalized || !localizedText.trim()) return;
  customOverridesByLocale[locale].set(normalized, localizedText.trim());
  listeners.forEach((fn) => fn());
}

/**
 * Comprehensive Exact Phrase Dictionary + Compositional Token Dictionary
 * Covers CooPHuB & Coopatrix headings, navigation tabs, KPI strips, table headers,
 * buttons, badges, form labels, and descriptions across all 6 non-English languages.
 */
const EXACT_PHRASE_DICTIONARY: Record<
  string,
  Partial<Record<NonEnglishLocale, string>>
> = {
  // Global Shell & Top Bar
  'CooPHuB Regulatory': {
    fr: 'Régulation CooPHuB',
    sw: 'Udhibiti wa CooPHuB',
    ar: 'الرقابة التنظيمية CooPHuB',
    ha: 'Hukumar CooPHuB',
    yo: 'Ìṣàkóso CooPHuB',
    ig: 'Nlekọta CooPHuB',
  },
  'Coopatrix ERP': {
    fr: 'Coopatrix ERP',
    sw: 'Mfumo wa Coopatrix',
    ar: 'نظام إدارة التعاونيات Coopatrix',
    ha: 'Tsarin Coopatrix',
    yo: 'Ètò Coopatrix',
    ig: 'Usoro Coopatrix',
  },
  'Regulatory & Funding': {
    fr: 'Régulation et Financement',
    sw: 'Udhibiti na Ufadhili',
    ar: 'الرقابة والتمويل',
    ha: 'Kulawa da Tallafi',
    yo: 'Ìṣàkóso àti Ìrànwọ́',
    ig: 'Nlekọta na Ego Nkwado',
  },
  'Cooperative Operations': {
    fr: 'Opérations Coopératives',
    sw: 'Shughuli za Ushirika',
    ar: 'عمليات الجمعيات التعاونية',
    ha: 'Ayyukan Kungiyoyi',
    yo: 'Àwọn Iṣẹ́ Ẹgbẹ́',
    ig: 'Ọrụ Ndị Cooperative',
  },
  'Analytics & System': {
    fr: 'Analytique et Système',
    sw: 'Uchambuzi na Mfumo',
    ar: 'التحليلات والنظام',
    ha: 'Bincike da Tsari',
    yo: 'Ìṣirò àti Ètò',
    ig: 'Nyocha na Usoro',
  },
  Synced: {
    fr: 'Synchronisé',
    sw: 'Imelandanishwa',
    ar: 'متزامن',
    ha: 'An Haɗa',
    yo: 'Ti Sopọ̀',
    ig: 'Ejikọtara',
  },
  Logout: {
    fr: 'Déconnexion',
    sw: 'Ondoka',
    ar: 'تسجيل الخروج',
    ha: 'Fita Daga Tsari',
    yo: 'Jáde',
    ig: 'Pụọ',
  },
  'Search cooperatives, control numbers, or jump to module...': {
    fr: 'Rechercher des coopératives, numéros de contrôle ou modules...',
    sw: 'Tafuta vyama vya ushirika, namba za udhibiti au moduli...',
    ar: 'ابحث عن الجمعيات التعاونية أو أرقام الرقابة أو انتقل إلى وحدة...',
    ha: 'Bincika kungiyoyi, lambobin kulawa ko sashe...',
    yo: 'Wá àwọn ẹgbẹ́ alájọṣepọ̀, nọ́mbà ìṣàkóso tàbí ẹ̀ka...',
    ig: 'Chọọ otu cooperative, nọmba nlekọta ma ọ bụ ngalaba...',
  },

  // Administration Sub-Navigation Tabs (SH-06..SH-14)
  'Users & Maker-Checker': {
    fr: 'Utilisateurs & Validation',
    sw: 'Watumiaji naUidhinishaji',
    ar: 'المستخدمون واعتماد المزدوج',
    ha: 'Masu Amfani da Tantancewa',
    yo: 'Àwọn Olùlò àti Ìfọwọ́sí',
    ig: 'Ndị Ọrụ na Nkwenye',
  },
  'Provision User': {
    fr: 'Créer un Utilisateur',
    sw: 'Ongeza Mtumiaji',
    ar: 'إضافة مستخدم جديد',
    ha: 'Ƙirƙiri Mai Amfani',
    yo: 'Ṣẹ̀dá Olùlò Tuntun',
    ig: 'Tinye Onye Ọrụ Ọhụrụ',
  },
  'Roles & Privilege Matrix': {
    fr: 'Rôles & Matrice des Privilèges',
    sw: 'Majukumu na Ruhusa',
    ar: 'الأدوار ومصفوفة الصلاحيات',
    ha: 'Matsayi da Izini',
    yo: 'Ipò àti Àṣẹ Olùlò',
    ig: 'Ọrụ na Ikike',
  },
  'Immutable Audit Trail': {
    fr: 'Journal d’Audit Immuable',
    sw: 'Kumbukumbu za Ukaguzi',
    ar: 'سجل التدقيق غير القابل للتعديل',
    ha: 'Tarihin Binciken Tsaro',
    yo: 'Àkọsílẹ̀ Ìṣàyẹ̀wò',
    ig: 'Ndekọ Nyocha',
  },
  'Countries & Units': {
    fr: 'Pays & Unités de Mesure',
    sw: 'Nchi naVipimo',
    ar: 'الدول ووحدات القياس',
    ha: 'Ƙasashe da Ma’auni',
    yo: 'Àwọn Orílẹ̀-èdè àti Ìwọ̀n',
    ig: 'Mba na Ụkpụrụ Ọnụọgụgụ',
  },
  'Regions, LGAs & Wards': {
    fr: 'Régions, Départements & Communes',
    sw: 'Mikoa, Wilaya na Kata',
    ar: 'المناطق والمحليات والأحياء',
    ha: 'Jihohi, Kananan Hukumomi da Gundumomi',
    yo: 'Àwọn Ìpínlẹ̀, Ìjọba Ìbílẹ̀ àti Agbègbè',
    ig: 'Steeti, Okpuru Ọchịchị na Ward',
  },
  'Banks Directory': {
    fr: 'Répertoire des Banques',
    sw: 'Orodha ya Benki',
    ar: 'دليل البنوك المعتمدة',
    ha: 'Jerin Bankuna',
    yo: 'Àkójọ Àwọn Bánkì',
    ig: 'Ndepụta Ụlọ Akụ',
  },
  'Configurable Thresholds': {
    fr: 'Seuils Statutaires Configurables',
    sw: 'Viwango vyaKisheria',
    ar: 'الحدود النظامية القابلة للتكوين',
    ha: 'Ka’idojin Rajista',
    yo: 'Àwọn Òfin àti Ìwọ̀n',
    ig: 'Ọnụọgụgụ Iwu Nhazi',
  },
  'Languages & Translations': {
    fr: 'Langues & Traductions',
    sw: 'Lugha na Tafsiri',
    ar: 'اللغات واستوديو الترجمة',
    ha: 'Harsuna da Fassara',
    yo: 'Àwọn Èdè àti Ìtumọ̀',
    ig: 'Asụsụ na Ntụgharị',
  },

  // Page Titles & Descriptions
  'Countries, Currencies & Measurement Systems': {
    fr: 'Pays, Devises et Systèmes de Mesure',
    sw: 'Nchi, Sarafu na Mifumo ya Vipimo',
    ar: 'الدول والعملات وأنظمة القياس المعتمدة',
    ha: 'Ƙasashe, Kuɗaɗe da Tsarin Ma’auni',
    yo: 'Àwọn Orílẹ̀-èdè, Owó àti Ètò Ìwọ̀n',
    ig: 'Mba, Ego na Usoro Ọnụọgụgụ',
  },
  'Approved Financial Institutions & Banks Directory': {
    fr: 'Répertoire des Institutions Financières et Banques Agréées',
    sw: 'Orodha ya Taasisi za Kifedha na Benki Zilizoidhinishwa',
    ar: 'دليل المؤسسات المالية والبنوك المعتمدة',
    ha: 'Jerin Cibiyoyin Kuɗi da Bankuna da Aka Amince da Su',
    yo: 'Àkójọ Àwọn Ilé-ìfowópamọ́ àti Bánkì Tí A Fọwọ́sí',
    ig: 'Ndepụta Ụlọ Ọrụ Ego na Ụlọ Akụ A Kwadoro',
  },
  'Configurable Values & 4-Tier Membership Thresholds': {
    fr: 'Valeurs Configurables et Seuils d’Adhésion à 4 Niveaux',
    sw: 'Viwango Vinavyoweza Kubadilishwa na Masharti ya Wanachama',
    ar: 'القيم القابلة للتكوين وحدود العضوية للمستويات الأربعة',
    ha: 'Tsarin Ka’idoji da Adadin Mambobi a Matakai 4',
    yo: 'Àwọn Ìwọ̀n Tí A Lè Ṣàtúnṣe àti Iye Ọmọ-ẹgbẹ́',
    ig: 'Ọnụọgụgụ Nhazi na Oke Ndị Otu',
  },
  'Languages & In-App Translation Studio': {
    fr: 'Langues et Studio de Traduction Automatique Intégré',
    sw: 'Lugha na Studio ya Tafsiri ya Mfumo',
    ar: 'اللغات واستوديو الترجمة الفورية للنظام',
    ha: 'Harsuna da Sashen Fassara Kai-tsaye',
    yo: 'Àwọn Èdè àti Ilé-iṣẹ́ Ìtumọ̀ Ètò',
    ig: 'Asụsụ na Ụlọ Ọrụ Ntụgharị Asụsụ',
  },
  'System-Wide Security & Activity Audit Trail': {
    fr: 'Journal d’Audit de Sécurité et d’Activité du Système',
    sw: 'Kumbukumbu za Usalama na Shughuli za Mfumo',
    ar: 'سجل تدقيق الأمان والأنشطة على مستوى النظام',
    ha: 'Tarihin Tsaro da Ayyukan Duk Tsarin',
    yo: 'Àkọsílẹ̀ Ààbò àti Iṣẹ́ Gbogbo Ètò',
    ig: 'Ndekọ Nchekwa na Ọrụ Sistemụ Niile',
  },
  'Roles, Groups & Privilege Matrix': {
    fr: 'Rôles, Groupes et Matrice des Privilèges',
    sw: 'Majukumu, Makundi na Mfumo wa Ruhusa',
    ar: 'الأدوار والمجموعات ومصفوفة الصلاحيات',
    ha: 'Matsayi, Rukunoni daJadawalin Izini',
    yo: 'Àwọn Ipò, Ẹgbẹ́ àti Àtẹ Àṣẹ',
    ig: 'Ọrụ, Otu na Ikike Sistemụ',
  },
};

/**
 * Compositional Phrase & Word-Level Vocabulary Replacements
 * Translates compound headings, table headers, buttons, and dynamic sentences automatically.
 */
const COMPOSITIONAL_VOCABULARY: Array<{
  en: string;
  translations: Partial<Record<NonEnglishLocale, string>>;
}> = [
  {
    en: 'Verified Cooperatives in Register',
    translations: {
      fr: 'Coopératives Vérifiées au Registre',
      sw: 'Vyama vya Ushirika Vilivyothibitishwa',
      ar: 'الجمعيات التعاونية المعتمدة في السجل',
      ha: 'Kungiyoyin da Aka Tantance a Rajista',
      yo: 'Àwọn Ẹgbẹ́ Tí A Fìdí Rẹ̀ Múlẹ̀',
      ig: 'Ndị Cooperative E Kwenyere na Ndebanye',
    },
  },
  {
    en: 'Unique Certificates in Circulation',
    translations: {
      fr: 'Certificats Uniques en Circulation',
      sw: 'Vyeti Halisi Vinavyotumika',
      ar: 'الشهادات الفريدة المتداولة',
      ha: 'Takardun Shaida na Musamman',
      yo: 'Àwọn Ìwé-ẹ̀rí Tó Wà Lọ́wọ́',
      ig: 'Asambodo Pụrụ Iche Dị n’Ọrụ',
    },
  },
  {
    en: 'Active Disbursements (Grants & Loans)',
    translations: {
      fr: 'Décaissements Actifs (Subventions & Prêts)',
      sw: 'Mikopo na Ruzuku Zinazoendelea',
      ar: 'التمويلات النشطة (المنح والقروض)',
      ha: 'Tallafi da Rance Masu Aiki',
      yo: 'Owó Ìrànwọ́ àti Ẹ̀yà-owó Tó Ń Lọ',
      ig: 'Ego Nkwado na Mbinye Dị İrè',
    },
  },
  {
    en: 'Pending Approvals & TAT Escalations',
    translations: {
      fr: 'Approbations en Attente & Alertes de Délai',
      sw: 'Maombi Yanayosubiri na Tahadhari za Muda',
      ar: 'الموافقات المعلقة وتصعيدات المهلة',
      ha: 'Abubuwan da ke Jiran Amincewa',
      yo: 'Àwọn Tó Ń Retí Ìfọwọ́sí',
      ig: 'Nkwenye Na-echere na Ọkwa Oge',
    },
  },
  {
    en: 'Total Approved Institutions',
    translations: {
      fr: 'Total des Institutions Agréées',
      sw: 'Jumla ya Taasisi Zilizoidhinishwa',
      ar: 'إجمالي المؤسسات المعتمدة',
      ha: 'Jimillar Bankuna da Aka Amince',
      yo: 'Àpapọ̀ Àwọn Bánkì Tí A Fọwọ́sí',
      ig: 'Ngụkọta Ụlọ Akụ A Kwadoro',
    },
  },
  {
    en: 'CooPay Direct Collection Ready',
    translations: {
      fr: 'Prêt pour Collecte Directe CooPay',
      sw: 'Tayari kwa Makusanyo ya CooPay',
      ar: 'جاهز للتحصيل المباشر عبر CooPay',
      ha: 'Shirye don Karɓar Kuɗi ta CooPay',
      yo: 'Ṣetán fún Ìsanwó CooPay',
      ig: 'Dị Njikere maka Nchịkọta CooPay',
    },
  },
  {
    en: 'Development & Coop Banks',
    translations: {
      fr: 'Banques Coopératives & de Développement',
      sw: 'Benki za Maendeleo na Ushirika',
      ar: 'بنوك التنمية والتعاونيات',
      ha: 'Bankunan Raya Ƙasa da Kungiyoyi',
      yo: 'Àwọn Bánkì Ìdàgbàsókè àti Ẹgbẹ́',
      ig: 'Ụlọ Akụ Mmepe na Cooperative',
    },
  },
  {
    en: 'Active Country Institutions',
    translations: {
      fr: 'Institutions du Pays Actif',
      sw: 'Taasisi za Nchi Husika',
      ar: 'مؤسسات الدولة النشطة',
      ha: 'Bankunan Ƙasar da ke Aiki',
      yo: 'Àwọn Bánkì Orílẹ̀-èdè Yìí',
      ig: 'Ụlọ Akụ Mba Dị Ugbu A',
    },
  },
  {
    en: 'Register or Update Financial Institution',
    translations: {
      fr: 'Enregistrer ou Modifier une Institution Financière',
      sw: 'Sajili au Sasisha Taasisi ya Kifedha',
      ar: 'تسجيل أو تحديث مؤسسة مالية',
      ha: 'Yi Rajista ko Sabunta Banki',
      yo: 'Forúkọsílẹ̀ tàbí Ṣàtúnṣe Bánkì',
      ig: 'Debanye ma ọ bụ Melite Ụlọ Akụ',
    },
  },
  {
    en: 'Save Financial Institution',
    translations: {
      fr: 'Enregistrer l’Institution Financière',
      sw: 'Hifadhi Taasisi ya Kifedha',
      ar: 'حفظ المؤسسة المالية',
      ha: 'Ajiye Bayanin Banki',
      yo: 'Fi Bánkì Pamọ́',
      ig: 'Chekwaa Ụlọ Akụ',
    },
  },
  {
    en: 'Save Country Configuration',
    translations: {
      fr: 'Enregistrer la Configuration du Pays',
      sw: 'Hifadhi Mipangilio ya Nchi',
      ar: 'حفظ إعدادات الدولة',
      ha: 'Ajiye Tsarin Ƙasa',
      yo: 'Fi Ètò Orílẹ̀-èdè Pamọ́',
      ig: 'Chekwaa Nhazi Mba',
    },
  },
  {
    en: 'Save Configurable Thresholds',
    translations: {
      fr: 'Enregistrer les Seuils Configurables',
      sw: 'Hifadhi Viwango Vilivyowekwa',
      ar: 'حفظ الحدود القابلة للتكوين',
      ha: 'Ajiye Ka’idojin da Aka Saita',
      yo: 'Fi Àwọn Ìwọ̀n Pamọ́',
      ig: 'Chekwaa Oke Nhazi',
    },
  },
  {
    en: 'Approve & Publish Translation',
    translations: {
      fr: 'Approuver et Publier la Traduction',
      sw: 'Idhinisha na Chapisha Tafsiri',
      ar: 'اعتماد ونشر الترجمة الفورية',
      ha: 'Amince kuma Wallafa Fassara',
      yo: 'Fọwọ́sí kí o sì Tẹ Ìtumọ̀ Jáde',
      ig: 'Kwado ma Bipụta Ntụgharị',
    },
  },
  {
    en: 'Save Draft for Review',
    translations: {
      fr: 'Enregistrer le Brouillon',
      sw: 'Hifadhi Rasimu kwa Ukaguzi',
      ar: 'حفظ المسودة للمراجعة',
      ha: 'Ajiye don Tantancewa',
      yo: 'Fi Pamọ́ fún Àyẹ̀wò',
      ig: 'Chekwaa maka Nyocha',
    },
  },
  {
    en: 'Financial Institution',
    translations: {
      fr: 'Institution Financière',
      sw: 'Taasisi ya Kifedha',
      ar: 'المؤسسة المالية',
      ha: 'Cibiyar Kuɗi / Banki',
      yo: 'Ilé-ìfowópamọ́',
      ig: 'Ụlọ Ọrụ Ego',
    },
  },
  {
    en: 'Country & Category',
    translations: {
      fr: 'Pays & Catégorie',
      sw: 'Nchi na Aina',
      ar: 'الدولة والفئة',
      ha: 'Ƙasa da Rukuni',
      yo: 'Orílẹ̀-èdè àti Ìsọ̀rí',
      ig: 'Mba na Ụdị',
    },
  },
  {
    en: 'Address Hierarchy Labels',
    translations: {
      fr: 'Libellés de Hiérarchie d’Adresse',
      sw: 'Mpangilio wa Ngazi za Anwani',
      ar: 'تسميات التسلسل الجغرافي للعناوين',
      ha: 'Jerin Matakan Adireshi',
      yo: 'Àwọn Orúkọ Ìpele Àdírẹ́ẹ̀sì',
      ig: 'Aha Nhazi Adreesị',
    },
  },
  {
    en: 'Uncountable Units',
    translations: {
      fr: 'Unités Non Dénombrables',
      sw: 'Vipimo vya Uzito na Ujazo',
      ar: 'وحدات الوزن والحجم والمساحة',
      ha: 'Ma’aunin Nauyi da Ruwa',
      yo: 'Àwọn Ìwọ̀n Tí KòṢeé Ka',
      ig: 'Ọnụọgụgụ Ibu na Mmiri',
    },
  },
  {
    en: 'Commercial Bank',
    translations: {
      fr: 'Banque Commerciale',
      sw: 'Benki ya Biashara',
      ar: 'بنك تجاري',
      ha: 'Bankin Kasuwanci',
      yo: 'Bánkì Ìṣòwò',
      ig: 'Ụlọ Akụ Azụmahịa',
    },
  },
  {
    en: 'Cooperative Bank',
    translations: {
      fr: 'Banque Coopérative',
      sw: 'Benki ya Ushirika',
      ar: 'بنك تعاوني',
      ha: 'Bankin Kungiyoyi',
      yo: 'Bánkì Ẹgbẹ́ Alájọṣepọ̀',
      ig: 'Ụlọ Akụ Cooperative',
    },
  },
  {
    en: 'Microfinance Bank',
    translations: {
      fr: 'Banque de Microfinance',
      sw: 'Benki Ndogo ya Fedha',
      ar: 'بنك التمويل الأصغر',
      ha: 'Bankin Kananan Sana’o’i',
      yo: 'Bánkì Kekere',
      ig: 'Ụlọ Akụ Microfinance',
    },
  },
  {
    en: 'Development Finance',
    translations: {
      fr: 'Institution de Financement du Développement',
      sw: 'Taasisi ya Fedha za Maendeleo',
      ar: 'مؤسسة تمويل التنمية',
      ha: 'Bankin Raya Ƙasa',
      yo: 'Ilé-iṣẹ́ Owó Ìdàgbàsókè',
      ig: 'Ụlọ Akụ Mmepe',
    },
  },
  {
    en: 'Compulsory',
    translations: {
      fr: 'Obligatoire',
      sw: 'Lazima',
      ar: 'إلزامي',
      ha: 'Tilas',
      yo: 'Pàtàkì (andan)',
      ig: 'Iwu',
    },
  },
  {
    en: 'Optional',
    translations: {
      fr: 'Optionnel',
      sw: 'Hiari',
      ar: 'اختياري',
      ha: 'Na Zaɓi',
      yo: 'Àṣàyàn',
      ig: 'Nhọrọ',
    },
  },
  {
    en: 'Approved',
    translations: {
      fr: 'Approuvé',
      sw: 'Imeidhinishwa',
      ar: 'معتمد',
      ha: 'An Amince',
      yo: 'Ti Fọwọ́sí',
      ig: 'A Kwadoro',
    },
  },
  {
    en: 'Pending Review',
    translations: {
      fr: 'En Attente de Révision',
      sw: 'Inasubiri Ukaguzi',
      ar: 'قيد المراجعة',
      ha: 'Yana Jiran Dubawa',
      yo: 'Ń Retí Àyẹ̀wò',
      ig: 'Na-echere Nyocha',
    },
  },
  {
    en: 'Active',
    translations: {
      fr: 'Actif',
      sw: 'Hai',
      ar: 'نشط',
      ha: 'Yana Aiki',
      yo: 'Ń Ṣiṣẹ́',
      ig: 'Na-arụ Ọrụ',
    },
  },
  {
    en: 'Suspended',
    translations: {
      fr: 'Suspendu',
      sw: 'Imesimamishwa',
      ar: 'معلق',
      ha: 'An Dakatar',
      yo: 'Ti Dáwọ́dúró',
      ig: 'Akwụsịla',
    },
  },
  {
    en: 'Actions',
    translations: {
      fr: 'Actions',
      sw: 'Hatua',
      ar: 'الإجراءات',
      ha: 'Matakai',
      yo: 'Ìgbésẹ̀',
      ig: 'Omume',
    },
  },
  {
    en: 'Status',
    translations: {
      fr: 'Statut',
      sw: 'Hali',
      ar: 'الحالة',
      ha: 'Matsayi',
      yo: 'Ipò',
      ig: 'Ọnọdụ',
    },
  },
  {
    en: 'Configure',
    translations: {
      fr: 'Configurer',
      sw: 'Sanidi',
      ar: 'تهيئة',
      ha: 'Saita',
      yo: 'Ṣàtúnṣe',
      ig: 'Hazie',
    },
  },
  {
    en: 'Activate',
    translations: {
      fr: 'Activer',
      sw: 'Washa',
      ar: 'تفعيل',
      ha: 'Kunna',
      yo: 'Mú Ṣiṣẹ́',
      ig: 'Mee Ka Ọ Rụọ Ọrụ',
    },
  },
  {
    en: 'Suspend',
    translations: {
      fr: 'Suspendre',
      sw: 'Simamisha',
      ar: 'تعليق',
      ha: 'Dakatar',
      yo: 'Dáwọ́dúró',
      ig: 'Kwụsịtụ',
    },
  },
  {
    en: 'Edit',
    translations: {
      fr: 'Modifier',
      sw: 'Hariri',
      ar: 'تعديل',
      ha: 'Gyara',
      yo: 'Ṣàtúnṣe',
      ig: 'Dezie',
    },
  },
];

const pendingNeuralFetches = new Set<string>();

function loadCachedNeuralTranslations() {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem('africoopers_auto_i18n_cache_v1');
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<
      NonEnglishLocale,
      Record<string, string>
    >;
    (['fr', 'sw', 'ar', 'ha', 'yo', 'ig'] as NonEnglishLocale[]).forEach(
      (loc) => {
        const entries = parsed[loc];
        if (entries) {
          Object.entries(entries).forEach(([enText, translated]) => {
            if (!customOverridesByLocale[loc].has(enText)) {
              customOverridesByLocale[loc].set(enText, translated);
            }
          });
        }
      },
    );
  } catch {
    // Ignore storage parse errors
  }
}

function saveCachedNeuralTranslation(
  locale: NonEnglishLocale,
  enText: string,
  translated: string,
) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem('africoopers_auto_i18n_cache_v1');
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed[locale]) parsed[locale] = {};
    parsed[locale][enText] = translated;
    localStorage.setItem(
      'africoopers_auto_i18n_cache_v1',
      JSON.stringify(parsed),
    );
  } catch {
    // Ignore quota errors
  }
}

async function queueBackgroundNeuralTranslation(
  enText: string,
  locale: NonEnglishLocale,
) {
  const cacheKey = `${locale}::${enText}`;
  if (
    pendingNeuralFetches.has(cacheKey) ||
    customOverridesByLocale[locale].has(enText)
  ) {
    return;
  }
  // Avoid network calls during unit tests (Vitest / jsdom)
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') {
    return;
  }

  pendingNeuralFetches.add(cacheKey);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${locale}&dt=t&q=${encodeURIComponent(
      enText,
    )}`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = (await res.json()) as Array<Array<[string, string]>>;
    if (Array.isArray(data?.[0])) {
      const translated = data[0]
        .map((segment) => segment?.[0] ?? '')
        .join('')
        .trim();
      if (translated && translated !== enText) {
        customOverridesByLocale[locale].set(enText, translated);
        saveCachedNeuralTranslation(locale, enText, translated);
        listeners.forEach((fn) => fn());
      }
    }
  } catch {
    // Graceful offline fallback: compositional vocabulary remains active
  } finally {
    pendingNeuralFetches.delete(cacheKey);
  }
}

/**
 * Translates any English string into the target language automatically:
 * 1. Checks Live Studio Overrides & Neural Cache first.
 * 2. Checks Exact Phrase Dictionary.
 * 3. Applies Compositional Phrase & Token Replacements and queues background neural translation for unseen sentences.
 */
export function translateTextAutomatically(
  sourceText: string,
  locale: SupportedLanguageCode,
): string {
  if (locale === 'en') return sourceText;
  const trimmed = sourceText.trim();
  if (!trimmed) return sourceText;

  // Skip pure numbers, currency amounts, or short codes
  if (/^[\d\s.,+%₦$€£•·›/()#_-]+$/.test(trimmed)) {
    return sourceText;
  }

  // 1. Live Studio Override & Cached Neural Translation check
  const override = customOverridesByLocale[locale].get(trimmed);
  if (override) {
    return sourceText.replace(trimmed, override);
  }

  // 2. Exact Phrase Dictionary check
  const exact = EXACT_PHRASE_DICTIONARY[trimmed]?.[locale];
  if (exact) {
    return sourceText.replace(trimmed, exact);
  }

  // 3. Compositional Phrase Replacement
  let result = sourceText;
  for (const item of COMPOSITIONAL_VOCABULARY) {
    if (result.includes(item.en)) {
      result = result.split(item.en).join(item.translations[locale]);
    }
  }

  // 4. Queue background neural translation for any unseen multi-word phrase or sentence
  if (trimmed.length >= 4 && /[a-zA-Z]{3,}/.test(trimmed)) {
    void queueBackgroundNeuralTranslation(trimmed, locale);
  }

  return result;
}

const originalTextNodeMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<Element, string>();

const IGNORED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'CODE',
  'PRE',
  'KBD',
  'SVG',
  'PATH',
]);

function applyWholeDomTranslation(locale: SupportedLanguageCode) {
  if (typeof document === 'undefined' || !document.body) return;

  // 1. Translate all visible Text nodes
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (IGNORED_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (parent.closest('[data-no-auto-translate="true"]')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    },
  );

  let currentNode = walker.nextNode() as Text | null;
  while (currentNode) {
    const currentVal = currentNode.nodeValue ?? '';
    if (currentVal.trim().length > 1) {
      if (!originalTextNodeMap.has(currentNode)) {
        originalTextNodeMap.set(currentNode, currentVal);
      }
      const originalEnglish = originalTextNodeMap.get(currentNode) ?? currentVal;
      const targetText =
        locale === 'en'
          ? originalEnglish
          : translateTextAutomatically(originalEnglish, locale);

      if (currentNode.nodeValue !== targetText) {
        currentNode.nodeValue = targetText;
        // If the original text changed dynamically by React while in English, keep map fresh
      }
    }
    currentNode = walker.nextNode() as Text | null;
  }

  // 2. Translate input/textarea placeholders
  const inputs = document.body.querySelectorAll<
    HTMLInputElement | HTMLTextAreaElement
  >('input[placeholder], textarea[placeholder]');
  inputs.forEach((el) => {
    const currentPlaceholder = el.getAttribute('placeholder') ?? '';
    if (!originalPlaceholderMap.has(el)) {
      originalPlaceholderMap.set(el, currentPlaceholder);
    }
    const originalEnglish =
      originalPlaceholderMap.get(el) ?? currentPlaceholder;
    const translated =
      locale === 'en'
        ? originalEnglish
        : translateTextAutomatically(originalEnglish, locale);
    if (el.getAttribute('placeholder') !== translated) {
      el.setAttribute('placeholder', translated);
    }
  });
}

/**
 * Global Zero-Manual Whole-Page Auto-Translation Provider
 * Automatically translates the active page whenever the Top Bar language changes,
 * the route changes, or a new modal/table renders.
 */
export function AutoPageTranslator() {
  const language = useUiStore((s) => s.language);
  const pathname = usePathname();
  const [overrideTick, setOverrideTick] = React.useState(0);

  React.useEffect(() => {
    loadCachedNeuralTranslations();
    const onOverride = () => setOverrideTick((t) => t + 1);
    listeners.add(onOverride);
    return () => {
      listeners.delete(onOverride);
    };
  }, []);

  React.useEffect(() => {
    let rafId: number | null = null;
    let isApplying = false;

    const runTranslationPass = () => {
      if (isApplying) return;
      isApplying = true;
      try {
        applyWholeDomTranslation(language);
      } finally {
        isApplying = false;
      }
    };

    runTranslationPass();

    const observer = new MutationObserver(() => {
      if (isApplying || language === 'en') return;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(runTranslationPass);
    });

    if (typeof document !== 'undefined' && document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [language, pathname, overrideTick]);

  return null;
}
