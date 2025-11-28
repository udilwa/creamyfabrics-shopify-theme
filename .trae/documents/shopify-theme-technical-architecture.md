## 1. Architektur-Design

```mermaid
graph TD
    A[User Browser] --> B[Shopify Theme]
    B --> C[Shopify Liquid Engine]
    C --> D[Shopify Store API]
    C --> E[Shopify Section Rendering API]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "Shopify Platform"
        C
        D
        E
    end
```

## 2. Technologie-Beschreibung
- Frontend: Shopify Liquid Templates + JavaScript ES6 + CSS3/Sass
- Backend: Shopify Platform (gehostet)
- Datenbank: Shopify Metafields + Product API
- Sprachunterstützung: Shopify Translate & Adapt App
- Performance: Shopify CDN, Lazy Loading, Bildoptimierung

## 3. Route-Definitionen
| Route | Zweck |
|-------|---------|
| / | Homepage mit Hero-Banner und Featured Products |
| /collections/{handle} | Produktlisten-Seite für Kategorien |
| /products/{handle} | Produktdetailseite mit Varianten |
| /cart | Warenkorb-Seite mit Artikelübersicht |
| /search | Suchergebnis-Seite |
| /pages/{handle} | Statische Seiten (Über uns, Kontakt) |

## 4. API-Definitionen

### 4.1 Shopify Storefront API
```
POST /api/2023-10/graphql.json
```

Produktabfrage:
```graphql
query GetProduct($handle: String!) {
  product(handle: $handle) {
    id
    title
    description
    vendor
    variants(first: 100) {
      edges {
        node {
          id
          title
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
          image {
            url
            altText
          }
        }
      }
    }
    images(first: 10) {
      edges {
        node {
          url
          altText
        }
      }
    }
  }
}
```

### 4.2 Warenkorb API
```
POST /cart/add.js
```

Request:
```javascript
{
  items: [{
    id: 123456789,
    quantity: 1,
    properties: {
      color: "Rosa"
    }
  }]
}
```

Response:
```javascript
{
  items: [{
    id: 123456789,
    title: "Seidenstoff - Rosa",
    price: 2999,
    quantity: 1
  }]
}
```

## 5. Server-Architektur

```mermaid
graph TD
    A[Shopify CDN] --> B[Theme Assets]
    B --> C[Liquid Templates]
    C --> D[Section Rendering]
    D --> E[Metafields]
    E --> F[Product Data]
    
    subgraph "Shopify Infrastructure"
        A
        B
    end
    
    subgraph "Theme Logic"
        C
        D
    end
    
    subgraph "Data Layer"
        E
        F
    end
```

## 6. Datenmodell

### 6.1 Metafields-Struktur
```mermaid
erDiagram
    PRODUCT ||--o{ VARIANT : contains
    PRODUCT ||--o{ METAFIELD : has
    VARIANT ||--o{ METAFIELD : has
    
    PRODUCT {
        string id PK
        string title
        string description
        string vendor
        string product_type
        array tags
    }
    
    VARIANT {
        string id PK
        string product_id FK
        string title
        number price
        number compare_at_price
        string sku
        string barcode
    }
    
    METAFIELD {
        string id PK
        string owner_id FK
        string namespace
        string key
        string value
        string type
    }
```

### 6.2 Metafields-Definitionen

Produkt-Metafields:
```json
{
  "namespace": "theme_custom",
  "key": "color_options",
  "type": "list.single_line_text_field",
  "value": ["Rosa", "Beige", "Grau", "Weiß"]
}
```

Varianten-Metafields:
```json
{
  "namespace": "theme_custom", 
  "key": "fabric_texture",
  "type": "single_line_text_field",
  "value": "Seide"
}
```

### 6.3 Theme-Einstellungen

```json
{
  "sections": {
    "hero_banner": {
      "type": "hero",
      "settings": {
        "slideshow_speed": 3000,
        "text_color": "#FFFFFF",
        "overlay_opacity": 0.5
      }
    },
    "sale_banner": {
      "type": "promotion",
      "settings": {
        "background_color": "#FF0000",
        "countdown_enabled": true,
        "discount_text": "BIS ZU 50% RABATT"
      }
    }
  },
  "color_schemes": {
    "primary": "#F4C2C2",
    "secondary": "#F5E6D3",
    "accent": "#2C2C2C"
  }
}
```

## 7. Performance-Optimierung

### 7.1 Bildoptimierung
- WebP-Format mit JPG-Fallback
- Responsive Bilder mit srcset
- Lazy Loading für Produktbilder
- Shopify CDN für globale Auslieferung

### 7.2 Code-Optimierung
- Minifizierte CSS/JS-Dateien
- Kritisches CSS inline
- Async Loading für nicht-kritische Scripts
- Browser Caching aktivieren

### 7.3 Core Web Vitals Ziele
- LCP (Largest Contentful Paint): < 2.5s
- FID (First Input Delay): < 100ms
- CLS (Cumulative Layout Shift): < 0.1