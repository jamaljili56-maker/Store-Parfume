import type { L10n, Locale } from "./types";

/** Static editorial content for the info pages, in all three languages. */
export const storeInfo = {
  brand: "NEBULA PARFUMS",
  email: "care@nebula-parfums.com",
  phone: "+212 10 59 15 14",
  whatsapp: "21210591514",
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  address: {
    en: "12 Rue des Orangers, Gauthier, Casablanca 20060, Morocco",
    ar: "12 شارع البرتقال، حي غوتييه، الدار البيضاء 20060، المغرب",
    fr: "12 Rue des Orangers, Gauthier, Casablanca 20060, Maroc",
  } as L10n,
  hours: {
    en: "Monday to Saturday, 9:00 – 19:00 (GMT+1)",
    ar: "الاثنين إلى السبت، 9:00 – 19:00 (توقيت غرينتش+1)",
    fr: "Du lundi au samedi, 9h00 – 19h00 (GMT+1)",
  } as L10n,
};

type AboutCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  paragraphs: string[];
  valuesTitle: string;
  values: { title: string; desc: string }[];
  quote: string;
};

export const aboutCopy: Record<Locale, AboutCopy> = {
  en: {
    eyebrow: "Our story",
    title: "A perfume house built on patience",
    lead: "NEBULA was founded in 2016 by two friends with one belief: a great fragrance should feel like a memory you have not lived yet.",
    paragraphs: [
      "We work with a small atelier in Grasse, the historic home of French perfumery. Every formula is composed by hand, tested for months and macerated for 48 hours before it is bottled.",
      "Our glass is thick, weighted and finished by hand. Our ingredients are traceable, cruelty-free and, wherever possible, natural. We make small batches, so nothing sits on a shelf for years.",
      "Today NEBULA is worn in more than 60 countries. We are still the same small team, still obsessed with the same thing: a scent that stays with you long after you leave the room.",
    ],
    valuesTitle: "What we stand for",
    values: [
      { title: "Small batches", desc: "Every bottle is filled and checked by hand, never mass produced." },
      { title: "Honest ingredients", desc: "Vegan, cruelty-free and free from unnecessary additives." },
      { title: "Timeless design", desc: "Refillable glass and recyclable packaging, made to be kept." },
    ],
    quote: "“We do not follow seasons. We make scents you will still love in ten years.” — The founders",
  },
  ar: {
    eyebrow: "قصتنا",
    title: "دار عطور بُنيت على الصبر",
    lead: "تأسست نيبولا عام 2016 على يد صديقين يؤمنان بفكرة واحدة: العطر العظيم يجب أن يشبه ذكرى لم تعشها بعد.",
    paragraphs: [
      "نعمل مع ورشة صغيرة في مدينة غراس، مهد العطور الفرنسية. تُركّب كل تركيبة يدوياً، وتُختبر لأشهر، وتُعتّق 48 ساعة قبل تعبئتها.",
      "زجاجنا سميك وثقيل ويُنهى يدوياً. مكوناتنا قابلة للتتبع، خالية من القسوة، وطبيعية قدر الإمكان. ننتج كميات صغيرة، فلا يبقى شيء على الرف لسنوات.",
      "اليوم يُلبس عطر نيبولا في أكثر من 60 دولة. ما زلنا الفريق الصغير نفسه، وما زلنا مهووسين بالشيء نفسه: عطر يبقى معك طويلاً بعد أن تغادر الغرفة.",
    ],
    valuesTitle: "ما نؤمن به",
    values: [
      { title: "كميات صغيرة", desc: "كل زجاجة تُعبأ وتُفحص يدوياً، بلا إنتاج ضخم." },
      { title: "مكونات صادقة", desc: "نباتي، خالٍ من القسوة، وبلا إضافات غير ضرورية." },
      { title: "تصميم خالد", desc: "زجاج قابل لإعادة الملء وتغليف قابل للتدوير، صُنع ليبقى." },
    ],
    quote: "«نحن لا نتبع المواسم. نصنع عطوراً ستحبها بعد عشر سنوات أيضاً.» — المؤسسان",
  },
  fr: {
    eyebrow: "Notre histoire",
    title: "Une maison de parfum bâtie sur la patience",
    lead: "NEBULA est née en 2016 de l'idée de deux amis : un grand parfum doit ressembler à un souvenir que l'on n'a pas encore vécu.",
    paragraphs: [
      "Nous travaillons avec un petit atelier de Grasse, berceau historique de la parfumerie française. Chaque formule est composée à la main, testée pendant des mois et macérée 48 heures avant la mise en flacon.",
      "Notre verre est épais, lourd et fini à la main. Nos ingrédients sont traçables, sans cruauté et naturels dès que possible. Nous produisons en petites séries : rien ne reste des années sur une étagère.",
      "Aujourd'hui, NEBULA se porte dans plus de 60 pays. Nous restons la même petite équipe, obsédée par la même chose : un parfum qui vous accompagne longtemps après avoir quitté la pièce.",
    ],
    valuesTitle: "Nos engagements",
    values: [
      { title: "Petites séries", desc: "Chaque flacon est rempli et contrôlé à la main, jamais produit en masse." },
      { title: "Ingrédients honnêtes", desc: "Vegan, sans cruauté et sans additifs inutiles." },
      { title: "Design intemporel", desc: "Verre rechargeable et emballage recyclable, faits pour durer." },
    ],
    quote: "« Nous ne suivons pas les saisons. Nous créons des parfums que vous aimerez encore dans dix ans. » — Les fondateurs",
  },
};

export const faqItems: { q: L10n; a: L10n }[] = [
  {
    q: { en: "Are NEBULA fragrances original?", ar: "هل عطور نيبولا أصلية؟", fr: "Les parfums NEBULA sont-ils originaux ?" },
    a: {
      en: "Yes. Every bottle is made in our partner atelier in Grasse, sealed and given a unique serial number. You can check it with our team at any time.",
      ar: "نعم. تُصنع كل زجاجة في ورشتنا الشريكة في غراس، وتُختم برقم تسلسلي فريد. يمكنك التحقق منه مع فريقنا في أي وقت.",
      fr: "Oui. Chaque flacon est fabriqué dans notre atelier partenaire à Grasse, scellé et doté d'un numéro de série unique, vérifiable auprès de notre équipe.",
    },
  },
  {
    q: { en: "How long does delivery take?", ar: "كم يستغرق التوصيل؟", fr: "Quel est le délai de livraison ?" },
    a: {
      en: "Orders leave our warehouse within 24 hours. Delivery takes 2–4 business days in Morocco, Europe and the Gulf, and 4–8 days elsewhere. Shipping is free over $150.",
      ar: "تُشحن الطلبات خلال 24 ساعة. يستغرق التوصيل من 2 إلى 4 أيام عمل في المغرب وأوروبا والخليج، ومن 4 إلى 8 أيام في باقي الدول. الشحن مجاني فوق 150 دولاراً.",
      fr: "Les commandes partent sous 24 h. La livraison prend 2 à 4 jours ouvrés au Maroc, en Europe et dans le Golfe, et 4 à 8 jours ailleurs. Livraison offerte dès 150 $.",
    },
  },
  {
    q: { en: "Can I pay cash on delivery?", ar: "هل يمكنني الدفع عند الاستلام؟", fr: "Puis-je payer à la livraison ?" },
    a: {
      en: "Yes. Choose cash on delivery at checkout and pay the courier when your parcel arrives. You can also pay by card.",
      ar: "نعم. اختر الدفع عند الاستلام أثناء الطلب وادفع لعامل التوصيل عند وصول الشحنة. يمكنك أيضاً الدفع بالبطاقة.",
      fr: "Oui. Choisissez le paiement à la livraison et réglez le livreur à la réception. Vous pouvez aussi payer par carte.",
    },
  },
  {
    q: { en: "How do I choose my fragrance?", ar: "كيف أختار عطري؟", fr: "Comment choisir mon parfum ?" },
    a: {
      en: "Start with the Discovery Coffret: five 10 ml sprays of our best sellers. You can also compare fragrances side by side on our Compare page.",
      ar: "ابدأ بعلبة الاكتشاف: خمس بخاخات بحجم 10 مل من الأكثر مبيعاً. يمكنك أيضاً مقارنة العطور جنباً إلى جنب في صفحة المقارنة.",
      fr: "Commencez par le Coffret Découverte : cinq vaporisateurs de 10 ml de nos best-sellers. Vous pouvez aussi comparer les parfums sur notre page Comparer.",
    },
  },
  {
    q: { en: "Do you offer free samples?", ar: "هل تقدمون عينات مجانية؟", fr: "Offrez-vous des échantillons gratuits ?" },
    a: {
      en: "Yes, every order includes two free samples of your choice. Add a note to your order or reply to your confirmation email.",
      ar: "نعم، كل طلب يتضمن عيّنتين مجانيتين من اختيارك. أضف ملاحظة في الطلب أو رد على بريد التأكيد.",
      fr: "Oui, chaque commande contient deux échantillons gratuits de votre choix. Ajoutez une note à votre commande ou répondez à l'e-mail de confirmation.",
    },
  },
  {
    q: { en: "Is the packaging discreet for gifts?", ar: "هل التغليف مناسب للهدايا؟", fr: "L'emballage convient-il aux cadeaux ?" },
    a: {
      en: "Every order arrives in a black and gold gift box with a ribbon, free of charge. Prices are never shown inside the parcel.",
      ar: "يصل كل طلب في علبة هدايا سوداء وذهبية مع شريط، مجاناً. لا تظهر الأسعار داخل الشحنة أبداً.",
      fr: "Chaque commande arrive dans un coffret cadeau noir et or avec ruban, sans frais. Aucun prix n'apparaît dans le colis.",
    },
  },
];

export const returnPolicy: { title: L10n; body: L10n }[] = [
  {
    title: { en: "30-day returns", ar: "الإرجاع خلال 30 يوماً", fr: "Retours sous 30 jours" },
    body: {
      en: "You have 30 days from delivery to return any item. For hygiene reasons, perfume bottles must be unopened and in their original sealed wrapping. Candles and coffrets must be unused and in their original packaging.",
      ar: "لديك 30 يوماً من تاريخ التوصيل لإرجاع أي منتج. لأسباب صحية، يجب أن تكون زجاجات العطر غير مفتوحة وبتغليفها الأصلي المختوم. يجب أن تكون الشموع والعلب غير مستعملة وبتغليفها الأصلي.",
      fr: "Vous disposez de 30 jours après la livraison pour retourner tout article. Pour des raisons d'hygiène, les flacons doivent être non ouverts et dans leur emballage scellé d'origine. Bougies et coffrets doivent être inutilisés et dans leur emballage d'origine.",
    },
  },
  {
    title: { en: "How to start a return", ar: "كيف تبدأ عملية الإرجاع", fr: "Comment effectuer un retour" },
    body: {
      en: "Contact us by email or WhatsApp with your order number. We will send you a prepaid return label within 24 hours. Pack the items securely in their original box.",
      ar: "تواصل معنا عبر البريد أو واتساب مع رقم طلبك. سنرسل لك بطاقة إرجاع مدفوعة مسبقاً خلال 24 ساعة. ضع المنتجات بأمان في علبتها الأصلية.",
      fr: "Contactez-nous par e-mail ou WhatsApp avec votre numéro de commande. Nous vous envoyons une étiquette de retour prépayée sous 24 h. Emballez les articles dans leur boîte d'origine.",
    },
  },
  {
    title: { en: "Refunds", ar: "استرداد المال", fr: "Remboursements" },
    body: {
      en: "Once we receive and inspect your return, we refund the full amount to your original payment method within 5 business days. For cash-on-delivery orders we refund by bank transfer or store credit, as you prefer.",
      ar: "بعد استلام المنتج وفحصه، نعيد المبلغ كاملاً إلى وسيلة الدفع الأصلية خلال 5 أيام عمل. لطلبات الدفع عند الاستلام نعيد المبلغ عبر تحويل بنكي أو رصيد متجر، حسب اختيارك.",
      fr: "Dès réception et contrôle de votre retour, nous remboursons l'intégralité sur votre moyen de paiement d'origine sous 5 jours ouvrés. Pour les commandes payées à la livraison, remboursement par virement ou avoir, à votre convenance.",
    },
  },
  {
    title: { en: "Damaged or wrong items", ar: "المنتجات التالفة أو الخاطئة", fr: "Articles endommagés ou erronés" },
    body: {
      en: "If your parcel arrives damaged or contains the wrong item, send us a photo within 48 hours. We ship a replacement immediately, at no cost to you.",
      ar: "إذا وصلت الشحنة تالفة أو تحتوي على منتج خاطئ، أرسل لنا صورة خلال 48 ساعة. نشحن بديلاً فوراً دون أي تكلفة عليك.",
      fr: "Si votre colis arrive endommagé ou avec un article erroné, envoyez-nous une photo sous 48 h. Nous expédions un remplacement immédiatement, sans frais.",
    },
  },
  {
    title: { en: "Non-returnable items", ar: "منتجات غير قابلة للإرجاع", fr: "Articles non retournables" },
    body: {
      en: "Opened perfume bottles, partially burned candles and gift cards cannot be returned, unless the product is faulty.",
      ar: "لا يمكن إرجاع زجاجات العطر المفتوحة والشموع المستعملة جزئياً وبطاقات الهدايا، إلا إذا كان المنتج معيباً.",
      fr: "Les flacons ouverts, les bougies partiellement consumées et les cartes cadeaux ne sont pas repris, sauf défaut du produit.",
    },
  },
];
