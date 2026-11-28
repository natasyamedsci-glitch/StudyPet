/**
 * STUDYPET — Shop & Inventory System
 * Comprehensive two-view system (Shop & My Inventory) per Guide Addendum Sections 20 & 28.
 * Supports Wearables, Furniture, Room Themes, and Consumables with real visual effects and balanced pricing.
 */

const SHOP_CATALOG = [
  // --- FOOD & CONSUMABLES ---
  {
    id: 'berry_tart',
    category: 'food',
    name: 'Berry Tart',
    price: 20,
    rarity: 'common',
    icon: '🥧',
    desc: 'A warm berry pastry baked with cinnamon. Restores 30 Fullness & 15 Energy.',
    hungerRestore: 30,
    energyRestore: 15,
    joyRestore: 8
  },
  {
    id: 'matcha_biscuit',
    category: 'food',
    name: 'Matcha Biscuit',
    price: 25,
    rarity: 'common',
    icon: '🍵',
    desc: 'A rich green tea cookie favored by studious scholars. Restores 25 Fullness & 20 Energy.',
    hungerRestore: 25,
    energyRestore: 20,
    joyRestore: 8
  },
  {
    id: 'moon_berries',
    category: 'food',
    name: 'Moon Berries',
    price: 60,
    rarity: 'rare',
    icon: '🫐',
    desc: 'Glowing nightshade berries that taste like cool starlight. Restores 40 Fullness, 25 Energy & +15 Happiness.',
    hungerRestore: 40,
    energyRestore: 25,
    joyRestore: 15
  },
  {
    id: 'golden_apple',
    category: 'food',
    name: 'Golden Honey Apple',
    price: 120,
    rarity: 'epic',
    icon: '🍏',
    desc: 'A crisp orchard apple drizzled in enchanted honey. Fully replenishes Hunger & Energy with +30 Joy!',
    hungerRestore: 100,
    energyRestore: 100,
    joyRestore: 30
  },

  // --- WEARABLES (HATS & CLOTHING) ---
  // Common band: 100–180 coins
  {
    id: 'scholar_cap',
    category: 'wearable',
    slot: 'head',
    name: 'Scholar Cap',
    price: 140,
    rarity: 'common',
    icon: '🎓',
    desc: 'The traditional ceremonial graduation mortarboard with a golden tassel.'
  },
  {
    id: 'cozy_beanie',
    category: 'wearable',
    slot: 'head',
    name: 'Cozy Beanie',
    price: 130,
    rarity: 'common',
    icon: '🧶',
    desc: 'A soft ribbed knit beanie for chilly autumn study sessions.'
  },
  {
    id: 'knit_scarf',
    category: 'wearable',
    slot: 'neck',
    name: 'Warm Knitted Scarf',
    price: 120,
    rarity: 'common',
    icon: '🧣',
    desc: 'A cozy hand-woven woolen scarf in soothing terracotta hues.'
  },

  // Rare band: 500–850 coins
  {
    id: 'wizard_hat',
    category: 'wearable',
    slot: 'head',
    name: 'Tiny Wizard Hat',
    price: 620,
    rarity: 'rare',
    icon: '🧙',
    desc: 'A starry pointed wizard cap imbued with whimsical spells of concentration.'
  },
  {
    id: 'flower_wreath',
    category: 'wearable',
    slot: 'head',
    name: 'Floral Wreath',
    price: 560,
    rarity: 'rare',
    icon: '🌸',
    desc: 'A circlet of blooming spring wildflowers and four-leaf clover.'
  },

  // Epic band: 1,100–1,700 coins
  {
    id: 'student_cape',
    category: 'wearable',
    slot: 'body',
    name: 'Academy Cape',
    price: 1350,
    rarity: 'epic',
    icon: '🧥',
    desc: 'A noble velvet cape tailored for honor roll scholars.'
  },

  // --- ROOM FURNITURE ---
  // Common band: 180–350 coins
  {
    id: 'bookshelf',
    category: 'furniture',
    name: 'Oak Bookshelf',
    price: 260,
    rarity: 'common',
    icon: '📚',
    desc: 'A sturdy hand-crafted oak shelf filled with classical volumes and scrolls. Placed visibly in your study room.'
  },
  {
    id: 'plant',
    category: 'furniture',
    name: 'Bonsai Tree',
    price: 210,
    rarity: 'common',
    icon: '🪴',
    desc: 'A serene potted bonsai that purifies the room\'s study aura. Placed on your desk.'
  },
  {
    id: 'rug',
    category: 'furniture',
    name: 'Pastel Handwoven Rug',
    price: 190,
    rarity: 'common',
    icon: '🧶',
    desc: 'A circular cozy woven floor rug providing warmth for your companion.'
  },

  // --- ROOM / ENVIRONMENT THEMES ---
  // Rarity-based: 2,500–5,000 coins
  {
    id: 'attic',
    category: 'background',
    name: 'Cozy Attic Study',
    price: 2500,
    rarity: 'rare',
    icon: '🏡',
    desc: 'Warm timber beams, sunlight streaming through an arched dormer window.'
  },
  {
    id: 'forest',
    category: 'background',
    name: 'Enchanted Forest Nook',
    price: 3200,
    rarity: 'epic',
    icon: '🌲',
    desc: 'Study amidst mossy roots, floating glowing pollen, and gentle birdsong.'
  },
  {
    id: 'greenhouse',
    category: 'background',
    name: 'Sunlit Greenhouse',
    price: 2800,
    rarity: 'rare',
    icon: '🌿',
    desc: 'Surrounded by blossoming botanical wonders and gentle glass acoustics.'
  },
  {
    id: 'twilight',
    category: 'background',
    name: 'Twilight Library',
    price: 4200,
    rarity: 'legendary',
    icon: '🌌',
    desc: 'A quiet midnight observatory overlooking glittering constellations.'
  },

  // --- SPECIAL ITEMS ---
  {
    id: 'streak_freeze',
    category: 'special',
    name: 'Streak Freeze Charm',
    price: 450,
    rarity: 'rare',
    icon: '❄️',
    desc: 'Protects your streak if you miss a single day of studying.'
  }
];

class ShopManager {
  constructor() {
    this.store = window.dataStore;
    this.activeTab = 'shop'; // 'shop' | 'inventory'
    this.currentCategory = 'all'; // for Shop
    this.inventoryCategory = 'all'; // for My Inventory
  }

  get inventory() {
    return this.store.state.inventory || [];
  }

  isItemPurchased(itemId) {
    return this.inventory.some(i => i.id === itemId);
  }

  isItemEquipped(itemId) {
    const pet = this.store.state.pet;
    if (!pet) return false;
    if (pet.equipped) {
      if (pet.equipped.head === itemId || pet.equipped.neck === itemId || pet.equipped.body === itemId || pet.equipped.back === itemId || pet.equipped.special === itemId) {
        return true;
      }
    }
    return pet.equippedHat === itemId || pet.equippedScarf === itemId || pet.roomBg === itemId || (pet.roomDecor && pet.roomDecor.includes(itemId));
  }

  switchTab(tab) {
    this.activeTab = tab;
    if (window.soundEngine) window.soundEngine.playClick();
    if (window.app) window.app.renderCurrentView();
  }

  buyItem(itemId) {
    const item = SHOP_CATALOG.find(i => i.id === itemId);
    if (!item) return;

    if (this.isItemPurchased(itemId) && item.category !== 'food') {
      if (window.app) window.app.showToast('Already Owned', `You already own ${item.name}! Check My Inventory.`, 'default');
      return;
    }

    const currentCoins = this.store.state.user.coins || 0;
    if (currentCoins < item.price) {
      if (window.soundEngine) window.soundEngine.playClick();
      if (window.app) window.app.showToast('Insufficient Coins', `You need ${item.price} Study Coins. Keep studying to earn more! 🪙`, 'default');
      return;
    }

    // Deduct coins & record transaction
    this.store.spendCoins(item.price, `Purchased: ${item.name}`);

    // Add to inventory
    const existing = this.inventory.find(i => i.id === itemId);
    if (existing && item.category === 'food') {
      existing.count = (existing.count || 1) + 1;
    } else {
      this.store.state.inventory.push({
        id: item.id,
        category: item.category,
        slot: item.slot || null,
        name: item.name,
        count: 1
      });
    }

    this.store.saveState();
    if (window.soundEngine) window.soundEngine.playCoin();
    if (window.app) {
      window.app.showToast('Purchase Successful! ✨', `Added "${item.name}" to your inventory.`, 'coin');
      window.app.renderAll();
    }
  }

  toggleEquip(itemId) {
    const item = SHOP_CATALOG.find(i => i.id === itemId);
    if (!item) return;

    const pet = this.store.state.pet;

    if (item.category === 'wearable') {
      const slot = item.slot || (itemId.includes('hat') || itemId.includes('cap') || itemId.includes('beanie') || itemId.includes('wreath') ? 'head' : 'neck');
      const isEquipped = (pet.equipped && pet.equipped[slot] === itemId);
      if (isEquipped) {
        window.petManager.unequipItem(slot);
      } else {
        window.petManager.equipItem(itemId, slot);
      }
      return;
    } else if (item.category === 'background') {
      pet.roomBg = itemId;
      this.store.saveState();
      if (window.soundEngine) window.soundEngine.playSparkle();
      if (window.app) {
        window.app.showToast('Room Theme Applied 🏡', `Applied "${item.name}" theme.`, 'achievement');
        window.app.renderAll();
      }
      return;
    } else if (item.category === 'furniture') {
      if (!pet.roomDecor) pet.roomDecor = [];
      if (pet.roomDecor.includes(itemId)) {
        pet.roomDecor = pet.roomDecor.filter(d => d !== itemId);
        if (window.app) window.app.showToast('Furniture Stored', `Removed "${item.name}" from your room.`, 'default');
      } else {
        pet.roomDecor.push(itemId);
        if (window.app) window.app.showToast('Furniture Placed ✨', `Placed "${item.name}" in your study room!`, 'achievement');
      }
      this.store.saveState();
      if (window.soundEngine) window.soundEngine.playSparkle();
      if (window.app) window.app.renderAll();
      return;
    } else if (item.category === 'food') {
      // Feed to pet!
      if (window.petManager) {
        window.petManager.feedPet(item);
        const invItem = this.inventory.find(i => i.id === itemId);
        if (invItem) {
          invItem.count = (invItem.count || 1) - 1;
          if (invItem.count <= 0) {
            this.store.state.inventory = this.inventory.filter(i => i.id !== itemId);
          }
        }
        this.store.saveState();
        if (window.app) {
          window.app.showToast('Treated Companion! 🍰', `Fed ${item.name} to ${pet.name}!`, 'coin');
          window.app.renderAll();
        }
      }
    }
  }

  // Render the entire Shop & Inventory View Container
  renderView() {
    return `
      <div>
        <!-- Top Navigation: Shop vs My Inventory per Section 20 -->
        <div style="display: flex; gap: 12px; margin-bottom: 20px; border-bottom: 2px solid var(--color-border-subtle); padding-bottom: 12px;">
          <button class="btn ${this.activeTab === 'shop' ? 'btn-primary' : 'btn-outline'} btn-lg" onclick="window.shopManager.switchTab('shop')">
            🏪 Shop & Catalog
          </button>
          <button class="btn ${this.activeTab === 'inventory' ? 'btn-primary' : 'btn-outline'} btn-lg" onclick="window.shopManager.switchTab('inventory')">
            🎒 My Inventory (${this.inventory.length})
          </button>
        </div>

        ${this.activeTab === 'shop' ? this.renderShopSection() : this.renderInventorySection()}
      </div>
    `;
  }

  renderShopSection() {
    return `
      <div>
        <!-- Category Filter Pills -->
        <div class="shop-tabs" style="margin-bottom: 18px;">
          <button class="shop-tab-btn ${this.currentCategory === 'all' ? 'active' : ''}" onclick="window.shopManager.currentCategory = 'all'; window.app.renderCurrentView();">All Items</button>
          <button class="shop-tab-btn ${this.currentCategory === 'wearable' ? 'active' : ''}" onclick="window.shopManager.currentCategory = 'wearable'; window.app.renderCurrentView();">Wearables 🎓🧣</button>
          <button class="shop-tab-btn ${this.currentCategory === 'furniture' ? 'active' : ''}" onclick="window.shopManager.currentCategory = 'furniture'; window.app.renderCurrentView();">Decor & Furniture 🪴</button>
          <button class="shop-tab-btn ${this.currentCategory === 'background' ? 'active' : ''}" onclick="window.shopManager.currentCategory = 'background'; window.app.renderCurrentView();">Room Themes 🌌</button>
          <button class="shop-tab-btn ${this.currentCategory === 'food' ? 'active' : ''}" onclick="window.shopManager.currentCategory = 'food'; window.app.renderCurrentView();">Treats & Food 🍓</button>
          <button class="shop-tab-btn ${this.currentCategory === 'special' ? 'active' : ''}" onclick="window.shopManager.currentCategory = 'special'; window.app.renderCurrentView();">Special ❄️</button>
        </div>

        <div class="shop-grid">
          ${this.renderShopGrid()}
        </div>
      </div>
    `;
  }

  renderShopGrid() {
    const items = SHOP_CATALOG.filter(item => {
      if (this.currentCategory === 'all') return true;
      return item.category === this.currentCategory;
    });

    return items.map(item => {
      const owned = this.isItemPurchased(item.id);
      const equipped = this.isItemEquipped(item.id);

      return `
        <div class="shop-item-card">
          <span class="badge" style="position: absolute; top: 12px; left: 12px; font-size: 0.65rem;">
            ${item.rarity.toUpperCase()}
          </span>
          <div class="shop-item-preview">${item.icon}</div>
          <div class="shop-item-title">${item.name}</div>
          <div class="shop-item-desc">${item.desc}</div>
          <div class="shop-item-price">🪙 ${item.price} Coins</div>

          <div style="width: 100%; margin-top: auto;">
            ${owned && item.category !== 'food' ? `
              <button class="btn ${equipped ? 'btn-secondary' : 'btn-outline'} btn-sm" style="width: 100%;" onclick="window.shopManager.toggleEquip('${item.id}')">
                ${equipped ? '✓ Equipped / Placed' : 'Equip / Place'}
              </button>
            ` : owned && item.category === 'food' ? `
              <button class="btn btn-primary btn-sm" style="width: 100%;" onclick="window.shopManager.toggleEquip('${item.id}')">
                Feed Pet 🍰
              </button>
            ` : `
              <button class="btn btn-gold btn-sm" style="width: 100%;" onclick="window.shopManager.buyItem('${item.id}')">
                Buy Item
              </button>
            `}
          </div>
        </div>
      `;
    }).join('');
  }

  renderInventorySection() {
    const items = this.inventory.filter(item => {
      if (this.inventoryCategory === 'all') return true;
      const catalogItem = SHOP_CATALOG.find(c => c.id === item.id);
      const cat = (catalogItem && catalogItem.category) || item.category;
      return cat === this.inventoryCategory;
    });

    return `
      <div>
        <!-- Inventory Category Filter Pills -->
        <div class="shop-tabs" style="margin-bottom: 18px;">
          <button class="shop-tab-btn ${this.inventoryCategory === 'all' ? 'active' : ''}" onclick="window.shopManager.inventoryCategory = 'all'; window.app.renderCurrentView();">All Owned</button>
          <button class="shop-tab-btn ${this.inventoryCategory === 'wearable' ? 'active' : ''}" onclick="window.shopManager.inventoryCategory = 'wearable'; window.app.renderCurrentView();">Wearables 🎓</button>
          <button class="shop-tab-btn ${this.inventoryCategory === 'furniture' ? 'active' : ''}" onclick="window.shopManager.inventoryCategory = 'furniture'; window.app.renderCurrentView();">Furniture 🪴</button>
          <button class="shop-tab-btn ${this.inventoryCategory === 'background' ? 'active' : ''}" onclick="window.shopManager.inventoryCategory = 'background'; window.app.renderCurrentView();">Room Themes 🌌</button>
          <button class="shop-tab-btn ${this.inventoryCategory === 'food' ? 'active' : ''}" onclick="window.shopManager.inventoryCategory = 'food'; window.app.renderCurrentView();">Consumables 🍓</button>
        </div>

        <div class="shop-grid">
          ${items.length === 0 ? `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--color-muted-text);">
              <div style="font-size: 2.5rem; margin-bottom: 8px;">🎒</div>
              <p>No items owned in this category yet. Visit the Shop to browse!</p>
              <button class="btn btn-primary btn-sm" style="margin-top: 10px;" onclick="window.shopManager.switchTab('shop')">Open Shop</button>
            </div>
          ` : items.map(invItem => {
            const catalogItem = SHOP_CATALOG.find(c => c.id === invItem.id) || invItem;
            const isEquipped = this.isItemEquipped(invItem.id);
            const countLabel = (invItem.count && invItem.count > 1) ? ` (x${invItem.count})` : '';

            return `
              <div class="shop-item-card" style="${isEquipped ? 'border: 2px solid #8B5CF6; background: #FAF5FF;' : ''}">
                <span class="badge" style="position: absolute; top: 12px; left: 12px; font-size: 0.65rem;">
                  ${catalogItem.rarity ? catalogItem.rarity.toUpperCase() : 'OWNED'}
                </span>
                ${isEquipped ? '<span class="badge" style="position: absolute; top: 12px; right: 12px; background: #8B5CF6; color: #FFF; font-size: 0.65rem;">ACTIVE ✓</span>' : ''}
                <div class="shop-item-preview">${catalogItem.icon || '📦'}</div>
                <div class="shop-item-title">${catalogItem.name}${countLabel}</div>
                <div class="shop-item-desc">${catalogItem.desc || 'Owned inventory item.'}</div>

                <div style="width: 100%; margin-top: auto;">
                  ${catalogItem.category === 'food' ? `
                    <button class="btn btn-primary btn-sm" style="width: 100%;" onclick="window.shopManager.toggleEquip('${invItem.id}')">
                      Feed Companion 🍰
                    </button>
                  ` : catalogItem.category === 'background' ? `
                    <button class="btn ${isEquipped ? 'btn-secondary' : 'btn-primary'} btn-sm" style="width: 100%;" onclick="window.shopManager.toggleEquip('${invItem.id}')">
                      ${isEquipped ? '✓ Theme Active' : 'Apply Theme'}
                    </button>
                  ` : catalogItem.category === 'furniture' ? `
                    <button class="btn ${isEquipped ? 'btn-secondary' : 'btn-primary'} btn-sm" style="width: 100%;" onclick="window.shopManager.toggleEquip('${invItem.id}')">
                      ${isEquipped ? 'Remove from Room ✕' : 'Place in Room 🪴'}
                    </button>
                  ` : `
                    <button class="btn ${isEquipped ? 'btn-secondary' : 'btn-primary'} btn-sm" style="width: 100%;" onclick="window.shopManager.toggleEquip('${invItem.id}')">
                      ${isEquipped ? 'Unequip' : 'Equip on Pet'}
                    </button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
}

// Global Shop Instance
const shopManager = new ShopManager();
window.shopManager = shopManager;
