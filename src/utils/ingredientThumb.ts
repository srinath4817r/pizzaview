/**
 * Maps any ingredient label to a real photographic miniature particle thumbnail
 * so zero plain red/colored dots appear next to ingredient labels.
 */
export function getIngredientThumb(ingredient: string): string {
  const s = ingredient.toLowerCase();

  if (s.includes('pepperoni') || s.includes('salami') || s.includes('bacon') || s.includes('ham') || s.includes('sausage') || s.includes('meatball')) {
    return '/toppings/thumb-pepperoni.webp';
  }
  if (s.includes('mushroom') || s.includes('porcini') || s.includes('cremini') || s.includes('truffle')) {
    return '/toppings/thumb-mushroom.webp';
  }
  if (s.includes('basil') || s.includes('pesto') || s.includes('thyme') || s.includes('oregano') || s.includes('spinach') || s.includes('parsley') || s.includes('cilantro') || s.includes('coriander') || s.includes('mint') || s.includes('herb')) {
    return '/toppings/thumb-basil.webp';
  }
  if (s.includes('mozzarella') || s.includes('fior') || s.includes('burrata') || s.includes('ricotta') || s.includes('feta') || s.includes('cheese') || s.includes('parmesan') || s.includes('parmigiano') || s.includes('gorgonzola') || s.includes('fontina') || s.includes('provolone') || s.includes('cheddar') || s.includes('cream') || s.includes('mornay')) {
    return '/toppings/thumb-mozzarella.webp';
  }
  if (s.includes('paneer') || s.includes('chicken') || s.includes('prawn') || s.includes('tandoori') || s.includes('bbq')) {
    return '/toppings/thumb-paneer.webp';
  }
  if (s.includes('jalapeno') || s.includes('chili') || s.includes('capsicum') || s.includes('peri')) {
    return '/toppings/thumb-jalapeno.webp';
  }
  if (s.includes('olive')) {
    return '/toppings/thumb-olives.webp';
  }
  if (s.includes('tomato') || s.includes('marinara') || s.includes('san marzano') || s.includes('salsa') || s.includes('arrabbiata') || s.includes('plum')) {
    return '/toppings/thumb-tomatoes.webp';
  }
  if (s.includes('corn') || s.includes('pineapple') || s.includes('potato') || s.includes('fries') || s.includes('wedges') || s.includes('garlic') || s.includes('butter') || s.includes('crust') || s.includes('dough') || s.includes('loaf') || s.includes('bread') || s.includes('pasta') || s.includes('penne') || s.includes('fusilli')) {
    return '/toppings/thumb-corn.webp';
  }
  if (s.includes('honey') || s.includes('caramel') || s.includes('biscoff') || s.includes('peach') || s.includes('orange') || s.includes('lemon') || s.includes('lime') || s.includes('mango')) {
    return '/toppings/thumb-hot-honey.webp';
  }
  if (s.includes('chocolate') || s.includes('nutella') || s.includes('cocoa') || s.includes('coffee') || s.includes('espresso')) {
    return '/food/dessert-lava-cake.webp';
  }
  if (s.includes('strawberry') || s.includes('berry')) {
    return '/food/drink-strawberry-shake.webp';
  }
  return '/toppings/thumb-mozzarella.webp';
}
