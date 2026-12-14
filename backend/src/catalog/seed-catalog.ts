import { sql } from "drizzle-orm";
import { catalogCategories, catalogProducts, catalogSubcategories } from "./catalog.schema";
import type { AppDatabase } from "../db/database";

const categories: (typeof catalogCategories.$inferInsert)[] = [
  { slug: "single-spices", name: "ادویه‌های تک‌ماده‌ای", tone: "#9c4a2e", symbol: "✺", sortOrder: 1 },
  { slug: "whole-spices", name: "ادویه‌های درسته و کامل", tone: "#755236", symbol: "✦", sortOrder: 2 },
  { slug: "blended-spices", name: "ادویه‌های ترکیبی", tone: "#bd873d", symbol: "✳", sortOrder: 3 },
  { slug: "dried-vegetables", name: "سبزیجات خشک", tone: "#63734b", symbol: "❋", sortOrder: 4 },
  { slug: "seeds-and-germs", name: "دانه‌ها و بذرها", tone: "#9a8050", symbol: "❧", sortOrder: 5 },
  { slug: "flours-and-grains", name: "آردها و فرآورده‌های غلات", tone: "#a77742", symbol: "◒", sortOrder: 6 },
  { slug: "dried-flowers-and-herbs", name: "گل‌ها و گیاهان خشک", tone: "#92745e", symbol: "✿", sortOrder: 7 },
];

const subcategories: (typeof catalogSubcategories.$inferInsert)[] = [
  { slug: "single-powders", categorySlug: "single-spices", name: "ادویه‌های پودری", sortOrder: 1 },
  { slug: "flavor-powders", categorySlug: "single-spices", name: "پودرهای طعم‌دهنده", sortOrder: 2 },
  { slug: "pepper-varieties", categorySlug: "single-spices", name: "فلفل و انواع آن", sortOrder: 3 },
  { slug: "spice-seeds", categorySlug: "whole-spices", name: "دانه‌های ادویه", sortOrder: 1 },
  { slug: "wooden-spices", categorySlug: "whole-spices", name: "ادویه‌های چوبی", sortOrder: 2 },
  { slug: "aromatic-whole-spices", categorySlug: "whole-spices", name: "ادویه‌های معطر", sortOrder: 3 },
  { slug: "general-spices", categorySlug: "blended-spices", name: "ادویه‌های عمومی", sortOrder: 1 },
  { slug: "iranian-spices", categorySlug: "blended-spices", name: "ادویه غذاهای ایرانی", sortOrder: 2 },
  { slug: "meat-and-poultry-spices", categorySlug: "blended-spices", name: "ادویه مرغ و گوشت", sortOrder: 3 },
  { slug: "grill-spices", categorySlug: "blended-spices", name: "ادویه کباب و گریل", sortOrder: 4 },
  { slug: "seasonings", categorySlug: "blended-spices", name: "چاشنی و مزه", sortOrder: 5 },
  { slug: "aromatic-herbs", categorySlug: "dried-vegetables", name: "سبزی‌های معطر", sortOrder: 1 },
  { slug: "stew-herbs", categorySlug: "dried-vegetables", name: "سبزی‌های خورشتی", sortOrder: 2 },
  { slug: "dried-vegetable-products", categorySlug: "dried-vegetables", name: "سبزیجات و صیفی‌جات خشک", sortOrder: 3 },
  { slug: "dried-alliums", categorySlug: "dried-vegetables", name: "پیازها و سیرهای خشک", sortOrder: 4 },
  { slug: "edible-seeds", categorySlug: "seeds-and-germs", name: "دانه‌های خوراکی", sortOrder: 1 },
  { slug: "botanical-seeds", categorySlug: "seeds-and-germs", name: "بذرهای گیاهی", sortOrder: 2 },
  { slug: "flours", categorySlug: "flours-and-grains", name: "انواع آرد", sortOrder: 1 },
  { slug: "savigh", categorySlug: "flours-and-grains", name: "سویق", sortOrder: 2 },
  { slug: "food-powders", categorySlug: "flours-and-grains", name: "پودرهای خوراکی", sortOrder: 3 },
  { slug: "dried-petals", categorySlug: "dried-flowers-and-herbs", name: "گلبرگ‌های خشک", sortOrder: 1 },
  { slug: "dried-buds", categorySlug: "dried-flowers-and-herbs", name: "غنچه‌های خشک", sortOrder: 2 },
  { slug: "aromatic-plants", categorySlug: "dried-flowers-and-herbs", name: "گیاهان معطر", sortOrder: 3 },
];

const products: (typeof catalogProducts.$inferInsert)[] = [
  { slug: "red-pepper", name: "فلفل قرمز", subcategorySlug: "single-powders", sortOrder: 1 },
  { slug: "turmeric", name: "زردچوبه", subcategorySlug: "single-powders", sortOrder: 2 },
  { slug: "black-pepper-powder", name: "فلفل سیاه", subcategorySlug: "single-powders", sortOrder: 3 },
  { slug: "ground-coriander", name: "تخم گشنیز آسیاب‌شده", subcategorySlug: "single-powders", sortOrder: 4 },
  { slug: "paprika", name: "پاپریکا", subcategorySlug: "single-powders", sortOrder: 5 },
  { slug: "smoked-paprika", name: "پاپریکا دودی", subcategorySlug: "single-powders", sortOrder: 6 },
  { slug: "pul-biber", name: "پولبیبر", subcategorySlug: "pepper-varieties", sortOrder: 1 },
  { slug: "golpar", name: "گلپر", subcategorySlug: "single-powders", sortOrder: 7 },
  { slug: "cinnamon-powder", name: "پودر دارچین", subcategorySlug: "single-powders", sortOrder: 8 },
  { slug: "garlic-powder", name: "پودر سیر", subcategorySlug: "single-powders", sortOrder: 9 },
  { slug: "onion-powder", name: "پودر پیاز", subcategorySlug: "single-powders", sortOrder: 10 },
  { slug: "tomato-powder", name: "پودر گوجه", subcategorySlug: "single-powders", sortOrder: 11 },
  { slug: "sumac", name: "سماق", subcategorySlug: "single-powders", sortOrder: 12 },
  { slug: "ground-nutmeg", name: "جوز هندی آسیاب‌شده", subcategorySlug: "single-powders", sortOrder: 13 },
  { slug: "cheese-powder", name: "پودر پنیر", subcategorySlug: "flavor-powders", sortOrder: 1 },
  { slug: "butter-powder", name: "پودر کره", subcategorySlug: "flavor-powders", sortOrder: 2 },
  { slug: "peppercorns", name: "دانه فلفل", subcategorySlug: "spice-seeds", sortOrder: 1 },
  { slug: "coriander-seeds", name: "تخم گشنیز", subcategorySlug: "spice-seeds", sortOrder: 2 },
  { slug: "cigarette-cinnamon-sticks", name: "چوب دارچین سیگاری", subcategorySlug: "wooden-spices", sortOrder: 1 },
  { slug: "regular-cinnamon-sticks", name: "چوب دارچین معمولی", subcategorySlug: "wooden-spices", sortOrder: 2 },
  { slug: "cardamom", name: "هل", subcategorySlug: "aromatic-whole-spices", sortOrder: 1 },
  { slug: "cloves", name: "میخک", subcategorySlug: "aromatic-whole-spices", sortOrder: 2 },
  { slug: "whole-nutmeg", name: "جوز هندی", subcategorySlug: "aromatic-whole-spices", sortOrder: 3 },
  { slug: "curry-spice", name: "ادویه کاری", subcategorySlug: "general-spices", sortOrder: 1 },
  { slug: "chicken-kebab-spice", name: "ادویه جوجه کباب", subcategorySlug: "grill-spices", sortOrder: 1 },
  { slug: "ghormeh-sabzi-spice", name: "ادویه قرمه سبزی", subcategorySlug: "iranian-spices", sortOrder: 1 },
  { slug: "gheimeh-spice", name: "ادویه قیمه", subcategorySlug: "iranian-spices", sortOrder: 2 },
  { slug: "chicken-spice", name: "ادویه مرغ", subcategorySlug: "meat-and-poultry-spices", sortOrder: 1 },
  { slug: "mast-o-khiar-seasoning", name: "ادویه ماست و خیار", subcategorySlug: "seasonings", sortOrder: 1 },
  { slug: "onion-parsley-spice", name: "ادویه پیاز و جعفری", subcategorySlug: "seasonings", sortOrder: 2 },
  { slug: "garlic-butter-spice", name: "ادویه سیر و کره", subcategorySlug: "seasonings", sortOrder: 3 },
  { slug: "puffy-dried-dill", name: "شوید خشک پفکی", subcategorySlug: "aromatic-herbs", sortOrder: 1 },
  { slug: "puffy-dried-mint", name: "نعنا خشک پفکی", subcategorySlug: "aromatic-herbs", sortOrder: 2 },
  { slug: "dried-fenugreek", name: "شنبلیله خشک", subcategorySlug: "aromatic-herbs", sortOrder: 3 },
  { slug: "dried-parsley", name: "جعفری خشک", subcategorySlug: "aromatic-herbs", sortOrder: 4 },
  { slug: "dried-savory", name: "مرزه خشک", subcategorySlug: "aromatic-herbs", sortOrder: 5 },
  { slug: "dried-shallot", name: "موسیر خشک", subcategorySlug: "dried-alliums", sortOrder: 1 },
  { slug: "chia-seeds", name: "دانه چیا", subcategorySlug: "edible-seeds", sortOrder: 1 },
  { slug: "oregano-seeds", name: "دانه اورگانو", subcategorySlug: "botanical-seeds", isPublished: false, sortOrder: 1 },
  { slug: "chickpea-flour", name: "آرد نخودچی", subcategorySlug: "flours", sortOrder: 1 },
  { slug: "savigh-product", name: "سویق", subcategorySlug: "savigh", sortOrder: 1 },
  { slug: "flower-bud", name: "غنچه گل", subcategorySlug: "dried-buds", sortOrder: 1 },
  { slug: "dried-rose-petals", name: "گلبرگ گل محمدی", subcategorySlug: "dried-petals", sortOrder: 1 },
];

export async function seedCatalog(db: AppDatabase) {
  await db.insert(catalogCategories).values(categories).onConflictDoNothing();
  await db.insert(catalogSubcategories).values(subcategories).onConflictDoNothing();
  await db.insert(catalogProducts).values(products).onConflictDoUpdate({
    target: catalogProducts.slug,
    set: {
      subcategorySlug: sql`excluded.subcategory_slug`,
      sortOrder: sql`excluded.sort_order`,
    },
  });
}
