// Sample BrewBin stock used while the PHP backend is not connected (MOCK = true).
// Member 2 can reuse these rows for the SQL sample data.

const row = (item_id, item_name, category, quantity, unit, unit_price, date_received, file) => ({
  item_id,
  item_name,
  category,
  quantity,
  unit,
  unit_price,
  date_received,
  image_path: `uploads/${file}`,
  image_url: `images/items/${file}`,
});

export const SAMPLE_ITEMS = [
  row(1, 'Jasmine Green Tea', 'Tea', 24, 'kg', 45.0, '2026-11-20', 'jasmine-tea.svg'),
  row(2, 'Earl Grey Tea Bags (100 pcs)', 'Tea', 8, 'box', 32.5, '2026-12-01', 'earl-grey.svg'),
  row(3, 'Ceremonial Matcha Powder', 'Tea', 6, 'kg', 260.0, '2026-12-05', 'matcha.svg'),
  row(4, 'Thai Tea Mix', 'Tea', 18, 'kg', 38.0, '2026-11-28', 'thai-tea.svg'),
  row(5, 'Oolong Tea Leaves', 'Tea', 11, 'kg', 70.0, '2026-12-09', 'oolong.svg'),
  row(6, 'Arabica Coffee Beans', 'Coffee', 30, 'kg', 85.0, '2026-12-03', 'arabica-beans.svg'),
  row(7, 'Robusta Ground Coffee', 'Coffee', 0, 'kg', 52.0, '2026-11-15', 'robusta-ground.svg'),
  row(8, 'Instant Coffee Granules', 'Coffee', 14, 'pack', 27.9, '2026-12-08', 'instant-coffee.svg'),
  row(9, 'Caramel Syrup 750ml', 'Syrups & Mixes', 20, 'bottle', 29.0, '2026-12-02', 'caramel-syrup.svg'),
  row(10, 'Brown Sugar Syrup 1L', 'Syrups & Mixes', 4, 'bottle', 24.5, '2026-12-10', 'brown-sugar-syrup.svg'),
  row(11, 'Hazelnut Syrup 750ml', 'Syrups & Mixes', 12, 'bottle', 31.0, '2026-11-25', 'hazelnut-syrup.svg'),
  row(12, 'Tapioca Pearls', 'Syrups & Mixes', 3, 'kg', 18.0, '2026-12-01', 'tapioca-pearls.svg'),
  row(13, 'Paper Cups 12oz (1000 pcs)', 'Cups & Packaging', 40, 'box', 120.0, '2026-11-18', 'paper-cups.svg'),
  row(14, 'Boba Straws (500 pcs)', 'Cups & Packaging', 9, 'pack', 22.0, '2026-12-04', 'boba-straws.svg'),
  row(15, 'Cup Sealing Film Roll', 'Cups & Packaging', 15, 'pcs', 65.0, '2026-12-06', 'sealing-film.svg'),
];

export const PLACEHOLDER_IMAGE = 'images/items/placeholder.svg';
