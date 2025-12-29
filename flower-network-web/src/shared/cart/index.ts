const CART_KEY = "flower-network-cart";

// Additional flowers added to a bouquet
export interface BouquetModification {
  flowerId: string;
  quantity: number;
}

// Bouquet item in cart (can have modifications)
export interface BouquetCartItem {
  type: "bouquet";
  bouquetId: string;
  quantity: number;
  modifications?: BouquetModification[];
}

// Individual flower item in cart
export interface FlowerCartItem {
  type: "flower";
  flowerId: string;
  quantity: number;
}

export type CartItem = BouquetCartItem | FlowerCartItem;

// Legacy cart item for backward compatibility
export interface LegacyCartItem {
  bouquetId: string;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
}

// Helper to generate unique key for cart items
function getBouquetKey(
  bouquetId: string,
  modifications?: BouquetModification[]
): string {
  if (!modifications || modifications.length === 0) {
    return `bouquet:${bouquetId}`;
  }
  const modKey = modifications
    .slice()
    .sort((a, b) => a.flowerId.localeCompare(b.flowerId))
    .map((m) => `${m.flowerId}:${m.quantity}`)
    .join(",");
  return `bouquet:${bouquetId}:${modKey}`;
}

function getFlowerKey(flowerId: string): string {
  return `flower:${flowerId}`;
}

function getCartItemKey(item: CartItem): string {
  if (item.type === "flower") {
    return getFlowerKey(item.flowerId);
  }
  return getBouquetKey(item.bouquetId, item.modifications);
}

export function getCart(): Cart {
  if (typeof window === "undefined") {
    return { items: [] };
  }

  try {
    const cartStr = localStorage.getItem(CART_KEY);
    if (!cartStr) {
      return { items: [] };
    }
    const parsed = JSON.parse(cartStr);

    // Migrate legacy cart format
    if (parsed.items && parsed.items.length > 0 && !parsed.items[0].type) {
      const migratedItems: CartItem[] = parsed.items.map(
        (item: LegacyCartItem) => ({
          type: "bouquet" as const,
          bouquetId: item.bouquetId,
          quantity: item.quantity,
        })
      );
      return { items: migratedItems };
    }

    return parsed;
  } catch (error) {
    console.error("Failed to parse cart:", error);
    return { items: [] };
  }
}

export function saveCart(cart: Cart): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    // Dispatch custom event for cart updates
    window.dispatchEvent(new CustomEvent("cartUpdated"));
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
}

// Add bouquet to cart (with optional modifications)
export function addToCart(
  bouquetId: string,
  quantity: number,
  modifications?: BouquetModification[]
): void {
  const cart = getCart();
  const key = getBouquetKey(bouquetId, modifications);

  const existingItem = cart.items.find(
    (item) => item.type === "bouquet" && getCartItemKey(item) === key
  ) as BouquetCartItem | undefined;

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    const newItem: BouquetCartItem = {
      type: "bouquet",
      bouquetId,
      quantity,
    };
    if (modifications && modifications.length > 0) {
      newItem.modifications = modifications;
    }
    cart.items.push(newItem);
  }

  saveCart(cart);
}

// Add individual flower to cart
export function addFlowerToCart(flowerId: string, quantity: number): void {
  const cart = getCart();
  const existingItem = cart.items.find(
    (item) => item.type === "flower" && item.flowerId === flowerId
  ) as FlowerCartItem | undefined;

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({ type: "flower", flowerId, quantity });
  }

  saveCart(cart);
}

// Update quantity for any cart item
export function updateCartItemQuantity(
  itemKey: string,
  quantity: number
): void {
  const cart = getCart();
  const itemIndex = cart.items.findIndex(
    (item) => getCartItemKey(item) === itemKey
  );

  if (itemIndex !== -1) {
    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }
    saveCart(cart);
  }
}

// Legacy function for backward compatibility
export function removeFromCart(bouquetId: string): void {
  const cart = getCart();
  cart.items = cart.items.filter((item) => {
    if (item.type === "bouquet") {
      return (
        item.bouquetId !== bouquetId ||
        (item.modifications && item.modifications.length > 0)
      );
    }
    return true;
  });
  saveCart(cart);
}

// Remove item by key
export function removeCartItem(itemKey: string): void {
  const cart = getCart();
  cart.items = cart.items.filter((item) => getCartItemKey(item) !== itemKey);
  saveCart(cart);
}

export function clearCart(): void {
  saveCart({ items: [] });
}

export function getCartItemsCount(): number {
  const cart = getCart();
  return cart.items.reduce((total, item) => total + item.quantity, 0);
}

// Export key helper for use in other components
export { getCartItemKey };
