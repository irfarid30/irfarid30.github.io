// Jalankan: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { bacaAngka, hitungDRE, hitungLeakage, hitungDensity, hitungPassRate } = require("./metrik.js");

test('TC-01 DRE, 45 bug sebelum dan 5 sesudah', () => assert.deepEqual(hitungDRE(45,5), 90));
test('TC-02 Leakage, 45 bug sebelum dan 5 sesudah', () => assert.deepEqual(hitungLeakage(45,5), 10));
test('TC-03 Density, 50 bug dalam 20000 baris', () => assert.deepEqual(hitungDensity(45,5,20000), 2.5));
test('TC-04 Pass rate, 180 lulus dan 20 gagal', () => assert.deepEqual(hitungPassRate(180,20), 90));
test('TC-05 DRE tanpa bug sama sekali', () => assert.deepEqual(hitungDRE(0,0), null));
test('TC-06 Density dengan 0 baris kode', () => assert.deepEqual(hitungDensity(1,1,0), null));
test('TC-07 Pass rate tanpa test dijalankan', () => assert.deepEqual(hitungPassRate(0,0), null));
test('TC-08 Semua bug lolos ke pengguna', () => assert.deepEqual(hitungDRE(0,8), 0));
test('TC-09 Isian kosong', () => assert.deepEqual(bacaAngka("  "), {galat:"Wajib diisi."}));
test('TC-10 Isian -1', () => assert.deepEqual(bacaAngka("-1"), {galat:"Tidak boleh negatif."}));
test('TC-11 Isian 0 (batas bawah)', () => assert.deepEqual(bacaAngka("0"), {nilai:0}));
test('TC-12 Isian 999999999 (batas atas)', () => assert.deepEqual(bacaAngka("999999999"), {nilai:999999999}));
test('TC-13 Isian 1000000000 (di atas batas)', () => assert.deepEqual(bacaAngka("1000000000"), {galat:"Maksimal 999999999."}));
test('TC-14 Isian 1.000', () => assert.deepEqual(bacaAngka("1.000"), {galat:"Tulis bilangan bulat tanpa titik atau koma."}));
test('TC-15 Isian abc', () => assert.deepEqual(bacaAngka("abc"), {galat:"Hanya boleh angka."}));
