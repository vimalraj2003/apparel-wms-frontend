// ── Palette ───────────────────────────────────────────────────
// Apparel / fashion warehouse: fabric-dark base, warm gold accent
export const C = {
  bg:       '#0d0d0f',
  surface:  '#13131a',
  panel:    '#18181f',
  border:   '#23232e',
  muted:    '#2e2e3d',
  gold:     '#c9a96e',   // warm aged gold — the signature accent
  goldDim:  '#8a6d40',
  text:     '#e8e6e0',
  textSub:  '#7a7880',
  textDim:  '#3d3c47',

  // status palette — kept desaturated except gold
  received:   '#5c7cfa',
  picking:    '#f0a04b',
  picked:     '#63b3ed',
  packing:    '#b794f4',
  packed:     '#c9a96e',
  dispatched: '#68d391',
  delivered:  '#48bb78',
  cancelled:  '#fc8181',
};

export const STATUS_META = {
  received:   { label: 'Received',   color: C.received,   next: 'picking'    },
  picking:    { label: 'Picking',    color: C.picking,    next: 'picked'     },
  picked:     { label: 'Picked',     color: C.picked,     next: 'packing'    },
  packing:    { label: 'Packing',    color: C.packing,    next: 'packed'     },
  packed:     { label: 'Packed',     color: C.packed,     next: 'dispatched' },
  dispatched: { label: 'Dispatched', color: C.dispatched, next: 'delivered'  },
  delivered:  { label: 'Delivered',  color: C.delivered,  next: null         },
  cancelled:  { label: 'Cancelled',  color: C.cancelled,  next: null         },
};

export const PRIORITY_META = {
  urgent: { label: 'URGENT', color: '#fc8181', bg: '#2d1515' },
  high:   { label: 'HIGH',   color: '#f0a04b', bg: '#2a1c0d' },
  normal: { label: 'Normal', color: C.textSub, bg: C.muted   },
  low:    { label: 'Low',    color: C.textDim, bg: C.surface },
};

export const CHANNELS   = ['website','myntra','ajio','flipkart','amazon','store'];
export const CATEGORIES = ['Tops','Bottoms','Dresses','Ethnic','Outerwear','Knitwear','Accessories','Footwear'];
export const SIZES      = ['XS','S','M','L','XL','XXL','28','30','32','34','36','38','40','OS'];
export const ZONES      = ['A','B','C','D','E'];
export const COURIERS   = ['Delhivery','Shiprocket','XpressBees','BlueDart','DTDC','Ekart'];
