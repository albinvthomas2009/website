import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TYPE_A1_PLAN,
  TYPE_A1_ROOMS,
  TYPE_A1_WALLS,
  TYPE_A1_BOUNDARY,
  TYPE_A1_VERIFICATION_CHECKLIST,
} from './typeA1Plan';
import { generateBlueprintSvg } from './generateBlueprintSvg';

test('Type A(1) plan contains all 15 required apartment spaces', () => {
  assert.equal(TYPE_A1_ROOMS.length, 15, 'Must contain exactly 15 rooms');

  const expectedNames = [
    'Living Room',
    'Dining Room',
    'Bedroom 1',
    'Bedroom 2',
    'Bedroom 3',
    'Kitchen',
    'Working Area',
    'Toilet 1',
    'Toilet 2',
    'Toilet 3',
    'Dressing Room 1',
    'Dressing Room 2',
    'Balcony 1',
    'Balcony 2',
    'Balcony 3',
  ];

  for (let i = 0; i < 15; i++) {
    const num = (i + 1).toString().padStart(2, '0');
    const room = TYPE_A1_ROOMS.find((r) => r.number === num);
    assert.ok(room, `Room ${num} should exist in TYPE_A1_ROOMS`);
    assert.equal(room?.name, expectedNames[i], `Room ${num} name mismatch`);
    assert.ok(room?.bounds.width > 0, `Room ${num} must have positive width`);
    assert.ok(room?.bounds.length > 0, `Room ${num} must have positive length`);
  }
});

test('Drawing-printed dimensions match CAD plate type_a_floors_4_to_12 exactly', () => {
  const verifiedMap: Record<string, { w: number; l: number; label: string }> = {
    'room-01-living': { w: 330, l: 340, label: '330 × 340 cm' },
    'room-02-dining': { w: 555, l: 330, label: '555 × 330 cm' },
    'room-03-bedroom-1': { w: 440, l: 330, label: '440 × 330 cm' },
    'room-04-bedroom-2': { w: 420, l: 330, label: '420 × 330 cm' },
    'room-05-bedroom-3': { w: 360, l: 330, label: '360 × 330 cm' },
    'room-06-kitchen': { w: 300, l: 290, label: '300 × 290 cm' },
    'room-07-working-area': { w: 300, l: 150, label: '300 × 150 cm' },
    'room-08-toilet-1': { w: 250, l: 150, label: '250 × 150 cm' },
    'room-09-toilet-2': { w: 240, l: 150, label: '240 × 150 cm' },
    'room-10-toilet-3': { w: 150, l: 205, label: '150 × 205 cm' },
    'room-11-dressing-1': { w: 190, l: 115, label: '190 × 115 cm' },
    'room-12-dressing-2': { w: 145, l: 150, label: '145 × 150 cm' },
    'room-13-balcony-1': { w: 150, l: 330, label: '150 × 330 cm' },
  };

  for (const [id, expected] of Object.entries(verifiedMap)) {
    const room = TYPE_A1_ROOMS.find((r) => r.id === id);
    assert.ok(room, `Room ${id} should exist`);
    assert.equal(room?.dimensions.widthCm, expected.w, `${id} widthCm mismatch`);
    assert.equal(room?.dimensions.lengthCm, expected.l, `${id} lengthCm mismatch`);
    assert.equal(room?.dimensions.status, 'verified-from-drawing');
  }
});

test('Provisional balconies 2 and 3 are explicitly marked for architectural verification', () => {
  const balcony2 = TYPE_A1_ROOMS.find((r) => r.id === 'room-14-balcony-2');
  const balcony3 = TYPE_A1_ROOMS.find((r) => r.id === 'room-15-balcony-3');

  assert.ok(balcony2);
  assert.ok(balcony3);
  assert.equal(balcony2?.status, 'provisional-requires-verification');
  assert.equal(balcony3?.status, 'provisional-requires-verification');
  assert.ok(balcony2?.dimensions.verificationNotes.includes('requires-verification') || balcony2?.dimensions.verificationNotes.includes('verification'));
  assert.ok(balcony3?.dimensions.verificationNotes.includes('requires-verification') || balcony3?.dimensions.verificationNotes.includes('verification'));
});

test('Certified RERA statistics align with architectural drawing schedule', () => {
  assert.equal(TYPE_A1_BOUNDARY.reraCarpetSqFt, 1141);
  assert.equal(TYPE_A1_BOUNDARY.exclusiveBalconySqFt, 53);
  assert.equal(TYPE_A1_BOUNDARY.plinthSqFt, 1287);
  assert.equal(TYPE_A1_BOUNDARY.superBuiltUpSqFt, 1610);
});

test('Wall segments have valid coordinates, thicknesses, and openings', () => {
  assert.ok(TYPE_A1_WALLS.length >= 15, 'Should have comprehensive exterior and interior wall segments');

  for (const wall of TYPE_A1_WALLS) {
    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const len = Math.hypot(dx, dy);
    assert.ok(len > 10, `Wall ${wall.id} should have length > 10 cm, got ${len}`);
    assert.ok(wall.thicknessCm >= 10, `Wall ${wall.id} thickness should be at least 10 cm`);

    for (const op of wall.openings) {
      assert.ok(op.widthCm > 0, `Opening ${op.id} must have positive width`);
      assert.ok(op.openingTopCm > op.sillHeightCm, `Opening ${op.id} top must be higher than sill`);
    }
  }
});

test('generateBlueprintSvg produces complete architectural SVG output', () => {
  const svg = generateBlueprintSvg(TYPE_A1_PLAN);
  assert.ok(svg.startsWith('<svg'), 'Output should start with <svg');
  assert.ok(svg.endsWith('</svg>'), 'Output should end with </svg>');
  assert.ok(svg.includes('viewBox="'), 'Output should include viewBox');

  // Verify all 15 room IDs are embedded
  for (const room of TYPE_A1_ROOMS) {
    assert.ok(svg.includes(`id="${room.id}"`), `SVG should contain group for ${room.id}`);
    assert.ok(svg.includes(room.number), `SVG should render room number ${room.number}`);
  }

  // Verify North arrow and title block are present
  assert.ok(svg.includes('id="compass"'), 'SVG must include compass rose');
  assert.ok(svg.includes('id="scale-bar"'), 'SVG must include metric scale bar');
  assert.ok(svg.includes('id="title-block"'), 'SVG must include title block');
  assert.ok(svg.includes('1,141 sq. ft.'), 'SVG title block must include carpet area');
  assert.ok(svg.includes('1,610 sq. ft.'), 'SVG title block must include super built-up area');
});
