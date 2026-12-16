import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBuildingLevelById,
  isLuminaA1EligibleFloor,
  LUMINA_BUILDING_LEVELS,
  LUMINA_RESIDENTIAL_FLOORS,
} from './luminaBuildingFloors';

test('building hierarchy models Basement, Ground, Floors 01..12, and Terrace in ascending vertical order', () => {
  assert.equal(LUMINA_BUILDING_LEVELS.length, 15);
  assert.equal(LUMINA_RESIDENTIAL_FLOORS.length, 12);

  assert.equal(LUMINA_BUILDING_LEVELS[0].id, 'basement');
  assert.equal(LUMINA_BUILDING_LEVELS[1].id, 'ground');
  assert.equal(LUMINA_BUILDING_LEVELS[LUMINA_BUILDING_LEVELS.length - 1].id, 'terrace');

  // Every ascending level must sit strictly higher than the previous level
  for (let i = 1; i < LUMINA_BUILDING_LEVELS.length; i++) {
    assert.ok(
      LUMINA_BUILDING_LEVELS[i].centerY > LUMINA_BUILDING_LEVELS[i - 1].centerY,
      `Level ${LUMINA_BUILDING_LEVELS[i].id} must sit above ${LUMINA_BUILDING_LEVELS[i - 1].id}`
    );
  }
});

test('only Floors 04 through 12 unlock the Lumina A(1) 3D apartment cutaway', () => {
  for (const ineligible of ['basement', 'ground', '01', '02', '03', 'terrace']) {
    assert.equal(
      isLuminaA1EligibleFloor(ineligible),
      false,
      `Floor ${ineligible} must not expose Lumina A(1)`
    );
  }

  for (const eligible of ['04', '05', '06', '07', '08', '09', '10', '11', '12']) {
    assert.equal(
      isLuminaA1EligibleFloor(eligible),
      true,
      `Floor ${eligible} must unlock Lumina A(1)`
    );
    const level = findBuildingLevelById(eligible);
    assert.equal(level?.a1FloorCode, eligible);
  }
});
