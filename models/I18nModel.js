/**
 * NAFQ Industries — Full Customer Website Multi-Language & RTL Engine
 * Translates ALL UI chrome AND all Admin-managed B2B content (hero, about, collections,
 * 10 categories, 30 subcategories, 30 products + specs, process, OEM, why us, FAQ, contact, footer & SEO)
 * across English, Español, Français, Deutsch, العربية (RTL), and 中文.
 */
(function (global) {
  'use strict';

  var LANGUAGES = [
    { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
    { code: 'es', label: 'Español', short: 'ES', dir: 'ltr' },
    { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr' },
    { code: 'de', label: 'Deutsch', short: 'DE', dir: 'ltr' },
    { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
    { code: 'zh', label: '中文', short: 'ZH', dir: 'ltr' }
  ];

  var DICT = {
    en: {
      langLabel: 'Language',
      navAbout: 'About',
      navProducts: 'Products',
      navProcess: 'Process',
      navOem: 'OEM / Private Label',
      navFaq: 'FAQ',
      navQuote: 'Request a Quote',
      getQuoteBtn: 'Get a Quote',
      adminBtn: 'Admin',
      allProductsLabel: 'All Products',
      homeLabel: 'Home',
      kickerCollections: 'What we manufacture',
      kickerCatalog: 'Wholesale catalogue',
      kickerProcess: 'Manufacturing process',
      kickerWhy: 'Why NAFQ',
      kickerFaq: 'Buyer questions',
      kickerContact: 'Contact us',
      exploreBtn: 'Explore',
      allFilter: 'All',
      searchPlaceholder: 'Search products...',
      viewDetails: 'View Details',
      requestQuote: 'Request Quote',
      moqLabel: 'MOQ',
      leatherLabel: 'Leather',
      sizesLabel: 'Sizes',
      colorsLabel: 'Colours',
      brandingLabel: 'Branding & Packaging',
      leadTimeLabel: 'Lead Time',
      seeHowWeWork: 'See How We Work',
      startPrivateLabel: 'Start a Private Label Order',
      oemPhotoPending: 'OEM Photo Pending',
      noProductsMsg:
        'No matching styles found in this category selection — clear filters or send us your custom design brief below.',
      formName: 'Your Name *',
      formCompany: 'Company / Brand',
      formEmail: 'Business Email *',
      formPhone: 'Phone / WhatsApp',
      formCountry: 'Country',
      formQty: 'Estimated Quantity',
      formQtyPlaceholder: 'e.g. 500 pieces',
      formProduct: 'Product',
      formMsg: 'Design, Leather & Branding Requirements',
      formMsgPlaceholder:
        'Share product style, leather type, sizes, colours, logo / private label, or target destination...',
      formSubmit: 'Send Quote Request',
      formNote: 'B2B bulk inquiries only — brands, wholesalers and distributors.',
      errName: 'Please enter your name.',
      errEmail: 'Please enter a valid business email address.',
      quoteSuccess:
        'Thank you! Your bulk quote request has been received and saved to our inquiries inbox. Our team will respond shortly.',
      footerCompany: 'Company',
      footerManufacture: 'We Manufacture',
      footerAdmin: 'Admin Panel',
      modalQuoteBtn: 'Request Quote for This Product',
      modalCloseBtn: 'Close',
      subcatPrefix: 'SUBCATEGORIES',
      allPrefix: 'All',
      backHome: 'All Collections',
      subcatsHeading: 'Subcategories in This Collection',
      productsInCatHeading: 'Products in This Category',
      noCatProductsMsg:
        'No active products are listed under this subcategory yet — contact us with your custom design or tech pack to manufacture it to order.',
      factoryOffice: 'Factory / Office',
      businessEmailLabel: 'Business Email',
      phoneLabel: 'Phone',
      whatsappLabel: 'WhatsApp',
      workingHoursLabel: 'Working Hours',
      faqMainTitle: 'MOQ, Samples',
      faqMainAccent: '& Bulk Orders',
      showingFeaturedTpl: 'Showing {shown} featured of {total} wholesale products',
      viewAllProductsTpl: 'View All Products ({total})',
      showingAllProductsTpl: 'Showing all {total} products',
      productSingular: 'PRODUCT',
      productPlural: 'PRODUCTS',
      oemQuoteOption: 'OEM / Private Label Manufacturing',
      noCatsAdded: 'No categories added yet. Add categories in the Admin Panel.',
      requestCustomOem: 'Request Custom OEM Order',
      downloadCatalogBtn: 'Download Catalog (PDF)',
      addToQuoteList: '+ Quote List',
      inQuoteList: 'In Quote List',
      quoteListTitle: 'Shortlisted Quote Styles',
      proceedToQuote: 'Proceed to Bulk Quote',
      clearList: 'Clear',
      themeSystem: 'System',
      themeDark: 'Dark',
      themeLight: 'White'
    },
    es: {
      langLabel: 'Idioma',
      navAbout: 'Nosotros',
      navProducts: 'Productos',
      navProcess: 'Proceso',
      navOem: 'OEM / Marca Privada',
      navFaq: 'Preguntas',
      navQuote: 'Cotizar',
      getQuoteBtn: 'Cotizar Ahora',
      adminBtn: 'Admin',
      allProductsLabel: 'Todos los Productos',
      homeLabel: 'Inicio',
      kickerCollections: 'Lo que fabricamos',
      kickerCatalog: 'Catálogo mayorista',
      kickerProcess: 'Proceso de fabricación',
      kickerWhy: 'Por qué NAFQ',
      kickerFaq: 'Preguntas frecuentes',
      kickerContact: 'Contáctanos',
      exploreBtn: 'Explorar',
      allFilter: 'Todos',
      searchPlaceholder: 'Buscar productos...',
      viewDetails: 'Ver Detalles',
      requestQuote: 'Solicitar Cotización',
      moqLabel: 'MOQ',
      leatherLabel: 'Cuero',
      sizesLabel: 'Tallas',
      colorsLabel: 'Colores',
      brandingLabel: 'Marca y Empaque',
      leadTimeLabel: 'Tiempo de Entrega',
      seeHowWeWork: 'Cómo Trabajamos',
      startPrivateLabel: 'Iniciar Pedido Marca Privada',
      oemPhotoPending: 'Foto OEM Pendiente',
      noProductsMsg:
        'No se encontraron estilos en esta categoría — limpie los filtros o envíenos su diseño personalizado.',
      formName: 'Su Nombre *',
      formCompany: 'Empresa / Marca',
      formEmail: 'Correo Corporativo *',
      formPhone: 'Teléfono / WhatsApp',
      formCountry: 'País',
      formQty: 'Cantidad Estimada',
      formQtyPlaceholder: 'ej. 500 piezas',
      formProduct: 'Producto',
      formMsg: 'Requisitos de Diseño, Cuero y Marca',
      formMsgPlaceholder:
        'Indique estilo, tipo de cuero, tallas, colores, logotipo o destino de exportación...',
      formSubmit: 'Enviar Solicitud',
      formNote: 'Solo consultas mayoristas B2B — marcas, mayoristas y distribuidores.',
      errName: 'Por favor ingrese su nombre.',
      errEmail: 'Por favor ingrese un correo corporativo válido.',
      quoteSuccess:
        '¡Gracias! Su solicitud de cotización mayorista ha sido registrada. Nuestro equipo responderá pronto.',
      footerCompany: 'Empresa',
      footerManufacture: 'Fabricamos',
      footerAdmin: 'Panel Admin',
      modalQuoteBtn: 'Cotizar Este Producto',
      modalCloseBtn: 'Cerrar',
      subcatPrefix: 'SUBCATEGORÍAS',
      allPrefix: 'Todos',
      backHome: 'Todas las Colecciones',
      subcatsHeading: 'Subcategorías en esta Colección',
      productsInCatHeading: 'Productos en esta Categoría',
      noCatProductsMsg:
        'Aún no hay productos activos en esta subcategoría — envíenos su diseño personalizado para fabricarlo bajo pedido.',
      factoryOffice: 'Fábrica / Oficina',
      businessEmailLabel: 'Correo Corporativo',
      phoneLabel: 'Teléfono',
      whatsappLabel: 'WhatsApp',
      workingHoursLabel: 'Horario',
      faqMainTitle: 'MOQ, Muestras',
      faqMainAccent: 'y Pedidos al por Mayor',
      showingFeaturedTpl: 'Mostrando {shown} destacados de {total} productos mayoristas',
      viewAllProductsTpl: 'Ver Todos los Productos ({total})',
      showingAllProductsTpl: 'Mostrando los {total} productos',
      productSingular: 'PRODUCTO',
      productPlural: 'PRODUCTOS',
      oemQuoteOption: 'Fabricación OEM / Marca Privada',
      noCatsAdded: 'Aún no hay categorías agregadas.',
      requestCustomOem: 'Solicitar Pedido OEM Personalizado',
      downloadCatalogBtn: 'Descargar Catálogo (PDF)',
      addToQuoteList: '+ Lista de Cotización',
      inQuoteList: 'En Lista',
      quoteListTitle: 'Estilos Seleccionados',
      proceedToQuote: 'Ir a Cotización',
      clearList: 'Limpiar',
      themeSystem: 'Sistema',
      themeDark: 'Oscuro',
      themeLight: 'Blanco'
    },
    fr: {
      langLabel: 'Langue',
      navAbout: 'À Propos',
      navProducts: 'Produits',
      navProcess: 'Processus',
      navOem: 'OEM / Marque Blanche',
      navFaq: 'FAQ',
      navQuote: 'Devis',
      getQuoteBtn: 'Demander un Devis',
      adminBtn: 'Admin',
      allProductsLabel: 'Tous les Produits',
      homeLabel: 'Accueil',
      kickerCollections: 'Ce que nous fabriquons',
      kickerCatalog: 'Catalogue grossiste',
      kickerProcess: 'Processus de fabrication',
      kickerWhy: 'Pourquoi NAFQ',
      kickerFaq: 'Questions fréquentes',
      kickerContact: 'Contactez-nous',
      exploreBtn: 'Explorer',
      allFilter: 'Tous',
      searchPlaceholder: 'Rechercher des produits...',
      viewDetails: 'Voir Détails',
      requestQuote: 'Demander Devis',
      moqLabel: 'MOQ',
      leatherLabel: 'Cuir',
      sizesLabel: 'Tailles',
      colorsLabel: 'Couleurs',
      brandingLabel: 'Marque & Emballage',
      leadTimeLabel: 'Délai',
      seeHowWeWork: 'Notre Méthode',
      startPrivateLabel: 'Lancer une Commande OEM',
      oemPhotoPending: 'Photo OEM en Attente',
      noProductsMsg:
        'Aucun modèle trouvé — réinitialisez les filtres ou envoyez-nous votre cahier des charges ci-dessous.',
      formName: 'Votre Nom *',
      formCompany: 'Société / Marque',
      formEmail: 'Email Professionnel *',
      formPhone: 'Téléphone / WhatsApp',
      formCountry: 'Pays',
      formQty: 'Quantité Estimée',
      formQtyPlaceholder: 'ex. 500 pièces',
      formProduct: 'Produit',
      formMsg: 'Détails Design, Cuir & Personnalisation',
      formMsgPlaceholder:
        'Précisez le style, le type de cuir, les tailles, couleurs, logo ou destination...',
      formSubmit: 'Envoyer la Demande',
      formNote: 'Demandes B2B uniquement — marques, grossistes et distributeurs.',
      errName: 'Veuillez saisir votre nom.',
      errEmail: 'Veuillez saisir une adresse email professionnelle valide.',
      quoteSuccess:
        'Merci ! Votre demande de devis en gros a été enregistrée. Notre équipe vous répondra rapidement.',
      footerCompany: 'Entreprise',
      footerManufacture: 'Nos Fabrications',
      footerAdmin: 'Espace Admin',
      modalQuoteBtn: 'Demander un Devis pour ce Produit',
      modalCloseBtn: 'Fermer',
      subcatPrefix: 'SOUS-CATÉGORIES',
      allPrefix: 'Tous',
      backHome: 'Toutes les Collections',
      subcatsHeading: 'Sous-catégories de cette Collection',
      productsInCatHeading: 'Produits dans cette Catégorie',
      noCatProductsMsg:
        'Aucun produit actif dans cette sous-catégorie pour le moment — envoyez-nous votre modèle pour fabrication sur mesure.',
      factoryOffice: 'Usine / Bureau',
      businessEmailLabel: 'Email Professionnel',
      phoneLabel: 'Téléphone',
      whatsappLabel: 'WhatsApp',
      workingHoursLabel: 'Horaires',
      faqMainTitle: 'MOQ, Échantillons',
      faqMainAccent: '& Commandes en Gros',
      showingFeaturedTpl: 'Affichage de {shown} vedettes sur {total} produits en gros',
      viewAllProductsTpl: 'Voir Tous les Produits ({total})',
      showingAllProductsTpl: 'Affichage des {total} produits',
      productSingular: 'PRODUIT',
      productPlural: 'PRODUITS',
      oemQuoteOption: 'Fabrication OEM / Marque Privée',
      noCatsAdded: 'Aucune catégorie ajoutée pour le moment.',
      requestCustomOem: 'Demander une Commande OEM Sur Mesure',
      downloadCatalogBtn: 'Télécharger le Catalogue (PDF)',
      addToQuoteList: '+ Liste Devis',
      inQuoteList: 'Ajouté',
      quoteListTitle: 'Styles Sélectionnés',
      proceedToQuote: 'Demander un Devis',
      clearList: 'Effacer',
      themeSystem: 'Système',
      themeDark: 'Sombre',
      themeLight: 'Blanc'
    },
    de: {
      langLabel: 'Sprache',
      navAbout: 'Über Uns',
      navProducts: 'Produkte',
      navProcess: 'Prozess',
      navOem: 'OEM / Private Label',
      navFaq: 'FAQ',
      navQuote: 'Angebot',
      getQuoteBtn: 'Angebot Anfordern',
      adminBtn: 'Admin',
      allProductsLabel: 'Alle Produkte',
      homeLabel: 'Startseite',
      kickerCollections: 'Unsere Fertigung',
      kickerCatalog: 'Großhandelskatalog',
      kickerProcess: 'Herstellungsprozess',
      kickerWhy: 'Warum NAFQ',
      kickerFaq: 'Häufige Fragen',
      kickerContact: 'Kontakt',
      exploreBtn: 'Entdecken',
      allFilter: 'Alle',
      searchPlaceholder: 'Produkte suchen...',
      viewDetails: 'Details Ansehen',
      requestQuote: 'Angebot Anfragen',
      moqLabel: 'MOQ',
      leatherLabel: 'Leder',
      sizesLabel: 'Größen',
      colorsLabel: 'Farben',
      brandingLabel: 'Branding & Verpackung',
      leadTimeLabel: 'Lieferzeit',
      seeHowWeWork: 'Unser Ablauf',
      startPrivateLabel: 'Private-Label-Anfrage Starten',
      oemPhotoPending: 'OEM-Foto Ausstehend',
      noProductsMsg:
        'Keine passenden Modelle gefunden — Filter zurücksetzen oder eigenes Design unten anfragen.',
      formName: 'Ihr Name *',
      formCompany: 'Firma / Marke',
      formEmail: 'Geschäftliche E-Mail *',
      formPhone: 'Telefon / WhatsApp',
      formCountry: 'Zielland',
      formQty: 'Geschätzte Menge',
      formQtyPlaceholder: 'z. B. 500 Stück',
      formProduct: 'Produkt',
      formMsg: 'Design-, Leder- & Branding-Anforderungen',
      formMsgPlaceholder:
        'Beschreiben Sie Stil, Lederart, Größen, Farben, Logo / Private Label oder Zielland...',
      formSubmit: 'Anfrage Senden',
      formNote: 'Nur B2B-Großhandelsanfragen — Marken, Großhändler und Distributoren.',
      errName: 'Bitte geben Sie Ihren Namen ein.',
      errEmail: 'Bitte geben Sie eine gültige geschäftliche E-Mail-Adresse ein.',
      quoteSuccess:
        'Vielen Dank! Ihre B2B-Anfrage wurde gespeichert. Unser Export-Team meldet sich in Kürze.',
      footerCompany: 'Unternehmen',
      footerManufacture: 'Produktlinien',
      footerAdmin: 'Admin-Bereich',
      modalQuoteBtn: 'Angebot für dieses Produkt anfordern',
      modalCloseBtn: 'Schließen',
      subcatPrefix: 'UNTERKATEGORIEN',
      allPrefix: 'Alle',
      backHome: 'Alle Kollektionen',
      subcatsHeading: 'Unterkategorien in dieser Kollektion',
      productsInCatHeading: 'Produkte in dieser Kategorie',
      noCatProductsMsg:
        'Noch keine aktiven Produkte in dieser Unterkategorie — senden Sie uns Ihr Tech-Pack für eine individuelle Fertigung.',
      factoryOffice: 'Fabrik / Büro',
      businessEmailLabel: 'Geschäftliche E-Mail',
      phoneLabel: 'Telefon',
      whatsappLabel: 'WhatsApp',
      workingHoursLabel: 'Öffnungszeiten',
      faqMainTitle: 'MOQ, Muster',
      faqMainAccent: '& Großaufträge',
      showingFeaturedTpl: '{shown} von {total} Großhandelsprodukten angezeigt',
      viewAllProductsTpl: 'Alle Produkte ansehen ({total})',
      showingAllProductsTpl: 'Alle {total} Produkte angezeigt',
      productSingular: 'PRODUKT',
      productPlural: 'PRODUKTE',
      oemQuoteOption: 'OEM / Private-Label-Fertigung',
      noCatsAdded: 'Noch keine Kategorien hinzugefügt.',
      requestCustomOem: 'Individuellen OEM-Auftrag anfragen',
      downloadCatalogBtn: 'Katalog Herunterladen (PDF)',
      addToQuoteList: '+ Anfrageliste',
      inQuoteList: 'Ausgewählt',
      quoteListTitle: 'Ausgewählte Modelle',
      proceedToQuote: 'Zur Mengen-Anfrage',
      clearList: 'Leeren',
      themeSystem: 'System',
      themeDark: 'Dunkel',
      themeLight: 'Weiß'
    },
    ar: {
      langLabel: 'اللغة',
      navAbout: 'من نحن',
      navProducts: 'المنتجات',
      navProcess: 'عملية التصنيع',
      navOem: 'تصنيع OEM',
      navFaq: 'الأسئلة الشائعة',
      navQuote: 'طلب عرض سعر',
      getQuoteBtn: 'اطلب عرض سعر',
      adminBtn: 'الإدارة',
      allProductsLabel: 'جميع المنتجات',
      homeLabel: 'الرئيسية',
      kickerCollections: 'ماذا نصنع',
      kickerCatalog: 'كتالوج الجملة',
      kickerProcess: 'مراحل التصنيع',
      kickerWhy: 'لماذا NAFQ',
      kickerFaq: 'أسئلة المشترين',
      kickerContact: 'تواصل معنا',
      exploreBtn: 'استكشف',
      allFilter: 'الكل',
      searchPlaceholder: 'ابحث عن المنتجات...',
      viewDetails: 'عرض التفاصيل',
      requestQuote: 'طلب سعر',
      moqLabel: 'الحد الأدنى',
      leatherLabel: 'الجلد',
      sizesLabel: 'المقاسات',
      colorsLabel: 'الألوان',
      brandingLabel: 'العلامة التجارية والتغليف',
      leadTimeLabel: 'مدة التنفيذ',
      seeHowWeWork: 'كيف نعمل',
      startPrivateLabel: 'ابدأ طلب علامة خاصة',
      oemPhotoPending: 'صورة OEM قيد الإضافة',
      noProductsMsg: 'لا توجد منتجات مطابقة — امسح الفلاتر أو أرسل تصميمك المخصص أدناه.',
      formName: 'الاسم الكامل *',
      formCompany: 'الشركة / العلامة التجارية',
      formEmail: 'البريد الإلكتروني للعمل *',
      formPhone: 'الهاتف / واتساب',
      formCountry: 'الدولة',
      formQty: 'الكمية المقدرة',
      formQtyPlaceholder: 'مثال: 500 قطعة',
      formProduct: 'المنتج',
      formMsg: 'تفاصيل التصميم والجلد والعلامة التجارية',
      formMsgPlaceholder: 'شارك نوع الجلد والمقاسات والألوان والشعار أو بلد التصدير...',
      formSubmit: 'إرسال طلب السعر',
      formNote: 'استفسارات الجملة للشركات فقط (B2B) — العلامات التجارية والموزعون.',
      errName: 'يرجى إدخال الاسم.',
      errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      quoteSuccess: 'شكراً لك! تم استلام طلب عرض السعر بنجاح وسيتواصل معك فريقنا قريباً.',
      footerCompany: 'الشركة',
      footerManufacture: 'منتجاتنا',
      footerAdmin: 'لوحة الإدارة',
      modalQuoteBtn: 'اطلب عرض سعر لهذا المنتج',
      modalCloseBtn: 'إغلاق',
      subcatPrefix: 'تصنيفات فرعية',
      allPrefix: 'الكل',
      backHome: 'جميع المجموعات',
      subcatsHeading: 'التصنيفات الفرعية في هذه المجموعة',
      productsInCatHeading: 'المنتجات في هذه الفئة',
      noCatProductsMsg:
        'لا توجد منتجات نشطة في هذا التصنيف الفرعي حالياً — أرسل تصميمك المخصص للتصنيع حسب الطلب.',
      factoryOffice: 'المصنع / المكتب',
      businessEmailLabel: 'البريد الإلكتروني',
      phoneLabel: 'الهاتف',
      whatsappLabel: 'واتساب',
      workingHoursLabel: 'ساعات العمل',
      faqMainTitle: 'الحد الأدنى والعينات',
      faqMainAccent: 'وطلبات الجملة',
      showingFeaturedTpl: 'عرض {shown} منتجات مميزة من أصل {total} منتج جملة',
      viewAllProductsTpl: 'عرض جميع المنتجات ({total})',
      showingAllProductsTpl: 'عرض جميع المنتجات ({total})',
      productSingular: 'منتج',
      productPlural: 'منتجات',
      oemQuoteOption: 'تصنيع OEM / العلامة الخاصة',
      noCatsAdded: 'لم تتم إضافة تصنيفات بعد.',
      requestCustomOem: 'طلب تصنيع OEM مخصص',
      downloadCatalogBtn: 'تحميل الكتالوج (PDF)',
      addToQuoteList: '+ قائمة العرض',
      inQuoteList: 'في القائمة',
      quoteListTitle: 'المنتجات المختارة',
      proceedToQuote: 'إرسال طلب عرض السعر',
      clearList: 'مسح',
      themeSystem: 'النظام',
      themeDark: 'داكن',
      themeLight: 'أبيض'
    },
    zh: {
      langLabel: '语言',
      navAbout: '关于我们',
      navProducts: '产品目录',
      navProcess: '生产流程',
      navOem: 'OEM / 贴牌定制',
      navFaq: '常见问题',
      navQuote: '获取报价',
      getQuoteBtn: '批量询价',
      adminBtn: '管理后台',
      allProductsLabel: '全部产品',
      homeLabel: '首页',
      kickerCollections: '主营制造品类',
      kickerCatalog: 'B2B 批发目录',
      kickerProcess: '生产工艺流程',
      kickerWhy: '选择 NAFQ',
      kickerFaq: '采购常见问题',
      kickerContact: '联系我们',
      exploreBtn: '查看品类',
      allFilter: '全部',
      searchPlaceholder: '搜索产品...',
      viewDetails: '查看详情',
      requestQuote: '立即询价',
      moqLabel: '起订量',
      leatherLabel: '皮革材质',
      sizesLabel: '尺码',
      colorsLabel: '颜色',
      brandingLabel: '品牌与包装',
      leadTimeLabel: '交货周期',
      seeHowWeWork: '了解生产流程',
      startPrivateLabel: '开启贴牌定制订单',
      oemPhotoPending: '待上传图片',
      noProductsMsg: '当前分类暂无匹配款式 — 请清除筛选或在下方的询价表中发送您的定制需求。',
      formName: '您的姓名 *',
      formCompany: '公司 / 品牌名称',
      formEmail: '企业邮箱 *',
      formPhone: '电话 / WhatsApp',
      formCountry: '目的国家',
      formQty: '预计采购数量',
      formQtyPlaceholder: '例如 500 件',
      formProduct: '产品类别',
      formMsg: '款式设计、皮革与品牌定制要求',
      formMsgPlaceholder: '请说明款式、皮革类型、尺码、颜色、Logo 压印或出口目的地...',
      formSubmit: '提交批量询价',
      formNote: '仅限 B2B 批量采购 — 面向品牌商、批发商与国际分销商。',
      errName: '请输入您的姓名。',
      errEmail: '请输入有效的企业邮箱地址。',
      quoteSuccess: '感谢您的询价！您的批量报价请求已保存，我们的团队将尽快回复。',
      footerCompany: '公司导航',
      footerManufacture: '制造品类',
      footerAdmin: '管理后台',
      modalQuoteBtn: '为此产品获取报价',
      modalCloseBtn: '关闭',
      subcatPrefix: '子分类',
      allPrefix: '全部',
      backHome: '返回全部品类',
      subcatsHeading: '该品类下的子分类',
      productsInCatHeading: '该品类产品',
      noCatProductsMsg: '该子分类暂未添加产品 — 欢迎发送您的款式图或技术包，我们支持按需定制生产。',
      factoryOffice: '工厂 / 办公室',
      businessEmailLabel: '企业邮箱',
      phoneLabel: '电话',
      whatsappLabel: 'WhatsApp',
      workingHoursLabel: '营业时间',
      faqMainTitle: '起订量、打样',
      faqMainAccent: '与批量订单',
      showingFeaturedTpl: '当前展示 {shown} 款精选产品（共 {total} 款批发产品）',
      viewAllProductsTpl: '查看全部产品 ({total})',
      showingAllProductsTpl: '共展示全部 {total} 款产品',
      productSingular: '款产品',
      productPlural: '款产品',
      oemQuoteOption: 'OEM / 贴牌定制生产',
      noCatsAdded: '暂未添加任何分类。',
      requestCustomOem: '申请 OEM 定制生产',
      downloadCatalogBtn: '下载批发目录 (PDF)',
      addToQuoteList: '+ 加入询价单',
      inQuoteList: '已加入询价',
      quoteListTitle: '已选询价款式',
      proceedToQuote: '前往提交批量询价',
      clearList: '清空',
      themeSystem: '跟随系统',
      themeDark: '深色主题',
      themeLight: '白色主题'
    }
  };

  /**
   * Complete per-language site content translation maps.
   * Covers all sections, company tagline/topbar, hero, about, process, OEM, why us,
   * FAQs, contact/footer, SEO specialties, all 10 categories, 30 subcategories & 30 products.
   */
  var SITE_TEXT = {
    es: {
      'Crafting Premium Fashion': 'Confeccionando Moda Premium en Cuero',
      'Leather Garments Manufacturing': 'Fabricación de Prendas y Artículos de Cuero',
      'Sialkot, Pakistan': 'Sialkot, Pakistán',
      'Khadim Ali Rd, Sialkot, Pakistan': 'Khadim Ali Rd, Sialkot, Pakistán',
      'B2B Leather Manufacturing | OEM & Private Label | Worldwide Export from Sialkot, Pakistan':
        'Fabricación B2B en Cuero | OEM y Marca Privada | Exportación Mundial desde Sialkot, Pakistán',
      'Leather garments manufacturer · Sialkot, Pakistan':
        'Fabricante de prendas de cuero · Sialkot, Pakistán',
      Leather: 'Cuero',
      'Made for': 'Hecho para',
      'Your Brand': 'Su Marca',
      'B2B manufacturing of leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and accessories for brands, wholesalers and distributors — OEM and private label from first sample to bulk export order.':
        'Fabricación B2B de chaquetas, bolsos, billeteras, cinturones, guantes, chalecos, pantalones, prendas y accesorios de cuero para marcas, mayoristas y distribuidores — OEM y marca privada desde la primera muestra hasta exportación al por mayor.',
      'Explore Products': 'Explorar Productos',
      'Request a Quote': 'Solicitar Cotización',
      Wholesale: 'Al por Mayor',
      OEM: 'OEM',
      'Private Label': 'Marca Privada',
      'Custom Designs': 'Diseños a Medida',
      'Bulk Export': 'Exportación Mayorista',
      'About NAFQ Industries': 'Sobre NAFQ Industries',
      'A manufacturing partner': 'Un socio fabricante',
      'for your label': 'para su marca',
      'NAFQ Industries manufactures leather garments and leather goods in Sialkot, Pakistan for business buyers only — international brands, wholesalers, distributors and importers who need consistent workmanship in bulk quantities.':
        'NAFQ Industries fabrica prendas y artículos de cuero en Sialkot, Pakistán exclusivamente para compradores comerciales — marcas internacionales, mayoristas, distribuidores e importadores que buscan calidad constante al por mayor.',
      'Send us your tech pack, physical sample or reference design. We confirm leather grade, sizing curve, private-label branding and packaging up front, develop a pre-production sample for approval, and execute your bulk order to export standards.':
        'Envíenos su ficha técnica, muestra física o diseño de referencia. Confirmamos grado de cuero, curva de tallas, marca privada y empaque por adelantado, desarrollamos una muestra previa para aprobación y ejecutamos su pedido bajo estándares de exportación.',
      'B2B · OEM · Private Label': 'B2B · OEM · Marca Privada',
      'Custom designs & private label': 'Diseños personalizados y marca privada',
      'Pattern making & size grading': 'Patronaje y escalado de tallas',
      'Sample approval before bulk': 'Aprobación de muestra antes del lote',
      'Export packing & documentation support': 'Empaque y soporte documental de exportación',
      'Product Collections': 'Colecciones de Productos',
      'Ten B2B leather manufacturing categories developed in Sialkot, Pakistan for wholesale, OEM and private-label brands. Select any collection to filter subcategories and styles.':
        'Diez categorías especializadas de fabricación B2B en cuero desarrolladas en Sialkot, Pakistán para marcas, mayoristas y OEM. Seleccione cualquier colección para explorar subcategorías y estilos.',
      'Wholesale Products & Styles': 'Productos y Estilos Mayoristas',
      'Explore our authentic manufacturing styles organized by category and subcategory. Every item is produced to order with your leather specification, logo branding and bulk quantity.':
        'Explore nuestros estilos de fabricación organizados por categoría y subcategoría. Cada pieza se produce bajo pedido según su especificación de cuero, logotipo y cantidad.',
      'From Brief to Bulk Shipment': 'De la Ficha Técnica al Envío Mayorista',
      'Brief & Design': 'Ficha Técnica y Diseño',
      'Share your tech pack, sample or reference product. We review materials, sizes, branding and target price with you.':
        'Comparta su ficha técnica, muestra o producto de referencia. Revisamos materiales, tallas, marca y presupuesto.',
      'Leather Selection': 'Selección de Cuero',
      'Choose the leather type, thickness, finish and colours that fit your market and price point.':
        'Elija el tipo de cuero, grosor, acabado y colores adecuados para su mercado.',
      'Pattern & Sample': 'Patrón y Muestra Física',
      'Patterns are drafted and graded, then a physical sample is made for your approval before bulk production.':
        'Se elaboran y escalan los patrones y se fabrica una muestra física para su aprobación antes de producir en serie.',
      'Cutting & Stitching': 'Corte y Confección',
      'Panels are cut, assembled and stitched with the hardware, zips and linings agreed in your specification.':
        'Las piezas se cortan, ensamblan y cosen con herrajes, cremalleras y forros acordados en su especificación.',
      'Branding & Packing': 'Marca y Empaque',
      'Logo embossing, woven labels, hangtags and branded packaging, then export packing for shipment.':
        'Grabado de logotipo, etiquetas tejidas, hangtags y empaque de marca listos para exportación.',
      'Quality Check & Export': 'Control de Calidad y Exportación',
      'Finished goods are checked against the approved sample before dispatch to your warehouse or forwarder.':
        'Cada lote terminado se inspecciona frente a la muestra aprobada antes del despacho a su almacén o agente.',
      'OEM & Private Label': 'OEM y Marca Privada',
      'Your design. Your logo. Our factory floor.': 'Su diseño. Su logotipo. Nuestra planta de producción.',
      'We manufacture under your brand name only. From logo embossing and woven labels to hangtags, care labels and retail-ready packaging, your bulk order arrives ready for your shelves or your customers.':
        'Fabricamos exclusivamente bajo su propia marca. Desde repujado de logotipo y etiquetas tejidas hasta empaques listos para tienda, su pedido llega listo para sus clientes.',
      'Logo embossing & debossing': 'Grabado y bajorrelieve de logotipo',
      'Woven labels, hangtags & care labels': 'Etiquetas tejidas, hangtags y cuidado',
      'Custom zips, buckles & hardware': 'Cremalleras, hebillas y herrajes a medida',
      'Branded boxes, dust bags & packaging': 'Cajas de marca, fundas guardapolvo y empaque',
      'Your size curve and colour range': 'Su curva de tallas y carta de colores',
      'Sample approval before every bulk run': 'Aprobación de muestra antes de cada producción',
      'Why Business Buyers Work With Us': 'Por Qué Compradores B2B Eligen NAFQ',
      'B2B Only': 'Exclusivo B2B',
      'We manufacture for brands, wholesalers and distributors — no retail, so your designs and prices stay yours.':
        'Fabricamos solo para marcas, mayoristas y distribuidores — sin venta minorista, protegiendo sus diseños.',
      'Sample First': 'Muestra Previa',
      'You approve a physical sample before bulk production starts, so there are no surprises in the shipment.':
        'Usted aprueba una muestra física antes de iniciar la producción masiva, sin sorpresas.',
      'Full Private Label': 'Marca Privada Integral',
      'Leather, branding, labels and packaging all to your specification in one bulk order.':
        'Cuero, marca, etiquetas y empaque todo bajo su especificación en un solo pedido.',
      'Clear Quoting': 'Cotización Clara',
      'Quotes are based on your quantity, leather and branding — send the details and get a proper bulk price.':
        'Las cotizaciones se basan en cantidad, cuero y personalización — envíenos los datos para recibir precios al por mayor.',
      'Are you a B2B leather manufacturer or a retail store?':
        '¿Son fabricantes B2B de cuero o tienda minorista?',
      'We are B2B only. NAFQ Industries manufactures leather garments and goods in bulk for brands, wholesalers, distributors and importers. We do not sell single retail pieces.':
        'Somos exclusivamente B2B. NAFQ Industries fabrica prendas y artículos de cuero al por mayor para marcas, mayoristas e importadores. No vendemos piezas individuales.',
      'What is your minimum order quantity (MOQ)?': '¿Cuál es la cantidad mínima de pedido (MOQ)?',
      'MOQ depends on the product, leather and branding. Send your product and target quantity through the quote form and we will confirm the MOQ and bulk price for that style.':
        'El MOQ depende del producto, cuero y personalización. Envíe su producto y cantidad estimada en el formulario para confirmar el MOQ exacto.',
      'Do you offer OEM and private label manufacturing?': '¿Ofrecen fabricación OEM y marca privada?',
      'Yes. We make your designs under your brand with logo embossing, woven labels, hangtags, custom hardware and branded packaging.':
        'Sí. Fabricamos sus diseños bajo su marca con grabado de logo, etiquetas tejidas, herrajes personalizados y empaque de marca.',
      'Can I get a sample before placing a bulk order?': '¿Puedo recibir una muestra antes del pedido al por mayor?',
      'Yes. We develop the pattern and make a physical sample for your approval before bulk production begins.':
        'Sí. Desarrollamos el patrón y confeccionamos una muestra física para su aprobación antes de iniciar la producción masiva.',
      'What leather products do you manufacture?': '¿Qué productos de cuero fabrican?',
      'We manufacture leather jackets, bags, wallets, belts, gloves, vests, trousers, skirts & dresses, accessories and small leather goods — all tailored to buyer specification.':
        'Fabricamos chaquetas, bolsos, billeteras, cinturones, guantes, chalecos, pantalones, faldas y vestidos, accesorios y pequeños artículos de cuero a medida.',
      'How do I request a wholesale quote?': '¿Cómo solicito una cotización mayorista?',
      'Use the quote form on this page with your product, quantity, country and any tech pack details.':
        'Utilice el formulario de cotización en esta página indicando producto, cantidad, país y detalles de su ficha técnica.',
      'Request a Bulk Quote': 'Solicitar Cotización Mayorista',
      'Tell us the product, quantity and destination country. If you have a tech pack or reference sample, mention it in your message and we will ask for the files by email.':
        'Indíquenos el producto, la cantidad y el país de destino. Si cuenta con ficha técnica o muestra de referencia, menciónelo y le solicitaremos los archivos por correo.',
      'B2B leather garments manufacturing in Sialkot, Pakistan — wholesale, OEM and private label leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and small leather goods.':
        'Fabricación B2B de prendas de cuero en Sialkot, Pakistán — chaquetas, bolsos, billeteras, cinturones, guantes, chalecos, pantalones y pequeños artículos de cuero al por mayor.',
      'B2B Leather Manufacturing Specialties & Export Scope':
        'Especialidades de Fabricación B2B en Cuero y Alcance de Exportación',
      'Direct B2B leather garments and leather goods manufacturer on Khadim Ali Rd, Sialkot, Pakistan — OEM, private label branding, custom pattern grading, sampling and worldwide bulk export.':
        'Fabricante directo B2B de prendas y marroquinería en Khadim Ali Rd, Sialkot, Pakistán — OEM, marca privada, patronaje a medida, muestreo y exportación mundial al por mayor.',
      'Leather Garments Manufacturer Sialkot': 'Fabricante de Prendas de Cuero en Sialkot',
      'OEM & Private Label Leather Jackets': 'Chaquetas de Cuero OEM y Marca Privada',
      'Wholesale Leather Bags & Handbags': 'Bolsos y Carteras de Cuero al por Mayor',
      'Bulk Leather Wallets & Card Holders': 'Billeteras y Tarjeteros de Cuero Mayoristas',
      'Full-Grain Leather Belts Supplier': 'Proveedor de Cinturones de Cuero Plena Flor',
      'Driving, Moto & Fashion Leather Gloves': 'Guantes de Cuero para Conducir, Moto y Moda',
      'Custom Tech Packs & Small Leather Goods': 'Fichas Técnicas y Pequeña Marroquinería',
      'Export Packing & Worldwide Bulk Shipping': 'Empaque de Exportación y Envío Mundial',
      'MOQ on request': 'MOQ bajo solicitud',
      'Confirmed upon brief & order quantity': 'Confirmado según diseño y cantidad del pedido',
      'Leather Jackets': 'Chaquetas de Cuero',
      'Leather Bags': 'Bolsos de Cuero',
      'Leather Wallets': 'Billeteras de Cuero',
      'Leather Belts': 'Cinturones de Cuero',
      'Leather Gloves': 'Guantes de Cuero',
      'Leather Vests': 'Chalecos de Cuero',
      'Leather Trousers': 'Pantalones de Cuero',
      'Leather Skirts & Dresses': 'Faldas y Vestidos de Cuero',
      'Leather Accessories': 'Accesorios de Cuero',
      'Leather Small Goods': 'Pequeños Artículos de Cuero',
      'Biker Jackets': 'Chaquetas Biker',
      'Bomber Jackets': 'Chaquetas Bomber',
      'Fashion Jackets': 'Chaquetas de Moda',
      Handbags: 'Bolsos de Mano',
      'Tote Bags': 'Bolsos Tote',
      'Duffel Bags': 'Bolsos Duffel de Viaje',
      'Bifold Wallets': 'Billeteras Bifold',
      'Trifold Wallets': 'Billeteras Trifold',
      'Card Holders': 'Tarjeteros',
      "Men's Belts": 'Cinturones de Hombre',
      "Women's Belts": 'Cinturones de Mujer',
      'Buckle Belts': 'Cinturones con Hebilla',
      'Driving Gloves': 'Guantes de Conducción',
      'Motorcycle Gloves': 'Guantes de Motocicleta',
      'Fashion Gloves': 'Guantes de Moda',
      'Biker Vests': 'Chalecos Biker',
      'Fashion Vests': 'Chalecos de Moda',
      'Hunting Vests': 'Chalecos de Caza y Campo',
      "Men's Trousers": 'Pantalones de Hombre',
      "Women's Trousers": 'Pantalones de Mujer',
      'Riding Trousers': 'Pantalones de Moto',
      Skirts: 'Faldas de Cuero',
      Dresses: 'Vestidos de Cuero',
      'Leather Shorts': 'Shorts de Cuero',
      Keychains: 'Llaveros de Cuero',
      'Passport Covers': 'Portapasaportes',
      'Watch Straps': 'Correas de Reloj',
      'Leather Aprons': 'Delantales de Cuero',
      'Leather Caps': 'Gorras de Cuero',
      'Phone Cases': 'Fundas de Teléfono'
    },
    fr: {
      'Crafting Premium Fashion': 'Confection de Mode en Cuir Haut de Gamme',
      'Leather Garments Manufacturing': 'Fabrication de Vêtements et Articles en Cuir',
      'Sialkot, Pakistan': 'Sialkot, Pakistan',
      'Khadim Ali Rd, Sialkot, Pakistan': 'Khadim Ali Rd, Sialkot, Pakistan',
      'B2B Leather Manufacturing | OEM & Private Label | Worldwide Export from Sialkot, Pakistan':
        'Fabrication Cuir B2B | OEM & Marque Privée | Export Mondial depuis Sialkot, Pakistan',
      'Leather garments manufacturer · Sialkot, Pakistan':
        'Fabricant de vêtements en cuir · Sialkot, Pakistan',
      Leather: 'Cuir',
      'Made for': 'Conçu pour',
      'Your Brand': 'Votre Marque',
      'B2B manufacturing of leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and accessories for brands, wholesalers and distributors — OEM and private label from first sample to bulk export order.':
        'Fabrication B2B de vestes, sacs, portefeuilles, ceintures, gants, gilets, pantalons, vêtements et accessoires en cuir pour marques, grossistes et distributeurs — OEM et marque privée du premier prototype à l’export en gros.',
      'Explore Products': 'Explorer les Produits',
      'Request a Quote': 'Demander un Devis',
      Wholesale: 'Vente en Gros',
      OEM: 'OEM',
      'Private Label': 'Marque Privée',
      'Custom Designs': 'Designs Sur Mesure',
      'Bulk Export': 'Export en Gros',
      'About NAFQ Industries': 'À Propos de NAFQ Industries',
      'A manufacturing partner': 'Un partenaire fabricant',
      'for your label': 'pour votre marque',
      'NAFQ Industries manufactures leather garments and leather goods in Sialkot, Pakistan for business buyers only — international brands, wholesalers, distributors and importers who need consistent workmanship in bulk quantities.':
        'NAFQ Industries fabrique des vêtements et articles en cuir à Sialkot, au Pakistan, exclusivement pour les professionnels — marques internationales, grossistes et importateurs exigeant une qualité constante en grande série.',
      'Send us your tech pack, physical sample or reference design. We confirm leather grade, sizing curve, private-label branding and packaging up front, develop a pre-production sample for approval, and execute your bulk order to export standards.':
        'Envoyez-nous votre dossier technique ou modèle de référence. Nous validons le grade de cuir, les tailles, le marquage privé et l’emballage en amont, réalisons un échantillon avant production et livrons selon les normes d’exportation.',
      'B2B · OEM · Private Label': 'B2B · OEM · Marque Privée',
      'Custom designs & private label': 'Designs sur mesure & marque privée',
      'Pattern making & size grading': 'Patronage & gradation des tailles',
      'Sample approval before bulk': 'Validation d’échantillon avant série',
      'Export packing & documentation support': 'Emballage & documentation export',
      'Product Collections': 'Collections de Produits',
      'Ten B2B leather manufacturing categories developed in Sialkot, Pakistan for wholesale, OEM and private-label brands. Select any collection to filter subcategories and styles.':
        'Dix catégories spécialisées de fabrication B2B en cuir conçues à Sialkot pour les marques et grossistes. Sélectionnez une collection pour filtrer les sous-catégories et modèles.',
      'Wholesale Products & Styles': 'Produits & Modèles en Gros',
      'Explore our authentic manufacturing styles organized by category and subcategory. Every item is produced to order with your leather specification, logo branding and bulk quantity.':
        'Découvrez nos modèles fabriqués sur commande selon vos spécifications de cuir, votre logo et vos quantités en gros.',
      'From Brief to Bulk Shipment': 'Du Dossier Technique à l’Expédition en Gros',
      'Brief & Design': 'Brief & Conception',
      'Share your tech pack, sample or reference product. We review materials, sizes, branding and target price with you.':
        'Partagez votre dossier technique ou modèle. Nous étudions avec vous matières, tailles, personnalisation et budget.',
      'Leather Selection': 'Sélection du Cuir',
      'Choose the leather type, thickness, finish and colours that fit your market and price point.':
        'Choisissez le type de cuir, l’épaisseur, la finition et les coloris adaptés à votre marché.',
      'Pattern & Sample': 'Patron & Échantillon',
      'Patterns are drafted and graded, then a physical sample is made for your approval before bulk production.':
        'Les patrons sont tracés et gradés, puis un prototype physique est réalisé pour validation avant la série.',
      'Cutting & Stitching': 'Coupe & Piquage',
      'Panels are cut, assembled and stitched with the hardware, zips and linings agreed in your specification.':
        'Les empiècements sont coupés, assemblés et cousus avec les fermetures et doublures validées.',
      'Branding & Packing': 'Marquage & Conditionnement',
      'Logo embossing, woven labels, hangtags and branded packaging, then export packing for shipment.':
        'Embossage du logo, étiquettes tissées, étiquettes volantes et conditionnement export prêt à expédier.',
      'Quality Check & Export': 'Contrôle Qualité & Export',
      'Finished goods are checked against the approved sample before dispatch to your warehouse or forwarder.':
        'Chaque lot fini est vérifié selon l’échantillon approuvé avant expédition.',
      'OEM & Private Label': 'OEM & Marque Privée',
      'Your design. Your logo. Our factory floor.': 'Votre design. Votre logo. Notre atelier.',
      'We manufacture under your brand name only. From logo embossing and woven labels to hangtags, care labels and retail-ready packaging, your bulk order arrives ready for your shelves or your customers.':
        'Nous fabriquons exclusivement sous votre nom de marque. Du gaufrage de logo aux emballages prêts pour la vente, votre commande arrive prête à distribuer.',
      'Logo embossing & debossing': 'Gaufrage & embossage de logo',
      'Woven labels, hangtags & care labels': 'Étiquettes tissées, hangtags & entretien',
      'Custom zips, buckles & hardware': 'Zips, boucles & bouclerie sur mesure',
      'Branded boxes, dust bags & packaging': 'Boîtes siglées, housses & emballages',
      'Your size curve and colour range': 'Votre grille de tailles et nuancier',
      'Sample approval before every bulk run': 'Validation d’échantillon avant chaque série',
      'Why Business Buyers Work With Us': 'Pourquoi les Acheteurs B2B Nous Choisissent',
      'B2B Only': '100 % B2B',
      'We manufacture for brands, wholesalers and distributors — no retail, so your designs and prices stay yours.':
        'Fabrication dédiée aux marques et grossistes — aucune vente au détail, vos modèles restent protégés.',
      'Sample First': 'Échantillon Avant Tout',
      'You approve a physical sample before bulk production starts, so there are no surprises in the shipment.':
        'Vous validez un prototype physique avant le lancement de la production en volume.',
      'Full Private Label': 'Marque Privée Complète',
      'Leather, branding, labels and packaging all to your specification in one bulk order.':
        'Cuir, marquage, étiquettes et conditionnement entièrement personnalisés.',
      'Clear Quoting': 'Devis Transparent',
      'Quotes are based on your quantity, leather and branding — send the details and get a proper bulk price.':
        'Tarification précise selon quantité, cuir et finitions — envoyez votre demande pour un devis détaillé.',
      'Are you a B2B leather manufacturer or a retail store?':
        'Êtes-vous fabricant B2B ou boutique de détail ?',
      'We are B2B only. NAFQ Industries manufactures leather garments and goods in bulk for brands, wholesalers, distributors and importers. We do not sell single retail pieces.':
        'Nous sommes exclusivement B2B et fabriquons en gros pour les marques, grossistes et importateurs.',
      'What is your minimum order quantity (MOQ)?': 'Quel est le minimum de commande (MOQ) ?',
      'MOQ depends on the product, leather and branding. Send your product and target quantity through the quote form and we will confirm the MOQ and bulk price for that style.':
        'Le MOQ dépend du modèle, du cuir et du marquage. Indiquez le produit souhaité et la quantité estimée dans le formulaire pour confirmation.',
      'Do you offer OEM and private label manufacturing?': 'Proposez-vous la fabrication OEM / marque privée ?',
      'Yes. We make your designs under your brand with logo embossing, woven labels, hangtags, custom hardware and branded packaging.':
        'Oui. Nous fabriquons vos modèles sous votre marque avec logo embossé, étiquettes tissées et emballage personnalisé.',
      'Can I get a sample before placing a bulk order?': 'Puis-je obtenir un échantillon avant la commande en gros ?',
      'Yes. We develop the pattern and make a physical sample for your approval before bulk production begins.':
        'Oui. Nous développons le patronage et produisons un échantillon physique pour validation avant la série.',
      'What leather products do you manufacture?': 'Quels produits en cuir fabriquez-vous ?',
      'We manufacture leather jackets, bags, wallets, belts, gloves, vests, trousers, skirts & dresses, accessories and small leather goods — all tailored to buyer specification.':
        'Vestes, sacs, portefeuilles, ceintures, gants, gilets, pantalons, jupes, robes et petite maroquinerie sur cahier des charges.',
      'How do I request a wholesale quote?': 'Comment demander un devis de gros ?',
      'Use the quote form on this page with your product, quantity, country and any tech pack details.':
        'Utilisez le formulaire de devis sur cette page en précisant produit, quantité, pays et dossier technique.',
      'Request a Bulk Quote': 'Demander un Devis en Gros',
      'Tell us the product, quantity and destination country. If you have a tech pack or reference sample, mention it in your message and we will ask for the files by email.':
        'Précisez le produit, la quantité et le pays de destination. Si vous disposez d’un dossier technique, mentionnez-le dans votre message.',
      'B2B leather garments manufacturing in Sialkot, Pakistan — wholesale, OEM and private label leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and small leather goods.':
        'Fabrication B2B de vêtements et maroquinerie en cuir à Sialkot, Pakistan — gros, OEM et marque privée.',
      'B2B Leather Manufacturing Specialties & Export Scope':
        'Spécialités de Fabrication Cuir B2B & Portée Export',
      'Direct B2B leather garments and leather goods manufacturer on Khadim Ali Rd, Sialkot, Pakistan — OEM, private label branding, custom pattern grading, sampling and worldwide bulk export.':
        'Fabricant direct B2B de vêtements et articles en cuir à Khadim Ali Rd, Sialkot, Pakistan — OEM, marque privée et export mondial.',
      'Leather Garments Manufacturer Sialkot': 'Fabricant Vêtements Cuir Sialkot',
      'OEM & Private Label Leather Jackets': 'Vestes en Cuir OEM & Marque Privée',
      'Wholesale Leather Bags & Handbags': 'Sacs & Sacs à Main en Cuir en Gros',
      'Bulk Leather Wallets & Card Holders': 'Portefeuilles & Porte-Cartes en Gros',
      'Full-Grain Leather Belts Supplier': 'Fournisseur Ceintures Cuir Pleine Fleur',
      'Driving, Moto & Fashion Leather Gloves': 'Gants Cuir Conduite, Moto & Mode',
      'Custom Tech Packs & Small Leather Goods': 'Dossiers Techniques & Petite Maroquinerie',
      'Export Packing & Worldwide Bulk Shipping': 'Emballage Export & Expédition Mondiale',
      'MOQ on request': 'MOQ sur demande',
      'Confirmed upon brief & order quantity': 'Confirmé selon cahier des charges et quantité',
      'Leather Jackets': 'Vestes en Cuir',
      'Leather Bags': 'Sacs en Cuir',
      'Leather Wallets': 'Portefeuilles en Cuir',
      'Leather Belts': 'Ceintures en Cuir',
      'Leather Gloves': 'Gants en Cuir',
      'Leather Vests': 'Gilets en Cuir',
      'Leather Trousers': 'Pantalons en Cuir',
      'Leather Skirts & Dresses': 'Jupes & Robes en Cuir',
      'Leather Accessories': 'Accessoires en Cuir',
      'Leather Small Goods': 'Petite Maroquinerie',
      'Biker Jackets': 'Vestes Biker',
      'Bomber Jackets': 'Blousons Bomber',
      'Fashion Jackets': 'Vestes Mode',
      Handbags: 'Sacs à Main',
      'Tote Bags': 'Sacs Cabas',
      'Duffel Bags': 'Sacs de Voyage Duffel',
      'Bifold Wallets': 'Portefeuilles Bifold',
      'Trifold Wallets': 'Portefeuilles Trifold',
      'Card Holders': 'Porte-Cartes',
      "Men's Belts": 'Ceintures Homme',
      "Women's Belts": 'Ceintures Femme',
      'Buckle Belts': 'Ceintures à Boucle',
      'Driving Gloves': 'Gants de Conduite',
      'Motorcycle Gloves': 'Gants de Moto',
      'Fashion Gloves': 'Gants Mode',
      'Biker Vests': 'Gilets Biker',
      'Fashion Vests': 'Gilets Mode',
      'Hunting Vests': 'Gilets de Chasse',
      "Men's Trousers": 'Pantalons Homme',
      "Women's Trousers": 'Pantalons Femme',
      'Riding Trousers': 'Pantalons Moto',
      Skirts: 'Jupes en Cuir',
      Dresses: 'Robes en Cuir',
      'Leather Shorts': 'Shorts en Cuir',
      Keychains: 'Porte-Clés en Cuir',
      'Passport Covers': 'Protège-Passeports',
      'Watch Straps': 'Bracelets de Montre',
      'Leather Aprons': 'Tabliers en Cuir',
      'Leather Caps': 'Casquettes en Cuir',
      'Phone Cases': 'Étuis Téléphone en Cuir'
    },
    de: {
      'Crafting Premium Fashion': 'Fertigung Hochwertiger Ledermode',
      'Leather Garments Manufacturing': 'Herstellung von Lederbekleidung & Lederwaren',
      'Sialkot, Pakistan': 'Sialkot, Pakistan',
      'Khadim Ali Rd, Sialkot, Pakistan': 'Khadim Ali Rd, Sialkot, Pakistan',
      'B2B Leather Manufacturing | OEM & Private Label | Worldwide Export from Sialkot, Pakistan':
        'B2B-Lederfertigung | OEM & Private Label | Weltweiter Export aus Sialkot, Pakistan',
      'Leather garments manufacturer · Sialkot, Pakistan':
        'Hersteller für Lederbekleidung · Sialkot, Pakistan',
      Leather: 'Leder',
      'Made for': 'Gefertigt für',
      'Your Brand': 'Ihre Marke',
      'B2B manufacturing of leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and accessories for brands, wholesalers and distributors — OEM and private label from first sample to bulk export order.':
        'B2B-Produktion von Lederjacken, Taschen, Geldbörsen, Gürteln, Handschuhen, Westen, Hosen, Bekleidung und Accessoires für Marken, Großhändler und Distributoren — OEM und Private Label vom ersten Muster bis zum Großexport.',
      'Explore Products': 'Produkte Entdecken',
      'Request a Quote': 'Angebot Anfragen',
      Wholesale: 'Großhandel',
      OEM: 'OEM',
      'Private Label': 'Private Label',
      'Custom Designs': 'Eigene Designs',
      'Bulk Export': 'Großexport',
      'About NAFQ Industries': 'Über NAFQ Industries',
      'A manufacturing partner': 'Ein Fertigungspartner',
      'for your label': 'für Ihre Marke',
      'NAFQ Industries manufactures leather garments and leather goods in Sialkot, Pakistan for business buyers only — international brands, wholesalers, distributors and importers who need consistent workmanship in bulk quantities.':
        'NAFQ Industries fertigt Lederbekleidung und Lederwaren in Sialkot, Pakistan ausschließlich für Geschäftskunden — internationale Marken, Großhändler und Importeure mit Anspruch an gleichbleibende Serienqualität.',
      'Send us your tech pack, physical sample or reference design. We confirm leather grade, sizing curve, private-label branding and packaging up front, develop a pre-production sample for approval, and execute your bulk order to export standards.':
        'Senden Sie uns Ihr Tech-Pack oder Referenzmuster. Wir stimmen Lederqualität, Größengang, Branding und Verpackung vorab ab, fertigen ein Freigabemuster und liefern nach Exportstandards.',
      'B2B · OEM · Private Label': 'B2B · OEM · Private Label',
      'Custom designs & private label': 'Individuelle Designs & Private Label',
      'Pattern making & size grading': 'Schnittkonstruktion & Größengradierung',
      'Sample approval before bulk': 'Musterfreigabe vor Serienproduktion',
      'Export packing & documentation support': 'Exportverpackung & Zolldokumentation',
      'Product Collections': 'Produktkollektionen',
      'Ten B2B leather manufacturing categories developed in Sialkot, Pakistan for wholesale, OEM and private-label brands. Select any collection to filter subcategories and styles.':
        'Zehn B2B-Lederproduktkategorien aus Sialkot, Pakistan für Großhandel, OEM und Eigenmarken. Wählen Sie eine Kollektion für Unterkategorien und Modelle.',
      'Wholesale Products & Styles': 'Großhandelsprodukte & Modelle',
      'Explore our authentic manufacturing styles organized by category and subcategory. Every item is produced to order with your leather specification, logo branding and bulk quantity.':
        'Entdecken Sie unsere Modelle nach Kategorie und Unterkategorie — gefertigt nach Ihrer Lederspezifikation, mit Ihrem Logo und in Wunschmenge.',
      'From Brief to Bulk Shipment': 'Vom Tech-Pack zur Exportlieferung',
      'Brief & Design': 'Briefing & Design',
      'Share your tech pack, sample or reference product. We review materials, sizes, branding and target price with you.':
        'Teilen Sie Ihr Tech-Pack oder Referenzmuster. Wir prüfen Materialien, Größen, Branding und Zielpreis mit Ihnen.',
      'Leather Selection': 'Lederauswahl',
      'Choose the leather type, thickness, finish and colours that fit your market and price point.':
        'Wählen Sie Lederart, Stärke, Finish und Farben passend zu Ihrem Marktsegment.',
      'Pattern & Sample': 'Schnitt & Muster',
      'Patterns are drafted and graded, then a physical sample is made for your approval before bulk production.':
        'Schnitte werden erstellt und gradiert, gefolgt von einem physischen Muster zur Freigabe vor Serienstart.',
      'Cutting & Stitching': 'Zuschnitt & Näherei',
      'Panels are cut, assembled and stitched with the hardware, zips and linings agreed in your specification.':
        'Lederteile werden zugeschnitten und mit abgestimmten Reißverschlüssen, Beschlägen und Futtern vernäht.',
      'Branding & Packing': 'Branding & Verpackung',
      'Logo embossing, woven labels, hangtags and branded packaging, then export packing for shipment.':
        'Logoprägung, Webetiketten, Hangtags und Exportverpackung für den weltweiten Versand.',
      'Quality Check & Export': 'Qualitätsprüfung & Export',
      'Finished goods are checked against the approved sample before dispatch to your warehouse or forwarder.':
        'Fertige Ware wird vor Versand gegen das freigegebene Muster geprüft.',
      'OEM & Private Label': 'OEM & Private Label',
      'Your design. Your logo. Our factory floor.': 'Ihr Design. Ihr Logo. Unsere Produktion.',
      'We manufacture under your brand name only. From logo embossing and woven labels to hangtags, care labels and retail-ready packaging, your bulk order arrives ready for your shelves or your customers.':
        'Wir produzieren ausschließlich unter Ihrem Markennamen — inklusive Logoprägung, Etiketten und handelsfertiger Verpackung.',
      'Logo embossing & debossing': 'Logoprägung & Tiefprägung',
      'Woven labels, hangtags & care labels': 'Webetiketten, Hangtags & Pflegehinweise',
      'Custom zips, buckles & hardware': 'Individuelle Reißverschlüsse & Schnallen',
      'Branded boxes, dust bags & packaging': 'Markenboxen, Staubbeutel & Verpackung',
      'Your size curve and colour range': 'Ihr Größenspiegel und Farbsortiment',
      'Sample approval before every bulk run': 'Musterfreigabe vor jeder Großserie',
      'Why Business Buyers Work With Us': 'Warum B2B-Käufer Uns Wählen',
      'B2B Only': 'Reines B2B',
      'We manufacture for brands, wholesalers and distributors — no retail, so your designs and prices stay yours.':
        'Fertigung nur für Marken, Großhändler und Distributoren — kein Einzelhandel.',
      'Sample First': 'Muster Zuerst',
      'You approve a physical sample before bulk production starts, so there are no surprises in the shipment.':
        'Sie geben vor Serienstart ein reales Muster frei — volle Sicherheit bei der Lieferung.',
      'Full Private Label': 'Komplettes Private Label',
      'Leather, branding, labels and packaging all to your specification in one bulk order.':
        'Leder, Branding, Etiketten und Verpackung aus einer Hand nach Ihren Vorgaben.',
      'Clear Quoting': 'Klare Kalkulation',
      'Quotes are based on your quantity, leather and branding — send the details and get a proper bulk price.':
        'Preise richten sich transparent nach Menge, Lederqualität und Veredelung.',
      'Are you a B2B leather manufacturer or a retail store?': 'Sind Sie ein B2B-Lederhersteller oder Einzelhändler?',
      'We are B2B only. NAFQ Industries manufactures leather garments and goods in bulk for brands, wholesalers, distributors and importers. We do not sell single retail pieces.':
        'Wir sind reiner B2B-Hersteller für Marken, Großhändler und Importeure und verkaufen keine Einzelstücke.',
      'What is your minimum order quantity (MOQ)?': 'Wie hoch ist Ihre Mindestbestellmenge (MOQ)?',
      'MOQ depends on the product, leather and branding. Send your product and target quantity through the quote form and we will confirm the MOQ and bulk price for that style.':
        'Die MOQ richtet sich nach Modell, Leder und Veredelung. Senden Sie uns Ihre gewünschte Stückzahl für die genaue Bestätigung.',
      'Do you offer OEM and private label manufacturing?': 'Bieten Sie OEM- und Private-Label-Fertigung an?',
      'Yes. We make your designs under your brand with logo embossing, woven labels, hangtags, custom hardware and branded packaging.':
        'Ja. Wir fertigen Ihre Designs unter Ihrer Marke inklusive Prägung, Webetiketten und Verpackung.',
      'Can I get a sample before placing a bulk order?': 'Kann ich vor einer Großbestellung ein Muster erhalten?',
      'Yes. We develop the pattern and make a physical sample for your approval before bulk production begins.':
        'Ja. Wir erstellen den Schnitt und fertigen vorab ein physisches Muster zur Freigabe.',
      'What leather products do you manufacture?': 'Welche Lederprodukte stellen Sie her?',
      'We manufacture leather jackets, bags, wallets, belts, gloves, vests, trousers, skirts & dresses, accessories and small leather goods — all tailored to buyer specification.':
        'Lederjacken, Taschen, Geldbörsen, Gürtel, Handschuhe, Westen, Hosen, Röcke & Kleider sowie Kleinlederwaren nach Spezifikation.',
      'How do I request a wholesale quote?': 'Wie fordere ich ein Großhandelsangebot an?',
      'Use the quote form on this page with your product, quantity, country and any tech pack details.':
        'Nutzen Sie das Anfrageformular auf dieser Seite mit Produkt, Menge, Zielland und Tech-Pack-Infos.',
      'Request a Bulk Quote': 'Großhandelsangebot Anfordern',
      'Tell us the product, quantity and destination country. If you have a tech pack or reference sample, mention it in your message and we will ask for the files by email.':
        'Nennen Sie uns Produkt, Menge und Zielland. Falls ein Tech-Pack oder Referenzmuster vorliegt, vermerken Sie dies bitte in Ihrer Nachricht.',
      'B2B leather garments manufacturing in Sialkot, Pakistan — wholesale, OEM and private label leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and small leather goods.':
        'B2B-Lederbekleidungsherstellung in Sialkot, Pakistan — Großhandel, OEM und Private Label weltweit.',
      'B2B Leather Manufacturing Specialties & Export Scope':
        'B2B-Lederfertigungskompetenzen & Exportumfang',
      'Direct B2B leather garments and leather goods manufacturer on Khadim Ali Rd, Sialkot, Pakistan — OEM, private label branding, custom pattern grading, sampling and worldwide bulk export.':
        'Direkthersteller für Lederbekleidung und Lederwaren in Sialkot, Pakistan — OEM, Eigenmarken, Schnittgradierung und weltweiter Export.',
      'Leather Garments Manufacturer Sialkot': 'Lederbekleidung Hersteller Sialkot',
      'OEM & Private Label Leather Jackets': 'OEM & Private Label Lederjacken',
      'Wholesale Leather Bags & Handbags': 'Großhandel Ledertaschen & Handtaschen',
      'Bulk Leather Wallets & Card Holders': 'Großhandel Ledergeldbörsen & Etuis',
      'Full-Grain Leather Belts Supplier': 'Vollleder-Gürtel Lieferant',
      'Driving, Moto & Fashion Leather Gloves': 'Fahr-, Motorrad- & Mode-Lederhandschuhe',
      'Custom Tech Packs & Small Leather Goods': 'Tech-Packs & Kleinlederwaren nach Maß',
      'Export Packing & Worldwide Bulk Shipping': 'Exportverpackung & Weltweiter Versand',
      'MOQ on request': 'MOQ auf Anfrage',
      'Confirmed upon brief & order quantity': 'Bestätigung je nach Briefing & Bestellmenge',
      'Leather Jackets': 'Lederjacken',
      'Leather Bags': 'Ledertaschen',
      'Leather Wallets': 'Ledergeldbörsen',
      'Leather Belts': 'Ledergürtel',
      'Leather Gloves': 'Lederhandschuhe',
      'Leather Vests': 'Lederwesten',
      'Leather Trousers': 'Lederhosen',
      'Leather Skirts & Dresses': 'Lederröcke & -Kleider',
      'Leather Accessories': 'Lederaccessoires',
      'Leather Small Goods': 'Kleinlederwaren',
      'Biker Jackets': 'Bikerjacken',
      'Bomber Jackets': 'Bomberjacken',
      'Fashion Jackets': 'Modejacken',
      Handbags: 'Handtaschen',
      'Tote Bags': 'Shopper & Totes',
      'Duffel Bags': 'Reise- & Duffel-Taschen',
      'Bifold Wallets': 'Bifold-Geldbörsen',
      'Trifold Wallets': 'Trifold-Geldbörsen',
      'Card Holders': 'Kartenetuis',
      "Men's Belts": 'Herrengürtel',
      "Women's Belts": 'Damengürtel',
      'Buckle Belts': 'Schnallengürtel',
      'Driving Gloves': 'Fahrhandschuhe',
      'Motorcycle Gloves': 'Motorradhandschuhe',
      'Fashion Gloves': 'Modehandschuhe',
      'Biker Vests': 'Bikerwesten',
      'Fashion Vests': 'Modewesten',
      'Hunting Vests': 'Jagd- & Outdoorwesten',
      "Men's Trousers": 'Herren-Lederhosen',
      "Women's Trousers": 'Damen-Lederhosen',
      'Riding Trousers': 'Motorrad-Lederhosen',
      Skirts: 'Lederröcke',
      Dresses: 'Lederkleider',
      'Leather Shorts': 'Ledershorts',
      Keychains: 'Leder-Schlüsselanhänger',
      'Passport Covers': 'Reisepasshüllen',
      'Watch Straps': 'Uhrarmbänder',
      'Leather Aprons': 'Lederschürzen',
      'Leather Caps': 'Lederkappen',
      'Phone Cases': 'Handyhüllen aus Leder'
    },
    ar: {
      'Crafting Premium Fashion': 'صناعة الأزياء الجلدية الفاخرة',
      'Leather Garments Manufacturing': 'تصنيع الملابس والمنتجات الجلدية',
      'Sialkot, Pakistan': 'سيالكوت، باكستان',
      'Khadim Ali Rd, Sialkot, Pakistan': 'طريق خادم علي، سيالكوت، باكستان',
      'B2B Leather Manufacturing | OEM & Private Label | Worldwide Export from Sialkot, Pakistan':
        'تصنيع الجلود B2B | OEM والعلامات الخاصة | تصدير عالمي من سيالكوت، باكستان',
      'Leather garments manufacturer · Sialkot, Pakistan': 'مصنع ملابس جلدية · سيالكوت، باكستان',
      Leather: 'جلد طبيعي',
      'Made for': 'مصنوع خصيصاً',
      'Your Brand': 'لعلامتك التجارية',
      'B2B manufacturing of leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and accessories for brands, wholesalers and distributors — OEM and private label from first sample to bulk export order.':
        'تصنيع الجملة (B2B) للسترات الجلدية والحقائب والمحافظ والأحزمة والقفازات والفيست والبناطيل والإكسسوارات للعلامات التجارية والموزعين — تصنيع OEM وعلامة خاصة من أول عينة حتى الشحن الكامل.',
      'Explore Products': 'استكشف المنتجات',
      'Request a Quote': 'اطلب عرض سعر',
      Wholesale: 'بيع بالجملة',
      OEM: 'تصنيع OEM',
      'Private Label': 'علامة خاصة',
      'Custom Designs': 'تصاميم مخصصة',
      'Bulk Export': 'تصدير بالجملة',
      'About NAFQ Industries': 'عن شركة NAFQ Industries',
      'A manufacturing partner': 'شريك تصنيع موثوق',
      'for your label': 'لعلامتك التجارية',
      'NAFQ Industries manufactures leather garments and leather goods in Sialkot, Pakistan for business buyers only — international brands, wholesalers, distributors and importers who need consistent workmanship in bulk quantities.':
        'تصنع شركة NAFQ Industries الملابس والسلع الجلدية في سيالكوت، باكستان لعملاء الجملة فقط — العلامات التجارية العالمية وتجار الجملة والمستوردين الباحثين عن جودة متسقة بكميات تجارية.',
      'Send us your tech pack, physical sample or reference design. We confirm leather grade, sizing curve, private-label branding and packaging up front, develop a pre-production sample for approval, and execute your bulk order to export standards.':
        'أرسل لنا ملف المواصفات (Tech Pack) أو عينة مرجعية. نحدد درجة الجلد وجدول المقاسات والوسم والتغليف مسبقاً ونطور عينة للموافقة قبل بدء الإنتاج الكمي للتصدير.',
      'B2B · OEM · Private Label': 'B2B · OEM · علامة خاصة',
      'Custom designs & private label': 'تصاميم مخصصة وعلامة تجارية خاصة',
      'Pattern making & size grading': 'تفصيل الباترون وتدرج المقاسات',
      'Sample approval before bulk': 'اعتماد العينة قبل الإنتاج بالجملة',
      'Export packing & documentation support': 'تغليف وتجهيز مستندات التصدير',
      'Product Collections': 'مجموعات المنتجات',
      'Ten B2B leather manufacturing categories developed in Sialkot, Pakistan for wholesale, OEM and private-label brands. Select any collection to filter subcategories and styles.':
        'عشر فئات متخصصة في تصنيع الجلود من سيالكوت، باكستان لتجار الجملة والعلامات الخاصة. اختر أي مجموعة لتصفية الفئات الفرعية والمنتجات.',
      'Wholesale Products & Styles': 'المنتجات والموديلات بالجملة',
      'Explore our authentic manufacturing styles organized by category and subcategory. Every item is produced to order with your leather specification, logo branding and bulk quantity.':
        'تصفح موديلاتنا المصنعة حسب الفئة والفئة الفرعية. يتم إنتاج كل قطعة حسب الطلب بمواصفات الجلد وشعارك الخاص.',
      'From Brief to Bulk Shipment': 'من المواصفات الفنية إلى الشحن بالجملة',
      'Brief & Design': 'المواصفات والتصميم',
      'Share your tech pack, sample or reference product. We review materials, sizes, branding and target price with you.':
        'شاركنا ملف المواصفات أو العينة المرجعية لنراجع معك الخامات والمقاسات والوسم والسعر المستهدف.',
      'Leather Selection': 'اختيار الجلد',
      'Choose the leather type, thickness, finish and colours that fit your market and price point.':
        'اختر نوع الجلد وسماكته والتشطيب والألوان المناسبة لسوقك.',
      'Pattern & Sample': 'الباترون والعينة',
      'Patterns are drafted and graded, then a physical sample is made for your approval before bulk production.':
        'يتم إعداد الباترونات وتدريج المقاسات ثم تنفيذ عينة فعلية لاعتمادها قبل الإنتاج الكمي.',
      'Cutting & Stitching': 'القص والخياطة',
      'Panels are cut, assembled and stitched with the hardware, zips and linings agreed in your specification.':
        'تُقص القطع وتُخاط مع السحابات والإكسسوارات والبطانات المعتمدة في مواصفاتك.',
      'Branding & Packing': 'العلامة التجارية والتغليف',
      'Logo embossing, woven labels, hangtags and branded packaging, then export packing for shipment.':
        'نقش الشعار، الملصقات المنسوجة، بطاقات التعليق والتغليف النهائي للتصدير.',
      'Quality Check & Export': 'فحص الجودة والتصدير',
      'Finished goods are checked against the approved sample before dispatch to your warehouse or forwarder.':
        'تُفحص البضاعة الجاهزة مقارنة بالعينة المعتمدة قبل الشحن.',
      'OEM & Private Label': 'تصنيع OEM والعلامات الخاصة',
      'Your design. Your logo. Our factory floor.': 'تصميمك. شعارك. خط إنتاجنا.',
      'We manufacture under your brand name only. From logo embossing and woven labels to hangtags, care labels and retail-ready packaging, your bulk order arrives ready for your shelves or your customers.':
        'نصنّع باسم علامتك التجارية فقط، من نقش الشعار والملصقات المنسوجة حتى التغليف الجاهز للبيع.',
      'Logo embossing & debossing': 'نقش وبروز الشعار على الجلد',
      'Woven labels, hangtags & care labels': 'ملصقات منسوجة وبطاقات العناية',
      'Custom zips, buckles & hardware': 'سحابات وأبازيم وإكسسوارات معدنية مخصصة',
      'Branded boxes, dust bags & packaging': 'علب تحمل شعارك وأكياس قماشية حامية',
      'Your size curve and colour range': 'جدول مقاساتك ومجموعة ألوانك الخاصة',
      'Sample approval before every bulk run': 'اعتماد العينة قبل كل دفعة إنتاجية',
      'Why Business Buyers Work With Us': 'لماذا يختارنا مشترو الجملة',
      'B2B Only': 'مخصص للشركات B2B',
      'We manufacture for brands, wholesalers and distributors — no retail, so your designs and prices stay yours.':
        'نصنّع للعلامات التجارية وتجار الجملة فقط — بدون بيع بالتجزئة لحماية تصاميمك.',
      'Sample First': 'العينة أولاً',
      'You approve a physical sample before bulk production starts, so there are no surprises in the shipment.':
        'تعتمد عينة ملموسة قبل بدء الإنتاج الكمي لضمان التطابق التام.',
      'Full Private Label': 'علامة خاصة متكاملة',
      'Leather, branding, labels and packaging all to your specification in one bulk order.':
        'الجلد والشعار والملصقات والتغليف وفق مواصفاتك في طلبية واحدة.',
      'Clear Quoting': 'تسعير واضح',
      'Quotes are based on your quantity, leather and branding — send the details and get a proper bulk price.':
        'تسعير دقيق مبني على الكمية ونوع الجلد والتخصيص.',
      'Are you a B2B leather manufacturer or a retail store?': 'هل أنتم مصنع جلود B2B أم متجر تجزئة؟',
      'We are B2B only. NAFQ Industries manufactures leather garments and goods in bulk for brands, wholesalers, distributors and importers. We do not sell single retail pieces.':
        'نحن مصنع B2B بالجملة فقط للعلامات التجارية وتجار الجملة والمستوردين ولا نبيع قطعاً فردية.',
      'What is your minimum order quantity (MOQ)?': 'ما هو الحد الأدنى للطلب (MOQ)؟',
      'MOQ depends on the product, leather and branding. Send your product and target quantity through the quote form and we will confirm the MOQ and bulk price for that style.':
        'يعتمد الحد الأدنى على المنتج ونوع الجلد والتخصيص. أرسل تفاصيل الطلب في النموذج لتأكيد الكمية والسعر.',
      'Do you offer OEM and private label manufacturing?': 'هل توفرون التصنيع حسب الطلب (OEM) والعلامة الخاصة؟',
      'Yes. We make your designs under your brand with logo embossing, woven labels, hangtags, custom hardware and branded packaging.':
        'نعم، نصنّع تصاميمك تحت علامتك التجارية مع نقش الشعار والملصقات والتغليف المخصص.',
      'Can I get a sample before placing a bulk order?': 'هل يمكنني الحصول على عينة قبل طلب الجملة؟',
      'Yes. We develop the pattern and make a physical sample for your approval before bulk production begins.':
        'نعم، نصمم الباترون وننتج عينة فعلية للموافقة قبل التصنيع الكمي.',
      'What leather products do you manufacture?': 'ما هي المنتجات الجلدية التي تصنعونها؟',
      'We manufacture leather jackets, bags, wallets, belts, gloves, vests, trousers, skirts & dresses, accessories and small leather goods — all tailored to buyer specification.':
        'نصنع السترات، الحقائب، المحافظ، الأحزمة، القفازات، الفيست، البناطيل، التنانير والفساتين والإكسسوارات والجلديات الصغيرة.',
      'How do I request a wholesale quote?': 'كيف أطلب عرض سعر للجملة؟',
      'Use the quote form on this page with your product, quantity, country and any tech pack details.':
        'استخدم نموذج طلب العرض في هذه الصفحة مع تحديد المنتج والكمية والدولة.',
      'Request a Bulk Quote': 'اطلب عرض سعر بالجملة',
      'Tell us the product, quantity and destination country. If you have a tech pack or reference sample, mention it in your message and we will ask for the files by email.':
        'أخبرنا بالمنتج والكمية وبلد الوجهة، وإذا كان لديك ملف مواصفات أو عينة مرجعية سنطلب الملفات عبر البريد.',
      'B2B leather garments manufacturing in Sialkot, Pakistan — wholesale, OEM and private label leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and small leather goods.':
        'تصنيع الملابس والمنتجات الجلدية B2B في سيالكوت، باكستان — جملة وOEM وعلامة خاصة للتصدير العالمي.',
      'B2B Leather Manufacturing Specialties & Export Scope': 'تخصصات تصنيع الجلود B2B ونطاق التصدير',
      'Direct B2B leather garments and leather goods manufacturer on Khadim Ali Rd, Sialkot, Pakistan — OEM, private label branding, custom pattern grading, sampling and worldwide bulk export.':
        'مصنع مباشر للملابس والمنتجات الجلدية في طريق خادم علي، سيالكوت، باكستان — OEM وعلامة خاصة وتصدير عالمي.',
      'Leather Garments Manufacturer Sialkot': 'مصنع ملابس جلدية سيالكوت',
      'OEM & Private Label Leather Jackets': 'سترات جلدية OEM وعلامة خاصة',
      'Wholesale Leather Bags & Handbags': 'حقائب جلدية بالجملة',
      'Bulk Leather Wallets & Card Holders': 'محافظ وحاملات بطاقات جلدية',
      'Full-Grain Leather Belts Supplier': 'مورد أحزمة جلد طبيعي',
      'Driving, Moto & Fashion Leather Gloves': 'قفازات جلدية للقيادة والدراجات والموضة',
      'Custom Tech Packs & Small Leather Goods': 'جلديات صغيرة وتصاميم مخصصة',
      'Export Packing & Worldwide Bulk Shipping': 'تغليف وتصدير عالمي بالجملة',
      'MOQ on request': 'الحد الأدنى حسب الطلب',
      'Confirmed upon brief & order quantity': 'يتحدد حسب التصميم والكمية',
      'Leather Jackets': 'سترات جلدية',
      'Leather Bags': 'حقائب جلدية',
      'Leather Wallets': 'محافظ جلدية',
      'Leather Belts': 'أحزمة جلدية',
      'Leather Gloves': 'قفازات جلدية',
      'Leather Vests': 'فيست جلدية',
      'Leather Trousers': 'بناطيل جلدية',
      'Leather Skirts & Dresses': 'تنانير وفساتين جلدية',
      'Leather Accessories': 'إكسسوارات جلدية',
      'Leather Small Goods': 'جلديات صغيرة',
      'Biker Jackets': 'سترات بايكر',
      'Bomber Jackets': 'سترات بومبر',
      'Fashion Jackets': 'سترات موضة',
      Handbags: 'حقائب يد',
      'Tote Bags': 'حقائب توت',
      'Duffel Bags': 'حقائب سفر',
      'Bifold Wallets': 'محافظ ثنائية الطي',
      'Trifold Wallets': 'محافظ ثلاثية الطي',
      'Card Holders': 'حاملات بطاقات',
      "Men's Belts": 'أحزمة رجالية',
      "Women's Belts": 'أحزمة نسائية',
      'Buckle Belts': 'أحزمة بإبزيم ثقيل',
      'Driving Gloves': 'قفازات قيادة',
      'Motorcycle Gloves': 'قفازات دراجات نارية',
      'Fashion Gloves': 'قفازات موضة',
      'Biker Vests': 'فيست بايكر',
      'Fashion Vests': 'فيست موضة',
      'Hunting Vests': 'فيست صيد ورحلات',
      "Men's Trousers": 'بناطيل رجالية',
      "Women's Trousers": 'بناطيل نسائية',
      'Riding Trousers': 'بناطيل قيادة الدراجات',
      Skirts: 'تنانير جلدية',
      Dresses: 'فساتين جلدية',
      'Leather Shorts': 'شورتات جلدية',
      Keychains: 'سلاسل مفاتيح جلدية',
      'Passport Covers': 'أغلفة جوازات سفر',
      'Watch Straps': 'أحزمة ساعات جلدية',
      'Leather Aprons': 'مآزر جلدية',
      'Leather Caps': 'قبعات جلدية',
      'Phone Cases': 'أغطية هواتف جلدية'
    },
    zh: {
      'Crafting Premium Fashion': '匠心打造高端真皮时尚制造',
      'Leather Garments Manufacturing': '真皮服装与皮具 B2B 制造工厂',
      'Sialkot, Pakistan': '巴基斯坦 · 锡亚尔科特',
      'Khadim Ali Rd, Sialkot, Pakistan': '巴基斯坦锡亚尔科特 Khadim Ali 路',
      'B2B Leather Manufacturing | OEM & Private Label | Worldwide Export from Sialkot, Pakistan':
        'B2B 真皮制造工厂 | OEM 与贴牌定制 | 巴基斯坦锡亚尔科特全球出口',
      'Leather garments manufacturer · Sialkot, Pakistan': '专业真皮服装制造商 · 巴基斯坦锡亚尔科特',
      Leather: '真皮定制',
      'Made for': '专为您的品牌',
      'Your Brand': '匠心制造',
      'B2B manufacturing of leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and accessories for brands, wholesalers and distributors — OEM and private label from first sample to bulk export order.':
        '面向全球品牌商、批发商与分销商的真皮夹克、皮包、钱包、皮带、手套、马甲、皮裤与皮具配件 B2B 源头制造 — 从打样到大货出口一站式 OEM 贴牌生产。',
      'Explore Products': '浏览产品目录',
      'Request a Quote': '立即批量询价',
      Wholesale: '批发直供',
      OEM: 'OEM 代工',
      'Private Label': '品牌贴牌',
      'Custom Designs': '来图来样定制',
      'Bulk Export': '全球大货出口',
      'About NAFQ Industries': '关于 NAFQ Industries',
      'A manufacturing partner': '值得信赖的',
      'for your label': '品牌制造伙伴',
      'NAFQ Industries manufactures leather garments and leather goods in Sialkot, Pakistan for business buyers only — international brands, wholesalers, distributors and importers who need consistent workmanship in bulk quantities.':
        'NAFQ Industries 位于巴基斯坦锡亚尔科特，专注于面向国际品牌、批发商和进口商的真皮服装及皮具 B2B 批量制造。',
      'Send us your tech pack, physical sample or reference design. We confirm leather grade, sizing curve, private-label branding and packaging up front, develop a pre-production sample for approval, and execute your bulk order to export standards.':
        '请发送您的技术包、实物样衣或设计参考图。我们提前确认皮革等级、尺码体系与品牌包装，打样确认后按出口标准安排大货生产。',
      'B2B · OEM · Private Label': 'B2B · OEM · 贴牌定制',
      'Custom designs & private label': '来款定制与私人品牌贴牌',
      'Pattern making & size grading': '专业打版与全尺码推档',
      'Sample approval before bulk': '大货前实物样确认',
      'Export packing & documentation support': '出口级包装与报关单证支持',
      'Product Collections': '核心产品系列',
      'Ten B2B leather manufacturing categories developed in Sialkot, Pakistan for wholesale, OEM and private-label brands. Select any collection to filter subcategories and styles.':
        '十大 B2B 真皮制造品类，专为批发与贴牌品牌打造。点击任意品类即可筛选对应子分类与款式。',
      'Wholesale Products & Styles': 'B2B 批发产品目录',
      'Explore our authentic manufacturing styles organized by category and subcategory. Every item is produced to order with your leather specification, logo branding and bulk quantity.':
        '按分类与子分类浏览我们的生产款式。每款产品均可按您的皮革规格、品牌 Logo 及采购数量定制生产。',
      'From Brief to Bulk Shipment': '从需求沟通到大货出口',
      'Brief & Design': '需求与设计确认',
      'Share your tech pack, sample or reference product. We review materials, sizes, branding and target price with you.':
        '提交您的技术包、样品或参考图，我们与您共同确认材质、尺码、定制细节和目标预算。',
      'Leather Selection': '皮料甄选',
      'Choose the leather type, thickness, finish and colours that fit your market and price point.':
        '选择符合您市场定位与成本预算的皮种、厚度、工艺与颜色。',
      'Pattern & Sample': '制版与打样',
      'Patterns are drafted and graded, then a physical sample is made for your approval before bulk production.':
        '完成纸样推档并制作实物确认样，待您认可后再启动大货生产。',
      'Cutting & Stitching': '裁剪与精工缝制',
      'Panels are cut, assembled and stitched with the hardware, zips and linings agreed in your specification.':
        '严格按照确认规格进行裁剪、五金装配、拉链与内衬缝制。',
      'Branding & Packing': '品牌标识与包装',
      'Logo embossing, woven labels, hangtags and branded packaging, then export packing for shipment.':
        '完成 Logo 压印、织唛水洗标、吊牌与定制包装后打箱备运。',
      'Quality Check & Export': '质检与出口发运',
      'Finished goods are checked against the approved sample before dispatch to your warehouse or forwarder.':
        '成品逐件对照确认样检验合格后安排全球物流发运。',
      'OEM & Private Label': 'OEM 与品牌贴牌',
      'Your design. Your logo. Our factory floor.': '您的设计，您的品牌，我们的工厂。',
      'We manufacture under your brand name only. From logo embossing and woven labels to hangtags, care labels and retail-ready packaging, your bulk order arrives ready for your shelves or your customers.':
        '我们仅以您的品牌名义代工生产，涵盖 Logo 压印、织唛吊牌到零售级包装全流程。',
      'Logo embossing & debossing': '皮革压印与烫金/烫银 Logo',
      'Woven labels, hangtags & care labels': '定制主唛、水洗标与吊牌',
      'Custom zips, buckles & hardware': '定制拉链头、扣具及五金配件',
      'Branded boxes, dust bags & packaging': '品牌礼盒、防尘袋及外箱定制',
      'Your size curve and colour range': '支持您的专属尺码表与色卡',
      'Sample approval before every bulk run': '每批大货前均需实物样确认',
      'Why Business Buyers Work With Us': '为什么 B2B 买家选择 NAFQ',
      'B2B Only': '专注 B2B 批发',
      'We manufacture for brands, wholesalers and distributors — no retail, so your designs and prices stay yours.':
        '专注服务品牌方、批发商与分销商，不做零售，保护您的原创设计。',
      'Sample First': '先样后货',
      'You approve a physical sample before bulk production starts, so there are no surprises in the shipment.':
        '大货投产前均提供实物确认样，确保批量品质零偏差。',
      'Full Private Label': '全套贴牌服务',
      'Leather, branding, labels and packaging all to your specification in one bulk order.':
        '皮料、工艺、辅料与包装一站式按单定制。',
      'Clear Quoting': '透明报价',
      'Quotes are based on your quantity, leather and branding — send the details and get a proper bulk price.':
        '根据采购数量、皮质与定制要求精准核价。',
      'Are you a B2B leather manufacturer or a retail store?': '你们是 B2B 真皮制造商还是零售店？',
      'We are B2B only. NAFQ Industries manufactures leather garments and goods in bulk for brands, wholesalers, distributors and importers. We do not sell single retail pieces.':
        '我们是纯 B2B 制造商，专门面向品牌商、批发商与进口商批量生产，不零售单件。',
      'What is your minimum order quantity (MOQ)?': '起订量（MOQ）是多少？',
      'MOQ depends on the product, leather and branding. Send your product and target quantity through the quote form and we will confirm the MOQ and bulk price for that style.':
        '起订量取决于产品款式、皮料和贴牌工艺。请在询价表单提交意向数量，我们将为您核准 MOQ 与批量报价。',
      'Do you offer OEM and private label manufacturing?': '是否支持 OEM 与品牌贴牌定制？',
      'Yes. We make your designs under your brand with logo embossing, woven labels, hangtags, custom hardware and branded packaging.':
        '支持。我们按您的品牌与技术包生产，提供压印 Logo、织唛、五金与包装定制。',
      'Can I get a sample before placing a bulk order?': '下大货前可以先打样吗？',
      'Yes. We develop the pattern and make a physical sample for your approval before bulk production begins.':
        '可以。我们会先打版制作实物样品，经您确认后再安排批量生产。',
      'What leather products do you manufacture?': '你们生产哪些真皮产品？',
      'We manufacture leather jackets, bags, wallets, belts, gloves, vests, trousers, skirts & dresses, accessories and small leather goods — all tailored to buyer specification.':
        '真皮夹克、皮包手袋、钱包、皮带、手套、马甲、皮裤、皮裙连衣裙及小皮具配饰，全品类按单定制。',
      'How do I request a wholesale quote?': '如何获取批发报价？',
      'Use the quote form on this page with your product, quantity, country and any tech pack details.':
        '在本页报价表单填写产品名称、数量、目的国及相关设计要求即可。',
      'Request a Bulk Quote': '申请批量报价',
      'Tell us the product, quantity and destination country. If you have a tech pack or reference sample, mention it in your message and we will ask for the files by email.':
        '请告诉我们产品款式、采购数量及目的国家；如有技术包或参考样衣，请在留言中注明。',
      'B2B leather garments manufacturing in Sialkot, Pakistan — wholesale, OEM and private label leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and small leather goods.':
        '巴基斯坦锡亚尔科特 B2B 真皮服装及皮具源头工厂 — 批发、OEM 与贴牌定制出口全球。',
      'B2B Leather Manufacturing Specialties & Export Scope': 'B2B 真皮制造专长与全球出口业务',
      'Direct B2B leather garments and leather goods manufacturer on Khadim Ali Rd, Sialkot, Pakistan — OEM, private label branding, custom pattern grading, sampling and worldwide bulk export.':
        '位于巴基斯坦锡亚尔科特 Khadim Ali Rd 的直接 B2B 真皮制造厂家 — OEM 代工、贴牌定制、制版打样与全球大货出口。',
      'Leather Garments Manufacturer Sialkot': '锡亚尔科特真皮服装制造商',
      'OEM & Private Label Leather Jackets': 'OEM 贴牌真皮夹克',
      'Wholesale Leather Bags & Handbags': '真皮手袋与皮包批发',
      'Bulk Leather Wallets & Card Holders': '真皮钱包与卡包批量定制',
      'Full-Grain Leather Belts Supplier': '头层全粒面真皮皮带供应商',
      'Driving, Moto & Fashion Leather Gloves': '驾驶、机车与时尚真皮手套',
      'Custom Tech Packs & Small Leather Goods': '来图定制与小皮具配饰',
      'Export Packing & Worldwide Bulk Shipping': '出口包装与全球海空运',
      'MOQ on request': '起订量按询盘确认',
      'Confirmed upon brief & order quantity': '根据款式要求与订单数量确认',
      'Leather Jackets': '真皮夹克',
      'Leather Bags': '真皮包袋',
      'Leather Wallets': '真皮钱包',
      'Leather Belts': '真皮皮带',
      'Leather Gloves': '真皮手套',
      'Leather Vests': '真皮马甲',
      'Leather Trousers': '真皮长裤',
      'Leather Skirts & Dresses': '真皮半裙与连衣裙',
      'Leather Accessories': '真皮配饰',
      'Leather Small Goods': '小型真皮制品',
      'Biker Jackets': '机车夹克',
      'Bomber Jackets': '飞行员夹克',
      'Fashion Jackets': '时尚皮衣',
      Handbags: '真皮手提包',
      'Tote Bags': '真皮托特包',
      'Duffel Bags': '真皮旅行行李包',
      'Bifold Wallets': '两折钱包',
      'Trifold Wallets': '三折钱包',
      'Card Holders': '真皮卡包',
      "Men's Belts": '男士皮带',
      "Women's Belts": '女士皮带',
      'Buckle Belts': '重型针扣皮带',
      'Driving Gloves': '驾驶手套',
      'Motorcycle Gloves': '摩托车手套',
      'Fashion Gloves': '时尚手套',
      'Biker Vests': '机车马甲',
      'Fashion Vests': '时尚皮马甲',
      'Hunting Vests': '户外狩猎马甲',
      "Men's Trousers": '男士皮裤',
      "Women's Trousers": '女士皮裤',
      'Riding Trousers': '骑行皮裤',
      Skirts: '真皮半裙',
      Dresses: '真皮连衣裙',
      'Leather Shorts': '真皮短裤',
      Keychains: '真皮钥匙扣',
      'Passport Covers': '真皮护照夹',
      'Watch Straps': '真皮表带',
      'Leather Aprons': '真皮围裙',
      'Leather Caps': '真皮棒球帽',
      'Phone Cases': '真皮手机壳'
    }
  };

  /**
   * Reusable phrase tokens so product titles, descriptions & specs (all 30 products)
   * also translate completely even if edited or newly created in Admin.
   */
  var GLOSSARY = {
    es: [
      ['Genuine leather options', 'Opciones de cuero genuino'],
      ['Custom sizing available', 'Tallas personalizadas disponibles'],
      ['Custom shades on request', 'Colores personalizados bajo pedido'],
      ['Embossed logo, woven labels & packaging', 'Logotipo grabado, etiquetas tejidas y empaque'],
      ['Wholesale B2B manufacturing with custom designs and private label branding.', 'Fabricación B2B mayorista con diseños a medida y marca privada.'],
      ['Full-grain cowhide', 'Cuero vacuno plena flor'],
      ['Top-grain cowhide', 'Cuero vacuno flor superior'],
      ['Genuine leather', 'Cuero genuino'],
      ['sheepskin', 'piel de oveja'],
      ['goatskin', 'piel de cabra'],
      ['lambskin', 'piel de cordero'],
      ['calfskin', 'piel de becerro'],
      ['cowhide', 'cuero vacuno'],
      ['XS–5XL or custom buyer size spec', 'XS–5XL o medidas personalizadas del cliente'],
      ['Wholesale', 'Mayorista'],
      ['Private Label', 'Marca Privada'],
      ['Leather Jacket', 'Chaqueta de Cuero'],
      ['Leather Handbag', 'Bolso de Cuero'],
      ['Leather Tote Bag', 'Bolso Tote de Cuero'],
      ['Duffel Bag', 'Bolso Duffel'],
      ['Leather Wallet', 'Billetera de Cuero'],
      ['Card Holder', 'Tarjetero'],
      ['Leather Belt', 'Cinturón de Cuero'],
      ['Driving Gloves', 'Guantes de Conducción'],
      ['Motorcycle Riding Gloves', 'Guantes de Motocicleta'],
      ['Dress Gloves', 'Guantes de Vestir'],
      ['Leather Biker Vest', 'Chaleco Biker de Cuero'],
      ['Leather Fashion Vest', 'Chaleco de Moda en Cuero'],
      ['Hunting Vest', 'Chaleco de Campo'],
      ['Leather Trousers', 'Pantalones de Cuero'],
      ['Leather Pants', 'Pantalones de Cuero'],
      ['Riding Trousers', 'Pantalones de Moto'],
      ['Leather Skirt', 'Falda de Cuero'],
      ['Leather Dress', 'Vestido de Cuero'],
      ['Leather Shorts', 'Shorts de Cuero'],
      ['Keychain', 'Llavero'],
      ['Passport Cover', 'Portapasaportes'],
      ['Watch Strap', 'Correa de Reloj'],
      ['Leather Apron', 'Delantal de Cuero'],
      ['Leather Cap', 'Gorra de Cuero'],
      ['Smartphone Case', 'Funda de Teléfono']
    ],
    fr: [
      ['Genuine leather options', 'Options de cuir véritable'],
      ['Custom sizing available', 'Tailles sur mesure disponibles'],
      ['Custom shades on request', 'Coloris sur demande'],
      ['Embossed logo, woven labels & packaging', 'Logo embossé, étiquettes tissées et emballage'],
      ['Wholesale B2B manufacturing with custom designs and private label branding.', 'Fabrication B2B en gros avec designs sur mesure et marque privée.'],
      ['Full-grain cowhide', 'Cuir de vachette pleine fleur'],
      ['Top-grain cowhide', 'Cuir de vachette fleur corrigée'],
      ['Genuine leather', 'Cuir véritable'],
      ['sheepskin', 'cuir d’agneau/mouton'],
      ['goatskin', 'cuir de chèvre'],
      ['lambskin', 'cuir d’agneau'],
      ['calfskin', 'cuir de veau'],
      ['cowhide', 'cuir de vachette'],
      ['Wholesale', 'Vente en Gros'],
      ['Private Label', 'Marque Privée'],
      ['Leather Jacket', 'Veste en Cuir'],
      ['Leather Handbag', 'Sac à Main en Cuir'],
      ['Leather Tote Bag', 'Sac Cabas en Cuir'],
      ['Duffel Bag', 'Sac de Voyage'],
      ['Leather Wallet', 'Portefeuille en Cuir'],
      ['Card Holder', 'Porte-Cartes'],
      ['Leather Belt', 'Ceinture en Cuir'],
      ['Driving Gloves', 'Gants de Conduite'],
      ['Motorcycle Riding Gloves', 'Gants de Moto'],
      ['Dress Gloves', 'Gants Habillés'],
      ['Leather Biker Vest', 'Gilet Biker en Cuir'],
      ['Leather Fashion Vest', 'Gilet Mode en Cuir'],
      ['Hunting Vest', 'Gilet de Chasse'],
      ['Leather Trousers', 'Pantalon en Cuir'],
      ['Leather Pants', 'Pantalon en Cuir'],
      ['Riding Trousers', 'Pantalon Moto'],
      ['Leather Skirt', 'Jupe en Cuir'],
      ['Leather Dress', 'Robe en Cuir'],
      ['Leather Shorts', 'Short en Cuir'],
      ['Keychain', 'Porte-Clés'],
      ['Passport Cover', 'Protège-Passeport'],
      ['Watch Strap', 'Bracelet de Montre'],
      ['Leather Apron', 'Tablier en Cuir'],
      ['Leather Cap', 'Casquette en Cuir'],
      ['Smartphone Case', 'Étui Smartphone']
    ],
    de: [
      ['Genuine leather options', 'Echtleder-Optionen'],
      ['Custom sizing available', 'Individuelle Größen verfügbar'],
      ['Custom shades on request', 'Wunschfarben auf Anfrage'],
      ['Embossed logo, woven labels & packaging', 'Logoprägung, Webetiketten & Verpackung'],
      ['Wholesale B2B manufacturing with custom designs and private label branding.', 'B2B-Großhandelsfertigung mit eigenem Design und Private Label.'],
      ['Full-grain cowhide', 'Vollrindleder'],
      ['Top-grain cowhide', 'Obernarbiges Rindleder'],
      ['Genuine leather', 'Echtes Leder'],
      ['sheepskin', 'Schafsleder'],
      ['goatskin', 'Ziegenleder'],
      ['lambskin', 'Lammnappa'],
      ['calfskin', 'Kalbsleder'],
      ['cowhide', 'Rindleder'],
      ['Wholesale', 'Großhandel'],
      ['Private Label', 'Private Label'],
      ['Leather Jacket', 'Lederjacke'],
      ['Leather Handbag', 'Lederhandtasche'],
      ['Leather Tote Bag', 'Leder-Shopper'],
      ['Duffel Bag', 'Reisetasche'],
      ['Leather Wallet', 'Ledergeldbörse'],
      ['Card Holder', 'Kartenetui'],
      ['Leather Belt', 'Ledergürtel'],
      ['Driving Gloves', 'Fahrhandschuhe'],
      ['Motorcycle Riding Gloves', 'Motorradhandschuhe'],
      ['Dress Gloves', 'Elegante Lederhandschuhe'],
      ['Leather Biker Vest', 'Biker-Lederweste'],
      ['Leather Fashion Vest', 'Mode-Lederweste'],
      ['Hunting Vest', 'Jagd- & Outdoorweste'],
      ['Leather Trousers', 'Lederhose'],
      ['Leather Pants', 'Lederhose'],
      ['Riding Trousers', 'Motorrad-Lederhose'],
      ['Leather Skirt', 'Lederrock'],
      ['Leather Dress', 'Lederkleid'],
      ['Leather Shorts', 'Ledershorts'],
      ['Keychain', 'Schlüsselanhänger'],
      ['Passport Cover', 'Reisepasshülle'],
      ['Watch Strap', 'Uhrenarmband'],
      ['Leather Apron', 'Lederschürze'],
      ['Leather Cap', 'Lederkappe'],
      ['Smartphone Case', 'Leder-Handyhülle']
    ],
    ar: [
      ['Genuine leather options', 'خيارات جلد طبيعي أصلي'],
      ['Custom sizing available', 'مقاسات مخصصة متوفرة'],
      ['Custom shades on request', 'ألوان مخصصة حسب الطلب'],
      ['Embossed logo, woven labels & packaging', 'شعار منقوش وملصقات منسوجة وتغليف خاص'],
      ['Wholesale B2B manufacturing with custom designs and private label branding.', 'تصنيع جملة B2B بتصاميم مخصصة وعلامة تجارية خاصة.'],
      ['Full-grain cowhide', 'جلد بقري كامل الحبيبات'],
      ['Top-grain cowhide', 'جلد بقري عالي الجودة'],
      ['Genuine leather', 'جلد طبيعي'],
      ['sheepskin', 'جلد غنم ناعم'],
      ['goatskin', 'جلد ماعز متين'],
      ['lambskin', 'جلد حمل فاخر'],
      ['calfskin', 'جلد عجل'],
      ['cowhide', 'جلد بقري'],
      ['Wholesale', 'بالجملة'],
      ['Private Label', 'علامة خاصة'],
      ['Leather Jacket', 'سترة جلدية'],
      ['Leather Handbag', 'حقيبة يد جلدية'],
      ['Leather Tote Bag', 'حقيبة توت جلدية'],
      ['Duffel Bag', 'حقيبة سفر جلدية'],
      ['Leather Wallet', 'محفظة جلدية'],
      ['Card Holder', 'حاملة بطاقات'],
      ['Leather Belt', 'حزام جلد طبيعي'],
      ['Driving Gloves', 'قفازات قيادة'],
      ['Motorcycle Riding Gloves', 'قفازات دراجات نارية'],
      ['Dress Gloves', 'قفازات جلدية رسمية'],
      ['Leather Biker Vest', 'فيست بايكر جلدية'],
      ['Leather Fashion Vest', 'فيست موضة جلدية'],
      ['Hunting Vest', 'فيست صيد جلدية'],
      ['Leather Trousers', 'بنطلون جلد طبيعي'],
      ['Leather Pants', 'بنطلون جلد طبيعي'],
      ['Riding Trousers', 'بنطلون قيادة الدراجات'],
      ['Leather Skirt', 'تنورة جلدية'],
      ['Leather Dress', 'فستان جلدي'],
      ['Leather Shorts', 'شورت جلدي'],
      ['Keychain', 'سلسلة مفاتيح جلدية'],
      ['Passport Cover', 'غلاف جواز سفر جلدي'],
      ['Watch Strap', 'سوار ساعة جلدي'],
      ['Leather Apron', 'مئزر جلدي'],
      ['Leather Cap', 'قبعة جلدية'],
      ['Smartphone Case', 'غطاء هاتف جلدي']
    ],
    zh: [
      ['Genuine leather options', '多种头层真皮材质可选'],
      ['Custom sizing available', '支持按客户尺码表定制'],
      ['Custom shades on request', '支持潘通色卡定制染色'],
      ['Embossed logo, woven labels & packaging', '压印 Logo、定制织唛与包装'],
      ['Wholesale B2B manufacturing with custom designs and private label branding.', 'B2B 批量定制生产，支持原创设计与贴牌包装。'],
      ['Full-grain cowhide', '全粒面头层牛皮'],
      ['Top-grain cowhide', '头层牛皮'],
      ['Genuine leather', '纯正真皮'],
      ['sheepskin', '绵羊皮'],
      ['goatskin', '山羊皮'],
      ['lambskin', '小羊皮'],
      ['calfskin', '小牛皮'],
      ['cowhide', '头层牛皮'],
      ['Wholesale', 'B2B 批发'],
      ['Private Label', '贴牌定制'],
      ['Leather Jacket', '真皮夹克'],
      ['Leather Handbag', '真皮手提包'],
      ['Leather Tote Bag', '真皮托特包'],
      ['Duffel Bag', '真皮旅行包'],
      ['Leather Wallet', '真皮钱包'],
      ['Card Holder', '真皮卡包'],
      ['Leather Belt', '真皮皮带'],
      ['Driving Gloves', '真皮驾驶手套'],
      ['Motorcycle Riding Gloves', '真皮机车骑行手套'],
      ['Dress Gloves', '冬季正装皮手套'],
      ['Leather Biker Vest', '机车真皮马甲'],
      ['Leather Fashion Vest', '时尚修身皮马甲'],
      ['Hunting Vest', '多口袋户外皮马甲'],
      ['Leather Trousers', '真皮长裤'],
      ['Leather Pants', '真皮皮裤'],
      ['Riding Trousers', '机车骑行皮裤'],
      ['Leather Skirt', '真皮半身裙'],
      ['Leather Dress', '真皮连衣裙'],
      ['Leather Shorts', '真皮短裤'],
      ['Keychain', '真皮钥匙扣'],
      ['Passport Cover', '真皮护照夹'],
      ['Watch Strap', '真皮表带'],
      ['Leather Apron', '重型真皮围裙'],
      ['Leather Cap', '真皮六片棒球帽'],
      ['Phone Cases', '真皮手机壳'],
      ['Smartphone Case', '真皮手机保护壳']
    ]
  };

  function getLangMeta(code) {
    return (
      LANGUAGES.find(function (l) {
        return l.code === code;
      }) || LANGUAGES[0]
    );
  }

  function t(code, key) {
    var langDict = DICT[code] || DICT.en;
    return langDict[key] || DICT.en[key] || key;
  }

  function tf(code, key, vars) {
    var tpl = t(code, key);
    if (!vars) return tpl;
    Object.keys(vars).forEach(function (k) {
      tpl = tpl.replace('{' + k + '}', String(vars[k]));
    });
    return tpl;
  }

  function translateText(text, code) {
    if (!text || !code || code === 'en') return text;
    var exactMap = SITE_TEXT[code];
    if (exactMap && exactMap[text]) return exactMap[text];

    var glossary = GLOSSARY[code];
    if (!glossary) return text;
    var out = String(text);
    for (var i = 0; i < glossary.length; i++) {
      var src = glossary[i][0];
      var dst = glossary[i][1];
      if (out.indexOf(src) !== -1) {
        out = out.split(src).join(dst);
      }
    }
    return out;
  }

  function translateSiteData(site, code) {
    if (!site || !code || code === 'en') return site;
    var copy = JSON.parse(JSON.stringify(site));
    var tr = function (v) {
      return typeof v === 'string' && v ? translateText(v, code) : v;
    };

    if (copy.company) {
      copy.company.tagline = tr(copy.company.tagline);
      copy.company.descriptor = tr(copy.company.descriptor);
      copy.company.location = tr(copy.company.location);
      copy.company.topBarText = tr(copy.company.topBarText);
    }

    if (copy.hero) {
      copy.hero.kicker = tr(copy.hero.kicker);
      copy.hero.line1 = tr(copy.hero.line1);
      copy.hero.line2 = tr(copy.hero.line2);
      copy.hero.line3 = tr(copy.hero.line3);
      copy.hero.subtitle = tr(copy.hero.subtitle);
      copy.hero.primaryCta = tr(copy.hero.primaryCta);
      copy.hero.secondaryCta = tr(copy.hero.secondaryCta);
      if (Array.isArray(copy.hero.badges)) {
        copy.hero.badges.forEach(function (b) { b.text = tr(b.text); });
      }
    }

    if (copy.about) {
      copy.about.kicker = tr(copy.about.kicker);
      copy.about.heading = tr(copy.about.heading);
      copy.about.headingAccent = tr(copy.about.headingAccent);
      copy.about.body1 = tr(copy.about.body1);
      copy.about.body2 = tr(copy.about.body2);
      copy.about.badge = tr(copy.about.badge);
      if (Array.isArray(copy.about.points)) {
        copy.about.points.forEach(function (p) { p.text = tr(p.text); });
      }
    }

    copy.collectionsHeading = tr(copy.collectionsHeading);
    copy.collectionsIntro = tr(copy.collectionsIntro);
    copy.productsHeading = tr(copy.productsHeading);
    copy.productsIntro = tr(copy.productsIntro);
    copy.processHeading = tr(copy.processHeading);
    copy.whyHeading = tr(copy.whyHeading);
    copy.quoteHeading = tr(copy.quoteHeading);
    copy.quoteIntro = tr(copy.quoteIntro);
    copy.footerText = tr(copy.footerText);

    if (copy.contact) {
      copy.contact.address = tr(copy.contact.address);
    }

    if (copy.oem) {
      copy.oem.kicker = tr(copy.oem.kicker);
      copy.oem.heading = tr(copy.oem.heading);
      copy.oem.body = tr(copy.oem.body);
      if (Array.isArray(copy.oem.points)) {
        copy.oem.points.forEach(function (p) { p.text = tr(p.text); });
      }
      if (Array.isArray(copy.oem.capabilities)) {
        copy.oem.capabilities.forEach(function (c) {
          c.label = tr(c.label);
          c.value = tr(c.value);
        });
      }
    }

    if (Array.isArray(copy.processSteps)) {
      copy.processSteps.forEach(function (s) {
        s.title = tr(s.title);
        s.desc = tr(s.desc);
      });
    }
    if (Array.isArray(copy.why)) {
      copy.why.forEach(function (w) {
        w.title = tr(w.title);
        w.desc = tr(w.desc);
      });
    }
    if (Array.isArray(copy.faqs)) {
      copy.faqs.forEach(function (f) {
        f.q = tr(f.q);
        f.a = tr(f.a);
      });
    }

    if (copy.seo) {
      copy.seo.footerHeading = tr(copy.seo.footerHeading);
      copy.seo.footerSummary = tr(copy.seo.footerSummary);
      if (Array.isArray(copy.seo.footerItems)) {
        copy.seo.footerItems.forEach(function (it) { it.text = tr(it.text); });
      }
    }

    if (Array.isArray(copy.categories)) {
      copy.categories.forEach(function (c1) {
        c1.name = tr(c1.name);
        c1.desc = tr(c1.desc);
        (c1.children || []).forEach(function (c2) {
          c2.name = tr(c2.name);
          c2.desc = tr(c2.desc);
          (c2.children || []).forEach(function (c3) {
            c3.name = tr(c3.name);
            c3.desc = tr(c3.desc);
          });
        });
      });
    }

    if (Array.isArray(copy.products)) {
      copy.products.forEach(function (p) {
        p.name = tr(p.name);
        p.desc = tr(p.desc);
        p.moq = tr(p.moq);
        p.material = tr(p.material);
        p.sizes = tr(p.sizes);
        p.colors = tr(p.colors);
        p.branding = tr(p.branding);
        p.leadTime = tr(p.leadTime);
      });
    }

    return copy;
  }

  global.NafqI18n = {
    LANGUAGES: LANGUAGES,
    getLangMeta: getLangMeta,
    t: t,
    tf: tf,
    translateText: translateText,
    translateSiteData: translateSiteData
  };
})(window);
