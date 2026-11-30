import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeData, toBackup } from "./backup";
import { emptyData } from "./defaults";

describe("respaldo", () => {
  it("acepta un archivo válido y descarta basura", () => {
    const backup = toBackup(emptyData(), new Date("2026-10-10T12:00:00.000Z"));
    backup.transactions.push({
      id: "1",
      type: "expense",
      amount: 10,
      categoryId: "cat-super",
      accountId: "acc-efectivo",
      note: "Café",
      date: "2026-10-10",
      createdAt: "2026-10-10T12:00:00.000Z",
    });
    const sanitized = sanitizeData({
      ...backup,
      transactions: [...backup.transactions, { id: "mal" }, backup.transactions[0]],
    });
    assert.ok(sanitized);
    assert.equal(sanitized?.transactions.length, 1);
    assert.equal(sanitized?.transactions[0]?.note, "Café");
    assert.equal(sanitized?.accounts.length, backup.accounts.length);
  });

  it("completa cuentas cuando el respaldo anterior no las tenía", () => {
    const sanitized = sanitizeData({
      categories: [{ id: "cat-super", name: "Supermercado", type: "expense", color: "#c4491d" }],
      transactions: [
        {
          id: "1",
          type: "expense",
          amount: 10,
          categoryId: "cat-super",
          note: "Café",
          date: "2026-10-10",
          createdAt: "2026-10-10T12:00:00.000Z",
        },
      ],
    });
    assert.ok(sanitized);
    assert.equal(sanitized?.categories[0]?.monthlyBudget, 0);
    assert.ok((sanitized?.accounts.length ?? 0) > 0);
    assert.equal(sanitized?.transactions[0]?.accountId, sanitized?.accounts[0]?.id);
  });

  it("conserva aportes de ahorro y descarta inversiones viejas", () => {
    const sanitized = sanitizeData({
      categories: [{ id: "cat-super", name: "Supermercado", type: "expense", color: "#c4491d" }],
      transactions: [],
      investments: [
        { id: "inv-1", name: "Galicia", kind: "acciones", invested: 1000, currentValue: 1200, note: "" },
      ],
      savings: [
        { id: "sav-1", month: "2026-10", amount: 50000, place: "billetera", note: "Sueldo", createdAt: "2026-10-31T12:00:00.000Z" },
        { id: "sav-bad", month: "2026-13", amount: 10, note: "" },
        { id: "sav-2", month: "2026-11", amount: 30000, note: "" },
      ],
    });
    assert.equal(sanitized?.savings.length, 2);
    assert.equal(sanitized?.savings[0]?.amount, 50000);
    assert.equal(sanitized?.savings[0]?.place, "billetera");
    assert.equal(sanitized?.savings[1]?.month, "2026-11");
    assert.equal(sanitized?.savings[1]?.place, "pesos");
    assert.ok(sanitized?.accounts.some((account) => account.name === "Billetera virtual"));
    assert.deepEqual(sanitized?.fixedExpenses, []);
    assert.equal("investments" in (sanitized ?? {}), false);
  });

  it("conserva gastos fijos y el vínculo con movimientos", () => {
    const sanitized = sanitizeData({
      categories: [{ id: "cat-vivienda", name: "Vivienda", type: "expense", color: "#7c3aed", monthlyBudget: 0 }],
      accounts: [{ id: "acc-banco", name: "Banco", color: "#0369a1", openingBalance: 0 }],
      transactions: [
        {
          id: "tx-1",
          type: "expense",
          amount: 200000,
          categoryId: "cat-vivienda",
          accountId: "acc-banco",
          note: "Alquiler",
          date: "2026-10-05",
          createdAt: "2026-10-05T12:00:00.000Z",
          fixedExpenseId: "fix-1",
        },
      ],
      fixedExpenses: [
        {
          id: "fix-1",
          name: "Alquiler",
          amount: 200000,
          categoryId: "cat-vivienda",
          accountId: "acc-banco",
          dayOfMonth: 5,
          note: "",
          active: true,
        },
      ],
    });
    assert.equal(sanitized?.fixedExpenses.length, 1);
    assert.equal(sanitized?.fixedExpenses[0]?.name, "Alquiler");
    assert.equal(sanitized?.transactions[0]?.fixedExpenseId, "fix-1");
  });

  it("rechaza archivos que no son un respaldo", () => {
    assert.equal(sanitizeData(null), null);
    assert.equal(sanitizeData({ categories: "no" }), null);
    assert.equal(sanitizeData({ categories: [{ id: 1 }], transactions: [] }), null);
  });
});
