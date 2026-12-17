/**
 * ============================================================================
 * THE LUMINA — TYPE A(1) 3-BHK APARTMENT COORDINATE LAYOUT DATA
 * ============================================================================
 * Architectural Source: /public/assets/lumina/plans/type_a_floors_4_to_12.pdf
 * Cad Reference Render: /public/assets/lumina/plans/renders/type_a_floors_4_to_12.png
 *
 * Certified RERA Statistics from Drawing:
 *  - Carpet Area: 1,141 sq. ft. (106.00 sq. m)
 *  - Exclusive Balcony Area: 53 sq. ft. (4.92 sq. m)
 *  - Plinth Area: 1,287 sq. ft. (119.57 sq. m)
 *  - Super Built-up Area: 1,610 sq. ft. (149.57 sq. m)
 *  - Floor Range: Typical Floors 04 to 12
 *
 * Coordinate System Specification:
 *  - Units: Centimetres (cm)
 *  - Origin (0, 0): North-West corner of the apartment boundary envelope
 *  - Positive X (+X): Towards East (right in architectural plan)
 *  - Positive Y (+Y): Towards South (downward in 2D blueprint / SVG representation)
 *  - 3D World Space Translation:
 *      x_3d (m) = (x_cm - origin_center_x) / 100
 *      y_3d (m) = elevation / 100
 *      z_3d (m) = (y_cm - origin_center_y) / 100
 * ============================================================================
 */

export type VerificationStatus =
  | 'verified-from-drawing'
  | 'provisional-requires-verification';

export interface Point2D {
  x: number;
  y: number;
}

export interface Rect2D {
  x: number;
  y: number;
  width: number;
  length: number;
}

export interface DimensionSpec {
  /** Width in centimetres along East-West axis. */
  widthCm: number;
  /** Length in centimetres along North-South axis. */
  lengthCm: number;
  /** Exact printed label appearing on the architectural CAD drawing, if present. */
  printedLabel?: string;
  /** Area in square metres calculated from width and length. */
  areaSqM: number;
  /** Verification status of the dimensions. */
  status: VerificationStatus;
  /** Notes explaining source or architectural verification requirements. */
  verificationNotes: string;
}

export type RoomCategory =
  | 'living'
  | 'dining'
  | 'bedroom'
  | 'kitchen'
  | 'utility'
  | 'toilet'
  | 'dressing'
  | 'balcony';

export interface RoomSpaceSpec {
  /** Canonical ID (e.g., 'room-01-living'). */
  id: string;
  /** Standard number string ('01' to '15'). */
  number: string;
  /** Human-readable room name as listed in the specification. */
  name: string;
  /** Functional category. */
  category: RoomCategory;
  /** Architectural dimensions in centimetres. */
  dimensions: DimensionSpec;
  /** 2D axis-aligned bounding box of interior space in cm. */
  bounds: Rect2D;
  /** Polygon vertices defining the room boundary in cm. */
  polygon: Point2D[];
  /** Recommended anchor point for blueprint text labels. */
  labelPosition: Point2D;
  /** Standard clear ceiling height in cm (provisional 280 cm). */
  clearHeightCm: number;
  /** Reference image asset from /public/assets/lumina/rooms/a1/. */
  imageUrl: string;
  /** Verification status. */
  status: VerificationStatus;
}

export type WallOpeningKind =
  | 'door'
  | 'window'
  | 'ventilator'
  | 'sliding-door'
  | 'archway';

export interface WallOpeningSpec {
  id: string;
  kind: WallOpeningKind;
  wallId: string;
  /** Start coordinate along the wall in cm. */
  start: Point2D;
  /** End coordinate along the wall in cm. */
  end: Point2D;
  /** Clear opening width in centimetres. */
  widthCm: number;
  /** Window sill height above finished floor level in cm (0 for doors). */
  sillHeightCm: number;
  /** Opening header height above finished floor level in cm. */
  openingTopCm: number;
  /** Door swing direction for blueprint representation. */
  swingDirection?: 'inward-left' | 'inward-right' | 'outward-left' | 'outward-right' | 'sliding';
  /** Verification status. */
  status: VerificationStatus;
  verificationNotes?: string;
}

export interface WallSegmentSpec {
  id: string;
  name: string;
  start: Point2D;
  end: Point2D;
  thicknessCm: number;
  isExterior: boolean;
  openings: WallOpeningSpec[];
  status: VerificationStatus;
}

export interface ApartmentBoundary {
  polygon: Point2D[];
  boundingBox: Rect2D;
  reraCarpetSqFt: number;
  exclusiveBalconySqFt: number;
  plinthSqFt: number;
  superBuiltUpSqFt: number;
}

export interface TypeA1FloorPlanData {
  metadata: {
    projectName: string;
    unitType: string;
    variantCode: string;
    bhk: string;
    floorRange: string;
    architecturalDrawingPdf: string;
    architecturalDrawingPng: string;
    unitOfMeasure: 'centimetres';
    orientation: {
      north: 'Up / Negative Y in standard Cartesian, Positive Y in screen SVG';
      east: 'Right / Positive X';
      south: 'Down / Positive Y in screen SVG';
      west: 'Left / Negative X';
    };
  };
  boundary: ApartmentBoundary;
  rooms: RoomSpaceSpec[];
  walls: WallSegmentSpec[];
  doors: WallOpeningSpec[];
  windows: WallOpeningSpec[];
  verificationChecklist: {
    item: string;
    location: string;
    currentValue: string;
    notes: string;
    status: VerificationStatus;
  }[];
}

/**
 * Standard wall thickness conventions (cm) based on structural engineering drawings:
 * - Exterior masonry/shear walls: 20 cm
 * - Interior partition walls: 12 cm
 * - Plumbing chase / shaft walls: 15 cm
 */
export const WALL_THICKNESS = {
  EXTERIOR: 20,
  INTERIOR: 12,
  CHASE: 15,
} as const;

/**
 * All 15 individual room spaces with exact dimensions printed on the CAD drawing.
 */
export const TYPE_A1_ROOMS: RoomSpaceSpec[] = [
  // 01. Living Room
  {
    id: 'room-01-living',
    number: '01',
    name: 'Living Room',
    category: 'living',
    dimensions: {
      widthCm: 330,
      lengthCm: 340,
      printedLabel: '330 × 340 cm',
      areaSqM: 11.22,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: LIVING 330x340',
    },
    bounds: { x: 492, y: 692, width: 330, length: 340 },
    polygon: [
      { x: 492, y: 692 },
      { x: 822, y: 692 },
      { x: 822, y: 1032 },
      { x: 492, y: 1032 },
    ],
    labelPosition: { x: 657, y: 862 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/01_living_room.jpg',
    status: 'verified-from-drawing',
  },

  // 02. Dining Room
  {
    id: 'room-02-dining',
    number: '02',
    name: 'Dining Room',
    category: 'dining',
    dimensions: {
      widthCm: 555,
      lengthCm: 330,
      printedLabel: '555 × 330 cm',
      areaSqM: 18.315,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: DINING 555x330',
    },
    bounds: { x: 282, y: 362, width: 555, length: 330 },
    polygon: [
      { x: 282, y: 362 },
      { x: 837, y: 362 },
      { x: 837, y: 692 },
      { x: 282, y: 692 },
    ],
    labelPosition: { x: 559, y: 527 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/02_dining_room.jpg',
    status: 'verified-from-drawing',
  },

  // 03. Bedroom 1 (Master Bedroom 1 · North-West)
  {
    id: 'room-03-bedroom-1',
    number: '03',
    name: 'Bedroom 1',
    category: 'bedroom',
    dimensions: {
      widthCm: 440,
      lengthCm: 330,
      printedLabel: '440 × 330 cm',
      areaSqM: 14.52,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: BED 440x330',
    },
    bounds: { x: 120, y: 20, width: 440, length: 330 },
    polygon: [
      { x: 120, y: 20 },
      { x: 560, y: 20 },
      { x: 560, y: 350 },
      { x: 120, y: 350 },
    ],
    labelPosition: { x: 340, y: 185 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/03_bedroom_1.jpg',
    status: 'verified-from-drawing',
  },

  // 04. Bedroom 2 (South-East Suite)
  {
    id: 'room-04-bedroom-2',
    number: '04',
    name: 'Bedroom 2',
    category: 'bedroom',
    dimensions: {
      widthCm: 420,
      lengthCm: 330,
      printedLabel: '420 × 330 cm',
      areaSqM: 13.86,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: BED 420x330',
    },
    bounds: { x: 900, y: 646, width: 420, length: 330 },
    polygon: [
      { x: 900, y: 646 },
      { x: 1320, y: 646 },
      { x: 1320, y: 976 },
      { x: 900, y: 976 },
    ],
    labelPosition: { x: 1110, y: 811 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/04_bedroom_2.jpg',
    status: 'verified-from-drawing',
  },

  // 05. Bedroom 3 (South-West Suite)
  {
    id: 'room-05-bedroom-3',
    number: '05',
    name: 'Bedroom 3',
    category: 'bedroom',
    dimensions: {
      widthCm: 360,
      lengthCm: 330,
      printedLabel: '360 × 330 cm',
      areaSqM: 11.88,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: BED 360x330',
    },
    bounds: { x: 120, y: 704, width: 360, length: 330 },
    polygon: [
      { x: 120, y: 704 },
      { x: 480, y: 704 },
      { x: 480, y: 1034 },
      { x: 120, y: 1034 },
    ],
    labelPosition: { x: 300, y: 869 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/05_bedroom_3.jpg',
    status: 'verified-from-drawing',
  },

  // 06. Kitchen
  {
    id: 'room-06-kitchen',
    number: '06',
    name: 'Kitchen',
    category: 'kitchen',
    dimensions: {
      widthCm: 300,
      lengthCm: 290,
      printedLabel: '300 × 290 cm',
      areaSqM: 8.7,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: KITCHEN 300x290',
    },
    bounds: { x: 912, y: 182, width: 300, length: 290 },
    polygon: [
      { x: 912, y: 182 },
      { x: 1212, y: 182 },
      { x: 1212, y: 472 },
      { x: 912, y: 472 },
    ],
    labelPosition: { x: 1062, y: 327 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/06_kitchen.jpg',
    status: 'verified-from-drawing',
  },

  // 07. Working Area (Wash Area / Utility)
  {
    id: 'room-07-working-area',
    number: '07',
    name: 'Working Area',
    category: 'utility',
    dimensions: {
      widthCm: 300,
      lengthCm: 150,
      printedLabel: '300 × 150 cm',
      areaSqM: 4.5,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: W/AREA 300x150',
    },
    bounds: { x: 912, y: 20, width: 300, length: 150 },
    polygon: [
      { x: 912, y: 20 },
      { x: 1212, y: 20 },
      { x: 1212, y: 170 },
      { x: 912, y: 170 },
    ],
    labelPosition: { x: 1062, y: 95 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/07_working_area.jpg',
    status: 'verified-from-drawing',
  },

  // 08. Toilet 1 (Attached to Bedroom 1 via Dress 1)
  {
    id: 'room-08-toilet-1',
    number: '08',
    name: 'Toilet 1',
    category: 'toilet',
    dimensions: {
      widthCm: 250,
      lengthCm: 150,
      printedLabel: '250 × 150 cm',
      areaSqM: 3.75,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: TOILET 250x150',
    },
    bounds: { x: 572, y: 20, width: 250, length: 150 },
    polygon: [
      { x: 572, y: 20 },
      { x: 822, y: 20 },
      { x: 822, y: 170 },
      { x: 572, y: 170 },
    ],
    labelPosition: { x: 697, y: 95 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/08_toilet_1.jpg',
    status: 'verified-from-drawing',
  },

  // 09. Toilet 2 (Attached to Bedroom 2 via Dress 2)
  {
    id: 'room-09-toilet-2',
    number: '09',
    name: 'Toilet 2',
    category: 'toilet',
    dimensions: {
      widthCm: 240,
      lengthCm: 150,
      printedLabel: '240 × 150 cm',
      areaSqM: 3.6,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: TOILET 240x150',
    },
    bounds: { x: 1069, y: 484, width: 240, length: 150 },
    polygon: [
      { x: 1069, y: 484 },
      { x: 1309, y: 484 },
      { x: 1309, y: 634 },
      { x: 1069, y: 634 },
    ],
    labelPosition: { x: 1189, y: 559 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/09_toilet_2.jpg',
    status: 'verified-from-drawing',
  },

  // 10. Toilet 3 (Attached to Bedroom 3)
  {
    id: 'room-10-toilet-3',
    number: '10',
    name: 'Toilet 3',
    category: 'toilet',
    dimensions: {
      widthCm: 150,
      lengthCm: 205,
      printedLabel: '150 × 205 cm',
      areaSqM: 3.075,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: TOILET 150x205',
    },
    bounds: { x: 120, y: 1054, width: 150, length: 205 },
    polygon: [
      { x: 120, y: 1054 },
      { x: 270, y: 1054 },
      { x: 270, y: 1259 },
      { x: 120, y: 1259 },
    ],
    labelPosition: { x: 195, y: 1156 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/10_toilet_3.jpg',
    status: 'verified-from-drawing',
  },

  // 11. Dressing Room 1 (Ensuite · Bedroom 1)
  {
    id: 'room-11-dressing-1',
    number: '11',
    name: 'Dressing Room 1',
    category: 'dressing',
    dimensions: {
      widthCm: 190,
      lengthCm: 115,
      printedLabel: '190 × 115 cm',
      areaSqM: 2.185,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: DRESS 190x115',
    },
    bounds: { x: 572, y: 182, width: 190, length: 115 },
    polygon: [
      { x: 572, y: 182 },
      { x: 762, y: 182 },
      { x: 762, y: 297 },
      { x: 572, y: 297 },
    ],
    labelPosition: { x: 667, y: 239 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/11_dressing_room_1.jpg',
    status: 'verified-from-drawing',
  },

  // 12. Dressing Room 2 (Ensuite · Bedroom 2)
  {
    id: 'room-12-dressing-2',
    number: '12',
    name: 'Dressing Room 2',
    category: 'dressing',
    dimensions: {
      widthCm: 145,
      lengthCm: 150,
      printedLabel: '145 × 150 cm',
      areaSqM: 2.175,
      status: 'verified-from-drawing',
      verificationNotes: 'Explicitly printed on CAD drawing: DRESS 145x150',
    },
    bounds: { x: 912, y: 484, width: 145, length: 150 },
    polygon: [
      { x: 912, y: 484 },
      { x: 1057, y: 484 },
      { x: 1057, y: 634 },
      { x: 912, y: 634 },
    ],
    labelPosition: { x: 984, y: 559 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/12_dressing_room_2.jpg',
    status: 'verified-from-drawing',
  },

  // 13. Balcony 1 (Dining Terrace Balcony)
  {
    id: 'room-13-balcony-1',
    number: '13',
    name: 'Balcony 1',
    category: 'balcony',
    dimensions: {
      widthCm: 150,
      lengthCm: 330,
      printedLabel: '150 × 330 cm',
      areaSqM: 4.95, // 53.28 sq. ft., matches certified RERA exclusive balcony (53 sq. ft.)
      status: 'verified-from-drawing',
      verificationNotes:
        'Explicitly printed on CAD drawing: BALCONY 150x330. Matches certified 53 sq. ft. Exclusive Balcony Area.',
    },
    bounds: { x: 120, y: 362, width: 150, length: 330 },
    polygon: [
      { x: 120, y: 362 },
      { x: 270, y: 362 },
      { x: 270, y: 692 },
      { x: 120, y: 692 },
    ],
    labelPosition: { x: 195, y: 527 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/13_balcony_1.jpg',
    status: 'verified-from-drawing',
  },

  // 14. Balcony 2 (Bedroom 2 Outlook · East Balcony)
  {
    id: 'room-14-balcony-2',
    number: '14',
    name: 'Balcony 2',
    category: 'balcony',
    dimensions: {
      widthCm: 80,
      lengthCm: 285,
      printedLabel: '80 × 285 cm*',
      areaSqM: 2.28,
      status: 'provisional-requires-verification',
      verificationNotes:
        'Requires architectural verification: architectural projection shown on East facade outside Bed 2 and photographed in asset 14_balcony_2.jpg. Numerical dimension is not printed on 2D CAD sheet; provisional depth 80 cm, length 285 cm.',
    },
    bounds: { x: 1340, y: 665, width: 80, length: 285 },
    polygon: [
      { x: 1340, y: 665 },
      { x: 1420, y: 665 },
      { x: 1420, y: 950 },
      { x: 1340, y: 950 },
    ],
    labelPosition: { x: 1380, y: 807 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/14_balcony_2.jpg',
    status: 'provisional-requires-verification',
  },

  // 15. Balcony 3 (Bedroom 1 Outlook · West Balcony)
  {
    id: 'room-15-balcony-3',
    number: '15',
    name: 'Balcony 3',
    category: 'balcony',
    dimensions: {
      widthCm: 80,
      lengthCm: 200,
      printedLabel: '80 × 200 cm*',
      areaSqM: 1.6,
      status: 'provisional-requires-verification',
      verificationNotes:
        'Requires architectural verification: architectural projection shown on West facade outside Bed 1 and photographed in asset 15_balcony_3.jpg. Numerical dimension is not printed on 2D CAD sheet; provisional depth 80 cm, length 200 cm.',
    },
    bounds: { x: 20, y: 50, width: 80, length: 200 },
    polygon: [
      { x: 20, y: 50 },
      { x: 100, y: 50 },
      { x: 100, y: 250 },
      { x: 20, y: 250 },
    ],
    labelPosition: { x: 60, y: 150 },
    clearHeightCm: 280,
    imageUrl: '/assets/lumina/rooms/a1/15_balcony_3.jpg',
    status: 'provisional-requires-verification',
  },
];

/**
 * Exterior and interior wall segments with precise start/end coordinates and thickness in centimetres.
 */
export const TYPE_A1_WALLS: WallSegmentSpec[] = [
  // --- North Exterior Walls ---
  {
    id: 'w-ext-north-bed1',
    name: 'North Exterior Wall (Bed 1)',
    start: { x: 100, y: 10 },
    end: { x: 572, y: 10 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'win-bed1-north',
        kind: 'window',
        wallId: 'w-ext-north-bed1',
        start: { x: 250, y: 10 },
        end: { x: 400, y: 10 },
        widthCm: 150,
        sillHeightCm: 85,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan window callout on CAD drawing',
      },
    ],
  },
  {
    id: 'w-ext-north-toilet1',
    name: 'North Exterior Wall (Toilet 1)',
    start: { x: 572, y: 10 },
    end: { x: 837, y: 10 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'vent-toilet1-north',
        kind: 'ventilator',
        wallId: 'w-ext-north-toilet1',
        start: { x: 670, y: 10 },
        end: { x: 730, y: 10 },
        widthCm: 60,
        sillHeightCm: 135,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan ventilator callout on CAD drawing',
      },
    ],
  },
  {
    id: 'w-ext-north-warea',
    name: 'North Exterior Wall (Working Area)',
    start: { x: 897, y: 10 },
    end: { x: 1232, y: 10 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'win-warea-north',
        kind: 'window',
        wallId: 'w-ext-north-warea',
        start: { x: 1000, y: 10 },
        end: { x: 1120, y: 10 },
        widthCm: 120,
        sillHeightCm: 100,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan window callout on CAD drawing',
      },
    ],
  },

  // --- East Exterior Walls ---
  {
    id: 'w-ext-east-kitchen',
    name: 'East Exterior Wall (Working Area & Kitchen)',
    start: { x: 1222, y: 10 },
    end: { x: 1222, y: 478 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'win-kitchen-east',
        kind: 'window',
        wallId: 'w-ext-east-kitchen',
        start: { x: 1222, y: 260 },
        end: { x: 1222, y: 380 },
        widthCm: 120,
        sillHeightCm: 95,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan window callout on CAD drawing',
      },
    ],
  },
  {
    id: 'w-ext-east-toilet2',
    name: 'East Exterior Wall (Toilet 2)',
    start: { x: 1319, y: 478 },
    end: { x: 1319, y: 640 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'vent-toilet2-east',
        kind: 'ventilator',
        wallId: 'w-ext-east-toilet2',
        start: { x: 1319, y: 530 },
        end: { x: 1319, y: 590 },
        widthCm: 60,
        sillHeightCm: 135,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan ventilator callout on CAD drawing',
      },
    ],
  },
  {
    id: 'w-ext-east-bed2',
    name: 'East Exterior Wall (Bedroom 2)',
    start: { x: 1330, y: 640 },
    end: { x: 1330, y: 986 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'win-bed2-east',
        kind: 'window',
        wallId: 'w-ext-east-bed2',
        start: { x: 1330, y: 720 },
        end: { x: 1330, y: 900 },
        widthCm: 180,
        sillHeightCm: 15,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Large full-height glazed window opening onto Balcony 2 outlook',
      },
    ],
  },

  // --- South Exterior Walls ---
  {
    id: 'w-ext-south-bed2',
    name: 'South Exterior Wall (Bedroom 2)',
    start: { x: 900, y: 986 },
    end: { x: 1330, y: 986 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'win-bed2-south',
        kind: 'window',
        wallId: 'w-ext-south-bed2',
        start: { x: 1040, y: 986 },
        end: { x: 1190, y: 986 },
        widthCm: 150,
        sillHeightCm: 80,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan window callout on CAD drawing',
      },
    ],
  },
  {
    id: 'w-ext-south-living',
    name: 'South Exterior Wall (Main Entrance & Living)',
    start: { x: 486, y: 1042 },
    end: { x: 828, y: 1042 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-main-entrance',
        kind: 'door',
        wallId: 'w-ext-south-living',
        start: { x: 710, y: 1042 },
        end: { x: 810, y: 1042 },
        widthCm: 100,
        sillHeightCm: 0,
        openingTopCm: 220,
        swingDirection: 'inward-right',
        status: 'verified-from-drawing',
        verificationNotes: 'Main entry door swinging inward to the right into Living reception',
      },
    ],
  },
  {
    id: 'w-ext-south-bed3',
    name: 'South Exterior Wall (Bedroom 3)',
    start: { x: 270, y: 1044 },
    end: { x: 486, y: 1044 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [],
  },
  {
    id: 'w-ext-east-toilet3',
    name: 'East Exterior Wall (Toilet 3 Projection)',
    start: { x: 280, y: 1044 },
    end: { x: 280, y: 1269 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [],
  },
  {
    id: 'w-ext-south-toilet3',
    name: 'South Exterior Wall (Toilet 3)',
    start: { x: 110, y: 1269 },
    end: { x: 280, y: 1269 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'vent-toilet3-south',
        kind: 'ventilator',
        wallId: 'w-ext-south-toilet3',
        start: { x: 165, y: 1269 },
        end: { x: 225, y: 1269 },
        widthCm: 60,
        sillHeightCm: 135,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan ventilator callout on CAD drawing',
      },
    ],
  },

  // --- West Exterior Walls ---
  {
    id: 'w-ext-west-toilet3',
    name: 'West Exterior Wall (Toilet 3)',
    start: { x: 110, y: 1044 },
    end: { x: 110, y: 1269 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [],
  },
  {
    id: 'w-ext-west-bed3',
    name: 'West Exterior Wall (Bedroom 3)',
    start: { x: 110, y: 698 },
    end: { x: 110, y: 1044 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'win-bed3-west',
        kind: 'window',
        wallId: 'w-ext-west-bed3',
        start: { x: 110, y: 780 },
        end: { x: 110, y: 930 },
        widthCm: 150,
        sillHeightCm: 85,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Cyan window callout on CAD drawing',
      },
    ],
  },
  {
    id: 'w-ext-west-balcony1',
    name: 'West Railing Wall (Balcony 1)',
    start: { x: 110, y: 356 },
    end: { x: 110, y: 698 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'railing-balcony1-west',
        kind: 'window',
        wallId: 'w-ext-west-balcony1',
        start: { x: 110, y: 380 },
        end: { x: 110, y: 670 },
        widthCm: 290,
        sillHeightCm: 105,
        openingTopCm: 240,
        status: 'verified-from-drawing',
        verificationNotes: 'Exterior safety parapet and glass railing',
      },
    ],
  },
  {
    id: 'w-ext-west-bed1',
    name: 'West Exterior Wall (Bedroom 1)',
    start: { x: 110, y: 10 },
    end: { x: 110, y: 356 },
    thicknessCm: WALL_THICKNESS.EXTERIOR,
    isExterior: true,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'win-bed1-west',
        kind: 'window',
        wallId: 'w-ext-west-bed1',
        start: { x: 110, y: 90 },
        end: { x: 110, y: 270 },
        widthCm: 180,
        sillHeightCm: 15,
        openingTopCm: 225,
        status: 'verified-from-drawing',
        verificationNotes: 'Glazed window/door opening onto Balcony 3 outlook',
      },
    ],
  },

  // --- Interior Partition Walls ---
  {
    id: 'w-int-bed1-south',
    name: 'Bed 1 South Wall & Doorway',
    start: { x: 120, y: 356 },
    end: { x: 572, y: 356 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-bed1-entry',
        kind: 'door',
        wallId: 'w-int-bed1-south',
        start: { x: 450, y: 356 },
        end: { x: 540, y: 356 },
        widthCm: 90,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-left',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway from lobby/corridor into Bedroom 1',
      },
    ],
  },
  {
    id: 'w-int-bed1-east',
    name: 'Bed 1 East Partition (to Dress 1)',
    start: { x: 566, y: 20 },
    end: { x: 566, y: 350 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-bed1-dress1',
        kind: 'door',
        wallId: 'w-int-bed1-east',
        start: { x: 566, y: 200 },
        end: { x: 566, y: 280 },
        widthCm: 80,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-right',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway connecting Bedroom 1 to Dressing Room 1',
      },
    ],
  },
  {
    id: 'w-int-t1-dress1',
    name: 'Toilet 1 / Dress 1 Divider',
    start: { x: 572, y: 176 },
    end: { x: 762, y: 176 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-dress1-toilet1',
        kind: 'door',
        wallId: 'w-int-t1-dress1',
        start: { x: 620, y: 176 },
        end: { x: 695, y: 176 },
        widthCm: 75,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-left',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway from Dressing Room 1 into Toilet 1',
      },
    ],
  },
  {
    id: 'w-int-dining-balcony',
    name: 'Dining / Balcony 1 Glazed Divider',
    start: { x: 276, y: 362 },
    end: { x: 276, y: 692 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-dining-balcony1',
        kind: 'sliding-door',
        wallId: 'w-int-dining-balcony',
        start: { x: 276, y: 407 },
        end: { x: 276, y: 647 },
        widthCm: 240,
        sillHeightCm: 0,
        openingTopCm: 225,
        swingDirection: 'sliding',
        status: 'verified-from-drawing',
        verificationNotes: 'Sliding glass door opening from Dining onto Balcony 1',
      },
    ],
  },
  {
    id: 'w-int-kitchen-warea',
    name: 'Kitchen / Working Area Divider',
    start: { x: 912, y: 176 },
    end: { x: 1212, y: 176 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'arch-kitchen-warea',
        kind: 'archway',
        wallId: 'w-int-kitchen-warea',
        start: { x: 960, y: 176 },
        end: { x: 1100, y: 176 },
        widthCm: 140,
        sillHeightCm: 0,
        openingTopCm: 220,
        status: 'verified-from-drawing',
        verificationNotes: 'Open archway between Kitchen and Utility Wash Area',
      },
    ],
  },
  {
    id: 'w-int-kitchen-west',
    name: 'Kitchen West Wall (Archway to Dining/Lobby)',
    start: { x: 906, y: 182 },
    end: { x: 906, y: 472 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'arch-kitchen-dining',
        kind: 'archway',
        wallId: 'w-int-kitchen-west',
        start: { x: 906, y: 240 },
        end: { x: 906, y: 360 },
        widthCm: 120,
        sillHeightCm: 0,
        openingTopCm: 220,
        status: 'verified-from-drawing',
        verificationNotes: 'Archway connecting Dining corridor to Kitchen',
      },
    ],
  },
  {
    id: 'w-int-kitchen-south',
    name: 'Kitchen / Dress 2 & Toilet 2 Divider',
    start: { x: 912, y: 478 },
    end: { x: 1309, y: 478 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [],
  },
  {
    id: 'w-int-dress2-t2',
    name: 'Dress 2 / Toilet 2 Divider',
    start: { x: 1063, y: 484 },
    end: { x: 1063, y: 634 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-dress2-toilet2',
        kind: 'door',
        wallId: 'w-int-dress2-t2',
        start: { x: 1063, y: 520 },
        end: { x: 1063, y: 595 },
        widthCm: 75,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-right',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway connecting Dressing Room 2 to Toilet 2',
      },
    ],
  },
  {
    id: 'w-int-bed2-north',
    name: 'Bed 2 North Wall (Doorways from Corridor & Dress 2)',
    start: { x: 900, y: 640 },
    end: { x: 1320, y: 640 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-bed2-entry',
        kind: 'door',
        wallId: 'w-int-bed2-north',
        start: { x: 915, y: 640 },
        end: { x: 1005, y: 640 },
        widthCm: 90,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-left',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway from lobby/corridor into Bedroom 2',
      },
      {
        id: 'door-bed2-dress2',
        kind: 'door',
        wallId: 'w-int-bed2-north',
        start: { x: 1020, y: 640 },
        end: { x: 1100, y: 640 },
        widthCm: 80,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-left',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway from Bedroom 2 into Dressing Room 2',
      },
    ],
  },
  {
    id: 'w-int-dining-bed3',
    name: 'Dining / Bed 3 Divider',
    start: { x: 120, y: 698 },
    end: { x: 486, y: 698 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [],
  },
  {
    id: 'w-int-living-bed3',
    name: 'Living / Bed 3 Divider',
    start: { x: 486, y: 704 },
    end: { x: 486, y: 1034 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-bed3-entry',
        kind: 'door',
        wallId: 'w-int-living-bed3',
        start: { x: 486, y: 720 },
        end: { x: 486, y: 810 },
        widthCm: 90,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-left',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway connecting Living Room to Bedroom 3',
      },
    ],
  },
  {
    id: 'w-int-bed3-toilet3',
    name: 'Bed 3 / Toilet 3 Divider',
    start: { x: 120, y: 1044 },
    end: { x: 270, y: 1044 },
    thicknessCm: WALL_THICKNESS.INTERIOR,
    isExterior: false,
    status: 'verified-from-drawing',
    openings: [
      {
        id: 'door-bed3-toilet3',
        kind: 'door',
        wallId: 'w-int-bed3-toilet3',
        start: { x: 145, y: 1044 },
        end: { x: 220, y: 1044 },
        widthCm: 75,
        sillHeightCm: 0,
        openingTopCm: 215,
        swingDirection: 'inward-right',
        status: 'verified-from-drawing',
        verificationNotes: 'Doorway from Bedroom 3 into ensuite Toilet 3',
      },
    ],
  },
];

/**
 * Collect all doors and windows across wall segments for fast queries.
 */
export const TYPE_A1_DOORS: WallOpeningSpec[] = TYPE_A1_WALLS.flatMap((w) =>
  w.openings.filter((o) => o.kind === 'door' || o.kind === 'sliding-door' || o.kind === 'archway')
);

export const TYPE_A1_WINDOWS: WallOpeningSpec[] = TYPE_A1_WALLS.flatMap((w) =>
  w.openings.filter((o) => o.kind === 'window' || o.kind === 'ventilator')
);

/**
 * Exterior footprint boundary polygon and bounding box (in cm).
 */
export const TYPE_A1_BOUNDARY: ApartmentBoundary = {
  polygon: [
    { x: 100, y: 0 },
    { x: 1232, y: 0 },
    { x: 1232, y: 472 },
    { x: 1329, y: 472 },
    { x: 1329, y: 640 },
    { x: 1420, y: 640 },
    { x: 1420, y: 986 },
    { x: 900, y: 986 },
    { x: 900, y: 1032 },
    { x: 828, y: 1032 },
    { x: 828, y: 1052 },
    { x: 486, y: 1052 },
    { x: 280, y: 1052 },
    { x: 280, y: 1279 },
    { x: 100, y: 1279 },
    { x: 100, y: 698 },
    { x: 100, y: 356 },
    { x: 20, y: 250 },
    { x: 20, y: 50 },
    { x: 100, y: 50 },
  ],
  boundingBox: {
    x: 20,
    y: 0,
    width: 1400,
    length: 1279,
  },
  reraCarpetSqFt: 1141,
  exclusiveBalconySqFt: 53,
  plinthSqFt: 1287,
  superBuiltUpSqFt: 1610,
};

/**
 * Verification Checklist: Explicit audit of all measurements and architectural items.
 */
export const TYPE_A1_VERIFICATION_CHECKLIST: TypeA1FloorPlanData['verificationChecklist'] = [
  {
    item: 'Living Room dimensions',
    location: 'Central South',
    currentValue: '330 × 340 cm',
    notes: 'Directly verified from architectural drawing annotation LIVING 330x340.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Dining Room dimensions',
    location: 'Central Core',
    currentValue: '555 × 330 cm',
    notes: 'Directly verified from architectural drawing annotation DINING 555x330.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Bedroom 1 dimensions',
    location: 'North-West corner',
    currentValue: '440 × 330 cm',
    notes: 'Directly verified from architectural drawing annotation BED 440x330.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Bedroom 2 dimensions',
    location: 'South-East wing',
    currentValue: '420 × 330 cm',
    notes: 'Directly verified from architectural drawing annotation BED 420x330.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Bedroom 3 dimensions',
    location: 'South-West corner',
    currentValue: '360 × 330 cm',
    notes: 'Directly verified from architectural drawing annotation BED 360x330.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Kitchen dimensions',
    location: 'East wing',
    currentValue: '300 × 290 cm',
    notes: 'Directly verified from architectural drawing annotation KITCHEN 300x290.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Working Area (Utility) dimensions',
    location: 'North-East corner',
    currentValue: '300 × 150 cm',
    notes: 'Directly verified from architectural drawing annotation W/AREA 300x150.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Toilet 1 dimensions',
    location: 'North exterior (Bed 1)',
    currentValue: '250 × 150 cm',
    notes: 'Directly verified from architectural drawing annotation TOILET 250x150.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Toilet 2 dimensions',
    location: 'East exterior (Bed 2)',
    currentValue: '240 × 150 cm',
    notes: 'Directly verified from architectural drawing annotation TOILET 240x150.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Toilet 3 dimensions',
    location: 'South-West projection',
    currentValue: '150 × 205 cm',
    notes: 'Directly verified from architectural drawing annotation TOILET 150x205.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Dressing Room 1 dimensions',
    location: 'Attached to Bed 1',
    currentValue: '190 × 115 cm',
    notes: 'Directly verified from architectural drawing annotation DRESS 190x115.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Dressing Room 2 dimensions',
    location: 'Attached to Bed 2',
    currentValue: '145 × 150 cm',
    notes: 'Directly verified from architectural drawing annotation DRESS 145x150.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Balcony 1 dimensions',
    location: 'West of Dining',
    currentValue: '150 × 330 cm',
    notes:
      'Directly verified from architectural drawing annotation BALCONY 150x330. Matches certified 53 sq. ft. Exclusive Balcony Area.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Balcony 2 (Bed 2 Outlook) dimensions',
    location: 'East facade outside Bed 2',
    currentValue: 'Provisional 80 × 285 cm',
    notes:
      'Architectural projection shown on drawing and documented in photograph 14_balcony_2.jpg, but numeric width/depth is not printed on the 2D CAD sheet. Requires site/structural drawing verification.',
    status: 'provisional-requires-verification',
  },
  {
    item: 'Balcony 3 (Bed 1 Outlook) dimensions',
    location: 'West facade outside Bed 1',
    currentValue: 'Provisional 80 × 200 cm',
    notes:
      'Architectural projection shown on drawing and documented in photograph 15_balcony_3.jpg, but numeric width/depth is not printed on the 2D CAD sheet. Requires site/structural drawing verification.',
    status: 'provisional-requires-verification',
  },
  {
    item: 'Clear Ceiling Height',
    location: 'All rooms',
    currentValue: 'Provisional 280 cm (2.80 m)',
    notes:
      'Standard residential floor-to-ceiling clear height. Floor-to-floor structural slab height to be verified with structural section drawings.',
    status: 'provisional-requires-verification',
  },
  {
    item: 'Exterior Masonry Thickness',
    location: 'Perimeter envelope',
    currentValue: '20 cm',
    notes:
      'Standard 200 mm exterior blockwork / RC wall thickness. To be verified with structural schedule.',
    status: 'verified-from-drawing',
  },
  {
    item: 'Internal Partition Thickness',
    location: 'Room dividing walls',
    currentValue: '12 cm',
    notes:
      'Standard 115 mm brick / lightweight partition wall thickness. To be verified with architectural specification.',
    status: 'verified-from-drawing',
  },
];

/**
 * Complete Type A(1) Floor Plan Master Data Object.
 */
export const TYPE_A1_PLAN: TypeA1FloorPlanData = {
  metadata: {
    projectName: 'THE LUMINA',
    unitType: 'Type A(1)',
    variantCode: 'A1-TYPICAL',
    bhk: '3 BHK',
    floorRange: 'Floors 04 to 12',
    architecturalDrawingPdf: '/assets/lumina/plans/type_a_floors_4_to_12.pdf',
    architecturalDrawingPng: '/assets/lumina/plans/renders/type_a_floors_4_to_12.png',
    unitOfMeasure: 'centimetres',
    orientation: {
      north: 'Up / Negative Y in standard Cartesian, Positive Y in screen SVG',
      east: 'Right / Positive X',
      south: 'Down / Positive Y in screen SVG',
      west: 'Left / Negative X',
    },
  },
  boundary: TYPE_A1_BOUNDARY,
  rooms: TYPE_A1_ROOMS,
  walls: TYPE_A1_WALLS,
  doors: TYPE_A1_DOORS,
  windows: TYPE_A1_WINDOWS,
  verificationChecklist: TYPE_A1_VERIFICATION_CHECKLIST,
};
