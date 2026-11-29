import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatMoney, formatSigned, parseAmount, parseBudget, parseSignedAmount, parseUnits, setCurrency } from "./money";

describe("parseAmount", () => {
  it("lee enteros y miles con punto", () => {
    assert.equal(parseAmount("12500"), 12500);
    assert.equal(parseAmount("12.500"), 12500);
    assert.equal(parseAmount("1.000.000"), 1_000_000);
    assert.equal(parseAmount("1,250"), 1250);
  });

  it("lee decimales con coma o punto", () => {
    assert.equal(parseAmount("12,50"), 12.5);
    assert.equal(parseAmount("12.5"), 12.5);
    assert.equal(parseAmount("12.500,50"), 12500.5);
    assert.equal(parseAmount("1,250.50"), 1250.5);
    assert.equal(parseAmount("12 500,50"), 12500.5);
  });

  it("rechaza vacíos, cero y texto", () => {
    assert.equal(parseAmount(""), null);
    assert.equal(parseAmount("0"), null);
    assert.equal(parseAmount("-5"), null);
    assert.equal(parseAmount("abc"), null);
    assert.equal(parseAmount("12.500,505"), null);
  });
});

describe("parseUnits", () => {
  it("lee cantidades chicas de cripto y acciones", () => {
    assert.equal(parseUnits("10"), 10);
    assert.equal(parseUnits("0,25"), 0.25);
    assert.equal(parseUnits("0.004"), 0.004);
    assert.equal(parseUnits(""), null);
    assert.equal(parseUnits("0"), null);
  });
});

describe("presupuestos y saldos", () => {
  it("acepta cero y negativos solo donde corresponde", () => {
    assert.equal(parseBudget(""), 0);
    assert.equal(parseBudget("0"), 0);
    assert.equal(parseBudget("180.000"), 180000);
    assert.equal(parseSignedAmount("-25.000"), -25000);
    assert.equal(parseSignedAmount("0"), 0);
    assert.equal(parseSignedAmount("abc"), null);
  });
});

describe("formatMoney", () => {
  it("formatea pesos, dólares y euros", () => {
    assert.match(formatMoney(12500.5, "ARS"), /12\.500,50/);
    assert.match(formatMoney(12500.5, "USD"), /12,500\.50/);
    assert.match(formatMoney(12500.5, "EUR"), /12\.500,50/);
  });

  it("respeta la moneda activa al firmar montos", () => {
    setCurrency("USD");
    assert.match(formatSigned("income", 10), /\+/);
    assert.match(formatSigned("expense", 10), /−/);
    setCurrency("ARS");
  });
});
