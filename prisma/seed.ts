import { PrismaClient, RatingLevel } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dermalyze.com' },
    update: {},
    create: {
      email: 'admin@dermalyze.com',
      name: 'Admin',
      hashPassword: adminPassword,
      role: 'ADMIN',
      isEmailVerified: true,
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // Common cosmetic ingredients
  const ingredients = [
    {
      name: 'Water',
      ratingLevel: RatingLevel.BENEFICIAL,
      descriptionEn: 'The most common cosmetic ingredient. Acts as a solvent and base for formulations.',
      descriptionEs: 'El ingrediente cosmético más común. Actúa como solvente y base para formulaciones.',
      descriptionRu: 'Самый распространённый косметический ингредиент. Действует как растворитель и основа для составов.',
      concerns: [],
      category: 'Solvent',
    },
    {
      name: 'Glycerin',
      ratingLevel: RatingLevel.BENEFICIAL,
      descriptionEn: 'A powerful humectant that draws moisture to the skin, keeping it hydrated and plump.',
      descriptionEs: 'Un potente humectante que atrae la humedad a la piel, manteniéndola hidratada y tersa.',
      descriptionRu: 'Мощный увлажнитель, который притягивает влагу к коже, сохраняя её увлажнённой и упругой.',
      concerns: [],
      category: 'Humectant',
    },
    {
      name: 'Hyaluronic Acid',
      ratingLevel: RatingLevel.BENEFICIAL,
      descriptionEn: 'A naturally occurring molecule that holds up to 1000x its weight in water. Excellent for hydration.',
      descriptionEs: 'Una molécula natural que retiene hasta 1000 veces su peso en agua. Excelente para la hidratación.',
      descriptionRu: 'Естественная молекула, удерживающая до 1000 раз больше своего веса в воде. Отлично увлажняет.',
      concerns: [],
      category: 'Humectant',
    },
    {
      name: 'Niacinamide',
      ratingLevel: RatingLevel.BENEFICIAL,
      descriptionEn: 'Vitamin B3 derivative. Brightens skin, minimizes pores, and strengthens the skin barrier.',
      descriptionEs: 'Derivado de la vitamina B3. Ilumina la piel, minimiza los poros y fortalece la barrera cutánea.',
      descriptionRu: 'Производное витамина B3. Осветляет кожу, сужает поры и укрепляет кожный барьер.',
      concerns: [],
      category: 'Vitamin',
    },
    {
      name: 'Retinol',
      ratingLevel: RatingLevel.GOOD,
      descriptionEn: 'Vitamin A derivative. Promotes cell turnover, reduces wrinkles and fine lines. Can cause irritation initially.',
      descriptionEs: 'Derivado de la vitamina A. Promueve la renovación celular, reduce arrugas y líneas finas. Puede causar irritación inicialmente.',
      descriptionRu: 'Производное витамина А. Стимулирует обновление клеток, уменьшает морщины. Может вызвать раздражение.',
      concerns: ['May cause irritation for sensitive skin', 'Not recommended during pregnancy'],
      category: 'Anti-aging',
    },
    {
      name: 'Salicylic Acid',
      ratingLevel: RatingLevel.GOOD,
      descriptionEn: 'Beta hydroxy acid (BHA) that exfoliates inside pores. Great for acne-prone skin.',
      descriptionEs: 'Ácido beta hidroxi (BHA) que exfolia dentro de los poros. Ideal para pieles propensas al acné.',
      descriptionRu: 'Бета-гидроксикислота (BHA), отшелушивающая поры изнутри. Отлично подходит для кожи, склонной к акне.',
      concerns: ['Can be drying if overused', 'Not recommended during pregnancy'],
      category: 'Exfoliant',
    },
    {
      name: 'Dimethicone',
      ratingLevel: RatingLevel.NEUTRAL,
      descriptionEn: 'A silicone-based polymer that smooths skin and locks in moisture. Non-toxic but can feel heavy.',
      descriptionEs: 'Un polímero a base de silicona que suaviza la piel y retiene la humedad. No tóxico pero puede sentirse pesado.',
      descriptionRu: 'Полимер на основе силикона, разглаживающий кожу и удерживающий влагу. Нетоксичен, но может ощущаться тяжёлым.',
      concerns: ['May clog pores in some individuals', 'Not biodegradable'],
      category: 'Emollient',
    },
    {
      name: 'Phenoxyethanol',
      ratingLevel: RatingLevel.NEUTRAL,
      descriptionEn: 'A widely used preservative considered safe at concentrations up to 1%. Prevents bacterial growth.',
      descriptionEs: 'Un conservante ampliamente utilizado, considerado seguro en concentraciones de hasta el 1%. Previene el crecimiento bacteriano.',
      descriptionRu: 'Широко используемый консервант, считающийся безопасным в концентрациях до 1%. Предотвращает рост бактерий.',
      concerns: ['May cause irritation in very sensitive individuals'],
      category: 'Preservative',
    },
    {
      name: 'Fragrance',
      ratingLevel: RatingLevel.CAUTION,
      descriptionEn: 'Undisclosed mix of chemicals used for scent. One of the top causes of contact dermatitis and allergic reactions.',
      descriptionEs: 'Mezcla no revelada de químicos para aroma. Una de las principales causas de dermatitis de contacto y reacciones alérgicas.',
      descriptionRu: 'Нераскрытая смесь химикатов для аромата. Одна из главных причин контактного дерматита и аллергических реакций.',
      concerns: ['Common allergen', 'Undisclosed composition', 'Can cause headaches'],
      category: 'Fragrance',
    },
    {
      name: 'Sodium Lauryl Sulfate',
      ratingLevel: RatingLevel.HARMFUL,
      descriptionEn: 'A harsh surfactant/foaming agent that strips natural oils from skin. Known irritant, especially for sensitive skin.',
      descriptionEs: 'Un surfactante/agente espumante agresivo que elimina los aceites naturales de la piel. Irritante conocido, especialmente para pieles sensibles.',
      descriptionRu: 'Агрессивный сурфактант/пенообразователь, удаляющий натуральные масла с кожи. Известный раздражитель.',
      concerns: ['Skin irritant', 'Strips natural oils', 'May cause dryness'],
      category: 'Surfactant',
    },
    {
      name: 'Parabens',
      ratingLevel: RatingLevel.HARMFUL,
      descriptionEn: 'A group of preservatives (methylparaben, propylparaben, etc.) linked to hormone disruption. Banned in some countries.',
      descriptionEs: 'Un grupo de conservantes vinculados a la alteración hormonal. Prohibidos en algunos países.',
      descriptionRu: 'Группа консервантов, связанных с гормональными нарушениями. Запрещены в некоторых странах.',
      concerns: ['Endocrine disruptor', 'Potential carcinogen', 'Banned in EU cosmetics'],
      category: 'Preservative',
    },
    {
      name: 'Formaldehyde',
      ratingLevel: RatingLevel.DANGEROUS,
      descriptionEn: 'A known carcinogen used as a preservative. Causes skin irritation, respiratory issues, and is linked to cancer.',
      descriptionEs: 'Un carcinógeno conocido usado como conservante. Causa irritación de la piel, problemas respiratorios y está vinculado al cáncer.',
      descriptionRu: 'Известный канцероген, используемый как консервант. Вызывает раздражение кожи, проблемы с дыханием и связан с раком.',
      concerns: ['Known carcinogen', 'Banned in many countries', 'Respiratory irritant', 'Skin sensitizer'],
      category: 'Preservative',
    },
  ];

  for (const ingredient of ingredients) {
    await prisma.ingredient.upsert({
      where: { name: ingredient.name },
      update: ingredient,
      create: ingredient,
    });
  }
  console.log(`Seeded ${ingredients.length} ingredients`);

  // Sample products
  const moisturizer = await prisma.product.upsert({
    where: { barcode: '1234567890123' },
    update: {},
    create: {
      name: 'Gentle Hydrating Moisturizer',
      brand: 'CleanSkin',
      barcode: '1234567890123',
      category: 'Moisturizer',
      isVerified: true,
    },
  });

  const cleanser = await prisma.product.upsert({
    where: { barcode: '9876543210987' },
    update: {},
    create: {
      name: 'Daily Foam Cleanser',
      brand: 'FreshFace',
      barcode: '9876543210987',
      category: 'Cleanser',
      isVerified: true,
    },
  });

  // Link ingredients to products
  const waterIngredient = await prisma.ingredient.findUnique({ where: { name: 'Water' } });
  const glycerinIngredient = await prisma.ingredient.findUnique({ where: { name: 'Glycerin' } });
  const hyaluronicIngredient = await prisma.ingredient.findUnique({ where: { name: 'Hyaluronic Acid' } });
  const slsIngredient = await prisma.ingredient.findUnique({ where: { name: 'Sodium Lauryl Sulfate' } });

  if (waterIngredient && glycerinIngredient && hyaluronicIngredient) {
    const moisturizerIngredients = [
      { productId: moisturizer.id, ingredientId: waterIngredient.id, orderIndex: 0 },
      { productId: moisturizer.id, ingredientId: glycerinIngredient.id, orderIndex: 1 },
      { productId: moisturizer.id, ingredientId: hyaluronicIngredient.id, orderIndex: 2 },
    ];
    for (const pi of moisturizerIngredients) {
      await prisma.productIngredient.upsert({
        where: { productId_ingredientId: { productId: pi.productId, ingredientId: pi.ingredientId } },
        update: {},
        create: pi,
      });
    }
  }

  if (waterIngredient && slsIngredient) {
    const cleanserIngredients = [
      { productId: cleanser.id, ingredientId: waterIngredient.id, orderIndex: 0 },
      { productId: cleanser.id, ingredientId: slsIngredient.id, orderIndex: 1 },
    ];
    for (const pi of cleanserIngredients) {
      await prisma.productIngredient.upsert({
        where: { productId_ingredientId: { productId: pi.productId, ingredientId: pi.ingredientId } },
        update: {},
        create: pi,
      });
    }
  }

  console.log('Seeded sample products with ingredients');
  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
