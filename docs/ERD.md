# ERD اولیه

```mermaid
erDiagram
  USERS ||--o{ ADDRESSES : has
  USERS ||--o{ ORDERS : places
  USERS ||--o{ REVIEWS : writes
  USERS ||--o{ PRODUCT_QUESTIONS : asks
  USERS ||--o{ WISHLIST_ITEMS : saves
  ROLES ||--o{ USER_ROLES : assigned
  USERS ||--o{ USER_ROLES : receives
  ROLES ||--o{ ROLE_PERMISSIONS : grants
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : included
  CATEGORIES ||--o{ PRODUCTS : contains
  BRANDS ||--o{ PRODUCTS : labels
  PRODUCTS ||--o{ PRODUCT_VARIANTS : has
  PRODUCTS ||--o{ PRODUCT_IMAGES : displays
  PRODUCTS ||--o{ REVIEWS : receives
  PRODUCTS ||--o{ PRODUCT_QUESTIONS : receives
  PRODUCT_VARIANTS ||--o{ INVENTORY : tracks
  USERS ||--o{ CARTS : owns
  CARTS ||--o{ CART_ITEMS : contains
  PRODUCT_VARIANTS ||--o{ CART_ITEMS : selected
  USERS ||--o{ WISHLISTS : owns
  WISHLISTS ||--o{ WISHLIST_ITEMS : contains
  USERS ||--o{ ORDERS : submits
  ORDERS ||--|{ ORDER_ITEMS : includes
  ORDERS ||--o{ PAYMENTS : paid_by
  ORDERS ||--o{ SHIPMENTS : ships
```

این ERD مفهومی است و جایگزین تعریف دقیق ستون‌ها، کلیدها، قیود و جداول واسط در `DATABASE_DESIGN.md` نیست.
